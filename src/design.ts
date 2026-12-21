export const tiles = ['Grass', 'Gravel', 'Dirt', 'Stone path', 'Water', 'Ceramic', 'Marble', 'Granite']
export const walls = ['Wood', 'Bamboo', 'Brick', 'Stone']
export const finishes = {
  Ivory: '#fff9eb',
  Sand: '#d7b994',
  Terracotta: '#c87454',
  Rose: '#e3adb1',
  Sage: '#89a38c',
  Sky: '#87b5d2',
  Navy: '#405273',
  Slate: '#50535e',
}
export type Pack = 'Tiles' | 'Walls' | 'Objects'
export type Action = 'paint' | 'erase' | 'pan' | 'select' | 'move' | 'rotate' | 'delete'
export interface Brush {
  panel?: boolean
  pack: Pack
  action: Action
  material: number
  size: number
  height: number
  model: string
  rotation: number
}
export interface Item {
  active?: boolean
  id: number
  model: string
  x: number
  z: number
  rotation: number
  on?: number
}
export type Size = [number, number, number]
export interface Spec {
  group: string
  name: string
  size: Size
}
export const catalog: Record<string, Spec> = {}
function add(id: string, group: string, name: string, w: number, d: number, h: number) {
  catalog[id] = { group, name, size: [w, d, h] }
}
// Horizontal dimensions are in tiles, vertical dimensions in metres.
add('oak', 'Chairs', 'Oak chair', 4, 4, 0.86)
add('shell', 'Chairs', 'Shell chair', 4, 4, 0.8)
add('padded', 'Chairs', 'Velvet chair', 4, 4, 0.84)
add('coffee', 'Tables', 'Coffee table', 5, 8, 0.42)
add('oval', 'Tables', 'Oval table', 6, 10, 0.48)
add('desk', 'Tables', 'Writing desk', 7, 12, 0.75)
add('dining', 'Tables', 'Dining table', 9, 16, 0.76)
add('long', 'Tables', 'Farmhouse', 10, 20, 0.76)
add('low', 'Shelves', 'Low shelf', 4, 8, 0.84)
add('book', 'Shelves', 'Bookcase', 5, 14, 1.9)
add('display', 'Shelves', 'Display unit', 7, 20, 2.1)
add('single', 'Beds', 'Single bed', 12, 20, 1.02)
add('double', 'Beds', 'Double bed', 15, 20, 1.02)
add('king', 'Beds', 'King bed', 18, 20, 1.02)
add('tv', 'Appliances', 'Flat TV', 1, 6, 0.43)
add('fridge', 'Appliances', 'Refrigerator', 5, 6, 1.86)
add('stove', 'Appliances', 'Stove', 4, 8, 0.9)
add('washer', 'Appliances', 'Washer', 6, 6, 0.88)
add('door', 'Doors', 'Door', 1, 6, 2.1)
add('compact', 'Cars', 'Hatchback', 18, 39, 1.52)
add('sedan', 'Cars', 'Sedan', 19, 46, 1.44)
add('suv', 'Cars', 'SUV', 20, 48, 1.78)

add('sofa', 'Living', 'Sectional', 38, 19, 1.01)
add('lounge', 'Living', 'Lounge chair', 10, 10, 0.95)
add('round', 'Living', 'Round table', 13, 13, 0.43)
add('mat', 'Living', 'Woven rug', 44, 32, 0.035)
add('console', 'Living', 'Media unit', 6, 24, 1.55)
add('cabinet', 'Kitchen', 'Kitchen', 55, 7, 2.35)
add('island', 'Kitchen', 'Island', 30, 11, 0.96)
add('stool', 'Kitchen', 'Bar stool', 4, 4, 0.68)
add('night', 'Living', 'Bedside lamp', 6, 6, 1.08)
add('plant', 'Garden', 'Houseplant', 8, 8, 1.52)
add('tree', 'Garden', 'Maple', 30, 30, 4.6)
add('pine', 'Garden', 'Cypress', 13, 13, 3.6)
add('bush', 'Garden', 'Shrub', 11, 11, 0.92)
add('flower', 'Garden', 'Flowers', 8, 8, 0.5)
add('lounger', 'Garden', 'Sun lounger', 8, 20, 0.8)
add('parasol', 'Garden', 'Parasol', 25, 25, 2.56)
add('ladder', 'Garden', 'Pool ladder', 9, 6, 0.65)
add('fence', 'Garden', 'Wood fence', 30, 2, 1.45)
add('window', 'Structure', 'Window', 30, 2, 2.85)
add('slats', 'Structure', 'Oak screen', 24, 2, 2.85)
add('art', 'Structure', 'Wall print', 14, 1, 2.18)
add('wardrobe', 'Living', 'Wardrobe', 6, 25, 2.38)

