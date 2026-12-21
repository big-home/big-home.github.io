import { floorAt, storeyHeight } from './design.ts'
import { Copy, RotateCcw, Save, FolderOpen, ChevronUp } from 'lucide-react'
import { useState, useRef, useEffect, useLayoutEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Armchair,
  Box,
  BrickWall,
  Check,
  ChevronDown,
  CircleHelp,
  CloudCheck,
  Eraser,
  Grid3X3,
  Hand,
  Layers,
  Maximize,
  Minus,
  MousePointer2,
  Move,
  Paintbrush,
  Pencil,
  Plus,
  Redo2,
  RotateCw,
  Trash2,
  Undo2,
  X,
  Mouse,
  MousePointerClick,
  Ruler,
  TriangleAlert,
  Download,
  SquareDashed,
  Orbit,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import './app.css'
import {
  History,
  tiles,
  walls,
  catalog,
  groups,
  clamp,
  blank,
  clone,
  deserialize,
  resized,
  serialize,
  detach,
  rotate,
  type Plot,
  type Pack,
  type Brush,
  type Action,
} from './design.ts'
import { starter } from './starter'
import { swatch } from './surfaces'
import { Studio, presets, type View, type Preset } from './Studio'

const storageKey = 'big-home-project-v1'
const packs: Pack[] = ['Tiles', 'Walls', 'Objects']
const tabIcons = [Layers, BrickWall, Armchair]
const defaults: Brush[] = [
  { pack: 'Tiles', material: 0, action: 'paint', height: 0, size: 1, model: '', rotation: 0 },
  { pack: 'Walls', material: 0, action: 'paint', height: 250, size: 1, model: '', rotation: 0 },
  { pack: 'Objects', material: 0, action: 'paint', height: 0, size: 1, model: 'oak', rotation: 0 },
]
function loadPlot() {
  try {
    const json = localStorage.getItem(storageKey)
    if (json) return deserialize(json)
  } catch {
    /* A missing or unreadable local project opens the editable example. */
  }
  return starter()
}
function Tool({
  title,
  active,
  disabled,
  onClick,
  children,
  className = '',
}: {
  title: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      className={'tool ' + className + (active ? ' active' : '')}
      aria-pressed={active}
      aria-label={title}
      title={title}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
function Checkmark() {
  return (
    <span className="check">
      <Check strokeWidth={3.3} size={13} />
    </span>
  )
}
type Modal = 'new' | 'resize' | 'help' | 'name'
function Dialog({
  mode,
  plot,
  commit,
  close,
}: {
  mode: Modal
  plot: Plot
  commit: (p: Plot) => void
  close: () => void
}) {
  const [name, setName] = useState(mode === 'new' ? 'My home' : plot.name)
  const [w, setW] = useState(String(mode === 'new' ? 200 : plot.w))
  const [d, setD] = useState(String(mode === 'new' ? 200 : plot.d))
  const [sample, setSample] = useState(false)
  const resizing = mode === 'resize',
    creating = mode === 'new'
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    dialog.current?.showModal()
  }, [])
  function save() {
    if (creating) {
      if (sample) commit({ ...starter(), name: name.trim() || 'Garden House' })
      else commit(blank(+w, +d, name.trim() || 'My home'))
    } else if (resizing) commit(resized(plot, +w, +d))
    else commit({ ...plot, name: name.trim() || plot.name })
    close()
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <div className="dialogHead">
          <h2 id="dialog-title">
            {
              {
                new: 'New project',
                resize: 'Plot size',
                help: 'Controls & shortcuts',
                name: 'Rename project',
              }[mode]
            }
          </h2>
          <button aria-label="Close" type="button" className="tool" onClick={close}>
            <X />
          </button>
        </div>
        {mode === 'help' ? (
          <>
            <div className="instructions">
              {[
                ['Paint a tile or place an object', 'Click'],
                ['Paint continuously', 'Shift + drag'],
                ['Orbit the camera', 'Drag'],
                ['Pan the camera', 'Right drag'],
                ['Zoom to the cursor', 'Scroll'],
                ['Switch tool sets', 'Tab'],
                ['Change floors', 'Page Up / Down'],
                ['Move selection', 'M'],
                ['Remove selection', 'Delete'],
                ['Undo / redo', 'Ctrl Z / Ctrl Y'],
                ['Brush / eraser / pan', 'B / E / H'],
                ['Rotate object or preview', 'R'],
                ['Toggle grid / fit plot', 'G / F'],
                ['Cancel selection', 'Esc'],
              ].map(([description, key]) => (
                <div key={key}>
                  {description}
                  <kbd>{key}</kbd>
                </div>
              ))}
            </div>
            <p>
              Click an object with another object brush to stack them. Choose Move, then click an object and
              its destination. On a touch screen, drag to orbit or use two fingers to pan and zoom.
            </p>
            <p>
              One tile is 10 cm × 10 cm. Zoom in to see individual tiles. The overview grid marks metres.
              Changes save in this browser.
            </p>
          </>
        ) : (
          <>
            {(creating || mode === 'name') && (
              <label>
                Project name
                <input
                  autoFocus
                  maxLength={48}
                  value={name}
                  onChange={(e) => setName(e.currentTarget.value)}
                  onFocus={(e) => e.target.select()}
                  required
                />
              </label>
            )}
            {creating && (
              <div className="choice">
                <button type="button" className={!sample ? 'chosen' : ''} onClick={() => setSample(false)}>
                  <SquareDashed />
                  Blank plot
                </button>
                <button type="button" className={sample ? 'chosen' : ''} onClick={() => setSample(true)}>
                  <Box />
                  Garden House
                </button>
              </div>
            )}
            {(creating || resizing) && (
              <>
                <div className="dims">
                  <label>
                    Width in tiles
                    <input
                      type="number"
                      required
                      min="1"
                      max="500"
                      disabled={sample}
                      value={sample ? 200 : w}
                      onChange={(e) => setW(e.currentTarget.value)}
                    />
                  </label>
                  <X size={15} />
                  <label>
                    Depth in tiles
                    <input
                      type="number"
                      required
                      min="1"
                      max="500"
                      disabled={sample}
                      value={sample ? 200 : d}
                      onChange={(e) => setD(e.currentTarget.value)}
                    />
                  </label>
                </div>
                <div className="measure">
                  <Ruler size={18} /> {sample ? 20 : +w / 10} m × {sample ? 20 : +d / 10} m{' '}
                  <span>1 tile = 10 cm × 10 cm</span>
                </div>
                {resizing && (+w < plot.w || +d < plot.d) && (
                  <p className="warn">
                    Shrinking the plot crops the edges and removes objects outside the new area.
                  </p>
                )}
                {creating && (
                  <p>This replaces the current local design. You can undo it until you reload the page.</p>
                )}
              </>
            )}
            <div className="dialogActions">
              <button type="button" className="outline" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="primary">
                {creating ? 'Create project' : resizing ? 'Apply size' : 'Save name'}
              </button>
            </div>
          </>
        )}
      </form>
    </dialog>
  )
}

function Height({ brush, change }: { brush: Brush; change: (values: Partial<Brush>) => void }) {
  const min = brush.pack === 'Walls' ? 1 : -500
  const [value, setValue] = useState(String(brush.height))
  useEffect(() => setValue(String(brush.height)), [brush.height, brush.pack])
  const set = (n: number) => {
    change({ height: clamp(Math.round(n), min, 1000) })
  }
  return (
    <div className="heightRow">
      <label htmlFor="height">
        Height <span>(cm)</span>
      </label>
      <div className="counter">
        <Tool
          title="Decrease height by 5 cm"
          onClick={() => set(brush.height - 5)}
          disabled={brush.height <= min}
        >
          <Minus />
        </Tool>
        <input
          id="height"
          type="number"
          min={min}
          max={1000}
          value={value}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const v = e.target.value
            setValue(v)
            if (v !== '' && +v >= min && +v <= 1000) set(+v)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          onBlur={() => {
            const h = value === '' ? brush.height : clamp(Math.round(+value), min, 1000)
            set(h)
            setValue(String(h))
          }}
        />
        <Tool
          title="Increase height by 5 cm"
          disabled={brush.height >= 1000}
          onClick={() => set(brush.height + 5)}
        >
          <Plus />
        </Tool>
      </div>
    </div>
  )
}
function Thumb({ id, studio, rotation }: { id: string; studio: Studio; rotation: number }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setSrc(studio.thumbnail(id, rotation))
    })
    return () => cancelAnimationFrame(handle)
  }, [studio, id, rotation])
  return src ? <img alt="" src={src} /> : null
}
function Cube({ name }: { name: Preset }) {
  if (name === 'Corner') return <Box />
  const a = name === 'Left'
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
      style={a ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M3 7.5 8.5 3H21L15.5 7.5Z" fill={name === 'Top' ? 'currentColor' : 'none'} />
      <path d="M3 7.5H15.5V21H3Z" fill={name === 'Front' ? 'currentColor' : 'none'} />
      <path d="M15.5 7.5 21 3V16L15.5 21Z" fill={name === 'Right' || a ? 'currentColor' : 'none'} />
    </svg>
  )
}
function Compass({ angle, reset }: { angle: number; reset: () => void }) {
  return (
    <button className="compass" title="Face north" aria-label="Face north" onClick={reset}>
      <svg viewBox="0 0 76 76">
        <circle cx="38" cy="38" r="36" fill="white" fillOpacity=".92" stroke="#e3e4e9" />
        <g transform={`rotate(${(-angle * 180) / Math.PI} 38 38)`}>
          {Array.from({ length: 32 }, (_, i) => (
            <path
              key={i}
              d={i % 8 === 0 ? 'M38 5v5' : 'M38 5v2.5'}
              stroke="#c0c2cb"
              transform={`rotate(${i * 11.25} 38 38)`}
            />
          ))}
          <path d="M38 19 45 38H31Z" fill="#7754ed" />
          <path d="M38 57 31 38H45Z" fill="#a3a6b3" />
          <path d="M38 19 45 38H38Z" fill="#5536c9" />
          <path d="M38 57 31 38H38Z" fill="#c7cad5" />
          <circle cx="38" cy="38" r="2.8" fill="white" />
          <circle cx="38" cy="11.8" r="7.5" fill="#fff" />
          <text
            x="38"
            y="15.4"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#494657"
            transform={`rotate(${(angle * 180) / Math.PI} 38 12)`}
          >
            N
          </text>
        </g>
      </svg>
    </button>
  )
}
function Status({ b, selected, position }: { b: Brush; selected: number; position: string }) {
  const isObject = b.pack === 'Objects'
  const name = isObject
    ? catalog[b.model].name
    : b.pack === 'Walls'
      ? walls[b.material] + ' wall'
      : tiles[b.material]
  const message = {
    paint: isObject ? name : name + ' · ' + b.height + ' cm',
    erase: 'Eraser · ' + b.pack,
    pan: 'Pan view',
    select: 'Select object',
    move: 'Move object',
    rotate: 'Rotate object',
    delete: 'Delete object',
  }[b.action]
  const tips = {
    paint: isObject ? 'Click to place or stack · R to rotate' : 'Shift + drag to paint',
    erase: isObject ? 'Click an object to remove' : 'Shift + drag to erase',
    select: 'Click an object to select it',
    pan: 'Drag to pan · Scroll to zoom',
    rotate: 'Click an object to turn 90°',
    delete: 'Click an object to remove',
    move: selected ? 'Click to place · Esc to cancel' : 'Click an object to move',
  }
  const Icon =
    b.action === 'pan'
      ? Hand
      : b.action === 'erase'
        ? Eraser
        : b.action === 'paint'
          ? Paintbrush
          : MousePointerClick
  return (
    <div className="status">
      <strong>
        <Icon />
        {message}
      </strong>
      <i />
      <span>{tips[b.action]}</span>
      {b.action !== 'pan' && (
        <>
          <span className="hint">
            <Orbit />
            Drag to rotate
          </span>
          <span className="hint">
            <Mouse />
            Scroll to zoom
          </span>
        </>
      )}
      <span className="coords">{position}</span>
    </div>
  )
}

