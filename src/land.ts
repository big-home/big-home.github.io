import * as T from 'three'
import { tiles, walls, finishes, type Plot } from './design.ts'
import { texture } from './surfaces'

const surfaces = [...tiles, 'Oak', 'Void']
const wallFinishes = [...walls, 'Plaster', ...Object.keys(finishes)]
const scales: Record<string, number> = {
  Grass: 3.5,
  Gravel: 1.4,
  Dirt: 1.8,
  'Stone path': 1.8,
  Water: 3,
  Ceramic: 2,
  Marble: 2,
  Granite: 1,
  Oak: 3,
  Wood: 2,
  Bamboo: 1.5,
  Brick: 1.2,
  Stone: 2,
}
export const lines = { value: 1 },
  detail = { value: 0 }

export function surface(name: string, grid: boolean) {
  if (Object.hasOwn(finishes, name))
    return new T.MeshLambertMaterial({ color: finishes[name as keyof typeof finishes] })
  if (name === 'Void') return new T.MeshLambertMaterial({ visible: false })
  const mat = new T.MeshLambertMaterial({ color: name === 'Plaster' ? '#fffcf2' : '#ffffff' })
  if (name !== 'Plaster') {
    const map = new T.CanvasTexture(texture(name))
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
    mat.map = map
  }
  if (grid) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.lines = lines
      shader.uniforms.detail = detail
      shader.uniforms.strength = { value: name === 'Grass' ? 0.32 : 0 }
      shader.vertexShader =
        'varying vec3 world;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nworld = vec3(position.x,normal.y,position.z);',
        )
      shader.fragmentShader =
        `
        uniform float lines;
        uniform float detail;
        uniform float strength;
        varying vec3 world;
        float gridline(vec2 p) {
          vec2 aa = max(fwidth(p),vec2(.0001));
          vec2 uv = abs(fract(p - .5) - .5) / aa;
          return 1. - smoothstep(0.0, .94, min(uv.x,uv.y));
        }
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        if(lines>.0 && world.y>.5) {
          float minor=detail*gridline(world.xz*10.);
          float major=gridline(world.xz);
          outgoingLight=mix(outgoingLight,vec3(.042,.056,.041),max(minor*.39,major*(strength+detail*.38)));
        }
        #include <opaque_fragment>
      `,
        )
    }
  }
  return mat
}

class Faces {
  points: number[] = []
  uv: number[] = []
  normals: number[] = []
  indices: number[] = []
  s: number
  constructor(name: string) {
    this.s = scales[name] || 1
  }
  quad(x: number, y: number, z: number, u: number, v: number, w: number, dir: number) {
    const j = this.points.length / 3
    const s = this.s
    if (dir === 0) {
      this.points.push(x, y, z, x, y, w, u, y, w, u, y, z)
      this.uv.push(x / s, z / s, x / s, w / s, u / s, w / s, u / s, z / s)
      for (let i = 0; i < 4; i++) this.normals.push(0, 1, 0)
    } else {
      const onX = Math.abs(dir) === 1
      this.points.push(x, y, z, x, v, z, u, v, w, u, y, w)
      const a = onX ? z : x,
        b = onX ? w : u
      this.uv.push(a / s, y / s, a / s, v / s, b / s, v / s, b / s, y / s)
      for (let i = 0; i < 4; i++) this.normals.push(onX ? dir : 0, 0, onX ? 0 : dir / 2)
    }
    if (dir === -1 || dir === 2) this.indices.push(j, j + 2, j + 1, j + 2, j, j + 3)
    else this.indices.push(j, j + 1, j + 2, j + 2, j + 3, j)
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.indices)
    return g
  }
}

// Coalesce equal neighbouring tile tops. Only exposed vertical faces need geometry.
export function terrain(
  p: Plot,
  wall: boolean,
  floor: number,
  getMaterial: (s: string, grid: boolean) => T.Material,
) {
  const names = wall ? wallFinishes : surfaces
  const map = wall ? p.wall : p.ground
  const batches = names.map((name) => new Faces(name))
  const visited = new Uint8Array(p.w * p.d)
  const height = (i: number) => (p.level[i] + (wall ? p.rise[i] : 0)) * 0.01
  for (let z = 0; z < p.d; z++)
    for (let x = 0; x < p.w; x++) {
      const k = z * p.w + x
      if (wall && !map[k]) continue
      const h = height(k),
        a = map[k] - (wall ? 1 : 0),
        batch = batches[a]
      const X = x * 0.1,
        Z = z * 0.1
      if (!visited[k]) {
        const match = (i: number) => !visited[i] && map[i] === map[k] && height(i) === h
        let u = x + 1,
          v = z + 1
        while (u < p.w && match(z * p.w + u)) u++
        scan: while (v < p.d) {
          for (let i = x; i < u; i++) if (!match(v * p.w + i)) break scan
          v++
        }
        for (let j = z; j < v; j++) visited.fill(1, j * p.w + x, j * p.w + u)
        batch.quad(X, h, Z, u * 0.1, h, v * 0.1, 0)
      }
      const low = wall ? p.level[k] * 0.01 : floor
      const below = (m: number) => (wall && !p.wall[m] ? low : Math.max(low, height(m)))
      const l = x ? below(k - 1) : low,
        r = x < p.w - 1 ? below(k + 1) : low
      const b = z ? below(k - p.w) : low,
        f = z < p.d - 1 ? below(k + p.w) : low
      if (h > l) batch.quad(X, l, Z, X, h, Z + 0.1, -1)
      if (h > r) batch.quad(X + 0.1, r, Z, X + 0.1, h, Z + 0.1, 1)
      if (h > b) batch.quad(X, b, Z, X + 0.1, h, Z, -2)
      if (h > f) batch.quad(X, f, Z + 0.1, X + 0.1, h, Z + 0.1, 2)
    }
  const result: T.Mesh[] = []
  batches.forEach((batch, i) => {
    if (!batch.points.length) return
    const mesh = new T.Mesh(batch.build(), getMaterial(names[i], !wall))
    mesh.visible = names[i] !== 'Void'
    mesh.receiveShadow = mesh.castShadow = mesh.visible
    result.push(mesh)
  })
  return result
}
