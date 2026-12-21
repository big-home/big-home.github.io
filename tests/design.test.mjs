import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  anchor,
  base,
  blank,
  catalog,
  clone,
  deserialize,
  detach,
  footprint,
  History,
  paint,
  shape,
  panelPaint,
  cutWalls,
  place,
  resized,
  rotate,
  serialize,
} from '../src/design.ts'
import { villa, office } from '../src/templates.ts'

test('shift shapes are inclusive, independent of intermediate points and reversible', () => {
  const p = blank(40, 40)
  shape(p, {pack:'Tiles',size:8,height:10,material:2}, {x:9,z:8}, {x:2,z:3})
  assert.equal(p.ground.filter(Boolean).length,48)
  shape(p, {pack:'Walls',size:1,height:250,material:2},{x:4,z:1},{x:4,z:30})
  assert.equal(p.wall.filter(Boolean).length,30)
  panelPaint(p,4,12,5)
  assert.equal(p.wall.filter(n=>n===6).length,30)
  assert.equal(p.rise[12*40+4],250)
  const door=place(p,'door',4,12,0)
  assert.equal(cutWalls(p).wall.filter(Boolean).length,24)
  detach(p,door.id)
  assert.equal(cutWalls(p).wall.filter(Boolean).length,30)
})

test('free templates include their vehicles, equipment and upper levels',()=>{
  const house=deserialize(serialize(villa()))
  assert.equal(house.items.filter(i=>catalog[i.model].group==='Cars').length,2)
  assert.ok(house.items.some(i=>i.model==='carport'))
  assert.equal(house.above.length,1)
  const building=deserialize(serialize(office()))
  assert.equal(building.above.length,2)
  for(const id of ['laptop','pc','printer'])assert.ok(building.items.some(i=>i.model===id))
})
import { starter } from '../src/starter.ts'

const brush = { pack: 'Tiles', size: 1, material: 2, height: 10, action: 'paint' }
test('a default plot contains 40,000 10 cm tiles', () => {
  const p = blank()
  assert.equal(p.ground.length, 40000)
  assert.deepEqual([p.w / 10, p.d / 10], [20, 20])
})
test('tile height is absolute, can be negative, and is independent from walls', () => {
  const p = blank(10, 10)
  assert.equal(paint(p, brush, 2, 2), true)
  assert.equal(paint(p, brush, 2, 2), false)
  assert.equal(p.level[22], 10)
  const wall = { ...brush, pack: 'Walls', height: 250 }
  paint(p, wall, 2, 2)
  paint(p, { ...brush, height: -5 }, 2, 2)
  assert.equal(p.level[22], -5)
  assert.equal(p.rise[22], 250)
  paint(p, { ...wall, action: 'erase' }, 2, 2)
  assert.equal(p.rise[22], 0)
  assert.equal(p.ground[22], 2)
})
test('object footprints match the requested catalogue', () => {
  const sizes = (g) =>
    Object.values(catalog)
      .filter((o) => o.group === g)
      .map((o) => o.size.slice(0, 2))
  assert.deepEqual(sizes('Chairs'), [
    [4, 4],
    [4, 4],
    [4, 4],
  ])
  assert.deepEqual(sizes('Tables'), [
    [5, 8],
    [6, 10],
    [7, 12],
    [9, 16],
    [10, 20],
  ])
  assert.deepEqual(sizes('Shelves'), [
    [4, 8],
    [5, 14],
    [7, 20],
  ])
  assert.deepEqual(sizes('Beds'), [
    [12, 20],
    [15, 20],
    [18, 20],
  ])
  assert.deepEqual(sizes('Appliances'), [
    [1, 6],
    [5, 6],
    [4, 8],
    [6, 6],
  ])
  assert.deepEqual(sizes('Doors'), [[1, 6]])
  assert.equal(sizes('Cars').length, 3)
})
test('object bases follow the elevation and stacks detach when supports move', () => {
  const p = blank(80, 80)
  paint(p, brush, 20, 20)
  const table = place(p, 'dining', 20, 20, 0)
  const tv = place(p, 'tv', 20, 20, 0)
  const y = base(p, table, new Map())
  assert.equal(y, 0.1)
  assert.equal(tv.on, table.id)
  assert.equal(base(p, tv, new Map([[table.id, y + catalog.dining.size[2]]])), 0.86)
  assert.equal(rotate(p, tv), true)
  assert.deepEqual(footprint('tv', tv.rotation), [6, 1])
  place(p, table.model, 50, 50, 0, undefined, table.id)
  assert.equal(tv.on, undefined)
  detach(p, tv.id)
  assert.deepEqual(
    p.items.map((i) => i.id),
    [table.id],
  )
})
test('large brushes and edge placement are clamped to the plot', () => {
  const p = blank(6, 8)
  paint(p, { ...brush, size: 20 }, 0, 0)
  assert.ok(p.level.every((v) => v === 10))
  assert.equal(place(p, 'king', 1, 1, 0), undefined)
  assert.deepEqual(anchor(p, 5, 7, 4, 4), { x: 2, z: 4 })
  const desk = place(p, 'coffee', 5, 7, 0)
  assert.equal(rotate(p, desk), false)
})
test('resizing centres the previous plot and removes cropped objects', () => {
  const p = blank(40, 40)
  paint(p, brush, 20, 20)
  place(p, 'tv', 0, 0, 0)
  const q = resized(p, 20, 30)
  assert.equal(q.level[15 * 20 + 10], 10)
  assert.equal(q.items.length, 0)
  assert.equal(p.items.length, 1)
})
test('undo and redo preserve whole brush strokes, with branching after undo', () => {
  const history = new History(blank(20, 20))
  const p = clone(history.current)
  for (let i = 0; i < 20; i++) paint(p, brush, i, 0)
  history.push(p)
  history.undo()
  assert.equal(history.current.level[1], 0)
  history.redo()
  assert.equal(history.current.level[19], 10)
  history.undo()
  history.push(blank(30, 30))
  history.redo()
  assert.equal(history.current.w, 30)
})
test('the editable sample round trips through browser storage', () => {
  const p = starter()
  for (const item of p.items) {
    const [w, d] = footprint(item.model, item.rotation)
    assert.ok(item.x >= 0 && item.z >= 0 && item.x + w <= p.w && item.z + d <= p.d)
  }
  const encoded = serialize(p)
  assert.equal(serialize(deserialize(encoded)), encoded)
})
