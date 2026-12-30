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
        scales: c.foods.map((f) => f.scale.x),
        held: c.held,
      }
    })

  // Zoom needs a held dish.
  await p.mouse.move(720, 450)
  await p.mouse.wheel(0, -400)
  await p.waitForTimeout(80)
  assert.equal((await state()).magnify, 1, 'wheel does nothing without a held dish')

  await p.evaluate(() => window.select(0))
  await p.waitForTimeout(700)
  const base = await state()
  assert.equal(base.held, 0)
  assert.equal(base.magnify, 1)

  // Wheel scales the held dish only; camera and other dishes stay untouched.
  await p.mouse.wheel(0, -600)
  await p.waitForTimeout(700)
  let s = await state()
  assert(s.magnify > 2 && s.magnify <= 3, 'wheel up should zoom in')
  assert.equal(s.cameraZoom, 1, 'camera zoom unchanged')
  assert.equal(s.plates, '', 'plate layer unchanged')
  assert.equal(s.rail, '', 'rail layer unchanged')
  assert(Math.abs(s.scales[0] - base.scales[0] * s.magnify) < base.scales[0] * 0.03, 'held dish scaled')
  for (let i = 1; i < s.scales.length; i++)
    assert(Math.abs(s.scales[i] - base.scales[i]) < 0.05, 'other dishes unchanged')
  await p.mouse.wheel(0, -4000)
  await p.waitForTimeout(80)
  assert.equal((await state()).magnify, 3, 'zoom max')
  await p.mouse.wheel(0, 6000)
  await p.waitForTimeout(80)
  assert.equal((await state()).magnify, 0.75, 'zoom min')

  // Hit area follows the scaled dish: a point just outside the dish at 1x lands
  // inside it at 1.8x, while the glass hit area keeps its original position.
  await p.evaluate(() => window.setMagnify(1))
  await p.waitForTimeout(700)
  const baseHit = await p.evaluate(() => {
    const c = check(), W = innerWidth, H = innerHeight, f = c.foods[0]
    const cx = W / 2 + f.position.x, cy = H / 2 - f.position.y
    let edge = 0
    for (let dx = 2; dx <= 600; dx += 2) {
      c.control(cx + dx, cy)
      if (c.target() !== 0) break
      edge = dx
    }
    const offset = edge * 1.25
    c.control(cx + offset, cy)
    const outer1x = c.target()
    c.control(cx, cy)
    const center1x = c.target()
    const glass = c.layout[5]
    return { cx, cy, gx: W * glass[0], gy: H * glass[1], scale: f.scale.x, offset, outer1x, center1x }
  })
  assert.equal(baseHit.center1x, 0)
  assert.notEqual(baseHit.outer1x, 0, 'probe point is outside the dish at 1x')
  await p.evaluate(() => window.setMagnify(1.8))
  await p.waitForTimeout(700)
  const hit = await p.evaluate(({ gx, gy, scale, offset }) => {
    const c = check()
    const W = innerWidth, H = innerHeight, f = c.foods[0]
    const cx = W / 2 + f.position.x, cy = H / 2 - f.position.y
    c.control(cx + offset, cy)
    const dishHit = c.target()
    c.control(cx, cy)
    const centerHit = c.target()
    const dishScale = c.foods[0].scale.x
    c.control(gx, gy)
    const glassHit = c.target()
    return { dishHit, centerHit, glassHit, dishScale, cameraZoom: c.camera.zoom }
  }, { gx: baseHit.gx, gy: baseHit.gy, scale: baseHit.scale, offset: baseHit.offset })
  assert.equal(hit.centerHit, 0, 'dish centre hit area')
  assert.equal(hit.dishHit, 0, 'zoomed dish hit area covers the scaled edge')
  assert(Math.abs(hit.dishScale - baseHit.scale * 1.8) < baseHit.scale * 0.03)
  assert.equal(hit.glassHit, 5, 'glass hit area is not scaled')
  assert.equal(hit.cameraZoom, 1)

  // Reticle scales with the dish, and a bite still works.
  const aim = await p.evaluate(() => {
    const c = check(), f = c.foods[0]
    const x = innerWidth / 2 + f.position.x, y = innerHeight / 2 - f.position.y
    c.control(x, y)
    return { x, y }
  })
  await p.waitForTimeout(150)
  const mouth = await p.evaluate(() => {
    const c = check(), el = document.getElementById('mouth')
    return { hover: c.target(), held: c.held, hidden: el.hidden, width: parseFloat(el.style.width), scale: c.foods[0].scale.x, magnify: c.magnify }
  })
  assert.equal(mouth.held, 0)
  assert.equal(mouth.hover, 0)
  assert.equal(mouth.hidden, false)
  assert(Math.abs(mouth.width - 2 * 1.6 * mouth.scale) < 0.05, 'reticle width scales with dish')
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
    window.select(0)
  })
  await p.waitForTimeout(700)
  const touchBase = await state()
  const client = await p.context().newCDPSession(p)
  const touch = (type, points) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y, id]) => ({ x, y, id, radiusX: 2, radiusY: 2, force: 1 })),
    })
  await touch('touchStart', [[500, 450, 1], [700, 450, 2]])
  await touch('touchMove', [[400, 450, 1], [800, 450, 2]])
  await p.waitForTimeout(700)
  s = await state()
  assert(Math.abs(s.magnify - 2) < 0.06, 'pinch out should zoom the dish to ~2x')
  assert(Math.abs(s.scales[0] - touchBase.scales[0] * s.magnify) < touchBase.scales[0] * 0.03)
  assert.equal(s.cameraZoom, 1)
  await touch('touchEnd', [])
  await p.waitForTimeout(100)
  assert(Math.abs((await state()).magnify - 2) < 0.06, 'zoom persists after pinch')
  await touch('touchStart', [[400, 450, 3], [800, 450, 4]])
  await touch('touchMove', [[500, 450, 3], [700, 450, 4]])
  await p.waitForTimeout(120)
  assert(Math.abs((await state()).magnify - 1) < 0.06, 'pinch in should zoom back out to ~1x')
  await touch('touchEnd', [])

  assert.deepEqual(errors, [])
  console.log('zoom passed: held dish only, wheel, pinch, hit areas, reticle scale and zoomed bite')
} finally {
  await b.close()
}
