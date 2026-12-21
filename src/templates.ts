import { blank, footprint, type Plot } from './design.ts'
import { starter } from './starter.ts'

function level(size: number, name: string, upper = false) {
  const p = blank(size, size, name)
  if (upper) {
    p.upper = true
    p.ground.fill(9)
  }
  function slab(x: number, z: number, w: number, d: number, material = 8) {
    for (let j = z; j < z + d; j++) p.ground.fill(material, j * size + x, j * size + x + w)
  }
  function wall(x: number, z: number, w: number, d: number, mat = 5, h = 290) {
    for (let j = z; j < z + d; j++) {
      const start = j * size + x
      p.wall.fill(mat, start, start + w)
      p.rise.fill(h, start, start + w)
    }
  }
  function put(model: string, x: number, z: number, rotation = 0, on?: number) {
    const [w, d] = footprint(model, rotation)
    const id = p.items.length + 1
    p.items.push({ model, id, x: x - Math.floor(w / 2), z: z - Math.floor(d / 2), rotation, on })
    return id
  }
  function work(x: number, z: number, model = 'pc') {
    const desk = put('desk', x, z, 1)
    put(model, x, z, 0, desk)
    put('shell', x, z + 8, 2)
  }
  function sitting(x: number, z: number) {
    const rug = put('mat', x, z)
    put('sofa', x, z - 7, 0, rug)
    put('round', x, z + 6, 0, rug)
    put('lounge', x + 27, z + 6, 3)
    put('floorLamp', x - 26, z - 7)
  }
  function meeting(x: number, z: number) {
    const table = put('long', x, z, 1)
    put('laptop', x, z, 0, table)
    for (const i of [-1, 1]) for (const j of [-7, 0, 7]) put('oak', x + j, z + 9 * i, i === 1 ? 2 : 0)
  }
  function garden() {
    for (let i = 20; i < size - 10; i += 30) {
      put('fence', i, 5)
      put('pine', i, 17)
      for (const side of [15, size - 15]) {
        put(i % 60 === 20 ? 'tree' : 'bush', side, i)
        put('flower', side, i + 8)
      }
    }
  }
  return { p, put, slab, wall, work, sitting, meeting, garden }
}

export function villa() {
  const ground = level(400, 'Courtyard Villa')
  const { p, put, wall, slab } = ground
  ground.garden()
  slab(55, 65, 290, 172)
  slab(55, 237, 188, 24)
  slab(246, 237, 99, 163, 1)
  slab(255, 243, 80, 74, 7)
  put('carport', 295, 280)
  put('sedan', 276, 283)
  put('suv', 314, 283)
  slab(60, 275, 105, 68, 5)
  slab(65, 280, 95, 58, 4)
  put('ladder', 80, 280)
  for (let x = 83; x < 165; x += 18) put('lounger', x, 258, 1)
  for (let z = 266; z < 400; z += 10) slab(194, z, 24, 7, 5)
  for (let z = 274; z < 400; z += 16) for (const x of [183, 228]) put('bush', x, z)
  for (let i = 0; i < 5; i++) put('tree', 47 + i * 34, 375)
  wall(55, 65, 290, 3)
  wall(55, 68, 3, 169)
  wall(342, 68, 3, 169)
  wall(55, 234, 110, 3, 5, 60)
  wall(245, 234, 97, 3, 5, 60)
  for (const x of [88, 133, 224, 300]) put('window', x, 66)
  for (const z of [109, 177]) put('window', 56, z, 1)
  wall(171, 68, 3, 92)
  wall(263, 68, 3, 92)
  wall(266, 157, 37, 3)
  put('door', 287, 158, 1)
  put('stairs', 186, 128)
  put('cabinet', 103, 73)
  put('island', 102, 100)
  for (const x of [92, 102, 112]) put('stool', x, 111)
  put('fridge', 144, 73)
  ground.meeting(114, 142)
  ground.sitting(113, 199)
  ground.sitting(224, 116)
  put('console', 258, 115)
  put('king', 302, 81)
  for (const x of [288, 316]) put('night', x, 75)
  put('wardrobe', 337, 106)
  ground.work(306, 130, 'laptop')
  ground.sitting(294, 198)
  for (const [x, z] of [
    [65, 76],
    [65, 227],
    [161, 84],
    [253, 76],
    [331, 224],
    [195, 74],
    [330, 147],
  ])
    put('plant', x, z)
  const upper = level(400, p.name, true)
  upper.slab(55, 65, 290, 105)
  upper.slab(181, 112, 10, 32, 9)
  upper.wall(55, 65, 290, 3)
  upper.wall(55, 68, 3, 102)
  upper.wall(342, 68, 3, 102)
  upper.wall(55, 167, 290, 2, 4, 65)
  for (const x of [140, 251]) upper.wall(x, 68, 3, 70)
  for (const x of [97, 297]) {
    upper.put('slats', x, 69)
    upper.put('king', x, 82)
    for (const j of [-14, 14]) upper.put('night', x + j, 75)
    upper.work(x, 132, 'laptop')
    upper.put('plant', x + 31, 77)
    upper.put('wardrobe', x - 33, 111, 2)
  }
  upper.sitting(197, 89)
  upper.put('window', 196, 66)
  upper.put('treadmill', 230, 136)
  upper.put('spin', 215, 136)
  p.above = [upper.p]
  return p
}

