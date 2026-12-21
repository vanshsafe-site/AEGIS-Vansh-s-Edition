import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const pages = new Map([
  ['/', 'index.html'],
  ['/play', 'Aegis-Vansh-Edition.html'],
  ['/Aegis-Vansh-Edition.html', 'Aegis-Vansh-Edition.html'],
  ['/lab', 'Motion Lab.html'],
  ['/Motion%20Lab.html', 'Motion Lab.html']
])
const assets = new Map([
  ['/home.css', 'text/css; charset=utf-8'],
  ['/favicon.svg', 'image/svg+xml'],
  ['/app-icon.svg', 'image/svg+xml'],
  ['/manifest.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['/sw.js', 'text/javascript; charset=utf-8'],
  ['/robots.txt', 'text/plain; charset=utf-8'],
  ['/sitemap.xml', 'application/xml; charset=utf-8'],
  ['/banner.svg', 'image/svg+xml'],
  ['/og-image.jpg', 'image/jpeg']
])
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  const name = pages.get(path)
  const assetType = assets.get(path)
  if ((!name && !assetType) || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end()
  try {
    const data = await readFile(new URL('../dist/' + (name ?? path.slice(1)), import.meta.url))
    res.writeHead(200, {
      'Content-Type': assetType ?? 'text/html; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-store'
    })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(503).end('Build the game first with npm run build.')
  }
})
server.listen(4173, '127.0.0.1', () => console.log('AEGIS http://127.0.0.1:4173/   Game /play   Motion Lab /lab'))
