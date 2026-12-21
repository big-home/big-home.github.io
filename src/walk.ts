import * as T from 'three'
import { clamp, cutWalls, footprint, type Plot } from './design.ts'

export class Walk {
  camera = new T.PerspectiveCamera(70, 1, 0.025, 180)
  keys = new Set<string>()
  yaw = 0
  pitch = -0.16
  last = 0
  floor: Plot
  blocked: Uint8Array
  constructor(p: Plot) {
    this.floor = cutWalls(p)
    this.blocked = this.floor.wall.slice()
    for (const item of p.items) {
      if (item.model !== 'window' && (item.model !== 'door' || item.active)) continue
      const [w, d] = footprint(item.model, item.rotation)
      for (let j = item.z; j < item.z + d; j++) this.blocked.fill(1, j * p.w + item.x, j * p.w + item.x + w)
    }
    let best = Infinity
    for (let i = 0; i < this.blocked.length; i++) {
      if (this.blocked[i] || p.ground[i] === 9) continue
      const x = i % p.w,
        z = Math.floor(i / p.w)
      const distance = Math.hypot(x - p.w * 0.46, z - p.d * 0.84)
      if (distance < best) {
        best = distance
        this.camera.position.set((x + 0.5) / 10, p.level[i] / 100 + 1.58, (z + 0.5) / 10)
      }
    }
    if (!isFinite(best)) this.camera.position.set(p.w / 20, 1.58, p.d * 0.08)
    this.look(0, 0)
  }
  look(dx: number, dy: number) {
    this.yaw -= dx * 0.005
    this.pitch = clamp(this.pitch - dy * 0.005, -1.42, 1.42)
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ')
  }
  update(time: number) {
    const dt = Math.min(0.04, (time - this.last) / 1000)
    this.last = time
    const held = (key: string) => Number(this.keys.has(key))
    this.yaw += (held('arrowleft') - held('arrowright')) * dt * 1.8
    this.look(0, 0)
    const side = held('d') - held('a'),
      forward = held('w') - held('s') + held('arrowup') - held('arrowdown')
    const v = new T.Vector3(side, 0, -forward)
      .normalize()
      .applyAxisAngle(new T.Vector3(0, 1, 0), this.yaw)
      .multiplyScalar(dt * 2.15)
    const pos = this.camera.position,
      p = this.floor
    for (const axis of ['x', 'z'] as const) {
      const old = pos[axis]
      pos[axis] += v[axis]
      const x = Math.floor(pos.x * 10),
        z = Math.floor(pos.z * 10),
        i = z * p.w + x
      if (x < 0 || x >= p.w || z < 0 || z >= p.d || this.blocked[i] || p.ground[i] === 9) pos[axis] = old
      else pos.y += (p.level[i] / 100 + 1.58 - pos.y) * Math.min(1, dt * 10)
    }
  }
}
