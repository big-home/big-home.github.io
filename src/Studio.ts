import { Walk } from './walk'
import { cutWalls, shape, panelPaint, isLamp } from './design.ts'
import { storeyHeight } from './design.ts'
import * as T from 'three'
import {
  anchor,
  base,
  catalog,
  clamp,
  clone,
  detach,
  footprint,
  paint,
  place,
  rotate,
  under,
  type Plot,
  type Brush,
  type Item,
} from './design.ts'
import { lines, detail, surface, terrain } from './land'
import { furniture, icon, shadowTexture } from './furniture'

export const presets = ['Top', 'Front', 'Right', 'Left', 'Corner'] as const
export type Preset = (typeof presets)[number]
export interface View {
  angle: number
  zoom: number
  top: boolean
  scale: number
  preset?: Preset
}
type Callbacks = {
  commit: (plot: Plot) => void
  view: (v: View) => void
  notify: (s: string) => void
  select: (id: number) => void
  position: (s: string) => void
}
type Hit = { x: number; z: number; y: number; object?: number }
const defaults = { angle: Math.PI * 0.17, tilt: Math.PI * 0.212 }
const up = new T.Vector3(0, 1, 0)
export class Studio {
  renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 320)
  scene = new T.Scene()
  sun = new T.DirectionalLight(0xfff3d6, 2.46)
  fill = new T.DirectionalLight(0xeaefff, 0.58)
  sky = new T.HemisphereLight(0xfffbf6, 0xe6dcf3, 1.98)
  lights: T.PointLight[] = []
  hour = 14
  direction = -53
  walk?: Walk
  walkClick?: { x: number; y: number }
  lighting(hour: number, direction: number) {
    this.hour = hour
    this.direction = direction
    const angle = (direction * Math.PI) / 180
    const daylight = Math.max(0, Math.sin(((hour - 6) * Math.PI) / 12))
    this.sun.position
      .copy(this.sun.target.position)
      .add(new T.Vector3(20 * Math.sin(angle), Math.max(2, daylight * 35), 20 * Math.cos(angle)))
    this.sun.intensity = 2.84 * daylight
    this.sun.color.set(0xff9252).lerp(new T.Color(0xfff3d6), Math.min(1, daylight * 1.3))
    this.sky.intensity = 0.56 + 1.64 * daylight
    this.sky.color.set(0x789cea).lerp(new T.Color(0xfffbf6), Math.min(1, daylight * 1.2))
    this.fill.intensity = 0.12 + 0.53 * daylight
    this.scene.background =
      this.walk || daylight < 0.75
        ? new T.Color(0x131d38).lerp(
            new T.Color(this.walk ? 0xa7d8ff : 0xf3f4f8),
            Math.min(1, daylight / 0.75),
          )
        : null
    this.renderer.shadowMap.needsUpdate = true
    this.request()
  }
  addLights(p: Plot, tops: Map<number, number>, offset: number) {
    for (const i of p.items)
      if (isLamp(i.model) && i.active) {
        const [w, d] = footprint(i.model, i.rotation)
        const light = new T.PointLight(0xffbe66, 9, 5, 1.5)
        light.position.set((i.x + w / 2) / 10, tops.get(i.id)! - offset - 0.1, (i.z + d / 2) / 10)
        this.lights.push(light)
        this.scene.add(light)
      }
  }
  setWalk(active: boolean) {
    this.hidePreview()
    this.walk = active ? new Walk(this.plot) : undefined
    this.lighting(this.hour, this.direction)
    this.refreshCamera()
  }
  plane = new T.Plane(up, 0)
  ray = new T.Raycaster()
  center = new T.Vector3()
  angle = defaults.angle
  tilt = defaults.tilt
  scale = 1
  zoom = 1
  top = false
  preset?: Preset = 'Corner'
  framing: Preset = 'Corner'
  grid = true
  plot: Plot
  brush: Brush
  selected = 0
  callbacks: Callbacks
  container: HTMLDivElement
  ground: T.Mesh[] = []
  walls: T.Mesh[] = []
  items: T.InstancedMesh[] = []
  ghost: T.InstancedMesh[] = []
  tops = new Map<number, number>()
  materials = new Map<string, T.MeshLambertMaterial>()
  foundation = new T.Mesh(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: '#91634a' }))
  shadow = new T.Mesh(
    new T.PlaneGeometry().rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color: '#353044',
      map: shadowTexture(true),
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  )
  hover = new T.Mesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({ color: 0x7856ff, transparent: true, opacity: 0.35, depthWrite: false }),
  )
  border = new T.LineSegments(
    new T.EdgesGeometry(this.hover.geometry),
    new T.LineBasicMaterial({ color: 0x6440f5, depthTest: false, transparent: true }),
  )
  selection = new T.Box3Helper(new T.Box3(), 0x6944f5)
  down?: {
    x: number
    y: number
    lastX: number
    lastY: number
    mode: 'orbit' | 'pan' | 'draw'
    drag: boolean
    from?: Hit
    original?: Plot
    plane?: T.Plane
    dirty: boolean
  }
  frame = 0
  observer: ResizeObserver
  pointers = new Map<number, { x: number; y: number }>()
  lastHover = ''
  constructor(container: HTMLDivElement, plot: Plot, brush: Brush, callbacks: Callbacks) {
    this.container = container
    this.callbacks = callbacks
    this.plot = plot
    this.brush = brush
    const r = this.renderer
    r.setPixelRatio(Math.min(2, Math.max(1.35, window.devicePixelRatio)))
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    r.shadowMap.autoUpdate = false
    r.domElement.setAttribute('aria-label', 'Interactive 3D home preview')
    container.appendChild(r.domElement)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.normalBias = 0.014
    this.sun.shadow.bias = -0.00014
    const fill = this.fill
    fill.position.set(4, 2, -5)
    this.scene.add(
      this.sky,
      this.sun,
      this.sun.target,
      fill,
      this.foundation,
      this.shadow,
      this.hover,
      this.border,
      this.selection,
    )
    this.hover.visible = this.border.visible = this.selection.visible = false
    this.border.renderOrder = 3
    this.observer = new ResizeObserver(() => this.refreshCamera())
    this.observer.observe(container)
    container.addEventListener('pointerdown', this.start)
    container.addEventListener('pointermove', this.motion)
    container.addEventListener('pointerleave', this.leave)
    container.addEventListener('pointerup', this.finish)
    container.addEventListener('pointercancel', this.cancel)
    container.addEventListener('wheel', this.wheel, { passive: false })
    container.addEventListener('contextmenu', this.prevent)
    this.rebuild(plot)
    this.reset()
  }
  prevent = (e: Event) => e.preventDefault()
  destroy() {
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    const c = this.container
    c.removeEventListener('pointerdown', this.start)
    c.removeEventListener('pointermove', this.motion)
    c.removeEventListener('pointerup', this.finish)
    c.removeEventListener('pointercancel', this.cancel)
    c.removeEventListener('wheel', this.wheel)
    c.removeEventListener('pointerleave', this.leave)
    c.removeEventListener('contextmenu', this.prevent)
    this.clearLand()
    for (const m of [...this.ghost, ...this.items]) m.dispose()
    for (const m of this.materials.values()) {
      m.map?.dispose()
      m.dispose()
    }
    this.sun.shadow.dispose()
    this.shadow.material.map?.dispose()
    for (const obj of [this.hover, this.border, this.foundation, this.shadow]) {
      obj.material.dispose()
      obj.geometry.dispose()
    }
    this.selection.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
  material = (name: string, grid: boolean) => {
    const id = name + (grid ? '*' : '')
    if (!this.materials.has(id)) this.materials.set(id, surface(name, grid))
    return this.materials.get(id)!
  }
  lower: T.Mesh[] = []
  clearLand() {
    for (const m of this.lower) {
      this.scene.remove(m)
      if (m instanceof T.InstancedMesh) m.dispose()
      else m.geometry.dispose()
    }
    this.lower = []
    for (const mesh of [...this.ground, ...this.walls]) {
      this.scene.remove(mesh)
      mesh.geometry.dispose()
    }
  }
  rebuild(plot: Plot) {
    this.plot = plot
    const w = plot.w / 10,
      d = plot.d / 10
    this.clearLand()
    let min = 0
    for (const y of plot.level) min = Math.min(min, y * 0.01)
    const floor = Math.min(-0.13, min - 0.042)
    for (const light of this.lights) this.scene.remove(light)
    this.lights = []
    let offset = 0
    for (const f of [...(plot.below ?? [])].reverse()) {
      offset += storeyHeight(f) / 100
      const furnitureBelow = furniture(f)
      this.addLights(f, furnitureBelow.tops, offset)
      const layer = [
        ...terrain(f, false, f.upper ? -0.08 : -0.13, this.material),
        ...terrain(cutWalls(f), true, 0, this.material),
        ...furnitureBelow.meshes,
      ]
      for (const m of layer) {
        m.position.y = -offset
        this.scene.add(m)
        this.lower.push(m)
      }
    }
    this.foundation.position.set(w / 2, floor - 0.21 - offset, d / 2)
    this.foundation.scale.set(w - 0.003, 0.42, d - 0.003)
    this.shadow.position.set(w / 2 + 0.23, floor - 0.495 - offset, d / 2 + 0.18)
    this.shadow.scale.set(w * 1.33, 1, d * 1.33)
    const span = Math.hypot(w, d) * 0.54 + 3
    this.sun.position.set(w / 2 - 16, 30, d / 2 + 12)
    this.sun.target.position.set(w / 2, 0, d / 2)
    this.lighting(this.hour, this.direction)
    Object.assign(this.sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, far: 105 })
    this.sun.shadow.camera.updateProjectionMatrix()
    this.ground = terrain(plot, false, floor, this.material)
    this.walls = terrain(cutWalls(plot), true, floor, this.material)
    for (const m of this.items) {
      this.scene.remove(m)
      m.dispose()
    }
    const { meshes, tops } = furniture(plot)
    this.items = meshes
    this.tops = tops
    this.addLights(plot, tops, 0)
    this.scene.add(...this.ground, ...this.walls, ...this.items)
    this.renderer.shadowMap.needsUpdate = true
    this.hidePreview()
    this.updateSelection()
    this.request()
  }
  setBrush(brush: Brush, selected: number) {
    this.brush = brush
    this.selected = selected
    this.hidePreview()
    this.updateSelection()
    this.request()
  }
  updateSelection() {
    const item = this.plot.items.find((i) => i.id === this.selected)
    this.selection.visible = !!item
    if (item) {
      const [w, d] = footprint(item.model, item.rotation)
      const y = this.tops.get(item.id)!
      this.selection.box.min.set(item.x * 0.1 - 0.018, y - catalog[item.model].size[2], item.z * 0.1 - 0.018)
      this.selection.box.max.set((item.x + w) * 0.1 + 0.018, y + 0.016, (item.z + d) * 0.1 + 0.018)
    }
  }
  request = () => {
    if (!this.frame)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0
        if (this.walk) {
          this.walk.update(performance.now())
          this.request()
        }
        this.renderer.render(this.scene, this.walk?.camera ?? this.camera)
      })
  }
  refreshCamera() {
    const { clientWidth: w, clientHeight: h } = this.container
    if (!w || !h) return
    if (this.walk) {
      this.walk.camera.aspect = w / h
      this.walk.camera.updateProjectionMatrix()
    }
    const a = this.angle,
      t = this.tilt
    const W = this.plot.w / 10,
      D = this.plot.d / 10
    const side = this.framing === 'Right' || this.framing === 'Left',
      front = this.framing === 'Front',
      above = this.framing === 'Top'
    const spanX = above || front ? W : side ? D : W * 0.86 + D * 0.51
    const spanY = above
      ? D
      : front || side
        ? (side ? W : D) * Math.sin(0.165) + 6.5
        : (D * 0.86 + W * 0.51) * Math.sin(defaults.tilt)
    const padding = w < 640 ? 36 : Math.max(82, w * 0.105)
    const drop = above ? 0 : (this.plot.below?.reduce((s, f) => s + storeyHeight(f) / 100, 0) ?? 0)
    const fit = Math.min(
      (w - padding) / spanX,
      (h - (above ? 178 : 140)) / spanY,
      above ? Infinity : (h - 50) / (spanY + (this.center.y + 0.55) * 1.58 + drop * 0.8),
    )
    this.scale = Math.max(2, fit) * this.zoom
    const u = w / (2 * this.scale),
      v = h / (2 * this.scale)
    const c = this.camera
    c.position
      .set(Math.cos(t) * Math.sin(a), Math.sin(t), Math.cos(t) * Math.cos(a))
      .multiplyScalar(125)
      .add(this.center)
    c.lookAt(this.center)
    c.position.y -= drop * 0.5
    c.left = -u
    c.right = u
    c.top = v
    c.bottom = -v
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    lines.value = this.grid && !this.walk ? 1 : 0
    detail.value = clamp((this.scale - 49) / 46, 0, 1)
    if (
      this.renderer.domElement.clientWidth !== w ||
      this.renderer.domElement.clientHeight !== h ||
      this.renderer.domElement.width !== Math.floor(w * this.renderer.getPixelRatio())
    )
      this.renderer.setSize(w, h)
    this.callbacks.view({ angle: a, zoom: this.zoom, top: this.top, scale: this.scale, preset: this.preset })
    this.request()
  }
  reset = (top = false) => {
    this.setView(top ? 'Top' : 'Corner')
  }
  setView = (name: Preset) => {
    this.framing = this.preset = name
    this.top = name === 'Top'
    this.angle = { Top: 0, Front: 0, Left: -Math.PI / 2, Right: Math.PI / 2, Corner: defaults.angle }[name]
    this.tilt = this.top ? Math.PI / 2 - 0.00001 : name === 'Corner' ? defaults.tilt : 0.165
    this.zoom = 1
    const lift = this.plot.items.length || this.plot.rise.some((n) => n) ? 1.3 : 0
    this.center.set(this.plot.w / 20, this.top ? 0 : lift, this.plot.d / 20)
    this.refreshCamera()
  }
  setGrid(show: boolean) {
    this.grid = show
    this.refreshCamera()
  }
  cast(x: number, y: number) {
    const r = this.container.getBoundingClientRect()
    this.ray.setFromCamera(
      new T.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2),
      this.camera,
    )
  }
  zoomBy = (factor: number, x?: number, y?: number) => {
    this.hidePreview()
    const old = this.zoom
    this.zoom = clamp(old * factor, 0.4, Math.max(10, Math.max(this.plot.w, this.plot.d) / 12))
    if (x !== undefined && y !== undefined) {
      this.cast(x, y)
      const point = this.ray.ray.intersectPlane(this.plane, new T.Vector3())
      if (point) this.center.addScaledVector(point.sub(this.center), 1 - old / this.zoom)
    }
    this.refreshCamera()
  }
  wheel = (e: WheelEvent) => {
    e.preventDefault()
    if (this.walk) return
    this.zoomBy(Math.exp(-clamp(e.deltaY, -150, 150) * 0.00165), e.clientX, e.clientY)
  }
  pan(dx: number, dy: number) {
    const s = Math.sin(this.angle),
      c = Math.cos(this.angle)
    dy /= Math.max(0.225, Math.sin(this.tilt))
    this.center.x -= (dx * c + dy * s) / this.scale
    this.center.z += (dx * s - dy * c) / this.scale
  }
  hit(x: number, y: number): Hit | undefined {
    this.cast(x, y)
    const p = this.plot,
      b = this.brush
    if (this.down?.mode === 'draw' && this.down.plane) {
      // Draw against the original level so a freshly raised wall cannot intercept the stroke.
      const v = this.ray.ray.intersectPlane(this.down.plane, new T.Vector3())
      if (!v || v.x < 0 || v.z < 0 || v.x >= p.w / 10 || v.z >= p.d / 10) return
      return { x: Math.floor(v.x * 10), z: Math.floor(v.z * 10), y: v.y }
    }
    const testObjects =
      !(b.pack === 'Walls' && b.panel) &&
      (b.pack === 'Objects' || b.action === 'select' || (b.action === 'paint' && this.down?.mode === 'orbit'))
    const surfaces = b.pack === 'Walls' || testObjects ? [...this.ground, ...this.walls] : this.ground
    const hits = this.ray.intersectObjects(testObjects ? [...surfaces, ...this.items] : surfaces, false)
    const first = hits.find(
      (h) =>
        h.instanceId === undefined ||
        b.action !== 'move' ||
        h.object.userData.ids[h.instanceId] !== this.selected,
    )
    if (!first) return
    let object: number | undefined
    if (first.instanceId !== undefined) object = first.object.userData.ids[first.instanceId]
    const pos = first.point
    if (!object && first.face) pos.addScaledVector(first.face.normal, -0.0001)
    const i = clamp(Math.floor(pos.x * 10), 0, p.w - 1),
      j = clamp(Math.floor(pos.z * 10), 0, p.d - 1)
    if (this.top && testObjects) {
      // Select the full tile footprint of thin objects such as a TV, even near an edge.
      const candidate = under(p, i, j, b.action === 'move' ? this.selected : undefined)
      if (candidate && (!object || this.tops.get(candidate)! >= this.tops.get(object)!)) object = candidate
    }
    return { x: i, z: j, y: p.level[j * p.w + i] / 100, object }
  }
  hidePreview() {
    this.hover.visible = this.border.visible = false
    for (const m of this.ghost) {
      this.scene.remove(m)
      m.dispose()
    }
    this.ghost = []
    this.lastHover = ''
    this.request()
  }
  preview(hit?: Hit) {
    if (!hit) {
      this.hidePreview()
      this.callbacks.position('')
      return
    }
    const { x, z, y, object } = hit,
      b = this.brush
    const key = [x, z, object].join('/')
    if (this.lastHover === key) return
    this.hidePreview()
    this.lastHover = key
    this.callbacks.position('X ' + (x + 1) + '   Y ' + (z + 1))
    if (b.action === 'pan') return
    let h = 0.016,
      level = y,
      w = b.size,
      d = w
    let pos = anchor(this.plot, x, z, w, d)
    if (b.pack === 'Objects' || b.action === 'select') {
      const moving = b.action === 'move' && this.plot.items.find((i) => i.id === this.selected)
      if (b.action === 'paint' || moving) {
        const rotation = moving ? moving.rotation : b.rotation,
          model = moving ? moving.model : b.model
        ;[w, d] = footprint(model, rotation)
        if (w > this.plot.w || d > this.plot.d) return
        pos = anchor(this.plot, x, z, w, d)
        const item = { model, rotation, ...pos, on: object ?? under(this.plot, x, z, this.selected), id: 0 }
        level = base(this.plot, item, this.tops)
        this.ghost = furniture(this.plot, item, level).meshes
        if (this.ghost.length) this.scene.add(...this.ghost)
      } else {
        const current = this.plot.items.find((i) => i.id === (object ?? under(this.plot, x, z)))
        if (!current) return
        ;[w, d] = footprint(current.model, current.rotation)
        pos = current
        h = catalog[current.model].size[2]
        level = this.tops.get(current.id)! - h
      }
    } else if (b.pack === 'Walls') {
      h = (b.action === 'erase' ? this.plot.rise[z * this.plot.w + x] : b.height) * 0.01
    } else if (b.height > y * 100 && b.action !== 'erase') h = b.height * 0.01 - y
    this.hover.visible = this.border.visible = true
    this.hover.position.set((pos.x + w / 2) / 10, level + h / 2 + 0.009, (pos.z + d / 2) / 10)
    this.hover.scale.set(w / 10 + 0.003, h + 0.01, d / 10 + 0.003)
    this.hover.material.color.set(b.action === 'delete' || b.action === 'erase' ? 0xef5544 : 0x7555ff)
    this.border.position.copy(this.hover.position)
    this.border.scale.copy(this.hover.scale)
  }
  doObject(hit: Hit) {
    const { x, z, object } = hit,
      b = this.brush
    const p = clone(this.plot)
    const a = p.items.find((i) => i.id === (object ?? under(p, x, z)))
    if (b.action === 'select' || (b.action === 'move' && !this.selected)) {
      this.callbacks.select(a?.id || 0)
      return
    }
    if (b.action === 'paint' || b.action === 'move') {
      const m = b.action === 'move' ? p.items.find((i) => i.id === this.selected) : undefined
      const result = place(p, m?.model ?? b.model, x, z, m?.rotation ?? b.rotation, object, m?.id)
      if (!result) {
        this.callbacks.notify('This object is larger than the plot')
        return
      }
    } else if (a) {
      if (b.action === 'rotate') {
        if (!rotate(p, a)) {
          this.callbacks.notify('Not enough space to rotate')
          return
        }
      } else detach(p, a.id)
    } else {
      this.callbacks.notify('Click an object to edit it')
      return
    }
    this.callbacks.select(0)
    this.callbacks.commit(p)
  }
  stroke(hit: Hit) {
    const d = this.down!
    const p = clone(d.original ?? this.plot)
    if (d.from) {
      d.dirty = shape(p, this.brush, d.from, hit)
      this.rebuild(d.dirty ? p : d.original!)
    } else if (this.brush.panel && this.brush.pack === 'Walls' && this.brush.action === 'paint') {
      d.dirty = panelPaint(p, hit.x, hit.z, this.brush.material)
      if (d.dirty) this.rebuild(p)
      else this.callbacks.notify('Click an existing wall to change its finish')
    } else if (paint(p, this.brush, hit.x, hit.z)) {
      d.dirty = true
      this.rebuild(p)
    }
  }
  start = (e: PointerEvent) => {
    const x = e.clientX,
      y = e.clientY
    if (this.walk) {
      this.walkClick = { x, y }
      this.container.setPointerCapture(e.pointerId)
      return
    }
    this.pointers.set(e.pointerId, { x, y })
    this.container.setPointerCapture(e.pointerId)
    if (this.pointers.size > 1) {
      if (this.down?.original) this.rebuild(this.down.original)
      this.down = undefined
      this.hidePreview()
      return
    }
    const b = this.brush
    const mode =
      e.button === 1 || e.button === 2 || b.action === 'pan'
        ? 'pan'
        : e.shiftKey && b.pack !== 'Objects' && (b.action === 'paint' || b.action === 'erase')
          ? 'draw'
          : 'orbit'
    this.down = { x, y, lastX: x, lastY: y, mode, drag: false, dirty: false }
    if (mode === 'draw') {
      const h = this.hit(x, y)
      if (h) {
        this.down.plane = new T.Plane(up, -h.y)
        this.down.original = this.plot
        this.down.from = h
      }
    }
  }
  motion = (e: PointerEvent) => {
    if (this.walk) {
      if (e.buttons) this.walk.look(e.movementX, e.movementY)
      return
    }
    const x = e.clientX,
      y = e.clientY
    if (this.pointers.has(e.pointerId)) {
      const prev = this.pointers.get(e.pointerId)!
      this.pointers.set(e.pointerId, { x, y })
      if (this.pointers.size === 2) {
        const other = [...this.pointers.entries()].find(([id]) => id !== e.pointerId)![1]
        const dist = (a: number, b: number) => Math.hypot(other.x - a, other.y - b)
        this.pan((x - prev.x) / 2, (y - prev.y) / 2)
        this.zoomBy(dist(x, y) / Math.max(1, dist(prev.x, prev.y)), (other.x + x) / 2, (other.y + y) / 2)
        return
      }
    }
    const d = this.down
    if (!d) {
      if (e.pointerType !== 'touch') this.preview(this.hit(x, y))
      return
    }
    if (!d.drag && Math.hypot(d.x - x, d.y - y) < 4) return
    d.drag = true
    const dx = x - d.lastX,
      dy = y - d.lastY
    d.lastX = x
    d.lastY = y
    this.hidePreview()
    if (d.mode === 'draw') {
      const h = this.hit(x, y)
      if (h && d.from) this.stroke(h)
      return
    }
    this.container.style.cursor = 'grabbing'
    if (d.mode === 'pan') this.pan(dx, dy)
    else {
      this.top = false
      this.preset = undefined
      this.angle -= dx * 0.0075
      this.tilt = clamp(this.tilt + dy * 0.006, 0.14, Math.PI / 2 - 0.001)
    }
    this.refreshCamera()
  }
  leave = () => {
    if (!this.down) this.preview()
  }
  finish = (e: PointerEvent) => {
    if (this.walk) {
      if (!this.walkClick || Math.hypot(this.walkClick.x - e.clientX, this.walkClick.y - e.clientY) > 5)
        return
      const rect = this.container.getBoundingClientRect()
      this.ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - rect.left) * 2) / rect.width - 1,
          1 - ((e.clientY - rect.top) * 2) / rect.height,
        ),
        this.walk.camera,
      )
      const hit = this.ray.intersectObjects([...this.items, ...this.walls, ...this.ground], false)[0]
      if (hit?.instanceId === undefined) return
      const p = clone(this.plot)
      const item = p.items.find((i) => i.id === hit.object.userData.ids[hit.instanceId!])
      if (item && (isLamp(item.model) || ['door', 'window'].includes(item.model))) {
        item.active = !item.active
        this.walk.blocked = new Walk(p).blocked
        this.callbacks.commit(p)
      }
      return
    }
    this.pointers.delete(e.pointerId)
    const d = this.down
    this.container.style.cursor = ''
    if (!d) return
    if (d.from) {
      const end = this.hit(e.clientX, e.clientY)
      if (end) this.stroke(end)
    }
    if (!d.drag && d.mode === 'orbit') {
      const hit = this.hit(e.clientX, e.clientY)
      if (hit) {
        const sameModel = this.plot.items.find((i) => i.id === hit.object)?.model === this.brush.model
        if (
          hit.object &&
          this.brush.action === 'paint' &&
          (this.brush.pack !== 'Objects' || (sameModel && !e.shiftKey))
        )
          this.callbacks.select(hit.object)
        else if (this.brush.pack === 'Objects' || this.brush.action === 'select') this.doObject(hit)
        else this.stroke(hit)
      } else this.callbacks.select(0)
    }
    if (d.dirty) this.callbacks.commit(this.plot)
    this.down = undefined
  }
  cancel = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId)
    if (this.down?.original) this.rebuild(this.down.original)
    this.down = undefined
    this.container.style.cursor = ''
  }
  thumbnail(model: string, rotation: number) {
    return icon(this.renderer, model, rotation)
  }
  objectPosition(id: number) {
    const item = this.plot.items.find((i) => i.id === id)
    if (!item) return
    const [w, d] = footprint(item.model, item.rotation)
    const pos = new T.Vector3((item.x + w / 2) / 10, this.tops.get(id)!, (item.z + d / 2) / 10).project(
      this.camera,
    )
    return {
      left: clamp(((pos.x + 1) * this.container.clientWidth) / 2, 110, this.container.clientWidth - 110),
      top: clamp(((1 - pos.y) * this.container.clientHeight) / 2 - 65, 70, this.container.clientHeight - 62),
    }
  }
  download() {
    this.hidePreview()
    this.selection.visible = false
    this.renderer.render(this.scene, this.walk?.camera ?? this.camera)
    const src = this.renderer.domElement,
      c = document.createElement('canvas')
    c.width = src.width
    c.height = src.height
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#f2f3f7'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(src, 0, 0)
    this.updateSelection()
    this.request()
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = (this.plot.name.replace(/[^a-z0-9 _-]/gi, '') || 'Big Home') + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    })
  }
}