add('stairs', 'Structure', 'Stairs', 10, 32, 2.5)
add('ac', 'Utilities', 'Air conditioner', 10, 3, 2.35)
add('aquarium', 'Living', 'Aquarium', 10, 4, 0.58)
add('pump', 'Utilities', 'Water pump', 6, 4, 0.5)
add('robot', 'Utilities', 'Cleaning robot', 4, 4, 0.11)
add('dispenser', 'Utilities', 'Water dispenser', 4, 4, 1.36)
add('curtains', 'Living', 'Curtains (Gordyn)', 24, 3, 2.42)
add('catSit', 'Pets', 'Sitting cat', 4, 5, 0.46)
add('catNap', 'Pets', 'Sleeping cat', 5, 6, 0.23)
add('dogStand', 'Pets', 'Standing dog', 5, 10, 0.69)
add('dogRest', 'Pets', 'Resting dog', 5, 10, 0.43)
add('treadmill', 'Gym', 'Treadmill', 9, 18, 1.32)
add('spin', 'Gym', 'Exercise bike', 6, 12, 1.2)
add('bench', 'Gym', 'Bench press', 18, 14, 1.18)
add('weights', 'Gym', 'Dumbbell rack', 12, 5, 0.87)
add('bicycle', 'Transport', 'Bicycle', 18, 6, 1.12)
add('motorcycle', 'Transport', 'Motorcycle', 21, 8, 1.18)
add('floorLamp', 'Lighting', 'Floor lamp', 5, 5, 1.7)
add('tableLamp', 'Lighting', 'Table lamp', 3, 3, 0.52)
add('lantern', 'Lighting', 'Garden lantern', 4, 4, 0.85)
export const isLamp = (id: string) => catalog[id].group === 'Lighting' || id === 'night'
add('laptop', 'Office', 'Laptop', 4, 3, 0.25)
add('pc', 'Office', 'Desktop PC', 9, 5, 0.49)
add('printer', 'Office', 'Printer', 5, 4, 0.31)
add('carport', 'Structure', 'Double carport', 75, 64, 2.85)
export const groups = [...new Set(Object.values(catalog).map((s) => s.group))]
export interface Plot {
  below?: Plot[]
  above?: Plot[]
  upper?: boolean
  name: string
  w: number
  d: number
  ground: Uint8Array
  level: Int16Array
  wall: Uint8Array
  rise: Uint16Array
  items: Item[]
}

export function blank(w = 200, d = 200, name = 'My home'): Plot {
  const n = w * d
  return {
    name,
    w,
    d,
    ground: new Uint8Array(n),
    level: new Int16Array(n),
    wall: new Uint8Array(n),
    rise: new Uint16Array(n),
    items: [],
  }
}
export function clone(p: Plot): Plot {
  return {
    ...p,
    ground: p.ground.slice(),
    level: p.level.slice(),
    wall: p.wall.slice(),
    rise: p.rise.slice(),
    items: p.items.map((i) => ({ ...i })),
  }
}
export function footprint(model: string, rotation: number) {
  const [w, d] = catalog[model].size
  return rotation % 2 ? [d, w] : [w, d]
}
export const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

