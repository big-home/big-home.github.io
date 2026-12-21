import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { chromium } from 'playwright-core'

// Exercise the built bundle below a repository-style path in an isolated, temporary profile.
const server = await preview({
  configFile: false,
  base: '/big-home/',
  preview: { host: '127.0.0.1', port: 0 },
})
let browser
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const errors = []
  p.on('pageerror', (error) => errors.push(error.message))
  p.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  await p.goto('http://127.0.0.1:' + server.httpServer.address().port + '/big-home/', {
    waitUntil: 'networkidle',
  })
  p.setDefaultTimeout(6000)
  const btn = (name) => p.getByRole('button', { name, exact: true }).click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('big-home-project-v1')))
  const fill = (label, x) => p.getByLabel(label).fill(String(x))
  const click = (x, y) => p.mouse.click(x, y)
  const press = (k) => p.keyboard.press(k)
  const len = async () => (await state()).items.length
  const drag = async (x, y, u, v) => {
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(u, v, { steps: 4 })
    await p.mouse.up()
  }
  const stroke = async (...args) => {
    await p.keyboard.down('Shift')
    await drag(...args)
    await p.keyboard.up('Shift')
  }
  const cell = (s, k) => {
    for (let i = 0; i < s.length; i += 2) {
      if (k < s[i + 1]) return s[i]
      k -= s[i + 1]
    }
  }
  await btn('New project')
  await fill('Project name', 'Trial')
  await fill('Width in meters', 8)
  await fill('Depth in meters', 6)
  await btn('Create project')
  assert.equal((await state()).w, 80)
  await btn('Top view')
  const bounds = await p.locator('main').boundingBox()
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2
  const k = 30 * 80 + 40
  await btn('Dirt')
  await fill('Height (cm)', -5)
  await click(x + 1, y + 1)
  assert.equal(cell((await state()).ground, k), 2)
  assert.equal(cell((await state()).level, k), -5)
  await press('Control+z')
  assert.equal(cell((await state()).ground, k), 0)
  await press('Control+y')
  assert.equal(cell((await state()).level, k), -5)
  await press('Tab')
  assert.equal(await p.locator('#height').inputValue(), '250')
  await btn('Brick')
  await stroke(x - 170, y - 120, x + 140, y - 120)
  assert.ok((await state()).rise.includes(250))
  await press('Control+z')
  assert.equal((await state()).rise.includes(250), false)
  await press('Control+y')
  await btn('Wood')
  await btn('Paint wall panel')
  await click(x, y - 120)
  assert.equal((await state()).wall[2], 1)
  await btn('Paint wall panel')
  await press('Tab')
  await p.getByRole('button', { name: /Dining table/ }).click()
  await click(x + 125, y + 25)
  assert.equal(await len(), 1)
  await p.getByRole('button', { name: /Flat TV/ }).click()
  await click(x + 125, y + 25)
  let obj = (await state()).items
  assert.equal(obj[1].on, obj[0].id)
  await btn('Rotate')
  await click(x + 125, y + 25)
  assert.equal((await state()).items[1].rotation, 1)
  await btn('Move')
  await click(x + 125, y + 25)
  await click(x - 125, y + 25)
  obj = (await state()).items
  assert.ok(obj[1].model === 'tv' && obj[1].x < obj[0].x && !obj[1].on)
  await btn('Delete')
  await click(x - 125, y + 25)
  assert.equal(await len(), 1)
  assert.equal((await state()).items[0].model, 'dining')
  await press('Control+z')
  assert.equal(await len(), 2)
  await btn('Tiles')
  assert.equal(await p.locator('#height').inputValue(), '-5')
  await btn('Water')
  await fill('Height (cm)', 10)
  await p.locator('#brush').fill('12')
  await stroke(x - 180, y + 110, x + 180, y + 145)
  assert.ok((await state()).level.includes(10))
  const prev = await state()
  await btn('Corner view')
  await drag(x, y, x + 35, y + 40)
  assert.deepEqual(prev, await state())
  await btn('Right view')
  await btn('Left view')
  await btn('Front view')
  await btn('Corner view')
  await btn('Zoom in')
  await btn('Zoom out')
  await btn('Toggle grid (G)')
  const download = p.waitForEvent('download')
  await btn('Download preview as PNG')
  const file = await download
  assert.equal(file.suggestedFilename(), 'Trial.png')
  const png = await readFile(await file.path())
  assert.equal(png.subarray(1, 4).toString(), 'PNG')
  assert.ok(png.length > 10000)
  await p.reload({ waitUntil: 'networkidle' })
  assert.deepEqual(prev, await state())

  await btn('8 × 6 m')
  await fill('Depth in meters', 9)
  await btn('Apply size')
  assert.equal((await state()).d, 90)
  await press('Control+z')
  assert.equal((await state()).d, 60)
  await btn('Top view')
  await click(x + 125, y + 25)
  await btn('Rotate left')
  await btn('Rotate right (R)')
  await btn('Duplicate')
  await click(x, y - 65)
  assert.equal(await len(), 3)
  await btn('Walls')
  await btn('Remove walls')
  await stroke(x - 175, y - 120, x + 145, y - 120)
  assert.equal((await state()).rise.includes(250), false)
  await btn('Add floor')
  await btn('Tiles')
  await btn('Ceramic')
  await click(x, y)
  assert.ok((await state()).ground.includes(5))
  await btn('Objects')
  await p.getByRole('button', { name: /Stairs/ }).click()
  const thumb = p.locator('.objectGrid .chosen img')
  const initial = await thumb.getAttribute('src')
  await btn('Rotate brush left')
  await p.waitForFunction((src) => document.querySelector('.objectGrid .chosen img')?.src !== src, initial)
  assert.equal(await p.locator('.objectGrid .chosen small').textContent(), '32 × 10 tiles')
  await click(x, y)
  assert.equal((await state()).items[0].rotation, 1)
  const data = p.waitForEvent('download')
  await btn('Save project as JSON')
  const buffer = await readFile(await (await data).path())
  await press('PageDown')
  assert.equal(await len(), 3)
  await press('PageUp')
  assert.equal(await len(), 1)
  await press('PageDown')
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'Trial.json', mimeType: 'application/json', buffer })
  await p.getByText('Floor 2 · 2.5 m').waitFor()
  assert.equal(await len(), 1)
  await btn('Objects')
  for (const name of [
    'Air conditioner',
    'Aquarium',
    'Cleaning robot',
    'Water pump',
    'Water dispenser',
    'Curtains',
    'Sitting cat',
    'Sleeping cat',
    'Standing dog',
    'Resting dog',
    'Treadmill',
    'Exercise bike',
    'Bench press',
    'Dumbbell rack',
    'Bicycle',
    'Motorcycle',
  ]) {
    const card = p.getByRole('button', { name: new RegExp(name) })
    await card.click()
    assert.ok((await card.locator('img').getAttribute('src')).length > 1200)
  }
  await btn('Top view')
  for (const [name, on, off] of [
    ['Door', 'Open', 'Close'],
    ['Window', 'Open', 'Close'],
    ['Floor lamp', 'Turn on', 'Turn off'],
  ]) {
    await p.getByRole('button', { name: new RegExp('^' + name + ' ') }).click()
    await click(x - 155, y + 110)
    await btn('Select object')
    await click(x - 155, y + 110)
    await btn(on)
    assert.equal((await state()).items.at(-1).active, true)
    await btn(off)
    await btn('Delete object')
  }
  await btn('Lighting')
  await btn('Night')
  await fill('Sun direction', 120)
  await btn('Play cycle')
  await btn('Pause')
  await btn('Day')
  await btn('Lighting')
  await btn('Walk')
  await p.keyboard.down('w')
  await p.waitForTimeout(300)
  await p.keyboard.up('w')
  await drag(400, 300, 500, 330)
  await press('Escape')
  for (const [label, size, count] of [
    ['Courtyard Villa', 400, 2],
    ['Studio Office', 300, 3],
  ]) {
    await btn('New project')
    await p.getByRole('button', { name: new RegExp(label) }).click()
    assert.equal(await p.getByLabel('Width in meters').inputValue(), String(size / 10))
    await btn('Create project')
    assert.equal((await state()).w, size)
    assert.equal((await state()).above.length, count - 1)
    for (let i = 1; i < count; i++) await press('PageUp')
    await p.reload({ waitUntil: 'networkidle' })
    assert.equal((await state()).below.length, count - 1)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  assert.ok(await p.locator('body').evaluate((body) => body.scrollWidth <= 390))
  assert.deepEqual(errors, [])
  console.log('Passed the editor, PNG export, autosave and subfolder deployment checks.')
} finally {
  await browser?.close()
  await server.close()
}
