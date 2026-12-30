import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', console.log)
  page.on('console', (m) => console.log(m.text().slice(0, 900)))
  await page.goto(pathToFileURL('dist/index.html') + '#test')
  const shot = async (name) => {
    await page.waitForTimeout(800)
    await page.screenshot({ path: '.tools/' + name + '.jpg', quality: 90 })
  }
  await shot('lobby')
  await page.click('#campaign')
  await shot('choices')
  await page.click('[data-stage="1"]')
  await shot('home')
  console.log(
    await page.evaluate(() =>
      check().foods.map((f) => [
        f.blocks.size,
        f.children.reduce((s, m) => s + m.geometry.index.count / 3, 0),
      ]),
    ),
  )
  await page.click('#play')
  await page.waitForTimeout(760)
  await page.mouse.click(724, 401)
  await shot('bite')
  console.log(await page.evaluate(() => [check().game, check().fps]))
  await page.evaluate(() => { reset(2,2);select(0) })
  await shot('steak')
  await page.evaluate(() => select(1))
  await shot('burger')
  await page.evaluate(() => select(4))
  await page.mouse.move(716, 370)
  await shot('fried')
  for (const [x, y] of [
    [640, 397],
    [705, 375],
    [780, 349],
  ]) {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.waitForTimeout(1700)
    await page.mouse.up()
  }
  await page.mouse.move(475, 533)
  await shot('bone')
  await page.evaluate(() => check().game.finish())
  await page.waitForTimeout(800)
  await shot('end')
  await page.click('#endHome')
  await page.click('#survival')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobile')
} finally {
  await b.close()
}