export function anchor(p: Plot, x: number, z: number, w: number, d: number) {
  return { x: clamp(x - Math.floor(w / 2), 0, p.w - w), z: clamp(z - Math.floor(d / 2), 0, p.d - d) }
}

export function paint(p: Plot, b: Brush, x: number, z: number) {
  const { x: left, z: back } = anchor(p, x, z, b.size, b.size)
  let changed = false
  for (let j = back; j < Math.min(back + b.size, p.d); j++)
    for (let i = left; i < Math.min(left + b.size, p.w); i++) {
      const k = j * p.w + i
      const type =
        b.action === 'erase'
          ? p.upper && b.pack === 'Tiles'
            ? 9
            : 0
          : b.material + (b.pack === 'Walls' ? 1 : 0)
      const height = b.action === 'erase' ? 0 : b.height
      const [map, elevation] = b.pack === 'Walls' ? [p.wall, p.rise] : [p.ground, p.level]
      if (map[k] !== type || elevation[k] !== height) changed = true
      map[k] = type
      elevation[k] = height
    }
  return changed
}
export function under(p: Plot, x: number, z: number, exclude?: number) {
  for (let i = p.items.length - 1; i >= 0; i--) {
    const a = p.items[i]
    if (a.id === exclude) continue
    const [w, d] = footprint(a.model, a.rotation)
    if (a.x <= x && a.z <= z && a.x + w > x && a.z + d > z) return a.id
  }
}
export function detach(p: Plot, id: number) {
  const idx = p.items.findIndex((a) => a.id === id)
  if (idx === -1) return
  const [item] = p.items.splice(idx, 1)
  for (const a of p.items) if (a.on === id) a.on = item.on
  return item
}
export function place(
  p: Plot,
  model: string,
  x: number,
  z: number,
  rotation: number,
  hit?: number,
  move?: number,
) {
  const [w, d] = footprint(model, rotation)
  if (w > p.w || d > p.d) return
  const id = move ?? nextId(p)
  const previous = move ? detach(p, move) : undefined
  const pos = anchor(p, x, z, w, d)
  const on = hit !== move && hit && p.items.some((a) => a.id === hit) ? hit : under(p, x, z)
  const item = { id, model, rotation, ...pos, on, active: previous?.active }
  p.items.push(item)
  return item
}
export function nextId(p: Plot) {
  return p.items.reduce((n, i) => Math.max(n, i.id), 0) + 1
}

export function rotate(p: Plot, item: Item, direction = 1) {
  const [w, d] = footprint(item.model, item.rotation)
  if (d > p.w || w > p.d) return false
  item.rotation = (item.rotation + direction + 4) % 4
  Object.assign(item, anchor(p, item.x + Math.floor(w / 2), item.z + Math.floor(d / 2), d, w))
  return true
}
export function base(p: Plot, item: Item, tops: Map<number, number>) {
  if (item.on && tops.has(item.on)) return tops.get(item.on)!
  const [w, d] = footprint(item.model, item.rotation)
  let y = -Infinity
  for (let z = item.z; z < item.z + d; z++)
    for (let x = item.x; x < item.x + w; x++) y = Math.max(y, p.level[z * p.w + x])
  return y / 100
}
export function resized(p: Plot, w: number, d: number) {
  const q = blank(w, d, p.name)
  q.upper = p.upper
  if (p.upper) q.ground.fill(9)
  q.below = p.below?.map((f) => resized(f, w, d))
  q.above = p.above?.map((f) => resized(f, w, d))
  const dx = Math.floor((w - p.w) / 2),
    dz = Math.floor((d - p.d) / 2)
  for (let z = 0; z < p.d; z++)
    for (let x = 0; x < p.w; x++) {
      if (x + dx < 0 || z + dz < 0 || x + dx >= w || z + dz >= d) continue
      for (const key of ['ground', 'level', 'wall', 'rise'] as const)
        q[key][(z + dz) * w + x + dx] = p[key][z * p.w + x]
    }
  for (const i of p.items) {
    const [a, b] = footprint(i.model, i.rotation)
    const x = i.x + dx,
      z = i.z + dz
    if (x >= 0 && z >= 0 && x + a <= w && z + b <= d)
      q.items.push({ ...i, x, z, on: q.items.some((j) => j.id === i.on) ? i.on : undefined })
  }
  return q
}

