import { catalog } from './design.ts'
import { random } from './surfaces.ts'

export type Shape =
  | 'ear'
  | 'rim'
  | 'tyre'
  | 'box'
  | 'soft'
  | 'ball'
  | 'leaf'
  | 'pot'
  | 'disc'
  | 'shade'
  | 'shadow'
export type Part = {
  shape: Shape
  color: string
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  rx: number
  ry: number
  rz: number
}
const made = new Map<string, Part[]>()
const ivory = '#fff6e6',
  white = '#fffdfa',
  coal = '#303336',
  brass = '#bc843f',
  oak = '#bd7948',
  wood = '#89512e',
  light = '#e3af75',
  green = '#71967c'
export function parts(model: string, active = false) {
  const key = model + Number(active)
  if (made.has(key)) return made.get(key)!
  const out: Part[] = []
  const rand = random(116)
  const [tw, td, H] = catalog[model].size
  const W = tw / 10,
    D = td / 10
  const form =
    (shape: Shape) =>
    (
      color: string,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      rx = 0,
      ry = 0,
      rz = 0,
    ) => {
      out.push({ shape, color, x, y, z, w, h, d, rx, ry, rz })
    }
  const box = form('box'),
    soft = form('soft'),
    ball = form('ball'),
    disc = form('disc'),
    leaf = form('leaf')
  const pot = form('pot'),
    shade = form('shade')
  const pair = [-1, 1]
  function legs(w: number, d: number, h: number, c = wood, t = 0.05) {
    for (const i of pair) for (const j of pair) box(c, i * (w / 2 - t), h / 2, j * (d / 2 - t), t, h, t)
  }
  function books(x: number, y: number, z: number) {
    box('#b9653f', x, y + 0.032, z, 0.3, 0.064, 0.22, 0, 0.22)
    box(ivory, x, y + 0.092, z, 0.27, 0.056, 0.21, 0, 0.04)
  }
  function plant(x: number, y: number, z: number, s: number, col = ivory) {
    pot(col, x, y + s * 0.17, z, 0.36 * s, 0.34 * s, 0.36 * s)
    disc('#583721', x, y + s * 0.34, z, 0.3 * s, 0.01, 0.3 * s)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        b = i % 3 === 0 ? 0.7 : 0.4,
        r = s * b * 0.24
      ball(
        ['#397341', '#769944', '#548b50'][i % 3],
        x + r * Math.cos(a),
        y + s * (0.65 - b * 0.11),
        z + r * Math.sin(a),
        s * 0.135,
        s * (0.87 - b * 0.39),
        s * 0.09,
        0,
        -a,
        -b,
      )
    }
  }
  function lamp(x: number, y: number, z: number) {
    disc(brass, x, y + 0.025, z, 0.24, 0.05, 0.24)
    disc(brass, x, y + 0.19, z, 0.038, 0.36, 0.038)
    shade(active ? '#ffe49e' : '#ffebba', x, y + 0.42, z, 0.4, 0.27, 0.4)
  }
  function kitchenPull(x: number, y: number, z: number, w = 0.22) {
    box(coal, x, y, z, w, 0.027, 0.035)
  }

  const metal = '#a4b3be',
    red = '#de4831',
    blue = '#2785b6',
    teal = '#199f96'
  const tube = (c: string, x: number, y: number, u: number, v: number, t: number, z = 0) =>
    disc(c, (x + u) / 2, (y + v) / 2, z, t, Math.hypot(u - x, v - y), t, 0, 0, Math.atan2(x - u, v - y))
  switch (model) {
    case 'laptop':
      soft(metal, 0, 0.014, 0, 0.39, 0.028, 0.28)
      box(coal, 0, 0.03, -0.026, 0.351, 0.008, 0.139)
      box('#778492', 0, 0.03, 0.084, 0.118, 0.006, 0.065)
      soft(coal, 0, 0.136, -0.129, 0.39, 0.224, 0.02, -0.11)
      box('#4274b4', 0, 0.136, -0.117, 0.36, 0.194, 0.005, -0.11)
      break
    case 'pc':
      soft(coal, -0.105, 0.021, -0.086, 0.241, 0.042, 0.148)
      box(metal, -0.105, 0.113, -0.116, 0.05, 0.208, 0.038)
      soft(coal, -0.105, 0.295, -0.122, 0.594, 0.36, 0.046)
      box('#387b97', -0.105, 0.295, -0.096, 0.554, 0.321, 0.008)
      box('#95cfdf', -0.152, 0.32, -0.089, 0.299, 0.188, 0.006)
      soft('#363b46', 0.342, 0.239, -0.048, 0.193, 0.478, 0.387)
      for (const y of [0.144, 0.306]) disc(teal, 0.342, y, 0.15, 0.124, 0.017, 0.124, 1.571)
      soft(coal, -0.13, 0.017, 0.157, 0.415, 0.034, 0.146)
      for (let j = 0; j < 4; j++) box(metal, -0.13, 0.035, 0.107 + j * 0.03, 0.38, 0.004, 0.009)
      ball(coal, 0.159, 0.024, 0.16, 0.07, 0.047, 0.109)
      break
    case 'printer':
      soft('#dedfe4', 0, 0.129, 0, 0.494, 0.258, 0.363)
      soft(coal, 0, 0.269, 0, 0.487, 0.062, 0.353)
      box(coal, 0, 0.102, 0.181, 0.397, 0.073, 0.012)
      box(white, 0, 0.099, 0.183, 0.31, 0.012, 0.089)
      box(teal, 0.135, 0.205, 0.183, 0.114, 0.05, 0.014)
      break
    case 'carport':
      for (const i of pair) for (const j of pair) box(coal, i * 3.61, 1.39, j * 2.96, 0.19, 2.78, 0.19)
      for (const j of pair) box(coal, 0, 2.67, j * 2.96, 7.5, 0.19, 0.21)
      for (let i = -9; i <= 9; i++) box(oak, i * 0.4, 2.77, 0, 0.165, 0.16, 6.4)
      break
    case 'ac':
      soft('#e8e9ed', 0, 2.18, 0, 1, 0.34, 0.29)
      soft(white, 0, 2.23, 0.085, 0.98, 0.21, 0.13)
      box(coal, 0, 2.085, 0.146, 0.88, 0.068, 0.012)
      for (const y of [2.07, 2.097]) box(metal, 0, y, 0.154, 0.86, 0.008, 0.032, -0.28)
      box(teal, 0.35, 2.16, 0.154, 0.075, 0.017, 0.009)
      break
    case 'aquarium':
      for (const y of [0.035, 0.545]) soft(coal, 0, y, 0, 1, 0.07, 0.4)
      box('#4aafbc', 0, 0.29, -0.045, 0.97, 0.46, 0.285)
      box('#a2e8ea', 0, 0.495, 0, 0.965, 0.018, 0.38)
      box('#dcba85', 0, 0.095, 0, 0.97, 0.06, 0.39)
      for (const i of pair) {
        for (let j = -2; j <= 2; j++)
          ball(
            j % 2 ? green : '#42744e',
            i * 0.36 + j * 0.033,
            0.215,
            0.144,
            0.046,
            0.26 - Math.abs(j) * 0.044,
            0.043,
            0,
            0,
            -j * 0.19,
          )
        box(coal, i * 0.48, 0.29, 0.18, 0.022, 0.46, 0.02)
        ball('#ff912b', i * 0.14, 0.31 + i * 0.073, 0.14, 0.17, 0.092, 0.063)
        leaf('#ffba41', i * 0.237, 0.31 + i * 0.073, 0.14, 0.078, 0.092, 0.026)
        ball(coal, i * 0.096, 0.32 + i * 0.073, 0.166, 0.018, 0.018, 0.018)
      }
      for (let j = 0; j < 5; j++)
        ball('#a2eff4', -0.29 + 0.018 * (j % 2), 0.24 + j * 0.056, 0.165, 0.023, 0.023, 0.023)
      break
    case 'pump':
      soft(coal, 0, 0.034, 0, 0.6, 0.068, 0.37)
      disc(blue, -0.09, 0.22, 0, 0.297, 0.39, 0.297, 0, 0, 1.571)
      for (let j = 0; j < 7; j++) disc('#236f92', -0.22 + j * 0.043, 0.22, 0, 0.32, 0.013, 0.32, 0, 0, 1.571)
      disc(teal, 0.155, 0.22, 0, 0.35, 0.17, 0.35, 0, 0, 1.571)
      soft(coal, -0.12, 0.394, 0, 0.195, 0.105, 0.176)
      disc(brass, 0.16, 0.416, 0, 0.1, 0.166, 0.1)
      disc(brass, 0.25, 0.22, 0, 0.122, 0.1, 0.122, 0, 0, 1.571)
      disc(coal, 0.3, 0.22, 0, 0.077, 0.009, 0.077, 0, 0, 1.571)
      break
    case 'robot':
      disc(coal, 0, 0.046, 0, 0.38, 0.078, 0.38)
      disc(white, 0, 0.085, 0, 0.37, 0.023, 0.37)
      disc(red, 0, 0.1, -0.074, 0.109, 0.02, 0.109)
      disc(white, 0, 0.11, -0.074, 0.102, 0.01, 0.102)
      soft(coal, 0, 0.097, 0.072, 0.083, 0.009, 0.03)
      for (const i of pair) box(teal, i * 0.14, 0.009, 0.134, 0.11, 0.01, 0.015, 0, -i * 0.74)
      break
    case 'dispenser':
      soft('#e1e6eb', 0, 0.49, 0, 0.392, 0.98, 0.389)
      soft(coal, 0, 0.692, 0.19, 0.31, 0.32, 0.021)
      box(metal, 0, 0.536, 0.194, 0.32, 0.023, 0.077)
      for (const i of pair) soft(i > 0 ? blue : red, 0.077 * i, 0.777, 0.207, 0.055, 0.088, 0.062)
      disc(blue, 0, 1, 0, 0.155, 0.118, 0.155)
      soft('#69bdea', 0, 1.187, 0, 0.31, 0.346, 0.31)
      for (const y of [1.094, 1.277]) disc('#409ad2', 0, y, 0, 0.326, 0.03, 0.326)
      break
    case 'curtains':
      tube(brass, -1.17, 2.36, 1.17, 2.36, 0.048)
      for (const i of pair) {
        ball(brass, i * 1.154, 2.36, 0, 0.094, 0.094, 0.094)
        for (let j = 0; j < 8; j++) {
          const x = i * (0.45 + j * 0.093)
          disc(brass, x, 2.34, 0, 0.048, 0.125, 0.048)
          soft(j % 2 ? '#56807d' : '#80a9a2', x, 1.17, j % 2 ? 0.046 : -0.022, 0.126, 2.27, 0.13)
          box('#cb9d55', x, 0.14, j % 2 ? 0.113 : 0.045, 0.098, 0.036, 0.01)
        }
      }
      break
    case 'catSit':
    case 'catNap':
    case 'dogStand':
    case 'dogRest': {
      const cat = model.startsWith('cat'),
        sit = model === 'catSit',
        nap = model === 'catNap',
        stand = model === 'dogStand'
      const fur = cat ? (nap ? '#808599' : '#de883b') : stand ? '#cd853c' : '#855039'
      const y = cat ? (sit ? 0.34 : 0.126) : stand ? 0.55 : 0.295,
        z = cat ? 0.108 : 0.295,
        s = cat ? 0.96 : 1.28
      ball(
        fur,
        0,
        cat ? (sit ? 0.179 : 0.105) : stand ? 0.35 : 0.146,
        -0.068,
        cat ? 0.26 : 0.324,
        cat ? (sit ? 0.339 : 0.21) : 0.288,
        cat ? 0.325 : 0.61,
      )
      ball(fur, 0, y, z, 0.224 * s, 0.21 * s, 0.205 * s)
      ball(ivory, 0, y - 0.035 * s, z + 0.085 * s, 0.135 * s, 0.092 * s, 0.11 * s)
      ball(coal, 0, y - 0.015 * s, z + 0.137 * s, 0.045 * s, 0.033 * s, 0.025 * s)
      for (const i of pair) {
        ball(coal, i * 0.052 * s, y + 0.019 * s, z + 0.092 * s, 0.027 * s, nap ? 0.006 : 0.031 * s, 0.022 * s)
        if (cat) form('ear')(fur, i * 0.075, y + 0.087, z - 0.009, 0.107, 0.106, 0.095, 0, 0, -i * 0.24)
        else ball('#5b3826', i * 0.139, y, z - 0.018, 0.103, 0.231, 0.16, 0, 0, i * 0.18)
        if (!cat && !stand) ball(fur, i * 0.087, 0.066, 0.222, 0.105, 0.119, 0.377)
        for (const j of pair) {
          const foot = j > 0 ? (cat ? 0.16 : stand ? 0.155 : 0.357) : cat ? -0.137 : -0.25
          if (stand || sit)
            ball(fur, i * 0.088, stand ? 0.177 : 0.111, foot, 0.089, stand ? 0.35 : 0.211, 0.096)
          ball(ivory, i * 0.087, 0.039, foot, 0.099, 0.076, stand ? 0.141 : 0.168)
        }
      }
      if (cat) ball(fur, 0.125, 0.062, -0.032, 0.07, 0.082, 0.437, 0, 0.12)
      else ball(fur, 0, stand ? 0.446 : 0.114, -0.389, 0.081, 0.086, 0.263, stand ? 0.95 : 0.1)
      break
    }
    case 'bicycle':
    case 'motorcycle':
    case 'spin': {
      const moto = model === 'motorcycle',
        spin = model === 'spin'
      const c = moto ? red : spin ? coal : teal
      const l = moto ? 0.695 : spin ? 0.34 : 0.545
      const r = moto ? 0.338 : spin ? 0.24 : 0.335
      for (const i of pair) {
        const x = l * i
        if (spin) {
          disc(coal, x, 0.046, 0, 0.074, 0.58, 0.074, 1.571)
          if (i === 1) {
            disc(red, x, 0.28, 0, 0.474, 0.087, 0.474, 1.571)
            disc(metal, x, 0.28, 0, 0.37, 0.099, 0.37, 1.571)
          }
          tube(coal, x, 0.06, 0, 0.37, 0.063)
          continue
        }
        form(moto ? 'tyre' : 'rim')(coal, x, r, 0, 2 * r, 2 * r, moto ? 1.19 : 0.7)
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 8,
            u = r * 0.92 * Math.cos(a),
            v = r * 0.92 * Math.sin(a)
          tube(metal, x - u, r - v, x + u, r + v, moto ? 0.025 : 0.008)
        }
        disc(metal, x, r, 0, moto ? 0.27 : 0.08, moto ? 0.155 : 0.103, moto ? 0.27 : 0.08, 1.571)
      }
      tube(c, -l, r, -0.15, 0.79, 0.046)
      tube(c, -l, r, 0, 0.322, 0.043)
      tube(c, 0, 0.322, -0.223, 0.953, 0.052)
      tube(c, -0.165, 0.778, l * 0.65, 0.824, 0.055)
      tube(c, 0, 0.322, l * 0.65, 0.824, 0.06)
      tube(metal, l, r, l * 0.56, 1.042, 0.055)
      disc(coal, l * 0.56, 1.047, 0, 0.041, spin ? 0.54 : 0.59, 0.041, 1.571)
      soft(coal, -0.222, 0.932, 0, 0.297, 0.081, 0.177)
      disc(coal, 0, 0.323, 0, 0.184, 0.111, 0.184, 1.571)
      for (const i of pair) box(coal, 0.11 * i, 0.323, 0.167 * i, 0.11, 0.035, 0.111)
      if (moto) {
        soft(red, 0.162, 0.819, 0, 0.552, 0.253, 0.427)
        soft(coal, -0.355, 0.848, 0, 0.589, 0.123, 0.338)
        soft('#51535a', 0, 0.494, 0, 0.457, 0.327, 0.385)
        soft(red, -0.597, 0.775, 0, 0.381, 0.141, 0.325)
        disc(metal, -0.359, 0.345, 0.237, 0.115, 0.704, 0.115, 0, 0, 1.42)
        disc('#fff2bc', 0.557, 0.914, 0, 0.184, 0.104, 0.184, 0, 0, 1.57)
        for (const i of pair) ball(coal, 0.371, 1.134, i * 0.303, 0.064, 0.092, 0.124)
      }
      break
    }
    case 'treadmill':
      soft(coal, 0, 0.115, 0, 0.87, 0.181, 1.78)
      box('#606773', 0, 0.206, 0.06, 0.695, 0.018, 1.49)
      for (const i of pair) {
        box(metal, i * 0.4, 0.224, 0, 0.071, 0.044, 1.644)
        box(coal, i * 0.382, 0.68, -0.548, 0.068, 1.12, 0.092, -0.19)
        soft(red, i * 0.382, 1.044, -0.41, 0.082, 0.078, 0.513)
      }
      soft(coal, 0, 1.183, -0.676, 0.85, 0.125, 0.413, 0.492)
      box(blue, 0, 1.25, -0.636, 0.344, 0.014, 0.196, 0.492)
      break
    case 'bench':
      soft('#434959', 0, 0.438, 0, 0.383, 0.12, 1.37)
      for (const i of pair) {
        box(metal, 0, 0.217, i * 0.485, 0.107, 0.434, 0.09)
        box(coal, 0, 0.046, i * 0.485, 1.071, 0.092, 0.128)
        box(metal, i * 0.465, 0.569, -0.477, 0.079, 1.121, 0.079)
        for (let j = 0; j < 2; j++)
          disc(
            j ? red : coal,
            i * (0.695 + j * 0.083),
            1.006,
            -0.477,
            0.34 - j * 0.049,
            0.078,
            0.34 - j * 0.049,
            0,
            0,
            1.571,
          )
      }
      tube(metal, -0.895, 1.006, 0.895, 1.006, 0.047, -0.477)
      break
    case 'weights':
      for (const i of pair) {
        box(coal, i * 0.56, 0.397, 0, 0.068, 0.793, 0.092)
        box(coal, i * 0.56, 0.04, 0, 0.088, 0.08, 0.49)
      }
      for (let j = 0; j < 3; j++) {
        const y = 0.154 + 0.286 * j
        box(metal, 0, y, 0, 1.13, 0.04, 0.391)
        for (let k = -2; k <= 2; k++) {
          disc(metal, k * 0.209, y + 0.108, 0, 0.043, 0.374, 0.043, 1.571)
          for (const i of pair)
            disc([coal, teal, red][j], k * 0.209, y + 0.108, i * 0.136, 0.179, 0.091, 0.179, 1.571)
        }
      }
      break
    case 'oak':
    case 'shell':
    case 'padded': {
      const c = model === 'oak' ? oak : model === 'shell' ? ivory : '#bb613d'
      const leg = model === 'oak' ? wood : model === 'shell' ? light : coal
      for (const i of pair)
        for (const j of pair) box(leg, i * 0.156, 0.22, j * 0.149, 0.035, 0.44, 0.035, j * 0.1, 0, -i * 0.097)
      soft(c, 0, 0.457, 0, 0.395, 0.083, 0.4)
      if (model === 'oak') {
        for (let j = -2; j <= 2; j++) box(wood, j * 0.086, 0.646, -0.169, 0.028, 0.35, 0.034, -0.08)
        soft(oak, 0, 0.795, -0.17, 0.397, 0.125, 0.061)
      } else {
        soft(c, 0, 0.612, -0.159, 0.4, H - 0.4, 0.09, -0.115)
        for (const i of pair) soft(c, i * 0.17, 0.54, -0.07, 0.06, 0.2, 0.24, 0.25)
      }
      break
    }
    case 'coffee':
    case 'oval':
    case 'desk':
    case 'dining':
    case 'long': {
      if (model === 'oval') {
        disc('#e7b087', 0, H - 0.035, 0, W, 0.07, D)
        for (const i of pair) disc(wood, 0, 0.205, i * D * 0.24, 0.148, 0.41, 0.148)
      } else {
        legs(W - 0.045, D - 0.045, H - 0.06, model === 'long' ? wood : coal, 0.055)
        soft(model === 'desk' ? ivory : model === 'long' ? oak : light, 0, H - 0.043, 0, W, 0.086, D)
        if (model === 'coffee') box(oak, 0, 0.12, 0, W * 0.84, 0.04, D * 0.91)
        if (model === 'desk') soft(oak, 0, 0.62, -0.35, 0.64, 0.15, 0.38)
        if (model === 'long') for (let i = -2; i <= 2; i++) box(wood, 0.17 * i, H, 0, 0.008, 0.002, D - 0.04)
      }
      break
    }
    case 'low':
    case 'book':
    case 'display': {
      const c = model === 'low' ? oak : model === 'book' ? light : coal
      const count = model === 'low' ? 2 : 5
      for (const i of pair) box(c, 0, H * 0.5, i * (D / 2 - 0.026), W, H, 0.052)
      box(c, W / 2 - 0.02, H / 2, 0, 0.04, H, D)
      for (let i = 0; i <= count; i++) {
        box(c, 0, 0.04 + (i * (H - 0.07)) / count, 0, W, 0.06, D)
        if (i !== count)
          for (let j = 0; j < Math.round(D * 10); j++) {
            const h = 0.19 + rand() * 0.145
            if (rand() < 0.74)
              box(
                ['#cc6843', ivory, '#56888d', wood][j % 4],
                -0.045,
                0.07 + (i * (H - 0.07)) / count + h / 2,
                j * 0.083 - D * 0.43,
                0.255,
                h,
                0.076,
              )
          }
      }
      break
    }
    case 'single':
    case 'double':
    case 'king': {
      const blanket = model === 'king' ? '#699d90' : model === 'single' ? '#e5a55e' : '#849fb8'
      soft(wood, 0, 0.17, 0, W, 0.3, D)
      soft(model === 'king' ? '#bf8157' : oak, 0, 0.535, -0.921, W, 0.97, 0.155)
      soft(ivory, 0, 0.395, 0.05, W - 0.04, 0.274, 1.835)
      soft(white, 0, 0.535, 0.243, W + 0.02, 0.19, 1.28)
      soft(blanket, 0, 0.609, 0.53, W + 0.047, 0.14, 0.89)
      soft(blanket, 0, 0.687, 0.214, W + 0.052, 0.091, 0.24)
      soft(ivory, 0, 0.643, -0.253, W + 0.036, 0.085, 0.25)
      for (const i of pair) {
        soft(white, i * W * 0.238, 0.645, -0.636, W * 0.45, 0.226, 0.405, 0.19)
        soft(
          model === 'king' ? '#b3cabc' : '#ffd490',
          i * W * 0.194,
          0.736,
          -0.439,
          W * 0.317,
          0.231,
          0.244,
          0.19,
        )
      }
      break
    }
    case 'tv': {
      box(coal, 0, 0.24, 0, 0.058, 0.38, 0.6)
      box('#263246', -0.031, 0.24, 0, 0.007, 0.342, 0.565)
      for (const i of pair) box(coal, 0, 0.025, 0.195 * i, 0.1, 0.05, 0.036)
      break
    }
    case 'fridge':
      soft('#aab3b5', 0.025, 0.93, 0, 0.45, 1.86, 0.6)
      for (const [y, h] of [
        [0.279, 0.548],
        [1.211, 1.29],
      ]) {
        soft('#e1e3df', -0.198, y, 0, 0.089, h, 0.596)
        box(coal, -0.247, y, 0.206, 0.025, 0.36, 0.036)
      }
      break
    case 'washer':
      soft(white, 0, 0.44, 0, 0.6, 0.88, 0.6)
      disc('#a9acb0', 0, 0.387, 0.308, 0.461, 0.04, 0.461, 1.571)
      disc('#374258', 0, 0.387, 0.33, 0.374, 0.04, 0.374, 1.571)
      disc('#bcc1c2', 0, 0.762, 0.309, 0.094, 0.035, 0.094, 1.571)
      box(coal, 0.166, 0.76, 0.303, 0.16, 0.068, 0.024)
      break
    case 'stove':
      box('#b9bab9', 0, 0.45, 0, W, H, D)
      box(coal, 0, 0.89, 0, 0.405, 0.025, 0.803)
      box(coal, -0.201, 0.405, 0, 0.01, 0.552, 0.69)
      for (let i = -1; i < 3; i++) {
        disc(coal, -0.217, 0.785, (i - 0.5) * 0.175, 0.062, 0.04, 0.062, 0, 0, 1.57)
        disc('#777779', i % 2 ? 0.094 : -0.094, 0.914, i > 0 ? 0.176 : -0.176, 0.155, 0.028, 0.155)
      }
      break
    case 'stairs':
      for (let i = 0; i < 16; i++) {
        const z = 1.5 - i * 0.2,
          y = ((i + 1) * 2.5) / 16
        box(wood, 0, y - 0.13, z, 0.94, 0.22, 0.2)
        box(light, 0, y - 0.025, z, 1, 0.05, 0.21)
        if (i % 3 === 0) box(coal, -0.46, y + 0.4, z, 0.035, 0.8, 0.035)
      }
      box(oak, -0.46, 2.13, 0, 0.065, 0.065, 3.89, 0.663)
      break
    case 'floorLamp':
    case 'tableLamp':
    case 'lantern': {
      const garden = model === 'lantern'
      disc(coal, 0, 0.024, 0, W * 0.78, 0.048, W * 0.78)
      disc(garden ? coal : brass, 0, H * 0.42, 0, W * 0.09, H * 0.82, W * 0.09)
      const shadeColor = active ? '#ffe49e' : '#978c80'
      if (garden) {
        soft(shadeColor, 0, 0.64, 0, 0.25, 0.32, 0.25)
        for (const i of pair) for (const j of pair) box(coal, i * 0.129, 0.64, j * 0.129, 0.023, 0.35, 0.023)
        for (const y of [0.46, 0.82]) soft(coal, 0, y, 0, 0.345, 0.06, 0.345)
      } else shade(shadeColor, 0, H - W * 0.38, 0, W, W * 0.76, W)
      break
    }
    case 'door':
      if (active) {
        for (const i of pair) box(wood, 0, 1.05, i * 0.284, 0.095, 2.1, 0.032)
        box(wood, 0, 2.073, 0, 0.1, 0.054, 0.6)
        soft(oak, 0.274, 1.02, -0.265, 0.548, 2.04, 0.073)
        for (const i of pair) ball(brass, 0.47, 1, -0.265 + i * 0.069, 0.061, 0.061, 0.061)
        break
      }
      box(wood, 0, 1.05, 0, 0.095, 2.1, 0.6)
      box(oak, 0, 1.02, 0, 0.101, 2.04, 0.518)
      for (const i of pair) {
        box('#ae6e41', 0, 1.02 + i * 0.49, 0, 0.109, 0.84, 0.41)
        ball(brass, i * 0.078, 1, 0.197, 0.065, 0.065, 0.065)
      }
      break
    case 'sedan':
    case 'compact':
    case 'suv': {
      const suv = model === 'suv',
        compact = model === 'compact'
      const c = compact ? '#efae35' : suv ? '#59839a' : '#cb443c'
      soft('#292d31', 0, 0.432, 0, W * 0.95, 0.344, D * 0.96)
      soft(c, 0, 0.682, 0, W, 0.688, D)
      soft('#3b4a57', 0, H - 0.44, -0.192, W * 0.9, 0.82, D * 0.61)
      soft(c, 0, H - 0.08, -0.238, W * 0.834, 0.16, D * 0.489)
      for (const i of pair) {
        box(c, i * W * 0.444, H - 0.386, -0.14, 0.055, 0.514, 0.098)
        soft(c, i * W * 0.49, H - 0.584, D * 0.179, 0.209, 0.121, 0.184)
        for (const j of pair) {
          disc('#2c2c2c', i * (W / 2 - 0.09), 0.354, D * 0.314 * j, 0.708, 0.24, 0.708, 0, 0, 1.57)
          disc('#d1d2d2', i * (W / 2 + 0.04), 0.354, D * 0.314 * j, 0.419, 0.039, 0.419, 0, 0, 1.57)
          disc('#646569', i * (W / 2 + 0.064), 0.354, D * 0.314 * j, 0.215, 0.039, 0.215, 0, 0, 1.57)
        }
        soft('#fff6bf', i * W * 0.32, 0.763, D / 2, 0.364, 0.165, 0.041)
        soft('#ac2624', i * W * 0.32, 0.763, -D / 2, 0.364, 0.165, 0.041)
        if (suv) box(coal, i * 0.604, H, -0.2, 0.087, 0.06, 1.89)
      }
      box(coal, 0, 0.556, D / 2, 0.742, 0.174, 0.037)
      break
    }
    case 'sofa': {
      const linen = '#efdfbe'
      legs(3.56, 0.948, 0.21, wood, 0.09)
      soft('#d5c29f', 0, 0.306, 0, 3.78, 0.39, 1.1)
      soft(linen, 0, 0.643, -0.39, 3.78, 0.68, 0.357)
      for (const i of pair) soft(linen, i * 1.76, 0.543, 0.019, 0.28, 0.615, 1.115)
      for (let i = -1; i <= 1; i++) {
        if (i === -1) soft('#d5c29f', -1.065, 0.3, 0.67, 1.09, 0.399, 1.04)
        soft(ivory, i * 1.068, 0.552, i === -1 ? 0.48 : 0.126, 1.059, 0.207, i === -1 ? 1.472 : 0.751)
        soft(linen, i * 1.068, 0.813, -0.209, 1.078, 0.589, 0.294, -0.164)
      }
      for (const [x, c, a] of [
        [-1.352, green, 0.23],
        [-0.93, '#e6a04a', -0.22],
        [1.329, '#bc6235', -0.27],
        [0.908, '#819878', 0.19],
      ] as const)
        soft(c, x, 0.862, 0.038, 0.502, 0.518, 0.22, -0.25, -a, a)
      break
    }
    case 'lounge':
      legs(0.844, 0.876, 0.36, wood, 0.072)
      soft('#ca6939', 0, 0.47, 0, 0.97, 0.328, 0.942)
      soft('#db7642', 0, 0.635, -0.366, 0.964, 0.65, 0.233, -0.12)
      for (const i of pair) soft('#c76734', i * 0.43, 0.614, 0, 0.154, 0.328, 0.881)
      soft('#fce4b9', 0, 0.753, -0.146, 0.485, 0.367, 0.145, -0.29)
      break
    case 'round':
      disc(wood, 0, 0.196, 0, 0.703, 0.395, 0.703)
      disc(light, 0, 0.398, 0, 1.3, 0.083, 1.3)
      books(0.17, 0.44, 0)
      plant(-0.246, 0.436, -0.1, 0.386)
      break
    case 'mat':
      box('#eee2c8', 0, 0.018, 0, W, 0.035, D)
      for (const j of pair) {
        for (const k of [0, 0.09, 0.156])
          box('#ba986b', 0, 0.036, j * (D * 0.5 - 0.1 - k), W, 0.005, k === 0 ? 0.04 : 0.021)
        for (const k of [0, 0.072]) box('#ccab82', j * (W * 0.5 - 0.1 - k), 0.036, 0, 0.03, 0.005, D)
      }
      for (let i = -4; i <= 4; i++)
        for (let j = -2; j <= 2; j++) box('#dfcaa7', i * 0.42, 0.036, j * 0.44, 0.087, 0.003, 0.087, 0, 0.785)
      break
    case 'console':
      box(wood, 0, 0.31, 0, 0.55, 0.52, 2.38)
      for (let i = -1; i <= 1; i++) box(light, -0.28, 0.321, i * 0.788, 0.056, 0.419, 0.768)
      box(coal, 0, 1.102, 0, 0.1, 0.88, 1.569)
      box('#293346', -0.053, 1.102, 0, 0.012, 0.797, 1.507)
      for (const i of pair) box(coal, 0, 0.621, i * 0.56, 0.302, 0.104, 0.081)
      plant(0, 0.56, 0.982, 0.46)
      break
    case 'night':
      soft(wood, 0, 0.26, 0, 0.6, 0.513, 0.579)
      box(light, 0, 0.31, 0.292, 0.551, 0.291, 0.046)
      lamp(0, 0.518, 0)
      break
    case 'wardrobe':
      box(wood, 0, H / 2, 0, W, H, D)
      for (let i = -2; i <= 2; i++) {
        box(i === 0 ? '#b4ccca' : light, -0.305, H / 2, i * 0.5, 0.028, H - 0.085, 0.49)
        box(brass, -0.33, 1.15, i * 0.5 + 0.18, 0.035, 0.381, 0.028)
      }
      break
    case 'cabinet':
    case 'island': {
      const island = model === 'island',
        num = island ? 5 : 9
      box(wood, 0, 0.46, 0, W - 0.129, 0.92, D - 0.153)
      box('#f7f2e6', 0, 0.914, 0, W, 0.092, D)
      for (let i = 0; i < num; i++) {
        const x = (W - 0.16) * ((i + 0.5) / num - 0.5)
        box(island ? oak : '#9aad9c', x, 0.481, D / 2 - 0.065, (W - 0.16) / num - 0.012, 0.754, 0.074)
        kitchenPull(x, 0.731, D / 2 - 0.013)
        if (!island && i !== 4 && i !== 5) {
          box(light, x, 1.928, -0.129, (W - 0.16) / num - 0.019, 0.834, 0.44)
          kitchenPull(x, 1.6, 0.1, 0.178)
        }
      }
      if (!island) {
        box('#57585a', 0.3, 2.093, -0.054, 0.714, 0.53, 0.49)
        box(coal, 0.3, 1.802, -0.018, 1.167, 0.123, 0.564)
        box(coal, 0.3, 0.969, 0, 1.02, 0.029, 0.579)
        for (const i of pair)
          for (const j of pair) disc('#767976', 0.3 + i * 0.23, 0.996, j * 0.146, 0.206, 0.024, 0.206)
        plant(-2.242, 0.965, 0, 0.666)
        books(1.866, 0.967, 0)
      } else {
        box('#969ea2', -0.548, 0.965, 0, 0.77, 0.018, 0.48)
        box('#626a68', -0.548, 0.976, 0, 0.696, 0.018, 0.4)
        disc(coal, -0.548, 1.13, -0.264, 0.034, 0.33, 0.034)
        box(coal, -0.548, 1.293, -0.172, 0.034, 0.036, 0.217)
        plant(0.986, 0.96, 0, 0.526)
      }
      break
    }
    case 'stool':
      legs(0.357, 0.357, 0.64, coal, 0.035)
      disc(oak, 0, 0.649, 0, 0.409, 0.069, 0.409)
      break
    case 'plant':
      plant(0, 0, 0, 1.43, '#ca7147')
      break
    case 'tree':
    case 'pine': {
      const pine = model === 'pine'
      disc('#754629', 0, 0.978, 0, 0.249, 1.955, 0.249)
      for (const i of pair) disc(wood, i * 0.22, 1.618, 0, 0.125, 1.186, 0.125, 0, 0, -i * 0.482)
      if (pine) {
        leaf('#417748', 0, 1.868, 0, 1.305, 3.365, 1.264)
        leaf('#579046', 0, 2.376, 0, 1.026, 2.586, 1.06)
      } else {
        const colors = ['#4f8538', '#6c983d', '#90b749', '#6b9b38', '#51823a', '#7eaa45']
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4,
            r = i < 7 ? 0.969 : 0.49,
            s = i < 7 ? 1.75 : 1.89
          leaf(
            colors[i % 6],
            r * Math.sin(a),
            i < 7 ? 2.41 + rand() * 0.697 : 3.389 + rand() * 0.199,
            r * Math.cos(a),
            s,
            s * 1.088,
            s,
            rand(),
            a,
          )
        }
      }
      break
    }
    case 'bush':
    case 'flower': {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.399,
          s = 0.48 + rand() * 0.29,
          r = 0.313
        leaf(
          ['#417538', '#568935', '#799f36'][i % 3],
          r * Math.cos(a),
          H * (0.266 + rand() * 0.24),
          r * Math.sin(a),
          s,
          H * s,
          s,
          0,
          a,
        )
        if (model === 'flower')
          leaf(
            i % 2 ? '#ffbb39' : '#fff1d9',
            r * Math.cos(a),
            0.39 + rand() * 0.11,
            r * Math.sin(a),
            0.22,
            0.218,
            0.216,
          )
      }
      break
    }
    case 'lounger':
      legs(0.76, 1.85, 0.29, wood, 0.076)
      soft(oak, 0, 0.29, 0, 0.8, 0.138, 2)
      soft(ivory, 0, 0.413, 0.349, 0.757, 0.157, 1.341)
      soft(ivory, 0, 0.596, -0.613, 0.757, 0.157, 0.735, 0.535)
      soft('#e8b360', 0, 0.48, 0.51, 0.776, 0.031, 0.429)
      break
    case 'parasol':
      disc(coal, 0, 0.074, 0, 0.446, 0.148, 0.446)
      disc(wood, 0, 1.26, 0, 0.054, 2.52, 0.054)
      shade('#ffedc6', 0, 2.326, 0, 2.479, 0.423, 2.479)
      disc(oak, 0, 2.541, 0, 0.119, 0.122, 0.119)
      break
    case 'ladder':
      for (const i of pair) {
        for (const j of pair) disc('#bec9d1', i * 0.366, 0.174, j * 0.227, 0.055, 0.851, 0.055)
        disc('#bec9d1', i * 0.366, 0.592, 0, 0.055, 0.501, 0.055, 1.571)
      }
      for (const j of pair) box('#a9b8bb', 0, 0.105 + j * 0.169, 0.228, 0.759, 0.054, 0.109)
      break
    case 'fence':
      for (const i of pair) box(wood, i * 1.437, 0.734, 0, 0.115, 1.468, 0.147)
      for (let i = 0; i < 7; i++) box(i % 2 ? oak : '#ae6a3b', 0, 0.176 + i * 0.194, 0, 3, 0.159, 0.095)
      break
    case 'window':
      for (let i = -1; i <= 1; i++) {
        if (active && i === 0) continue
        box('#a7cbd1', i, 1.46, 0, 1, 2.564, 0.042)
        box('#c5dfe1', i, 1.901, 0.026, 1, 1.503, 0.005)
      }
      for (let i = 0; i < 4; i++) box(coal, i - 1.5, 1.4, 0, 0.09, 2.8, 0.139)
      for (const y of [0.078, 2.23, 2.722]) box(coal, 0, y, 0, 3, 0.095, 0.13)
      box(white, 0, 2.808, 0, 3, 0.092, 0.2)
      break
    case 'slats':
      box(wood, 0, 1.417, 0, 2.4, 2.834, 0.1)
      for (let i = 0; i < 17; i++) box(light, i * 0.142 - 1.14, 1.417, 0.071, 0.094, 2.83, 0.088)
      break
    case 'art':
      box(wood, 0, 1.545, 0, 1.39, 1.233, 0.081)
      box('#f9ead6', 0, 1.545, 0.043, 1.314, 1.16, 0.011)
      disc('#d17842', 0.196, 1.725, 0.056, 0.579, 0.011, 0.579, 1.571)
      ball('#809d8b', -0.19, 1.359, 0.068, 0.824, 0.5, 0.013, 0, 0, -0.3)
      break
  }
  made.set(key, out)
  return out
}
