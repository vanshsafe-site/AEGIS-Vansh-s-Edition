import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
mkdirSync('public', { recursive: true })

for (const [source, destination] of [
  ['dist/index.html', 'public/index.html'],
  ['dist/Aegis-Vansh-Edition.html', 'public/play.html'],
  ['dist/Motion Lab.html', 'public/lab.html'],
  ...['home.css', 'favicon.svg', 'app-icon.svg', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml', 'googlea15bb2e786869302.html', 'banner.svg', 'og-image.jpg']
    .map(name => ['dist/' + name, 'public/' + name])
]) copyFileSync(source, destination)