// Run-length encoding keeps even large areas of unpainted land small in local storage.
function encode(data: Uint8Array | Uint16Array | Int16Array) {
  const out: number[] = []
  for (let i = 0; i < data.length; ) {
    let j = i + 1
    while (j < data.length && data[i] === data[j]) j++
    out.push(data[i], j - i)
    i = j
  }
  return out
}
export function storeyHeight(p: Plot) {
  let highest = 0
  for (let i = 0; i < p.rise.length; i++) if (p.wall[i]) highest = Math.max(highest, p.rise[i] + p.level[i])
  return highest || 250
}
export function floorAt(p: Plot, index: number, add = false) {
  const { below = [], above = [], ...active } = p
  const floors = [...below, active, ...above]
  if (add) {
    const next = blank(p.w, p.d, p.name)
    next.upper = true
    next.ground.fill(9)
    index = floors.push(next) - 1
  }
  if (!floors[index]) return p
  return { ...floors[index], name: p.name, below: floors.slice(0, index), above: floors.slice(index + 1) }
}
export function serialize(p: Plot): string {
  return JSON.stringify({
    ...p,
    below: p.below?.map(serialize),
    above: p.above?.map(serialize),
    ground: encode(p.ground),
    level: encode(p.level),
    wall: encode(p.wall),
    rise: encode(p.rise),
  })
}
export function deserialize(json: string, nested = false): Plot {
  const v = JSON.parse(json)
  if (![v.w, v.d].every((n) => Number.isInteger(n) && n > 0 && n <= 500)) throw Error('Invalid plot')
  if (typeof v.name !== 'string' || v.name.length > 100 || !Array.isArray(v.items) || v.items.length > 5000)
    throw Error('Invalid project')
  const p = blank(v.w, v.d, v.name)
  if (nested && (v.below || v.above)) throw Error('Nested building')
  const read = (s: string) => {
    const f = deserialize(s, true)
    if (f.w !== p.w || f.d !== p.d) throw Error('Floor dimensions')
    return f
  }
  if ((v.below?.length || 0) + (v.above?.length || 0) > 49) throw Error('Floor limit')
  p.below = v.below?.map(read)
  p.above = v.above?.map(read)
  p.upper = v.upper === true || undefined
  for (const key of ['ground', 'level', 'wall', 'rise'] as const) {
    const a = v[key]
    if (!Array.isArray(a) || a.length % 2) throw Error('Invalid layer')
    let offset = 0
    for (let j = 0; j < a.length; j += 2) {
      if (
        !Number.isInteger(a[j]) ||
        !Number.isInteger(a[j + 1]) ||
        a[j + 1] < 1 ||
        a[j] < (key === 'level' ? -500 : 0) ||
        a[j] > { ground: 9, wall: 5 + Object.keys(finishes).length, level: 1000, rise: 1000 }[key]
      )
        throw Error('Invalid run')
      p[key].fill(a[j], offset, offset + a[j + 1])
      offset += a[j + 1]
    }
    if (offset !== v.w * v.d) throw Error('Invalid layer')
  }
  const ids = new Set<number>()
  for (const i of v.items) {
    if (
      !Object.hasOwn(catalog, i.model) ||
      ![i.x, i.z, i.id, i.rotation].every(Number.isSafeInteger) ||
      i.id < 1 ||
      ids.has(i.id) ||
      i.rotation < 0 ||
      i.rotation > 3 ||
      (i.on != null && !ids.has(i.on))
    )
      throw Error('Invalid object')
    const [w, d] = footprint(i.model, i.rotation)
    if (i.x < 0 || i.z < 0 || i.x + w > p.w || i.z + d > p.d) throw Error('Outside plot')
    ids.add(i.id)
  }
  p.items = v.items
  return p
}
export class History {
  past: Plot[] = []
  future: Plot[] = []
  current: Plot
  constructor(plot: Plot) {
    this.current = plot
  }
  push(p: Plot) {
    this.past.push(this.current)
    if (this.past.length > Math.min(60, Math.floor(12000000 / (p.w * p.d)))) this.past.shift()
    this.current = p
    this.future = []
  }
  undo() {
    if (this.past.length) {
      this.future.push(this.current)
      this.current = this.past.pop()!
    }
  }
  redo() {
    if (this.future.length) {
      this.past.push(this.current)
      this.current = this.future.pop()!
    }
  }
}

