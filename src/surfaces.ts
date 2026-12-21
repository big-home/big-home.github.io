// Each material uses the same repeatable artwork in the palette and in the scene.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const cache = new Map<string, HTMLCanvasElement>()
export function texture(name: string) {
  if (cache.has(name)) return cache.get(name)!
  const canvas = document.createElement('canvas')
  const n = 512
  canvas.width = canvas.height = n
  const c = canvas.getContext('2d')!
  const rnd = random(472)
  const noise = new Float32Array(256 * 256).map(() => rnd() - 0.5)
  function sample(x: number, y: number, f: number) {
    x *= f / n
    y *= f / n
    const a = Math.floor(x),
      b = Math.floor(y)
    const at = (i: number, j: number) => noise[((i + f) % f) + 256 * ((j + f) % f)]
    const u = x - a,
      v = y - b
    return (
      ((1 - u) * at(a, b) + u * at(a + 1, b)) * (1 - v) + ((1 - u) * at(a, b + 1) + u * at(a + 1, b + 1)) * v
    )
  }
  function cloud(x: number, y: number) {
    return (
      sample(x, y, 4) * 0.62 +
      sample(x, y, 8) * 0.36 +
      sample(x, y, 16) * 0.22 +
      sample(x, y, 32) * 0.14 +
      sample(x, y, 64) * 0.09 +
      sample(x, y, 128) * 0.05
    )
  }
  const pts = Array.from({ length: 1024 }, () => [rnd(), rnd(), rnd()])
  function cells(x: number, y: number, f: number) {
    x *= f / n
    y *= f / n
    let a = 5,
      b = 5,
      id = 0,
      dx = 0,
      dy = 0
    for (let j = Math.floor(y) - 1; j <= Math.floor(y) + 1; j++)
      for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) {
        const q = pts[((i + f) % f) + ((j + f) % f) * f]
        const u = i + 0.1 + 0.8 * q[0] - x,
          v = j + 0.1 + 0.8 * q[1] - y
        const d = u * u + v * v
        if (d < a) {
          b = a
          a = d
          id = q[2]
          dx = u
          dy = v
        } else if (d < b) b = d
      }
    return { gap: Math.sqrt(b) - Math.sqrt(a), id, dx, dy }
  }

  const pixels = c.createImageData(n, n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = (y * n + x) * 4
      const s = cloud(x, y),
        r = rnd() - 0.5,
        fine = sample(x, y, 128)
      let a = 0,
        b = 0,
        d = 0,
        h = 0
      switch (name) {
        case 'Grass':
          a = 103
          b = 153
          d = 69
          h = s * 51 + r * 40 + fine * 44
          break
        case 'Dirt':
          a = 149
          b = 96
          d = 61
          h = s * 76 + r * 44 + fine * 45 + (r > 0.47 ? 50 : 0)
          break
        case 'Gravel':
        case 'Stone':
        case 'Stone path': {
          const f = name === 'Gravel' ? 31 : name === 'Stone' ? 9 : 6
          const { gap, id, dx, dy } = cells(x + 3 * s, y + 5 * cloud(y, x), f)
          const gapSize = gap + fine * 0.045 + r * 0.025
          const bevel = gapSize < 0.055
          const path = name === 'Stone path'
          a = path ? 177 : 143
          b = path ? 166 : 140
          d = path ? 142 : 134
          h = gapSize < 0.029 ? (path ? -102 : -62) : (id - 0.5) * 86 + (dx + dy) * (bevel ? 130 : 20)
          h += r * 24 + fine * 17 + s * 42
          break
        }
        case 'Water': {
          const { gap, id } = cells(x + cloud(x, y) * 47, y + cloud(y, x) * 41, 9)
          h = 50 * Math.exp(-gap * 13) + 80 * Math.exp(-gap * 62) + s * 70 + id * 9
          a = 22
          b = 175
          d = 200
          break
        }
        case 'Ceramic': {
          const line = Math.min(x % 128, y % 128)
          a = 229
          b = 225
          d = 213
          h = line < 3 ? -65 : line < 6 ? 13 : s * 16 + r * 6
          break
        }
        case 'Marble': {
          const w = Math.abs(Math.sin(((x * 2 + y * 2) * Math.PI) / n + s * 6 + sample(x, y, 4) * 7))
          h = -Math.exp(-w * 28) * 74 - Math.exp(-w * 5) * 24 + s * 30 + r * 4
          a = 239
          b = 239
          d = 238
          break
        }
        case 'Granite': {
          const u = fine * 1.5 + r * 0.45 + sample(x, y, 64) * 0.7
          h = s * 32 + r * 44 + (u > 0.5 ? 100 : u > 0.19 ? 43 : u < -0.19 ? -32 : 0)
          a = 76
          b = 77
          d = 80
          break
        }
        case 'Bamboo':
        case 'Wood':
        case 'Oak': {
          const vert = name !== 'Oak'
          const u = vert ? y : x,
            v = vert ? x : y
          const row = Math.floor(v / 32)
          const wave = sample(u, v, 8) * 3 + sample(u, v, 16) * 1.5
          const grain = Math.sin((v + wave) * 1.67) + Math.sin((v + wave * 0.7) * 3)
          h = grain * 5 + s * 23 + r * 9 + (pts[row][0] - 0.5) * 26
          if (name === 'Bamboo') {
            a = 192
            b = 164
            d = 89
            h += Math.sin((v % 32) * 0.098) * 66 - 45 + (u % 128 < 5 ? -36 : 0)
          } else if (vert) {
            a = 163
            b = 106
            d = 65
          } else {
            a = 216
            b = 168
            d = 113
          }
          if (v % 32 < 1 || ((u + row * 127) % 256 < 1.5 && name !== 'Bamboo')) h -= 36
          break
        }
        case 'Brick': {
          const row = Math.floor(y / 57),
            col = Math.floor(((x + row * 64) % 512) / 128)
          a = 174
          b = 84
          d = 60
          h = pts[row * 4 + col][1] * 43 - 22 + s * 40 + r * 24
          if (y % 57 < 6 || (x + row * 64) % 128 < 6) {
            a = 197
            b = 181
            d = 160
            h = s * 10 + r * 20
          }
          break
        }
      }
      pixels.data.set([a + h, b + h, d + h, 255], k)
    }
  c.putImageData(pixels, 0, 0)
  if (name === 'Grass') {
    c.lineWidth = 1.25
    for (let i = 0; i < 58000; i++) {
      const x = rnd() * n,
        y = rnd() * n
      c.strokeStyle = ['#4e711994', '#c8d9608a', '#26491a77', '#e1e68180', '#7bad41a0'][i % 5]
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + rnd() * 6 - 3, y - rnd() * 6)
      c.stroke()
    }
  }
  if (name === 'Dirt' || name === 'Gravel') {
    for (let i = 0; i < (name === 'Dirt' ? 2300 : 5200); i++) {
      const x = rnd() * n,
        y = rnd() * n,
        w = 1 + rnd() ** 3 * (name === 'Dirt' ? 5 : 9),
        v = rnd() * 112 + 80
      const grad = c.createLinearGradient(x - w * 0.7, y - w, x + w * 0.7, y + w)
      grad.addColorStop(0, '#ffffff98')
      grad.addColorStop(0.4, '#ffffff10')
      grad.addColorStop(1, '#00000098')
      c.beginPath()
      c.ellipse(x, y, w, w * (0.52 + rnd() * 0.43), rnd() * 3, 0, Math.PI * 2)
      c.fillStyle = name === 'Dirt' ? 'rgba(123,78,45,.68)' : 'rgb(' + v + ',' + (v - 3) + ',' + (v - 7) + ')'
      c.fill()
      c.fillStyle = grad
      c.fill()
    }
  }
  cache.set(name, canvas)
  return canvas
}

const thumbs = new Map<string, string>()
export function swatch(name: string) {
  if (!thumbs.has(name)) {
    const canvas = document.createElement('canvas')
    canvas.width = 300
    canvas.height = 150
    const c = canvas.getContext('2d')!
    const src = texture(name)
    c.drawImage(src, 0, 106, 512, 256, 0, 0, 300, 150)
    thumbs.set(name, canvas.toDataURL('image/jpeg', 0.94))
  }
  return thumbs.get(name)!
}
