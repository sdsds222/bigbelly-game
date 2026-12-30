import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true })
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto(pathToFileURL('index.html') + '#test')
  await p.waitForSelector('#lobby[open]')
  await p.click('#campaign')
  await p.click('[data-stage="1"]')
  await p.waitForSelector('#clock')
  await p.waitForTimeout(400)

  const state = () =>
    p.evaluate(() => {
      const c = check()
      return {
        magnify: c.magnify,
        cameraZoom: c.camera.zoom,
        plates: document.getElementById('plates').style.transform,
        rail: document.getElementById('rail').style.transform,
      }
    })

  // Mouse wheel zooms in, clamps, and zooms back out.
  await p.mouse.move(720, 450)
  await p.mouse.wheel(0, -600)
  await p.waitForTimeout(100)
  let s = await state()
  assert(s.magnify > 2 && s.magnify <= 3, 'wheel up should zoom in')
  assert.equal(s.cameraZoom, s.magnify)
  const plateScale = parseFloat(s.plates.replace(/^scale\(|\)$/g, ''))
  assert(Math.abs(plateScale - s.magnify) < 0.001, 'plate layer matches camera zoom')
  assert.equal(s.rail, s.plates)
  await p.mouse.wheel(0, -4000)
  await p.waitForTimeout(80)
  assert.equal((await state()).magnify, 3, 'zoom max')
  await p.mouse.wheel(0, 6000)
  await p.waitForTimeout(80)
  assert.equal((await state()).magnify, 0.75, 'zoom min')

  // Hit area follows the zoom: a point that targets a dish/glass at 1x still
  // targets it at 1.8x when sampled at the scaled screen position.
  await p.evaluate(() => window.setMagnify(1))
  const probe = await p.evaluate(() => {
    const c = check()
    const W = innerWidth, H = innerHeight
    let food = null
    for (let y = 160; y <= 620 && !food; y += 12)
      for (let x = 480; x <= 960; x += 12) {
        c.control(x, y)
        if (c.target() === 0) { food = { x, y }; break }
      }
    const glass = c.layout[5]
    return { food, gx: W * glass[0], gy: H * glass[1] }
  })
  assert(probe.food, 'could not find the first dish at 1x')
  await p.evaluate(() => window.setMagnify(1.8))
  const hit = await p.evaluate(({ x, y, gx, gy }) => {
    const c = check()
    const W = innerWidth, H = innerHeight, m = c.magnify
    const map = (px, py) => [W / 2 + (px - W / 2) * m, H / 2 + (py - H / 2) * m]
    c.control(...map(x, y))
    const foodHit = c.target()
    c.control(...map(gx, gy))
    const glassHit = c.target()
    return { foodHit, glassHit }
  }, { ...probe.food, gx: probe.gx, gy: probe.gy })
  assert.equal(hit.foodHit, 0, 'zoomed dish hit area')
  assert.equal(hit.glassHit, 5, 'zoomed glass hit area')

  // The mouth reticle scales with the zoomed dish, and a bite still works.
  await p.evaluate(() => window.select(0))
  await p.waitForTimeout(700)
  const aim = await p.evaluate(() => {
    const c = check()
    const W = innerWidth, H = innerHeight, m = c.magnify, f = c.foods[0]
    const x = W / 2 + f.position.x * m, y = H / 2 - f.position.y * m
    c.control(x, y)
    return { x, y, scale: f.scale.x }
  })
  await p.waitForTimeout(120)
  const mouth = await p.evaluate(() => {
    const c = check()
    const el = document.getElementById('mouth')
    return { hover: c.target(), held: c.held, hidden: el.hidden, width: parseFloat(el.style.width), scale: c.foods[0].scale.x, magnify: c.magnify }
  })
  assert.equal(mouth.held, 0)
  assert.equal(mouth.hover, 0)
  assert.equal(mouth.hidden, false)
  assert(Math.abs(mouth.width - 2 * 1.6 * mouth.scale * mouth.magnify) < 0.05, 'reticle width scales')
  await p.mouse.click(100, 30)
  await p.waitForTimeout(80)
  assert.equal(await p.evaluate(() => check().held), 0, 'clicking empty space keeps the dish')
  assert.equal(await p.evaluate(() => check().chewing), null)
  await p.mouse.click(aim.x, aim.y)
  await p.waitForFunction(() => check().chewing !== null || check().game.total > 0, null, { timeout: 4000 })
  await p.waitForFunction(() => check().chewing === null && check().game.total > 0, null, { timeout: 8000 })

  // Two-finger pinch via real touch input through CDP.
  await p.evaluate(() => {
    window.reset(1, 1)
    window.setMagnify(1)
  })
  await p.waitForTimeout(300)
  const client = await p.context().newCDPSession(p)
  const touch = (type, points) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y, id]) => ({ x, y, id, radiusX: 2, radiusY: 2, force: 1 })),
    })
  await touch('touchStart', [[600, 450, 1], [800, 450, 2]])
  await touch('touchMove', [[500, 450, 1], [900, 450, 2]])
  await p.waitForTimeout(120)
  assert(Math.abs((await state()).magnify - 2) < 0.06, 'pinch out should zoom in to ~2x')
  await touch('touchEnd', [])
  await p.waitForTimeout(100)
  assert(Math.abs((await state()).magnify - 2) < 0.06, 'zoom persists after pinch')
  await touch('touchStart', [[500, 450, 3], [900, 450, 4]])
  await touch('touchMove', [[600, 450, 3], [800, 450, 4]])
  await p.waitForTimeout(120)
  assert(Math.abs((await state()).magnify - 1) < 0.06, 'pinch in should zoom back out to ~1x')
  await touch('touchEnd', [])

  assert.deepEqual(errors, [])
  console.log('zoom passed: wheel, pinch, hit areas, reticle scale and zoomed bite')
} finally {
  await b.close()
}