type Point = { x: number; z: number }
export function shape(p: Plot, b: Brush, a: Point, end: Point) {
  let changed = false
  if (b.pack === 'Tiles') {
    const single = { ...b, size: 1 }
    for (let z = Math.min(a.z, end.z); z <= Math.max(a.z, end.z); z++)
      for (let x = Math.min(a.x, end.x); x <= Math.max(a.x, end.x); x++)
        if (paint(p, single, x, z)) changed = true
  } else {
    const dx = end.x - a.x,
      dz = end.z - a.z,
      n = Math.max(1, Math.abs(dx), Math.abs(dz))
    for (let i = 0; i <= n; i++)
      if (paint(p, b, Math.round(a.x + (dx * i) / n), Math.round(a.z + (dz * i) / n))) changed = true
  }
  return changed
}
export function panelPaint(p: Plot, x: number, z: number, material: number) {
  const k = z * p.w + x
  if (!p.wall[k]) return false
  const exists = (x: number, z: number) => x >= 0 && z >= 0 && x < p.w && z < p.d && !!p.wall[z * p.w + x]
  const count = (dx: number, dz: number) => {
    let length = 0
    for (const sign of [-1, 1]) for (let i = 1; exists(x + dx * i * sign, z + dz * i * sign); i++) length++
    return length
  }
  const horizontal = count(1, 0) >= count(0, 1)
  const dx = horizontal ? 1 : 0,
    dz = 1 - dx
  let lo = 0,
    hi = 0
  while (exists(x + dz * (lo - 1), z + dx * (lo - 1))) lo--
  while (exists(x + dz * (hi + 1), z + dx * (hi + 1))) hi++
  const cells = new Set<number>()
  for (const sign of [-1, 1])
    for (let i = 0; ; i++) {
      const u = x + dx * i * sign,
        v = z + dz * i * sign
      if (!exists(u, v)) break
      for (let j = lo; j <= hi; j++)
        if (exists(u + dz * j, v + dx * j)) cells.add((v + dx * j) * p.w + u + dz * j)
      if (i && (exists(u + dz * (hi + 1), v + dx * (hi + 1)) || exists(u + dz * (lo - 1), v + dx * (lo - 1))))
        break
    }
  for (const i of cells) p.wall[i] = material + 1
  return true
}
// Derive openings without deleting the original wall. Moving an insert restores it.
export function cutWalls(p: Plot) {
  const inserts = p.items.filter((i) => i.model === 'door' || i.model === 'window')
  if (!inserts.length) return p
  const wall = p.wall.slice(),
    rise = p.rise.slice()
  for (const i of inserts) {
    const [w, d] = footprint(i.model, i.rotation)
    const dx = w < d ? 1 : 0,
      dz = 1 - dx
    for (let x = i.x; x < i.x + w; x++)
      for (let z = i.z; z < i.z + d; z++) {
        for (const sign of [-1, 1])
          for (let n = 0; n < 6; n++) {
            const u = x + sign * n * dx,
              v = z + sign * n * dz
            if (u < 0 || u >= p.w || v < 0 || v >= p.d || !p.wall[v * p.w + u]) break
            wall[v * p.w + u] = rise[v * p.w + u] = 0
          }
      }
  }
  return { ...p, wall, rise }
}
