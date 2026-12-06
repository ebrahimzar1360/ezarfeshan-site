/**
 * Renders tools/render/services-map.js to public/site-images/services-map-<VERSION>-*.webp
 * and writes the destinations' screen positions to lib/content/services-map.json.
 *
 *   node tools/render/services-map.mjs
 *
 * Same approach as render.mjs (a local server so the page can import three from
 * node_modules, headless Chromium --headless=new, rendered at 2x and downsampled
 * by sharp), with the repo's public/ also served for the logo and the fonts.
 */
import { createServer } from 'node:http'
import { readFile, writeFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import sharp from 'sharp'
import { chromium } from 'playwright'

const ROOT = process.cwd()
// bump with every visual change: next/image and CDNs cache by file name
const VERSION = 'v4'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' }

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '')
  if (!/^(tools|node_modules|public)[/\\]/.test(path)) return res.writeHead(404).end()
  try {
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(await readFile(join(ROOT, path)))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const port = server.address().port
const html = `<!doctype html><html><head><meta charset="utf-8">
<style>@font-face{font-family:Inter;src:url(/public/fonts/inter-latin.woff2);font-weight:100 900}html,body{margin:0}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
</head><body><span style="font:800 20px Inter">AI</span><script type="module" src="/tools/render/services-map.js"></script></body></html>`

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.error('pageerror', e.message))
await page.route('**/__page', (r) => r.fulfill({ contentType: 'text/html', body: html }))
await page.goto(`http://127.0.0.1:${port}/__page`)
await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 })
const names = await page.evaluate(() => window.SCENE_NAMES)
for (const name of names) {
  const t = Date.now()
  const { url, points } = await page.evaluate((n) => window.renderScene(n), name)
  const png = Buffer.from(url.split(',')[1], 'base64')
  const meta = await sharp(png).metadata()
  await sharp(png)
    .resize(Math.round(meta.width / 2), Math.round(meta.height / 2), { kernel: 'lanczos3' })
    .webp({ quality: 88, alphaQuality: 95, effort: 6 })
    .toFile(join(ROOT, 'public', 'site-images', `services-map-${VERSION}-${name}.webp`))
  if (points) await writeFile(join(ROOT, 'lib', 'content', 'services-map.json'), JSON.stringify({ version: VERSION, ...points }, null, 2) + '\n')
  console.log(`${name}  ${Date.now() - t}ms`)
}
await browser.close()
server.close()
