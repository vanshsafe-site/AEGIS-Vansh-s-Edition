// Mini Story Mode for AEGIS: Vansh's Edition
// Hero: Aegis | AI: K.E.V.I.N. (Kinetic & Environmental Virtual Intelligence Network)

const CHAPTERS = [
  {
    id: 'calibration',
    tag: 'Chapter 1 · System Calibration',
    objective: 'Complete the Gate Run calibration course',
    mode: 'course',
    lines: [
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Online',
        text: 'Good evening, Aegis. All suit telemetry is nominal, though I am detecting faint electromagnetic ripples across the upper atmosphere.'
      },
      {
        speaker: 'AEGIS',
        badge: 'aegis',
        role: 'Vanguard Pilot',
        text: 'Could be solar interference, K.E.V.I.N. Let’s run a quick thruster calibration before we sweep the skyline.'
      },
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Calibration',
        text: 'Locking in the Gate Run flight corridor now. Hit those aerial gates so I can benchmark your afterburners.'
      }
    ]
  },
  {
    id: 'patrol',
    tag: 'Chapter 2 · Street Sweep',
    objective: 'Neutralize street gang incidents in City Patrol',
    mode: 'patrol',
    lines: [
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Alert',
        text: 'Calibration complete—thrusters are operating at 104% efficiency. However, police channels just lit up downtown.'
      },
      {
        speaker: 'AEGIS',
        badge: 'aegis',
        role: 'Vanguard Pilot',
        text: 'Let me guess: street gangs using the grid fluctuations as cover?'
      },
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Tactical',
        text: 'Affirmative. Multiple hostile pockets detected. Dropping you into City Patrol—clear them out while I trace the atmospheric anomaly.'
      }
    ]
  },
  {
    id: 'meridian',
    tag: 'Chapter 3 · The Meridian Brief',
    objective: 'Scan the anomaly from Meridian Skyport',
    mode: 'meridian',
    lines: [
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Recon',
        text: 'Streets are secure, Aegis. Nice work. I have isolated the source of the electromagnetic ripples—it is centered high above Meridian Skyport.'
      },
      {
        speaker: 'AEGIS',
        badge: 'aegis',
        role: 'Vanguard Pilot',
        text: 'Setting course for Meridian. Whatever is up there, I want eyes on it before it reaches the city.'
      },
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Telemetry',
        text: 'Routing you to the launch deck now. Hold position for a deep-sky scan—and keep your weapons hot.'
      }
    ]
  },
  {
    id: 'invasion',
    tag: 'Chapter 4 · The Rift',
    objective: 'Repel the Alien Invasion and close the rift!',
    mode: 'invasion',
    lines: [
      {
        speaker: 'SYSTEM',
        badge: 'system',
        role: 'Orbital Early Warning',
        text: 'WARNING: Dimensional rupture detected! Unidentified alien craft emerging from the upper-atmosphere rift!'
      },
      {
        speaker: 'K.E.V.I.N.',
        badge: 'kevin',
        role: 'Tactical AI · Combat Protocol',
        text: 'Aegis, this is not solar interference—it is a full-scale alien invasion! All suit limiters disengaged. Weapons free!'
      },
      {
        speaker: 'AEGIS',
        badge: 'aegis',
        role: 'Vanguard Pilot',
        text: 'Copy that, K.E.V.I.N. Let’s close that rift and send them back where they came from!'
      }
    ]
  }
]

const VICTORY_CUTSCENE = {
  id: 'victory',
  tag: 'Epilogue · Victory',
  victory: true,
  lines: [
    {
      speaker: 'K.E.V.I.N.',
      badge: 'kevin',
      role: 'Tactical AI · All Clear',
      text: 'The dimensional rift has collapsed! All alien signatures have been neutralized, and the city’s power grid is stabilizing.'
    },
    {
      speaker: 'AEGIS',
      badge: 'aegis',
      role: 'Vanguard Pilot',
      text: 'Not bad for a routine calibration flight. How’s the suit holding up, K.E.V.I.N.?'
    },
    {
      speaker: 'K.E.V.I.N.',
      badge: 'kevin',
      role: 'Tactical AI · Standby',
      text: 'Minor scorch marks on the plating, Aegis, but your flight metrics are off the charts. The city is safe—thanks to you.'
    }
  ]
}

