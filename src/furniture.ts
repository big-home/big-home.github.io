import { storeyHeight } from './design.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { base, catalog, footprint, type Item, type Plot } from './design.ts'
import { parts, type Shape } from './models'

const ground = new T.PlaneGeometry().rotateX(-Math.PI / 2)
const forms: Record<Shape, T.BufferGeometry> = {
  ear: new T.ConeGeometry(0.5, 1, 6),
  rim: new T.TorusGeometry(0.47, 0.03, 8, 36),
  tyre: new T.TorusGeometry(0.425, 0.075, 10, 36),
  box: new T.BoxGeometry(),
  soft: new RoundedBoxGeometry(1, 1, 1, 2, 0.128),
  ball: new T.SphereGeometry(0.5, 12, 9),
  leaf: new T.IcosahedronGeometry(0.53, 1),
  pot: new T.CylinderGeometry(0.5, 0.369, 1, 14),
  disc: new T.CylinderGeometry(0.5, 0.5, 1, 20),
  shade: new T.CylinderGeometry(0.245, 0.5, 1, 14),
  shadow: ground,
}
const glowing = new T.MeshBasicMaterial()
const solid = new T.MeshLambertMaterial()
const ghost = new T.MeshBasicMaterial({ transparent: true, opacity: 0.39, depthWrite: false })
export function shadowTexture(square: boolean) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  if (square) {
    ctx.filter = 'blur(10px)'
    ctx.fillRect(26, 26, 204, 204)
  } else {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, '#000')
    g.addColorStop(0.55, '#0009')
    g.addColorStop(1, '#0000')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }
  return new T.CanvasTexture(c)
}
const ao = new T.MeshBasicMaterial({
  map: shadowTexture(false),
  color: '#412f25',
  transparent: true,
  opacity: 0.39,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -1,
})

export function furniture(p: Plot, preview?: Item, previewY?: number) {
  const batches = new Map<string, { matrix: T.Matrix4; color: string; id: number }[]>()
  const tops = new Map<number, number>()
  const pivot = new T.Object3D(),
    obj = new T.Object3D()
  for (const item of preview ? [preview] : p.items) {
    const [w, d] = footprint(item.model, item.rotation)
    const y = previewY ?? base(p, item, tops)
    const factor = item.model === 'stairs' && p.rise ? Math.max(0.1, storeyHeight(p) / 100 - y) / 2.5 : 1
    pivot.scale.y = factor
    tops.set(item.id, y + catalog[item.model].size[2] * factor)
    pivot.position.set((item.x + w * 0.5) / 10, y, (item.z + d * 0.5) / 10)
    pivot.rotation.y = item.rotation * Math.PI * 0.5
    pivot.updateMatrix()
    const append = (key: Shape, color: string) => {
      const batchKey = color === '#ffe49e' ? key + '-lit' : key
      if (!batches.has(batchKey)) batches.set(batchKey, [])
      obj.updateMatrix()
      batches
        .get(batchKey)!
        .push({ matrix: obj.matrix.clone().premultiply(pivot.matrix), color, id: item.id })
    }
    for (const part of parts(item.model, item.active ?? false)) {
      obj.position.set(part.x, part.y, part.z)
      obj.rotation.set(part.rx, part.ry, part.rz, 'YXZ')
      obj.scale.set(part.w, part.h, part.d)
      append(part.shape, part.color)
    }
    if (!preview && item.model !== 'mat') {
      const [u, v] = catalog[item.model].size
      obj.position.set(0, 0.007, 0)
      obj.scale.set(u * 0.164 + 0.24, 1, v * 0.164 + 0.24)
      obj.rotation.set(0, 0, 0)
      append('shadow', '#ffffff')
    }
  }
  const meshes: T.InstancedMesh[] = []
  for (const [key, batch] of batches) {
    const shape = key.split('-')[0] as Shape
    const isAO = shape === 'shadow'
    const lit = key.endsWith('-lit')
    const mesh = new T.InstancedMesh(
      forms[shape],
      preview ? ghost : isAO ? ao : lit ? glowing : solid,
      batch.length,
    )
    const ids: number[] = []
    const color = new T.Color()
    batch.forEach(({ matrix, color: c, id }, index) => {
      mesh.setMatrixAt(index, matrix)
      mesh.setColorAt(index, color.set(c))
      ids.push(id)
    })
    mesh.userData.ids = ids
    mesh.userData.ao = isAO
    mesh.receiveShadow = mesh.castShadow = !isAO && !preview
    if (isAO) mesh.raycast = () => {}
    meshes.push(mesh)
  }
  return { meshes, tops }
}

// Draw catalogue previews using the same scaled models as the editor.
const icons = new Map<string, string>()
export function icon(renderer: T.WebGLRenderer, model: string, rotation: number) {
  const key = model + ':' + rotation
  if (icons.has(key)) return icons.get(key)!
  const [w, d] = footprint(model, rotation)
  const h = catalog[model].size[2]
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 60)
  const sun = new T.DirectionalLight(0xfff9e8, 2.4)
  sun.position.set(3, 8, 5)
  scene.add(new T.HemisphereLight(0xffffff, 0xffecdb, 2.28), sun)
  const item = { id: 1, model, x: 0, z: 0, rotation }
  const { meshes } = furniture({ items: [item] } as Plot, item, 0)
  for (const m of meshes) {
    m.material = solid
    scene.add(m)
  }
  const center = new T.Vector3(w / 20, h * 0.5, d / 20)
  const reverse =
    catalog[model].group === 'Shelves' ||
    ['tv', 'fridge', 'stove', 'door', 'console', 'wardrobe'].includes(model)
  camera.position.set(reverse ? -9 : 6, 6.4, reverse ? 5 : 9).add(center)
  camera.lookAt(center)
  camera.updateMatrixWorld()
  const bounds = new T.Box3()
  const mat = new T.Matrix4()
  for (const m of meshes) {
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, mat)
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      bounds.union(m.geometry.boundingBox!.clone().applyMatrix4(mat.premultiply(camera.matrixWorldInverse)))
    }
  }
  const mid = bounds.getCenter(new T.Vector3()),
    size = bounds.getSize(new T.Vector3())
  const half = Math.max(size.x / 1.48, size.y) * 0.57
  camera.top = mid.y + half
  camera.bottom = mid.y - half
  camera.left = mid.x - half * 1.48
  camera.right = mid.x + half * 1.48
  camera.updateProjectionMatrix()
  const target = new T.WebGLRenderTarget(192, 130, { samples: 4 })
  target.texture.colorSpace = T.SRGBColorSpace
  renderer.setRenderTarget(target)
  renderer.render(scene, camera)
  const data = new Uint8Array(192 * 130 * 4)
  renderer.readRenderTargetPixels(target, 0, 0, 192, 130, data)
  renderer.setRenderTarget(null)
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 130
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(192, 130)
  for (let i = 0; i < 130; i++) image.data.set(data.subarray((129 - i) * 768, (130 - i) * 768), i * 768)
  ctx.putImageData(image, 0, 0)
  icons.set(key, canvas.toDataURL())
  target.dispose()
  meshes.forEach((m) => m.dispose())
  return icons.get(key)!
}
