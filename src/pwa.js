export function installPwa() {
  const button = document.getElementById('installApp')
  const dialog = document.getElementById('installHelp')
  const message = document.getElementById('installMessage')
  const steps = document.getElementById('installSteps')
  let installPrompt

  if (!button || !dialog || !message || !steps) return

  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
  if (standalone) button.hidden = true

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.error('Could not register the Aegis offline app.', error)
    })
  }

  addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    installPrompt = event
  })

  addEventListener('appinstalled', () => {
    button.hidden = true
    installPrompt = null
  })

  document.getElementById('installClose').addEventListener('click', () => dialog.close())
  button.addEventListener('click', async () => {
    if (installPrompt) {
      const prompt = installPrompt
      installPrompt = null
      await prompt.prompt()
      const { outcome } = await prompt.userChoice
      if (outcome === 'accepted') button.hidden = true
      return
    }

    const userAgent = navigator.userAgent
    const isAppleMobile = /iPhone|iPad|iPod/.test(userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

    if (isAppleMobile) {
      message.textContent = 'Add Aegis to your Home Screen to launch it like an app.'
      steps.textContent = 'In Safari, tap Share, then choose Add to Home Screen.'
    } else if (/Android/i.test(userAgent)) {
      message.textContent = 'Install Aegis from your browser menu to add it to your device.'
      steps.textContent = 'Open the browser menu and choose Install app or Add to Home screen.'
    } else {
      message.textContent = 'Install Aegis from your browser menu for a standalone app window.'
      steps.textContent = 'Look for the install icon in the address bar or choose Install Aegis from the browser menu.'
    }
    dialog.showModal()
  })
}