export function createStoryMode({
  by,
  play,
  visitMeridian,
  course,
  actions,
  invasion,
  sound,
  notify,
  menu
}) {
  let active = false
  let chapterIdx = -1
  let inCutscene = false
  let lineIdx = 0
  let currentScene = null
  let chapterTimer = 0
  let patrolTimer = 0
  let wasCourseActive = false
  let cutsceneTimer = null

  const overlay = by('storyOverlay')
  const dialogWrap = by('storyDialogWrap')
  const chapterTag = by('storyChapterTag')
  const speakerBadge = by('storySpeakerBadge')
  const speakerRole = by('storySpeakerRole')
  const lineText = by('storyLineText')
  const progressEl = by('storyProgress')
  const nextBtn = by('storyNextBtn')
  const skipBtn = by('storySkipBtn')
  const hud = by('storyHud')
  const hudTag = by('storyHudTag')
  const hudObj = by('storyHudObj')
  const hudAdvance = by('storyHudAdvance')

  function renderLine() {
    if (!currentScene) return
    const line = currentScene.lines[lineIdx]
    chapterTag.textContent = currentScene.tag
    dialogWrap.classList.toggle('victory', !!currentScene.victory)
    speakerBadge.textContent = line.speaker
    speakerBadge.className = 'story-speaker-badge ' + line.badge
    speakerRole.textContent = line.role
    lineText.textContent = line.text
    const total = currentScene.lines.length
    progressEl.textContent = `${lineIdx + 1} / ${total}`
    const isLast = lineIdx >= total - 1
    nextBtn.textContent = currentScene.victory
      ? (isLast ? 'Finish Story' : 'Next')
      : (isLast ? 'Launch Mission' : 'Next')
    skipBtn.hidden = !!currentScene.victory
  }

  function clearCutsceneTimer() {
    if (cutsceneTimer) {
      clearTimeout(cutsceneTimer)
      cutsceneTimer = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  function pickVoice(badge) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
    const voices = window.speechSynthesis.getVoices()
    if (!voices.length) return null
    const en = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'))
    const pool = en.length ? en : voices
    if (badge === 'aegis') {
      return (
        pool.find(v => /guy|ryan|daniel|alex|george|james|christopher|eric|male/i.test(v.name) && !/female|zira|hazel|aria|jenny/i.test(v.name)) ||
        pool.find(v => !/female|zira|hazel|aria|jenny|susan|heera/i.test(v.name)) ||
        pool[0]
      )
    }
    if (badge === 'kevin') {
      return (
        pool.find(v => /mark|david|google us|robot|synth/i.test(v.name)) ||
        pool[pool.length > 1 ? 1 : 0]
      )
    }
    return pool[0]
  }

  function speakLine(line) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(line.text)
      const voice = pickVoice(line.badge)
      if (voice) u.voice = voice
      if (line.badge === 'kevin') {
        u.pitch = 0.45
        u.rate = 1.14
      } else if (line.badge === 'aegis') {
        u.pitch = 0.66
        u.rate = 0.94
      } else {
        u.pitch = 0.5
        u.rate = 1.15
      }
      u.onend = () => {
        if (!inCutscene) return
        clearTimeout(cutsceneTimer)
        cutsceneTimer = setTimeout(() => advanceCutscene(true), 450)
      }
      u.onerror = () => {
        if (!inCutscene) return
        clearTimeout(cutsceneTimer)
        cutsceneTimer = setTimeout(() => advanceCutscene(true), 2500)
      }
      window.speechSynthesis.speak(u)
      return true
    } catch {
      return false
    }
  }

  function scheduleNextLine() {
    clearCutsceneTimer()
    if (!inCutscene || !currentScene) return
    const line = currentScene.lines[lineIdx]
    const spoke = speakLine(line)
    const delay = spoke
      ? 20000
      : Math.max(4000, Math.min(8000, 1800 + line.text.length * 48))
    cutsceneTimer = setTimeout(() => {
      advanceCutscene(true)
    }, delay)
  }

  function showCutscene(scene) {
    currentScene = scene
    inCutscene = true
    lineIdx = 0
    hud.hidden = true
    overlay.hidden = false
    overlay.classList.add('visible')
    renderLine()
    scheduleNextLine()
  }

  function hideCutscene() {
    clearCutsceneTimer()
    inCutscene = false
    overlay.classList.remove('visible')
    setTimeout(() => {
      if (!inCutscene) overlay.hidden = true
    }, 350)
  }

  function launchChapterGameplay(ch) {
    chapterTimer = 0
    patrolTimer = 0
    wasCourseActive = false
    hud.hidden = false
    hudTag.textContent = ch.tag
    hudObj.textContent = ch.objective
    hudAdvance.hidden = ch.mode === 'invasion'

    if (ch.mode === 'course') {
      play(true)
      wasCourseActive = true
    } else if (ch.mode === 'patrol') {
      play(false, false, true)
    } else if (ch.mode === 'meridian') {
      play()
      visitMeridian()
    } else if (ch.mode === 'invasion') {
      play(false, true, false, false, true)
    }
  }

  function finishStory() {
    active = false
    chapterIdx = -1
    hideCutscene()
    hud.hidden = true
    notify('Story Mode Complete! Free flight unlocked.', 3.0)
    menu()
  }

  function advanceCutscene(auto = false) {
    if (!inCutscene || !currentScene) return
    if (!auto) sound.click()
    if (lineIdx < currentScene.lines.length - 1) {
      lineIdx++
      renderLine()
      scheduleNextLine()
      return
    }
    if (currentScene.victory) {
      finishStory()
      return
    }
    const ch = CHAPTERS[chapterIdx]
    hideCutscene()
    launchChapterGameplay(ch)
  }

  function nextChapter() {
    chapterIdx++
    if (chapterIdx >= CHAPTERS.length) {
      showCutscene(VICTORY_CUTSCENE)
      return
    }
    showCutscene(CHAPTERS[chapterIdx])
  }

  nextBtn.onclick = advanceCutscene
  skipBtn.onclick = () => {
    if (!inCutscene || !currentScene || currentScene.victory) return
    sound.click()
    const ch = CHAPTERS[chapterIdx]
    hideCutscene()
    launchChapterGameplay(ch)
  }
  hudAdvance.onclick = () => {
    if (!active || inCutscene) return
    sound.click()
    nextChapter()
  }

  window.addEventListener('keydown', e => {
    if (!active || e.repeat) return
    if (inCutscene && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault()
      advanceCutscene()
    } else if (!inCutscene && e.code === 'KeyK') {
      const ch = CHAPTERS[chapterIdx]
      if (ch && ch.mode !== 'invasion') {
        e.preventDefault()
        sound.click()
        nextChapter()
      }
    }
  })

  function start() {
    active = true
    chapterIdx = -1
    nextChapter()
  }

  function stop() {
    active = false
    chapterIdx = -1
    inCutscene = false
    overlay.hidden = true
    overlay.classList.remove('visible')
    hud.hidden = true
  }

  function update(dt) {
    if (!active || inCutscene) return
    const ch = CHAPTERS[chapterIdx]
    if (!ch) return
    chapterTimer += dt

    if (ch.mode === 'course') {
      if (wasCourseActive && !course.active && chapterTimer > 2) {
        nextChapter()
      }
      wasCourseActive = course.active
    } else if (ch.mode === 'patrol') {
      patrolTimer += dt
      const { clears = 0 } = actions.incidents.stats?.() ?? {}
      if (clears >= 3 || (patrolTimer > 3 && !actions.incidents.active)) {
        actions.clear()
        nextChapter()
      }
    } else if (ch.mode === 'meridian') {
      if (chapterTimer >= 8) {
        nextChapter()
      }
    } else if (ch.mode === 'invasion') {
      if (invasion.won) {
        showCutscene(VICTORY_CUTSCENE)
      }
    }
  }

  return {
    start,
    stop,
    update,
    get active() { return active },
    get inCutscene() { return inCutscene }
  }
}