function App() {
  const [history] = useState(() => new History(loadPlot()))
  const [plot, setPlot] = useState(history.current)
  const [brushes, setBrushes] = useState(defaults)
  const [tab, setTab] = useState(0)
  const [selected, select] = useState(0)
  const [saved, setSaved] = useState(true)
  const [grid, setGrid] = useState(true)
  const [modal, setModal] = useState<Modal>()
  const [toast, setToast] = useState('')
  const timer = useRef(0)
  const [position, setPosition] = useState('')
  const resetCamera = useRef(false)
  const [view, setView] = useState<View>({ angle: 0, zoom: 1, top: false, scale: 1 })
  const canvas = useRef<HTMLDivElement>(null),
    studio = useRef<Studio | null>(null)
  const b = brushes[tab],
    objects = tab === 2
  const [filter, setFilter] = useState('All objects')
  const panel = useRef<HTMLDivElement>(null)
  function notify(msg: string) {
    clearTimeout(timer.current)
    setToast(msg)
    timer.current = window.setTimeout(() => setToast(''), 2600)
  }
  function change(v: Partial<Brush>) {
    setBrushes((bs) => bs.map((brush, i) => (i === tab ? { ...brush, ...v } : brush)))
  }
  const floor = plot.below?.length ?? 0
  const total = floor + 1 + (plot.above?.length ?? 0)
  const elevation = plot.below?.reduce((sum, p) => sum + storeyHeight(p), 0) ?? 0
  const file = useRef<HTMLInputElement>(null)
  function navigate(index: number, add = false) {
    if (add && total >= 50) return notify('Maximum 50 floors')
    const p = floorAt(plot, index, add)
    if (p === plot) return
    if (add) commit(p)
    else {
      history.current = p
      setPlot(p)
      select(0)
    }
  }
  function saveFile() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([serialize(plot)], { type: 'application/json' }))
    link.download = plot.name + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  async function openFile(f: File) {
    try {
      if (f.size > 32000000) throw Error()
      const project = deserialize(await f.text())
      resetCamera.current = true
      commit(project)
      switchTab(0)
    } catch {
      notify('Could not open this Big Home JSON file')
    }
  }
  function turn(delta: number) {
    select(0)
    change({ rotation: (b.rotation + delta + 4) % 4, action: 'paint' })
  }
  function action(a: Action, clockwise = false) {
    const item = plot.items.find((i) => i.id === selected)
    if (item && (a === 'rotate' || a === 'delete')) {
      const p = clone(plot)
      if (a === 'delete') detach(p, item.id)
      else if (!rotate(p, p.items.find((i) => i.id === selected)!, clockwise ? -1 : 1)) {
        notify('Not enough space to rotate')
        return
      }
      commit(p)
      if (a === 'rotate') select(item.id)
      return
    }
    if (a === 'move' && item && !objects) {
      setTab(2)
      setBrushes((bs) => bs.map((brush, i) => (i === 2 ? { ...brush, action: 'move' } : brush)))
      return
    }
    if (a !== 'move') select(0)
    change({ action: a })
  }
  function commit(p: Plot) {
    history.push(p)
    setPlot(p)
    select(0)
  }
  function travel(redo = false) {
    if (redo) history.redo()
    else history.undo()
    setPlot(history.current)
    select(0)
  }
  function switchTab(i: number) {
    select(0)
    setTab(i)
    setBrushes((bs) => bs.map((brush, j) => (i === j ? { ...brush, action: 'paint' } : brush)))
  }
  useLayoutEffect(() => {
    const scene = new Studio(canvas.current!, plot, b, {
      commit,
      view: setView,
      position: setPosition,
      notify,
      select,
    })
    studio.current = scene
    return () => scene.destroy()
  }, [])
  useLayoutEffect(() => {
    const scene = studio.current!
    if (scene.plot !== plot) {
      const reset = scene.plot.w !== plot.w || scene.plot.d !== plot.d
      scene.rebuild(plot)
      if (reset || resetCamera.current) scene.reset()
      resetCamera.current = false
    }
    try {
      localStorage.setItem(storageKey, serialize(plot))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [plot])
  useLayoutEffect(() => studio.current?.setBrush(b, selected), [b, selected])
  useEffect(() => studio.current?.setGrid(grid), [grid])
  useLayoutEffect(() => {
    panel.current?.scrollTo(0, 0)
  }, [tab, filter])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (modal || e.target instanceof HTMLSelectElement) return
      const k = e.key.toLowerCase()
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') {
        if (k !== 'tab') return
        e.target.blur()
      }
      if (e.ctrlKey || e.metaKey) {
        if (k === 'z' || k === 'y') {
          e.preventDefault()
          travel(k === 'y' || e.shiftKey)
        }
        return
      }
      if (k === 'tab') {
        e.preventDefault()
        switchTab((tab + (e.shiftKey ? 2 : 1)) % 3)
      }
      if (k === 'escape' || k === 'b') action('paint')
      if (k === 'h') action('pan')
      if (k === 'e') action('erase')
      if (k === 'g') setGrid((g) => !g)
      if (k === 'f') studio.current?.reset(view.top)
      if (k === 'pageup' || k === 'pagedown') {
        e.preventDefault()
        navigate(floor + (k === 'pageup' ? 1 : -1))
      }
      if (k === 'm' && selected) action('move')
      if (k === 'r' && selected) action('rotate', true)
      else if (k === 'r' && objects) change({ rotation: (b.rotation + 3) % 4, action: 'paint' })
      if (k === 'delete' && selected) action('delete')
      if (k === '?') setModal('help')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const current = plot.items.find((i) => i.id === selected)
  return (
    <div className="app">
      <header>
        <div className="toolsHead">
          <div className="brand">
            <img src="./home.svg" alt="" />
            Big Home
          </div>
          <div className="history">
            <Tool title="Undo (Ctrl+Z)" disabled={!history.past.length} onClick={() => travel()}>
              <Undo2 />
            </Tool>
            <Tool title="Redo (Ctrl+Y)" disabled={!history.future.length} onClick={() => travel(true)}>
              <Redo2 />
            </Tool>
            <i />
            <Tool title="Download preview as PNG" onClick={() => studio.current?.download()}>
              <Download />
            </Tool>
          </div>
        </div>
        <div className="project">
          <button className="rename" title="Rename project" onClick={() => setModal('name')}>
            <span>{plot.name}</span>
            <Pencil />
          </button>
          <span
            className={'saved' + (saved ? '' : ' error')}
            title={saved ? 'Saved in this browser' : 'Local storage unavailable'}
          >
            {saved ? <CloudCheck /> : <TriangleAlert />}
            {saved ? 'Saved' : 'Unsaved'}
          </span>
          <div className="spacer" />
          <Tool title="Save project as JSON" onClick={saveFile}>
            <Save />
          </Tool>
          <Tool title="Open JSON project" onClick={() => file.current?.click()}>
            <FolderOpen />
          </Tool>
          <input
            ref={file}
            hidden
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void openFile(f)
              e.target.value = ''
            }}
          />
          <button className="outline dimensions" title="Change plot size" onClick={() => setModal('resize')}>
            <Grid3X3 />
            {plot.w} × {plot.d} tiles
            <ChevronDown />
          </button>
          <button className="primary new" onClick={() => setModal('new')}>
            <Plus />
            <span>New project</span>
          </button>
          <Tool className="help" title="Controls & shortcuts (?)" onClick={() => setModal('help')}>
            <CircleHelp />
          </Tool>
        </div>
      </header>
      <aside>
        <nav>
          {packs.map((pack, i) => {
            const Icon = tabIcons[i]
            return (
              <button
                key={pack}
                aria-pressed={tab === i}
                title={pack + ' (Tab to switch)'}
                className={tab === i ? 'chosen' : ''}
                onClick={() => switchTab(i)}
              >
                <Icon />
                {pack}
              </button>
            )
          })}
        </nav>
        <div className="panel" ref={panel}>
          {objects ? (
            <div className="filter">
              <h2>Objects</h2>
              <select
                aria-label="Filter objects"
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value)
                  e.target.blur()
                }}
              >
                {['All objects', ...groups].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
          ) : (
            <h2>Materials</h2>
          )}
          <div className={objects ? 'objectGrid' : 'materials'}>
            {objects
              ? Object.entries(catalog)
                  .filter(([, spec]) => filter === 'All objects' || filter === spec.group)
                  .map(([id, spec]) => {
                    const active = id === b.model && b.action === 'paint'
                    const rotation = active ? b.rotation : 0
                    const [w, d] = rotation % 2 ? [spec.size[1], spec.size[0]] : spec.size
                    return (
                      <button
                        className={'card' + (active ? ' chosen' : '')}
                        key={id}
                        aria-pressed={active}
                        title={spec.name + ' · ' + w + ' × ' + d + ' tiles'}
                        onClick={() => {
                          select(0)
                          change({ model: id, rotation: 0, action: 'paint' })
                        }}
                      >
                        <span className="preview">
                          {studio.current && <Thumb studio={studio.current} id={id} rotation={rotation} />}
                          {active && <Checkmark />}
                        </span>
                        {spec.name}
                        <small>
                          {w} × {d} tiles
                        </small>
                      </button>
                    )
                  })
              : (tab === 0 ? tiles : walls).map((name, i) => {
                  const active = i === b.material && b.action === 'paint'
                  return (
                    <button
                      className={'card' + (active ? ' chosen' : '')}
                      key={name}
                      aria-pressed={active}
                      onClick={() => {
                        select(0)
                        change({ material: i, action: 'paint' })
                      }}
                    >
                      <span className="sample" style={{ backgroundImage: 'url(' + swatch(name) + ')' }}>
                        {active && <Checkmark />}
                      </span>
                      {name}
                    </button>
                  )
                })}
          </div>
        </div>
        {objects || current ? (
          <div className="objectActions">
            {objects && (
              <div className="turn">
                <Tool title="Rotate brush left" onClick={() => turn(1)}>
                  <RotateCcw />
                </Tool>
                Brush · {((4 - b.rotation) % 4) * 90}°
                <Tool title="Rotate brush right" onClick={() => turn(-1)}>
                  <RotateCw />
                </Tool>
              </div>
            )}
            <h3>{current ? catalog[current.model].name : 'Edit objects'}</h3>
            <div>
              {(['move', 'rotate', 'delete'] as const).map((a, i) => {
                const Icon = [Move, RotateCw, Trash2][i]
                return (
                  <button
                    key={a}
                    className={'outline ' + a + (b.action === a ? ' chosen' : '')}
                    onClick={() => action(b.action === a ? 'paint' : a)}
                  >
                    <Icon />
                    {['Move', 'Rotate', 'Delete'][i]}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="settings">
            {tab === 1 && (
              <button
                className={'outline removeWall ' + (b.action === 'erase' ? 'on' : '')}
                onClick={() => action(b.action === 'erase' ? 'paint' : 'erase')}
              >
                <Eraser />
                Remove walls
              </button>
            )}
            <div className="size">
              <label htmlFor="brush">Brush size</label>
              <output>
                {b.size} × {b.size}
              </output>
            </div>
            <input
              type="range"
              aria-label="Brush size"
              id="brush"
              min="1"
              max="20"
              value={b.size}
              style={{
                background: `linear-gradient(90deg,var(--accent) ${((b.size - 1) / 19) * 100}%,#e6e6ec 0)`,
              }}
              onChange={(e) => change({ size: Number(e.currentTarget.value) })}
            />
            <Height key={tab} brush={b} change={change} />
          </div>
        )}
        <div className="tileInfo">
          <Ruler size={17} />1 tile = 10 cm × 10 cm
        </div>
      </aside>
      <main>
        <div ref={canvas} className={'scene ' + b.action} />
        <div className="float floors">
          <Tool title="Previous floor (Page Down)" disabled={!floor} onClick={() => navigate(floor - 1)}>
            <ChevronDown />
          </Tool>
          <span>
            Floor {floor + 1} · {elevation / 100} m
          </span>
          <Tool
            title="Next floor (Page Up)"
            disabled={floor === total - 1}
            onClick={() => navigate(floor + 1)}
          >
            <ChevronUp />
          </Tool>
          <i />
          <Tool title="Add floor" onClick={() => navigate(total, true)}>
            <Plus />
          </Tool>
        </div>
        {current && b.action !== 'move' && (
          <div className="float context" style={studio.current?.objectPosition(selected)}>
            <Tool title="Move (M)" onClick={() => action('move')}>
              <Move />
            </Tool>
            <Tool title="Rotate left" onClick={() => action('rotate')}>
              <RotateCcw />
            </Tool>
            <Tool title="Rotate right (R)" onClick={() => action('rotate', true)}>
              <RotateCw />
            </Tool>
            <Tool
              title="Duplicate"
              onClick={() => {
                select(0)
                setTab(2)
                setBrushes((bs) =>
                  bs.map((v, i) =>
                    i === 2 ? { ...v, model: current.model, rotation: current.rotation, action: 'paint' } : v,
                  ),
                )
                notify('Click to place a copy')
              }}
            >
              <Copy />
            </Tool>
            <Tool title="Delete object" onClick={() => action('delete')}>
              <Trash2 />
            </Tool>
          </div>
        )}
        <div className="float viewSwitch">
          {presets.map((name) => (
            <Tool
              key={name}
              active={view.preset === name}
              title={name + ' view'}
              onClick={() => studio.current?.setView(name)}
            >
              <Cube name={name} />
              <span>{name}</span>
            </Tool>
          ))}
        </div>
        <Compass
          angle={view.angle}
          reset={() => {
            const s = studio.current!
            s.angle = 0
            s.preset = s.top ? 'Top' : undefined
            s.refreshCamera()
          }}
        />
        <div className="float dock">
          <Tool title="Select object" active={b.action === 'select'} onClick={() => action('select')}>
            <MousePointer2 />
          </Tool>
          <Tool title="Pan (H)" active={b.action === 'pan'} onClick={() => action('pan')}>
            <Hand />
          </Tool>
          <i />
          <Tool title="Paintbrush (B)" active={b.action === 'paint'} onClick={() => action('paint')}>
            <Paintbrush />
          </Tool>
          <Tool title="Eraser (E)" active={b.action === 'erase'} onClick={() => action('erase')}>
            <Eraser />
          </Tool>
          <i />
          <Tool
            className="gridToggle"
            title="Toggle grid (G)"
            active={grid}
            onClick={() => setGrid((g) => !g)}
          >
            <Grid3X3 />
          </Tool>
        </div>
        <div className="cameraActions">
          <div className="float zoom">
            <Tool title="Zoom in" onClick={() => studio.current?.zoomBy(1.25)}>
              <Plus />
            </Tool>
            <button onClick={() => studio.current?.zoomBy(1 / view.zoom)} title="Reset zoom">
              {Math.round(100 * view.zoom)}%
            </button>
            <Tool title="Zoom out" onClick={() => studio.current?.zoomBy(0.8)}>
              <Minus />
            </Tool>
          </div>
          <Tool className="float fit" title="Fit plot (F)" onClick={() => studio.current?.reset(view.top)}>
            <Maximize />
          </Tool>
        </div>
        {toast && (
          <div role="status" className="toast">
            {toast}
          </div>
        )}
      </main>
      <Status b={b} selected={selected} position={position} />
      {modal && (
        <Dialog
          mode={modal}
          plot={plot}
          commit={(p) => {
            commit(p)
            if (modal === 'new') {
              setBrushes(defaults)
              setTab(0)
              resetCamera.current = true
            }
          }}
          close={() => setModal(undefined)}
        />
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