export function office() {
  const floors: Plot[] = []
  for (let n = 0; n < 3; n++) {
    const f = level(300, 'Studio Office', n > 0)
    const { p, put, slab, wall } = f
    floors.push(p)
    if (!n) {
      f.garden()
      slab(133, 231, 34, 69, 5)
      for (const x of [56, 90, 210, 244]) {
        put('tree', x, 266)
        put('bush', x, 250)
      }
    }
    const back = 42 + n * 12,
      front = 231 - n * 22
    slab(39, back, 222, front - back, n === 1 ? 8 : 5)
    wall(39, back, 222, 3)
    wall(39, back, 3, front - back)
    wall(258, back, 3, front - back)
    wall(39, front - 2, 89, 2, 13, 73)
    wall(172, front - 2, 89, 2, 13, 73)
    for (const x of [65, 106, 147, 188, 229]) put('window', x, back + 1)
    for (const z of [98, 148]) put('window', 40, z, 1)
    if (n < 2) put('stairs', 247, 128)
    if (n) slab(242, 112, 10, 32, 9)
    if (n === 1) put('stairs', 230, 128)
    if (n === 2) slab(225, 112, 10, 32, 9)
    for (const x of [52, 246]) for (const z of [back + 12, front - 15]) put('plant', x, z)
    if (n < 2) {
      for (const x of [71, 94, 117, 164, 187, 210])
        for (const z of [back + 24, back + 57, back + 90]) f.work(x, z, x % 2 ? 'pc' : 'laptop')
      wall(138, back + 3, 2, 87, 10, 133)
      put('display', 254, back + 26)
      const shelf = put('low', 49, 130, 1)
      put('printer', 49, 130, 0, shelf)
      if (!n) {
        f.sitting(89, 192)
        f.sitting(205, 192)
        put('island', 150, 186)
        put('pc', 150, 186, 2, p.items.length)
        put('shell', 150, 177)
      } else {
        f.meeting(95, 183)
        f.meeting(183, 183)
      }
    } else {
      wall(142, back + 3, 2, 76, 12)
      put('window', 143, 109, 1)
      f.meeting(94, 109)
      f.work(183, 88)
      f.sitting(186, 137)
      put('cabinet', 84, back + 8)
      put('dispenser', 119, back + 9)
      put('book', 250, 94)
      put('aquarium', 83, 157)
      put('floorLamp', 211, 90)
    }
  }
  floors[0].above = floors.slice(1)
  return floors[0]
}
export const templates = [
  { label: 'Blank plot', name: 'My home', size: 0, make: () => blank() },
  { label: 'Garden House', name: 'Garden House', size: 200, make: starter },
  { label: 'Courtyard Villa', name: 'Courtyard Villa', size: 400, make: villa },
  { label: 'Studio Office', name: 'Studio Office', size: 300, make: office },
]
