import { blank, footprint } from './design.ts'

// The sample is a regular plot. Every wall, plant and piece of furniture can be edited.
export function starter() {
  const p = blank(200, 200, 'Garden House')
  function area(x: number, z: number, w: number, d: number, t: number, h: number, wall = false) {
    for (let j = z; j < z + d; j++)
      for (let i = x; i < x + w; i++) {
        const k = j * 200 + i
        if (wall) {
          p.wall[k] = t
          p.rise[k] = h
        } else {
          p.ground[k] = t
          p.level[k] = h
        }
      }
  }
  function prop(model: string, x: number, z: number, r = 0, on?: number) {
    const [w, d] = footprint(model, r)
    const id = p.items.length + 1
    p.items.push({ model, id, x: Math.round(x - w / 2), z: Math.round(z - d / 2), rotation: r, on })
    return id
  }
  // Timber terrace, submerged pool and garden path
  area(35, 119, 134, 17, 8, 13)
  area(39, 135, 52, 8, 8, 7)
  area(30, 134, 46, 38, 8, 7)
  area(11, 116, 16, 2, 5, 3)
  area(109, 132, 70, 47, 5, 9)
  area(113, 136, 62, 39, 4, -5)
  for (let i = 0; i < 8; i++) area(80, 144 + i * 7, 18, 5, 5, 3)
  area(26, 31, 141, 93, 8, 32)
  area(80, 124, 18, 5, 5, 25)
  area(80, 129, 18, 4, 5, 19)
  area(80, 133, 18, 4, 5, 12)
  area(80, 137, 18, 4, 5, 6)
  // Structural walls, with openings for the windows
  const wall = (x: number, z: number, w: number, d: number, h = 285) => area(x, z, w, d, 5, h, true)
  wall(26, 31, 63, 3)
  wall(119, 31, 48, 3)
  wall(26, 34, 3, 38)
  wall(26, 102, 3, 22)
  wall(29, 121, 12, 3)
  wall(119, 34, 3, 46)
  wall(119, 80, 3, 15)
  wall(164, 34, 3, 10)
  wall(164, 74, 3, 20)
  wall(122, 92, 16, 3, 103)
  wall(154, 92, 10, 3, 103)
  wall(164, 94, 3, 30, 52)
  wall(132, 121, 32, 3, 52)
  prop('window', 104, 32)
  prop('window', 27, 87, 1)
  prop('window', 165, 59, 3)
  prop('slats', 143, 35)
  prop('art', 29, 52, 1)
  // Kitchen and dining
  prop('cabinet', 58, 38)
  prop('island', 57, 60)
  for (let i = 0; i < 3; i++) prop('stool', 47 + i * 10, 70)
  prop('plant', 86, 40)
  prop('plant', 114, 38)
  const table = prop('long', 97, 57, 0)
  prop('flower', 97, 57, 0, table)
  for (const x of [89, 105]) for (const z of [51, 61]) prop('shell', x, z, x === 89 ? 1 : 3)
  prop('oak', 97, 44)
  prop('oak', 97, 70, 2)
  // Lounge
  const rug = prop('mat', 60, 99)
  prop('sofa', 58, 87, 0, rug)
  prop('round', 61, 102, 0, rug)
  prop('lounge', 82, 107, 3)
  prop('plant', 35, 76)
  prop('plant', 34, 114)
  prop('console', 115, 81)
  // Bedroom
  prop('mat', 143, 55, 1)
  prop('king', 143, 47)
  prop('night', 130, 41)
  prop('night', 156, 41)
  prop('book', 125, 78, 2)
  prop('plant', 158, 84)
  prop('plant', 160, 116)
  prop('lounge', 141, 110, 2)
  prop('round', 152, 107)
  // Outdoor furniture
  prop('lounger', 46, 154)
  prop('lounger', 61, 154)
  prop('parasol', 33, 145)
  prop('ladder', 122, 136)
  for (let i = 0; i < 6; i++) prop('fence', 25 + 30 * i, 5)
  for (let i = 0; i < 3; i++) prop('fence', 6, 21 + 30 * i, 1)
  for (const [x, z] of [
    [21, 22],
    [185, 30],
    [16, 132],
    [185, 111],
    [57, 18],
  ])
    prop('tree', x, z)
  prop('pine', 185, 88)
  prop('bush', 15, 173)
  prop('flower', 23, 180)
  for (const [x, z] of [
    [12, 49],
    [14, 64],
    [12, 80],
    [167, 18],
    [182, 56],
    [190, 66],
    [109, 14],
    [123, 15],
    [139, 14],
    [11, 151],
  ])
    prop('pine', x, z)
  for (const [x, z] of [
    [17, 97],
    [14, 107],
    [20, 145],
    [23, 160],
    [37, 178],
    [48, 179],
    [59, 178],
    [69, 176],
    [181, 117],
    [191, 109],
    [177, 80],
    [184, 75],
    [183, 127],
    [185, 138],
    [186, 147],
    [183, 157],
    [184, 169],
    [176, 185],
    [167, 185],
    [154, 186],
    [116, 185],
    [106, 177],
    [104, 156],
    [75, 137],
    [18, 33],
    [38, 19],
    [73, 17],
    [145, 21],
  ])
    prop('bush', x, z)
  for (const [x, z] of [
    [13, 89],
    [23, 108],
    [26, 151],
    [30, 168],
    [43, 181],
    [53, 182],
    [66, 182],
    [72, 171],
    [179, 114],
    [187, 123],
    [182, 132],
    [181, 144],
    [187, 153],
    [187, 162],
    [178, 177],
    [160, 186],
    [148, 183],
    [110, 182],
    [104, 164],
    [72, 144],
    [21, 40],
  ])
    prop('flower', x, z)
  prop('floorLamp', 82, 85)
  prop('lantern', 75, 151)
  prop('lantern', 102, 145)
  for (const item of p.items) if (['night', 'floorLamp', 'lantern'].includes(item.model)) item.active = true
  return p
}
