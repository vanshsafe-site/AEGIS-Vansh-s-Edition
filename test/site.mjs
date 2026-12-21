import { readFileSync as read, existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const home = read('dist/index.html', 'utf8')
const game = read('dist/Aegis-Vansh-Edition.html', 'utf8')
const robots = read('dist/robots.txt', 'utf8')
const sitemap = read('dist/sitemap.xml', 'utf8')
const manifest = JSON.parse(read('dist/manifest.webmanifest', 'utf8'))
const serviceWorker = read('dist/sw.js', 'utf8')
const vercel = JSON.parse(read('vercel.json', 'utf8'))

for (const value of [
  '<title>Aegis - Vansh\'s Edition | Free 3D Flight Game</title>',
  'name="description"',
  'name="robots" content="index, follow',
  'rel="canonical" href="https://aegisvansh.vercel.app/"',
  'property="og:title"',
  'property="og:image"',
  'name="twitter:card" content="summary_large_image"',
  '"@type": "VideoGame"',
  'href="/play"',
  'src="/banner.svg"'
]) assert(home.includes(value), 'Home page is missing ' + value)

assert(game.includes('rel="canonical" href="https://aegisvansh.vercel.app/play"'))
assert(game.includes('id="installApp"'), 'Game is missing its install control')
assert(game.includes('id="installHelp"'), 'Game is missing install instructions')
assert(game.includes('rel="manifest" href="./manifest.webmanifest"'))
assert.equal(manifest.start_url, '/play')
assert.equal(manifest.display, 'standalone')
assert(manifest.icons.some(icon => icon.src === '/app-icon.svg'))
assert(serviceWorker.includes("request.mode === 'navigate'"))
assert(home.includes('href="/home.css"') && existsSync('dist/home.css'))
for (const asset of ['favicon.svg', 'app-icon.svg', 'manifest.webmanifest', 'sw.js', 'banner.svg', 'og-image.jpg', 'robots.txt', 'sitemap.xml']) {
  assert(existsSync('dist/' + asset), 'Missing deployed site asset ' + asset)
}
assert(robots.includes('Sitemap: https://aegisvansh.vercel.app/sitemap.xml'))
assert(sitemap.includes('<loc>https://aegisvansh.vercel.app/</loc>'))
assert(sitemap.includes('<loc>https://aegisvansh.vercel.app/play</loc>'))
assert(vercel.buildCommand.length <= 256, 'Vercel buildCommand exceeds 256 characters')
assert(vercel.buildCommand.includes('node scripts/deploy.mjs'))
console.log('Home page, game metadata and SEO assets verified')
