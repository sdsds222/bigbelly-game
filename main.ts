import {english,tr,applyLocale,ingredientName,foodName,venueName,stageName,drinkName} from './locale'
import { createSpecial } from './lobby'
import { showFigure } from './figure'
import * as T from 'three'
import { Food, width, height, outline } from './volume'
import { biteLabels, names, colors, phases, texture, firstFilling, fillings, newFillings } from './foods'
import { shader } from './surface'
import { Round, limit, stats, beltSpeed, throatLimit, levels, colaSize, venues, stageCode, beltBatch, beverages } from './rules'
import { paintKitchen } from './kitchen'
import { fx, wake, toggle, muted, scoreTier, soundscape } from './sound'
import beltMusic from './audio/belt.mp3'
import dinerMusic from './audio/diner.mp3'
import teaMusic from './audio/tea.mp3'
import masalaMusic from './audio/masala.mp3'
import cantinaMusic from './audio/cantina.mp3'
import izakayaMusic from './audio/izakaya.mp3'
import roomNoise from './audio/room.mp3'
const venueMusic=[beltMusic,dinerMusic,teaMusic,masalaMusic,cantinaMusic,izakayaMusic]
const $ = (id: string) => document.getElementById(id)!
const canvas = $('world') as HTMLCanvasElement
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 5000)
camera.position.z = 2000
camera.updateMatrixWorld()
const V = T.Vector3
const light = new T.DirectionalLight(0xfff9eb, 2)
light.position.set(-4, 6, 4)
scene.add(new T.HemisphereLight(0xfffdf4, 0xf7bc99, 2), light)
function drink(cola: boolean, venue=1) {
  const group = new T.Group()
  const glass = new T.MeshPhongMaterial({
    color: 0xddfbff,
    transparent: true,
    opacity: 0.29,
    shininess: 75,
    depthWrite: false,
  })
  const inside = new T.MeshPhongMaterial({
    color: cola ? beverages[venue].color : 0x75d8ff,
    transparent: !cola,
    opacity: cola ? 1 : 0.71,
  })
  for (const [geo, mat, y] of [
    [new T.CylinderGeometry(1.47, 1.16, 5.5, 40, 1, true), glass, 0],
    [new T.CylinderGeometry(1.36, 1.12, 4.32, 40), inside, -0.44],
    [new T.TorusGeometry(1.46, 0.068, 8, 50), glass, 2.75],
    [new T.TorusGeometry(1.16, 0.125, 8, 50), glass, -2.69],
    [new T.TorusGeometry(1.33, 0.044, 8, 50), new T.MeshBasicMaterial({ color: 0xfffeed }), 1.72],
  ] as const) {
    const obj = new T.Mesh(geo, mat)
    if (geo.type === 'TorusGeometry') obj.rotation.x = Math.PI / 2
    obj.position.y = y
    if (mat === inside) obj.name = 'liquid'
    if (y === 1.72) obj.name = 'surface'
    group.add(obj)
  }
  for (const [x, y, h] of [
    [-0.81, 0.56, 3.3],
    [-0.76, -1.55, 0.54],
    [0.93, 0.53, 1.78],
  ]) {
    const line = new T.Mesh(
      new T.CapsuleGeometry(0.063, h, 4, 8),
      new T.MeshBasicMaterial({ color: 0xffffff, opacity: 0.82, transparent: true }),
    )
    line.position.set(x, y, 1.07)
    line.rotation.z = x < 0 ? -0.04 : 0.04
    group.add(line)
  }
  if (cola) {
    const top = group.getObjectByName('surface')!
    const foam = new T.MeshBasicMaterial({ color: venue===4 ? 0x9f5e2d : venue===1 ? 0xffc77a : 0xffefcd })
    if(venue>=3) {
      const cap=new T.Mesh(new T.CircleGeometry(1.32,40),new T.MeshBasicMaterial({color:venue===5?0xbfd78b:0xffebc8,side:T.DoubleSide}))
      cap.position.z=.012
      top.add(cap)
      for(let j=0;j<3;j++){
        const ring=new T.Mesh(new T.TorusGeometry(.34+.26*j,.044,6,34),new T.MeshBasicMaterial({color:venue===3?0xffad17:venue===4?0xbc7440:0xf5ffe6}))
        ring.scale.y=venue===4?1:.63
        ring.position.z=.035
        top.add(ring)
      }
    }
    if(venue===2) {
      const pearl=new T.SphereGeometry(.194,12,8)
      const dark=new T.MeshPhongMaterial({color:0x321621,shininess:80})
      for(let j=0;j<30;j++){
        const dot=new T.Mesh(pearl,dark)
        dot.position.set(Math.sin(j*2.39)*1.065,-2.41+.365*(j%3),Math.cos(j*2.39)*1.065)
        dot.name='pearl'
        group.add(dot)
      }
    }
    const bead = new T.SphereGeometry(0.052, 6, 5)
    for (let i = 0; i < 54; i++) {
      const b = new T.Mesh(bead, foam),
        a = i * 2.4,
        r = 0.25 + 1.06 * Math.sqrt(i / 54)
      b.position.set(r * Math.cos(a), r * Math.sin(a), 0.028)
      b.scale.setScalar(0.5 + Math.random())
      top.add(b)
    }
    for (let i = 0; i < (venue===3?0:2); i++) {
      const ice = new T.Mesh(
        new T.BoxGeometry(0.86, 0.87, 0.8),
        new T.MeshPhongMaterial({ color: 0xffe2ba, transparent: true, opacity: 0.65 }),
      )
      ice.position.set(i === 0 ? 0.48 : -0.5, i === 0 ? 0.29 : -0.3, 0.1)
      ice.rotation.set(0.3, 0.26, i * 1.4 + 0.32)
      top.add(ice)
    }
    const straw = new T.Mesh(
      new T.CylinderGeometry(venue===2?.19:.092, venue===2?.19:.092, 7.2, 12),
      new T.MeshBasicMaterial({ color: [0,0xff3959,0x411829,0x874923,0xc88338,0x275629][venue] }),
    )
    straw.rotation.z = -0.24
    straw.position.set(0.32, 1, -0.37)
    if(venue!==3) group.add(straw)
  }
  const label = document.createElement('canvas')
  label.width = 192
  label.height = 128
  const ctx = label.getContext('2d')!
  const map = new T.CanvasTexture(label)
  map.colorSpace = T.SRGBColorSpace
  const badge = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, depthWrite: false }))
  badge.scale.set(2.23, 1.49, 1)
  group.userData.badge = badge
  badge.renderOrder = 20
  group.add(badge)
  group.userData.mark = (text: string) => {
    if (group.userData.text === text) return
    group.userData.text = text
    ctx.clearRect(0, 0, 192, 128)
    ctx.font = cola ? 'bold 76px Arial' : 'bold 146px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.strokeStyle = cola ? '#3b1624' : '#12506e'
    ctx.lineWidth = 12
    ctx.strokeText(text, 96, 68)
    ctx.fillStyle = '#fff'
    ctx.fillText(text, 96, 68)
    map.needsUpdate = true
  }
  if (!cola) group.userData.mark('∞')
  return group
}
const shadowCanvas = document.createElement('canvas')
shadowCanvas.width = shadowCanvas.height = 128
const pen = shadowCanvas.getContext('2d')!,
  g = pen.createRadialGradient(64, 64, 0, 64, 64, 64)
g.addColorStop(0, '#130916cc')
g.addColorStop(0.63, '#160b1488')
g.addColorStop(1, '#7d300700')
pen.fillStyle = g
pen.fillRect(0, 0, 128, 128)
const shadows = names.slice(0, 7).map(() => {
  const mesh = new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(shadowCanvas), depthWrite: false }),
  )
  scene.add(mesh)
  return mesh
})
let seed = 1,
  game = new Round(),
  foods: Food[] = []
const materials = names.map((_, i) => shader(i))
const lobby = $('lobby') as HTMLDialogElement
const special = createSpecial(materials[2])
const cups=beverages.map((_,i)=>drink(true,i))
const drinks = [drink(false), cups[1]]
scene.add(...drinks)
const rewardCup = drink(true)
rewardCup.userData.mark('×1')
let objects: T.Group[] = [],
  layout: number[][] = [],
  places = [0, 1, 2, 3, 4, 5, 6],
  held = -1
let W = document.documentElement.clientWidth,
  H = document.documentElement.clientHeight,
  portrait = false,
  zoom = 1,
  magnify = 1
const MIN_VIEW_ZOOM = 0.75,
  MAX_VIEW_ZOOM = 3
// The selected dish stays on the belt. Its miniature shares the live geometry.
const miniature = new T.Group()
scene.add(miniature)
function syncMiniature(k: number) {
  miniature.clear()
  for (const mesh of foods[k].blocks.values()) miniature.add(new T.Mesh(mesh.geometry, mesh.material))
}
let drawRail: (t: number, active?: number) => void = () => {},
  travel = 0,
  templates: Food[] = [],
  bag: number[] = [],
  batch = 0
let preparation: { food: Food, steps: Generator } | undefined
function prepareNextDish() {
  if (!preparation) {
    const kind = bag.find(k => k!==6 && !templates[k])
    if (kind === undefined) return
    const food = new Food(kind, randomSeed(), materials[kind], undefined, true)
    preparation = { food, steps: food.buildSlices() }
  }
  const until = performance.now() + 2.5
  do {
    if (preparation.steps.next().done) {
      const f = preparation.food
      templates[f.kind] = f
      preparation = undefined
      return
    }
  } while (performance.now() < until)
}
function nextDish() {
  const kind = bag.shift()!
  if (preparation?.food.kind === kind) {
    while (!preparation.steps.next().done) { /* finish on demand */ }
    templates[kind] = preparation.food
    preparation = undefined
  }
  const f = templates[kind] ?? new Food(kind,randomSeed(),materials[kind],undefined,kind===6)
  delete templates[kind]
  if (kind===6) f.add(rewardCup)
  if (!bag.length) {
    bag = beltBatch(game.elapsed, ++batch, kind,Math.random,seed)
    for (const cached of templates) {
      if (cached && !bag.includes(cached.kind)) {
        cached.dispose()
        delete templates[cached.kind]
      }
    }
  }
  f.rotation.set(0.43, phases[kind], kind === 4 ? 0.32 : 0)
  return f
}
const pitch = 0.25
function positionRail() {
  for (let i = 1; i <= 5; i++) layout[i][0] = (i - 1) * pitch
}
// A departed dish remains drawable, but is no longer in the selection or bite lists.
const departures: {food:Food, start:T.Vector3, size:number, age:number}[]=[]
function advanceDepartures(delta:number) {
  for(let i=departures.length-1;i>=0;i--){
    const d=departures[i]
    d.age+=delta
    const t=Math.min(1,d.age/.48)
    if(t>=1){
      scene.remove(d.food)
      d.food.dispose()
      departures.splice(i,1)
      continue
    }
    const slide=t*t*(2-t)
    d.food.position.copy(d.start)
    d.food.position.x-=slide*(d.start.x+W*.5+d.size*6)
    d.food.position.y+=Math.sin(t*Math.PI)*H*.08-t*t*H*.19
    d.food.rotation.z+=delta*.96
    d.food.scale.setScalar(d.size*(1-.65*slide))
  }
}
function moveRail() {
  if (!game.endless) return
  if (!game.ended && !menu.open && !guide.open && game.running) {
    const d = dt * beltSpeed(game.elapsed)
    travel += d
    for (let i = 1; i <= 5; i++) {
      const slot = layout[i]
      slot[0] -= d
      const edge = -slot[2] / W
      if (slot[0] <= edge) {
        slot[0] = edge + 5 * pitch - ((edge - slot[0]) % (5 * pitch))
        const k = places[i]
        const leaving=foods[k]
        if (held === k) {
          cancel()
          recentAim=null
          departures.push({food:leaving,start:leaving.position.clone(),size:leaving.scale.x,age:0})
          held = -1
          miniature.clear()
          if (!game.blocked) say(tr('哎，没赶上！我瞧瞧下一盘。','Missed it! What’s next?'))
        } else {
          scene.remove(leaving)
          leaving.dispose()
        }
        const f = nextDish()
        foods[k] = f
        objects[k] = f
        scene.add(f)
      }
    }
  }
  drawRail(travel, held >= 0 ? held + 1 : -1)
}
function resize() {
  W = document.documentElement.clientWidth
  H = document.documentElement.clientHeight
  portrait = W < H
  renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio,Math.min(1.4,Math.sqrt(2300000/(W*H))))))
  renderer.setSize(W, H, false)
  camera.left = -W / 2
  camera.right = W / 2
  camera.top = H / 2
  camera.bottom = -H / 2
  camera.updateProjectionMatrix()
  if (lobby.open) { special.resize(W,H); return }
  const u = Math.min(W, H * 1.78)
  const previous = layout
  layout = portrait
    ? [
        [0.5, 0.516, Math.min(W * 0.368, H * 0.273)],
        [0.136, 0.645, W * 0.108],
        [0.37, 0.713, W * 0.109],
        [0.864, 0.645, W * 0.108],
        [0.63, 0.713, W * 0.109],
        [0.09, 0.44, W * 0.067],
        [0.91, 0.44, W * 0.067],
      ]
    : [
        [0.5, 0.625, u * 0.213],
        [0.21, 0.482, u * 0.096],
        [0.195, 0.713, u * 0.105],
        [0.79, 0.482, u * 0.096],
        [0.805, 0.713, u * 0.105],
        [0.071, 0.59, u * 0.048],
        [0.929, 0.59, u * 0.048],
      ]
  const count=levels[game.stage].dishes.length
  if(!game.endless && count<5) {
    // Keep drink IDs 5 and 6 stable as the side plates change.
    const n=count-1
    const sides = portrait
      ? Array.from({length:n},(_,j)=>[(j+.5)/n,.69,W*(n===2?.137:.126)])
      : n===2 ? [[.211,.61,u*.116],[.789,.61,u*.116]]
        : [layout[1],layout[2],[.79,.61,u*.116]]
    layout.splice(1,4,...sides)
  }
  if (game.endless) {
    layout[0] = [0.5, portrait ? 0.484 : 0.485, Math.min(W * 0.34, u * 0.184 * (portrait ? 1.68 : 1))]
    layout.length = 6
    for (let i = 1; i <= 5; i++) layout[i] = [previous[i]?.[0] ?? 0, portrait ? 0.675 : 0.692, u * (portrait ? 0.115 : 0.088)]
    if (!game.running || previous.length !== 6) positionRail()
  }
  // Give the two rows a little more clearance without moving the single side plate.
  if(!game.endless && !portrait && count>=4){
    layout[1][1]-=.021
    if(count===5) layout[3][1]-=.021
  }
  // Reserve the measured dock and safe area even on short screens.
  const dock = document.querySelector('header')!
  const bottom = dock.getBoundingClientRect().top - $('chat').offsetHeight - 6
  const edge = Math.max(...layout.map(([, y, r]) => y * H + r * 0.44))
  const shift = Math.max(0, edge + 8 - bottom) / H
  for (const slot of layout) slot[1] -= shift
  drawRail = paintKitchen($('kitchen') as HTMLCanvasElement, layout, game.endless, levels[game.stage].venue)
}
window.addEventListener('resize', resize)
resize()
const ray = new T.Raycaster(),
  pointer = new T.Vector2(-900, -900)
// The reticle uses the very same tooth arc as the cutter. Start at twelve o'clock.
const mouth = $('mouth'),
  jaw = mouth.querySelector('svg')!
const contour =
  Array.from({ length: 160 }, (_, i) => {
    const angle = Math.PI * (i / 80 - 0.5),
      x = Math.cos(angle),
      y = Math.sin(angle)
    const r = outline(x, y)
    return (i ? 'L' : 'M') + (100 * x * r).toFixed(2) + ' ' + (((100 * height) / width) * y * r).toFixed(2)
  }).join('') + 'Z'
$('lip').setAttribute('d', contour)
$('mouthArc').setAttribute('d', contour)
const control = (x: number, y: number) => {
  pointer.set(x, y)
  ray.setFromCamera({ x: (2 * x) / W - 1, y: 1 - (2 * y) / H } as T.Vector2, camera)
}
function setMagnify(value: number) {
  const next = Math.max(MIN_VIEW_ZOOM, Math.min(MAX_VIEW_ZOOM, value))
  if (game.ended || next === magnify) return
  magnify = next
}
function target() {
  const x = pointer.x,
    y = pointer.y
  // A narrow glass should still be easy to tap on a phone.
  for (let i = 5; !game.endless && i < 7; i++) {
    const [a, b, r] = layout[places.indexOf(i)]
    if (Math.abs(x - W * a) <= Math.max(22, r * 0.8) && y >= H*b - r*2.85 && y <= H*b + r*0.22) return i
  }
  // Projected plates overlap on wide screens. Pick the visible mesh first,
  // then use plate hit areas for the empty space around the food.
  if(!game.endless && pointer.x>=0 && pointer.y>=0){
    const hit=ray.intersectObjects(foods,true)[0]
    if(hit) return foods.indexOf(hit.object.userData.food)
  }
  for (let i = 0; i < (game.endless ? 6 : foods.length); i++) {
    const [a, b, r] = layout[i]
    const k = places[i],
      item = objects[k]
    if (game.endless && i>0 && foods[k].kind===6) {
      if (item.visible && Math.abs(x-W*a)<r*.8 && y>H*b-r*2.85 && y<H*b+r*.25) return k
      continue
    }
    if (i === 0) {
      if (game.endless && held >= 0 && ray.intersectObject(item, true).length) return k
      if (held < 0 && !(game.endless && game.running) && Math.hypot((x - W / 2) / (r * 0.91), (y - (H * b - r * 0.33)) / (r * 0.82)) < 1)
        return k
    } else if (
      Math.hypot((x - W * a) / r, (y - H * b + r * 0.31) / (r * 1.02)) < 1
    )
      return k
  }
  return -1
}
const offsets = [3.4, 1.39, 3.37, 3.45, 2.92, 2.75, 2.75, 4.48, 3.18, 2.4, 2.74, 2.8, 3.72, 4.57, 2.59, 2.59, 3.35, 2.66, 2.22, 2.33, 3.61, 3.22, 2.08, 2.05, 2.36, 3.1,2.14,1.15,1.6,1.74,2.12,2.22,2.86,2.08,2.05,1.54,1.03,1.25,1.38,1.21,2.35,1.85,3.28,1.76,1.66,1.8,1.42,2.26,2.53,2.8,1.85,1.23,2.76,2.08,1.65,2.19,2.02,2.88,2.53]
const sizes = [0.137, 0.157, 0.169, 0.133, 0.155, 0.48, 0.48, 0.146, 0.15, 0.149, .17, .158, .179, .15, .147, .15, .148, .15, .153, .147, .187, .146, .15, .14, .19, .149,.19,.155,.154,.163,.147,.155,.17,.153,.135,.159,.165,.188,.154,.153,.159,.176,.157,.146,.162,.15,.16,.144,.17,.16,.157,.152,.136,.148,.15,.145,.151,.154,.144]
if ([sizes,offsets,phases].some(values=>values.length!==names.length)) throw new Error('Missing dish layout')
let rotating = false,
  down = false,
  waiting = false,
  touch = false,
  startX = 0,
  startY = 0,
  lastX = 0,
  lastY = 0,
  pressed = 0
let popup = 0,
  cooldown = 0,
  time = performance.now(),
  debug = false,
  frames = 0,
  fps = 0,
  epoch = time
let bite: null | { food: Food; plan: ReturnType<Food['plan']>; ms: number; t: number; x: number; y: number } =
  null
// Once a piece is detached, its timer belongs to the player, independent of selection.
let chewing: null | {
  kind: number
  amount: Float64Array
  portion: ReturnType<typeof stats>
  x: number
  y: number
  elapsed: number
  chew: number
  total: number
  cycles: number
  nextCrunch: number
  swallowing: boolean
} = null
const guide = $('guide') as HTMLDialogElement,
  end = $('end') as HTMLDialogElement
function arrange(t: number) {
  const focus = game.endless && ((!game.running && !game.ended) || held >= 0)
  miniature.visible = focus
  for (let i = 0; i < layout.length; i++) {
    if (game.endless && i === 0 && !focus) continue
    const [a, b, r] = layout[i],
      k = places[i],
      mini = focus && i !== 0 && k === places[0],
      item = mini ? miniature : objects[k]
    const type = k < 5 ? foods[k].kind : k
    const hover = i === 0 && held >= 0
    // Depth belongs to the plate, not to whichever dish currently occupies it.
    const paired = !game.endless && !portrait && i>0 && k<5 && (i<=2 ? foods.length>=4 : foods.length===5)
    const rear = paired && i%2===1
    let scale = i === 0 ? r * 0.154 : r * sizes[type]
    if(paired && !rear){
      const gap=(b-layout[i-1][1])*H
      const available=gap-.24*layout[i-1][2]
      scale=Math.min(scale,available/item.userData.tableHeight)
    }
    if (hover) scale *= magnify
    if (k >= 5) {
      const w = portrait ? 2.65 : 2.23
      item.userData.badge.scale.set(w, w * 2 / 3, 1)
    }
    const targetY = hover
      ? H * (game.endless ? 0.296 : portrait ? 0.368 : 0.412)
      : H * b - scale * offsets[type] * 0.91
    const targetZ = i === 0 ? 350 : rear ? -2.3*r : 0
    const x = (a - 0.5) * W,
      y = H * 0.5 - targetY
    const phase = hover && bite?.food === item ? bite.t / bite.ms : 0
    const sway = Math.sin(phase * Math.PI) * Math.sin(phase * Math.PI * 2) * Math.min(6, scale * 0.14)
    const bob = hover ? Math.sin(t * 0.0022) * 3 : 0
    const mix = Math.min(1, 1 - Math.pow(0.000001, dt))
    if (!item.userData.ready || (game.endless && i > 0)) {
      item.position.set(x, y, targetZ)
      item.scale.setScalar(scale)
      item.userData.ready = true
    } else {
      item.position.lerp(new V(x + sway, y + bob - Math.abs(sway) * 0.63, targetZ), mix)
      item.scale.setScalar(T.MathUtils.lerp(item.scale.x, scale, mix))
    }
    if (mini) item.rotation.set(0.43, phases[type], type === 4 ? 0.32 : 0)
    if (!hover)
      item.quaternion.slerp(
        new T.Quaternion().setFromEuler(new T.Euler(0.43, phases[type] || 0, type === 4 ? 0.32 : 0)),
        mix,
      )
    const s = shadows[i]
    s.position.set(x + r * 0.06, H * (0.5 - b), Math.min(-250,targetZ-1.15*r))
    s.scale.set(1.8 * r, 0.59 * r, 1)
    s.material.opacity = hover ? 0.51 : 1
  }
  scene.updateMatrixWorld()
}
function hint(s: string) {
  $('notice').textContent = s
  popup = performance.now() + 1480
}
function cancel() {
  bite = null
  rotating = false
  waiting = false
  down = false
  mouth.hidden = true
}
function select(k: number) {
  if (lobby.open || game.ended || guide.open || menu.open) return
  if (game.endless && k >= 0) {
    if (k >= foods.length) return
    const [x, , radius] = layout[k + 1]
    if (x * W - radius >= W || x * W + radius <= 0) return
  }
  cancel()
  if (k === 6 && !game.cola) {
    hint(drinkName(levels[game.stage].venue)+tr('已喝完',' is empty'))
    return
  }
  if (k < 0) {
    recentAim=null
    held = -1
    return
  }
  if (game.endless && foods[k].kind===6) {
    if (!game.running || !foods[k].visible || chewing || performance.now()<cooldown) return
    foods[k].visible=false
    const v=new Float64Array(colors.length)
    v[22]=colaSize
    const gain=credit(6,stats(v))
    fx('drink')
    cooldown=performance.now()+330
    floating(tr('可乐 +','Cola +')+Math.round(gain)+' kcal',pointer.x,pointer.y,gain)
    return
  }
  if (k < 5 && !foods[k]?.blocks.size) {
    hint(tr('已经吃完啦','All gone!'))
    return
  }
  if (!game.running) {
    game.running = true
    time = performance.now()
    $('start').hidden = true
    resize()
  }
  if (k >= 5) {
    if (chewing) return
    if (!game.blocked && performance.now() < cooldown) return
    const clearing = k === 5 && game.load > 0
    const v = new Float64Array(colors.length)
    v[k + 16] = k === 6 ? colaSize : 24
    const amount = credit(k, stats(v))
    cooldown = performance.now() + 330
    fx('drink')
    floating(
      k === 5 ? (clearing ? tr('已吞咽','Swallowed') : tr('解渴','Refreshing')) : '+' + Math.round(amount) + ' kcal',
      pointer.x,
      pointer.y,
      k===6 ? amount : undefined, 22, k===6?[{name:drinkName(levels[game.stage].venue),share:1}]:[],
    )
    if (clearing) $('notice').textContent = ''
    say(k === 5 ? tr('喝口水，缓一缓～','A sip of water…') : drinkName(levels[game.stage].venue)+tr('，顺下去了！',' went down nicely!'))
    objects[k].position.y += 18
    return
  }
  if (game.endless) syncMiniature(k)
  else places[places.indexOf(k)] = places[0]
  places[0] = k
  held = k
  foods[k].rotation.set(0, 0, 0)
  lastChat = -Infinity
  const type = foods[k].kind
  say(english?'I’ll try the '+foodName(type).toLowerCase()+'!':
    ['我先尝尝蛋糕里的夹心。', '牛排切开是什么颜色？', '先从芝士这层吃吧', '有点干，先吃口西瓜吧。', '鸡腿看起来好脆！', '', '', '让我咬开看看，有没有夹心？', '鸡排上好多酱！', '这块巧克力好厚！'][
      type
    ] ?? ({
      10: '肉包里是不是还藏了蛋黄？',
      12: '豆沙里还有一层！',
      13: '我先啃一口饼边。',
      14: '芝士好像藏在面皮下面',
      15: '这块里面有榛果酱吗？',
      17: '卷饼切面有条金色的线！',
      21: '我猜这饭团的馅儿有点偏。',
      22: '两头都有开心果碎吗？',
      23: '巧克力藏在酥皮里面',
      24: '抹茶大福里有几层？',
      25: '猪排里有明太子酱！',
      26: '来口布丁，顺一顺。',
      27: '巧克力淋得多，饼里也有吗？',
      28: '脆脆的糖壳，里面是什么？',
      29: '黄油藏在番茄下面吗？',
      30: '三片里哪片有芝士？',
      31: '这巧克力酱看起来好浓！',
      32: '我先从有草莓的这头吃。',
      33: '脆皮下面那层白花花的！',
      34: '鸭胸下面这一层油亮亮的！',
      35: '叉烧的焦边好香！',
      36: '肠粉里面是叉烧吗？',
      37: '蛋挞芯看着好嫩！',
      38: '侧面能看到鸭肉和甜面酱！',
      39: '这黄瓜咬着真脆！',
      40: '肘子这层皮炖得真软糯！',
      42: '虾仁底下还藏着牛油果酱！',
      43: '我得顺着饼边找找辣肠。',44: '我先尝一块厚蛋烧。',45: '这层炸衣里面有多大的虾？',
      50: '我想蘸点浓咖喱，配着鸡肉一起吃。',51: '这烤馕一股蒜香！',
      52: '三角酥鼓起来的地方有馅吗？',53: '让我找找米饭下面的鸡肉。',54: '烤奶酪配彩椒，好香！',
      47: '整只烤乳猪来了！我先尝尝脆皮。',
      48: '我在看布丁，布丁也在看我……',
      49: '咦？这汉堡怎么中间漏风！',
      46: '蒲烧汁都渗到米饭里了！',
      41: '掰开白吉馍，里面还藏着腊汁肉！',
    } as Record<number, string>)[type] ?? '来一口' + names[type] + '！',
  )
  fx('tap')
}
function underMouth() {
  if (held < 0 || rotating || guide.open || menu.open || game.ended) return
  const item = foods[held]
  const hit = ray.intersectObject(item)[0]
  if (!hit) return
  const q = item.quaternion.clone().invert()
  const local = (v: T.Vector3) => v.applyQuaternion(q)
  return {
    item,
    hit,
    p: item.worldToLocal(hit.point.clone()),
    dir: local(new V(0, 0, -1)),
    right: local(new V(1, 0, 0)),
    up: local(new V(0, 1, 0)),
  }
}
function chomp() {
  if (!game.running || game.blocked || bite || chewing || performance.now() < cooldown) return
  const m = underMouth()
  if (!m) return
  const plan = m.item.plan(m.p, m.dir, m.right, m.up),
    s = stats(plan.amount)
  if (plan.chip) {
    bite = {
      food: m.item,
      plan,
      ms: 720,
      t: 0,
      x: pointer.x,
      y: pointer.y,
    }
    return
  }
  if (s.vol < 0.012) {
    if (plan.bone) {
      fx(m.item.kind===54?'wood':'bone')
    }
    cooldown = performance.now() + 243
    return
  }
  bite = { food: m.item, plan, ms: game.timing(s).close * 1000, t: 0, x: pointer.x, y: pointer.y }
}
function floating(text: string, x: number, y: number, gain?:number, rise=22, labels:ReturnType<typeof biteLabels>=[]) {
  const el = document.createElement('div')
  el.className = 'float'
  if(gain!==undefined){
    el.classList.add(['gain-low','gain-mid','gain-rich','gain-peak'][scoreTier(gain)])
  }
  el.textContent = text
  if(labels.length){
    el.classList.add('withIngredients')
    const row=document.createElement('div')
    row.className='ingredients'
    for(const {name,share} of labels){
      const tag=document.createElement('span')
      tag.textContent=ingredientName(name)
      // Relative to the biggest portion in this bite, with a legibility floor for traces.
      const ratio=share/labels[0].share
      tag.style.fontSize='max('+(10+7*ratio)+'px,'+(1.12*ratio)+'em)'
      tag.dataset.share=String(share)
      row.append(tag)
    }
    el.append(row)
  }
  el.style.left = Math.min(W - 68, Math.max(68, x)) + 'px' 
  el.style.top = Math.max(44,y-rise) + 'px'
  document.body.append(el)
  if(labels.length){
    const half=el.offsetWidth/2+6
    el.style.left=Math.max(half,Math.min(W-half,x))+'px'
    el.style.top=Math.max(el.offsetHeight+34,y-rise-10)+'px'
  }
  setTimeout(() => el.remove(), 960)
}
const crumbs: { mesh: T.Mesh; v: T.Vector3; life: number }[] = []
const dropGeo = new T.SphereGeometry(1, 8, 6)
const crumbGeo = new T.IcosahedronGeometry(1, 0)
const crumbsMat = colors.map((c) => new T.MeshLambertMaterial({ color: '#' + c }))
function say(message: string) {
  if ($('chatLine').textContent !== message) {
    $('chat').animate([{ opacity: 0.3, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], 200)
  }
  $('chatLine').textContent = message
}
let lastChat = -Infinity, lastDiscovery = -Infinity
function reaction(kind: number, amount: Float64Array) {
  const heart = document.createElement('div')
  heart.className = 'heart'
  heart.textContent = '♥'
  heart.style.left = 92 + Math.random() * 4 + '%'
  heart.style.color = ['#ff5076', '#ff8b9f', '#ffac76'][Math.floor(Math.random() * 3)]
  document.body.append(heart)
  setTimeout(() => heart.remove(), 1500)
  const now = performance.now()
  const found = fillings.findIndex((_, i) => amount[firstFilling+i] >= .55)
  const filling=fillings[found] ?? newFillings[newFillings.findIndex((_,i)=>amount[48+i]>=.55)]
  if (filling && now - lastDiscovery >= 2400) {
    lastChat = lastDiscovery = now
    say(tr('我咬到' + filling + '了！','I found '+ingredientName(filling).toLowerCase()+'!'))
    return
  }
  if (now - lastChat < 3800) return
  lastChat = now
  if(english){
    const lines=[
      amount[3]>.45?'I found chocolate!':'Where’s the filling?', 'I love that marbling.',
      amount[7]&&amount[8]?'Cheese and beef in one bite!':'I want some cheese with that patty.',
      amount[14]?'So refreshing!':'Oops, I got the rind!',amount[18]>.32?'That’s spicy!':'What a crunch!',
      '','','Just one more bite…','So tender inside!','I could use a cola.',
      'I’ll dig for that yolk.','Just enough fat!','I can taste the sesame.','I love this crust.',
      'How many layers are left?','I taste cocoa!','What a crunchy shell!','I’ll try the other side.','Perfectly grilled!',
      'That’s a thick slice!','So much filling!','I’ll take a deeper bite.',
      'Where’s the next pistachio pocket?','Where’s the chocolate?','That’s sticky!','Where’s the roe?','That went down easily.',
      'I want every drop of syrup.','So sour!','Is that butter?','I need more salsa.','I love the bean paste.','Cream on my chin!',
      'Crispy skin!','I’ll try the breast next.','I love the charred edges.','So silky!','Crumbs everywhere!',
      'Just a few bites left.','Nice and fresh!','That pork melts in my mouth.','The bread soaked up all the juices!',
      'That shrimp is so tender!','I can see the layers now.','Such a soft omelet!','I love that crunch!','The rice soaked up the sauce.','That crackling!','It’s staring at me!','A burger with a hole?',
      'So creamy!','I can smell garlic.','I’ll bite through the crust.','Where’s the chicken?','I love grilled paneer.'
    ]
    say(lines[kind]||'One more bite!')
    return
  }
  const thoughts = [
    amount[3] > .45 ? '嗯，巧克力好浓！我还想再咬一口。' : '让我找找，夹心藏在哪儿了？',
    '我就喜欢这种带点油花的牛排。', amount[7] && amount[8] ? '这一口，肉饼和芝士都有了！' : '下一口，我想把芝士和肉饼一起咬下来。',
    amount[14] ? '呼，这一口真解渴！' : '哎呀，我啃到瓜皮了。',
    amount[18] > .32 ? '嘶，好辣！让我缓缓。' : '咔嚓！这鸡腿真脆。',
    '', '', '甜甜圈嘛，再吃一口就好。', '这鸡排，外脆里嫩！', '吃完这口，我想喝点可乐。',
    '我得咬深点，找找蛋黄。', '肥瘦一起吃，正好！', '嚼起来还有芝麻香。', '我最喜欢这圈脆饼边了。',
    '还有几层才到底呀？', '唔，可可粉有点苦。', '这脆壳一咬就碎了！', '我换一边咬咬看。', '这玉米烤得刚刚好。',
    '好厚的三文鱼，一口差点没咬完。', '这一卷塞得可真满！', '我再往饭团里咬一口。',
    '我得找找下一团开心果馅。', '巧克力会藏在哪一段呢？', '这大福好黏牙呀。', '我转一转，找找明太子。', '布丁滑溜溜的，真好咽。',
    '我想把格子里的酱也吃干净。','酸得我眯起眼了！','我好像闻到黄油香了。','我再蘸点酱就好了。','我喜欢这层豆沙。','奶油沾嘴角了。',
    '这层皮嚼起来真脆！','鸭皮真香，下一口吃鸭肉。','我就爱叉烧这点焦香。','肠粉好滑，一下就咽了。','酥皮掉了我一桌。','这一卷刚好够我咬几口。','嗯，清爽多了！',
    '肘子炖得真软，几乎不用嚼。','肉汁都浸进馍里了，真香！',
    '虾仁好嫩！','我看到饼里的夹层了！','鸡蛋卷软乎乎的。','这一口炸衣真酥！','这饭浸了蒲烧汁，真香。',
    '这烤猪皮嚼起来咔嚓响！','嘿，这眼珠是果冻做的！','我得绕着圈找开心果酱。',
    '这咖喱里还有腰果香！','蒜香黄油都浸进馕里了。','我想再咬一口酥皮。','米饭底下有酥油！','奶酪烤得刚刚好。',
  ]
  say(thoughts[kind] || '嗯，再来一口。')
}
function finishBite() {
  if (!bite || game.ended || game.blocked) return
  const { food, plan, x, y } = bite,
    s = stats(plan.amount)
  const fragments = plan.commit()
  if (game.endless) syncMiniature(held)
  let budget = 48
  for (const part of fragments.sort((a, b) => b.volume - a.volume)) {
    const at = food.localToWorld(part.center.clone())
    const count = Math.min(budget, Math.ceil(1 + part.volume * 5))
    budget -= count
    for (let i = 0; i < count; i++) {
      const mesh = new T.Mesh(crumbGeo, crumbsMat[part.material])
      const size = food.scale.x * Math.cbrt(part.volume / count) * (0.19 + 0.2 * Math.random())
      mesh.scale.set(size * 1.3, size * 0.85, size)
      mesh.position.copy(at)
      mesh.position.x += (Math.random() - 0.5) * size * 3
      mesh.position.y += (Math.random() - 0.5) * size * 2
      scene.add(mesh)
      crumbs.push({
        mesh,
        v: new V((Math.random() - 0.5) * 150, -25 - Math.random() * 80, 25),
        life: 0.66 + Math.random() * 0.16,
      })
    }
    if (!budget) break
  }
  if (plan.chip) {
    fx('bone')
    for (let j = 0; j < 4; j++) {
      const mesh = new T.Mesh(crumbGeo, crumbsMat[19])
      mesh.position.set(x - W / 2, H / 2 - y, 690)
      mesh.scale.set(2.5, 1.3, 1.5)
      scene.add(mesh)
      crumbs.push({ mesh, v: new V(Math.random() * 230 - 115, Math.random() * 150, 0), life: 0.3 })
    }
    bite = null
    down = waiting = false
    cooldown = performance.now() + 180
    return
  }
  const { chew, swallow } = game.timing(s)
  chewing = {
    kind: food.kind,
    portion: s,
    amount: plan.amount,
    x,
    y,
    elapsed: Math.max(0, (bite.t - bite.ms) / 1000),
    chew,
    total: chew + swallow,
    cycles: Math.max(1, Math.round(chew / 0.205)),
    nextCrunch: 0.85 * chew / Math.max(1, Math.round(chew / 0.205)),
    swallowing: false,
  }
  const brittle = plan.amount.findIndex((v, i) => v > s.vol * 0.12 && ['crisp', 'crust'].includes(texture[i]))
  const first = brittle > 0 ? brittle : s.main
  fx('bite', s.hard, texture[first], first)
  reaction(food.kind, plan.amount)
  // Sample the actual mix, so flesh and crust can shed different pieces on the same bite.
  for (let id = 1; id < plan.amount.length; id++) {
    const vol = plan.amount[id]
    if (!vol) continue
    const style = texture[id],
      brittle = style === 'crust' || style === 'crisp'
    const strand = style === 'fiber',
      drop = style === 'juicy' || style === 'sauce',
      soft = style === 'cream' || style === 'fudge'
    const count = Math.round(Math.min(1, vol / 4) * (brittle ? 19 : soft ? 3 : strand ? 7 : 10))
    const speed = brittle ? 550 : drop ? 375 : soft ? 115 : strand ? 218 : 345
    for (let i = 0; i < count; i++) {
      const mesh = new T.Mesh(drop || soft ? dropGeo : crumbGeo, crumbsMat[id])
      const size = (1.1 + Math.random() * 3.3) * Math.min(W / 1024, 1.4)
      mesh.position.set(x - W / 2 + (Math.random() - 0.5) * food.scale.x, H / 2 - y, 690)
      mesh.scale.set(
        strand ? size * 2.5 : size,
        brittle ? 0.58 * size : strand ? 0.29 * size : drop ? size * 1.43 : size,
        size * 0.68,
      )
      mesh.rotation.z = Math.random() * Math.PI
      scene.add(mesh)
      crumbs.push({
        mesh,
        v: new V((Math.random() - 0.5) * speed, Math.random() * speed * 0.62, 0),
        life: soft ? 0.23 : 0.4,
      })
    }
  }
  if (debug)
    debugText =
      foodName(food.kind) +
      ' ' +
      s.vol.toFixed(2) +
      ' cm³\n' +
      Array.from(plan.amount, (v, i) => (v > 0 ? '#' + i + ' ' + v.toFixed(2) : ''))
        .filter(Boolean)
        .join('\n')
  bite = null
  if (!food.blocks.size) {
    held = -1
    cancel()
    hint(tr('吃完了，换一盘吧！','All gone! Pick another dish.'))
  }
}
function credit(kind: number, portion: ReturnType<typeof stats>) {
  const before = game.load
  const gain = game.add(kind, portion)
  if (gain>0) fx('score',gain)
  if (before<throatLimit && game.blocked && game.running) fx('choke')
  const change = Math.round(((game.load - before) * 100) / throatLimit)
  if (change && !game.ended) {
    const tag = document.createElement('span')
    tag.className = 'loadChange'
    tag.textContent = (change > 0 ? '+' : '') + change + '%'
    tag.style.color = change > 0 ? '#ffce9e' : '#70f8cb'
    $('throat').append(tag)
    setTimeout(() => tag.remove(), 710)
  }
  return gain
}
let recentAim: {x:number,y:number,until:number} | null=null
function advanceMouth(delta: number) {
  const c = chewing
  if (!c) return
  c.elapsed += delta
  if (c.elapsed + 1e-8 >= c.total) {
    chewing = null
    const gain = credit(c.kind, c.portion)
    const radius=height*layout[0][2]*.154
    recentAim={x:c.x,y:c.y,until:performance.now()+780}
    floating('+' + Math.round(gain) + ' kcal', c.x, c.y, gain, radius+23, biteLabels(c.kind,c.amount))
    if (game.blocked || game.ended) {
      down = waiting = false
      mouth.hidden = true
    }
  } else if (c.elapsed >= c.chew) {
    if (!c.swallowing) fx('gulp')
    c.swallowing = true
  } else if (c.elapsed >= c.nextCrunch) {
    fx('chew', c.portion.hard, texture[c.portion.main], c.portion.main)
    c.nextCrunch += c.chew / c.cycles
  }
}
function drawMouth(aiming: boolean) {
  const c = chewing,
    focus = bite ?? c
  const recent=recentAim && performance.now()<recentAim.until && held>=0 ? recentAim : null
  mouth.hidden = rotating || !!pinch || guide.open || menu.open || game.ended || (!aiming && !focus && !recent)
  const alert=$('choke')
  alert.hidden=!game.running||!game.blocked||rotating||guide.open||menu.open||!!pinch
  if(!alert.hidden){
    const label=game.endless?tr('噎住了！稍等或喝可乐','Blocked! Wait or drink cola'):tr('噎住了！快喝水','Blocked! Drink water')
    if(alert.textContent!==label)alert.textContent=label
    const point=aiming?pointer:recentAim
    const ax=point?.x??W/2, ay=point?.y??H*.4
    const radius=height*layout[0][2]*.18*magnify
    const below=ay+radius+47
    alert.style.left=Math.max(98,Math.min(W-98,ax))+'px'
    alert.style.top=Math.max(24,below<H*.73?below:ay-radius-44)+'px'
  }
  if (mouth.hidden) return
  // Keep feedback at the last bite on touch release or when a hole opens under the pointer.
  const anchor=focus ?? recent
  const x=aiming ? pointer.x : anchor!.x, y=aiming ? pointer.y : anchor!.y
  const scale = held >= 0 ? foods[held].scale.x : layout[0][2] * 0.154 * magnify
  mouth.style.left = x + 'px'
  mouth.style.top = y + 'px'
  mouth.style.width = 2 * width * scale + 'px'
  mouth.style.height = 2 * height * scale + 'px'
  mouth.classList.toggle('active', !!c)
  mouth.classList.toggle('blocked',game.blocked)
  const fraction=game.load/throatLimit
  mouth.classList.toggle('warn',fraction>=.75)
  $('mouthFill').setAttribute('transform','translate(0 '+(68-136*fraction)+')')
  let opening = 1
  if (bite) {
    const f = Math.min(1, bite.t / bite.ms)
    opening = 1 - (bite.plan.chip ? 0.23 : 0.2) * (0.5 - 0.5 * Math.cos(f * Math.PI))
  }
  if (c) {
    const progress = Math.min(1, c.elapsed / c.total)
    const phase = $('chewing')
    phase.classList.toggle('gulp', c.swallowing)
    phase.setAttribute('aria-label', c.swallowing ? tr('吞咽','Swallow') : tr('咀嚼','Chew'))
    phase.setAttribute('aria-valuenow', String(Math.round(progress * 100)))
    $('mouthArc').setAttribute('stroke-dashoffset', String(100 * (1 - progress)))

    if (c.swallowing) {
      const f = (c.elapsed - c.chew) / (c.total - c.chew)
      opening = 0.8 + 0.2 * f * f * (3 - 2 * f)
    } else {
      opening = 0.8 + 0.2 * Math.sin((Math.PI * c.cycles * c.elapsed) / c.chew) ** 2
    }
  }
  jaw.style.transform = 'scaleY(' + opening + ')'
}
// Prevent WebView selection and callouts without suppressing menu taps or scrolling.
for (const eventName of ['selectstart', 'contextmenu', 'dragstart']) {
  document.addEventListener(eventName, (e) => e.preventDefault(), true)
}
// Food controls use pointer events, including drag and pinch.
canvas.addEventListener('touchstart', (e) => {
  if (e.cancelable) e.preventDefault()
}, { passive: false })
const activeTouches = new Map<number, { x: number; y: number }>()
let pinch: { distance: number; magnify: number } | null = null
function pinchDistance() {
  const [a, b] = [...activeTouches.values()]
  return Math.hypot(a.x - b.x, a.y - b.y)
}
function startPinch() {
  const distance = pinchDistance()
  if (held < 0 || !Number.isFinite(distance) || distance < 1) return
  cancel()
  recentAim = null
  pinch = { distance, magnify }
}
canvas.addEventListener(
  'wheel',
  (e) => {
    if (lobby.open || guide.open || menu.open || game.ended || held < 0) return
    e.preventDefault()
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 100 : e.deltaY
    setMagnify(magnify * Math.exp(-delta * 0.0015))
  },
  { passive: false },
)
canvas.onpointerdown = (e) => {
  if (guide.open || menu.open || game.ended || lobby.open) return
  if (e.pointerType === 'touch') activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (!e.isPrimary) {
    if (e.pointerType === 'touch' && activeTouches.size === 2) {
      try { canvas.setPointerCapture(e.pointerId) } catch {}
      startPinch()
    }
    return
  }
  wake()
  control(e.clientX, e.clientY)
  canvas.setPointerCapture(e.pointerId)
  startX = lastX = e.clientX
  startY = lastY = e.clientY
  pressed = performance.now()
  if (e.button === 2) {
    cancel()
    recentAim=null
    rotating=true
    return
  }
  if (e.button !== 0) return
  const k = target()
  if (k < 0) return
  if (held !== k || (game.endless && e.clientY > H * layout[1][1] - layout[1][2] * 1.35)) {
    select(k)
    return
  }
  down = true
  touch = e.pointerType !== 'mouse'
  waiting = touch
  if (!touch) chomp()
}
canvas.onpointermove = (e) => {
  if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (pinch) {
    if (activeTouches.size >= 2) {
      const distance = pinchDistance()
      if (distance > 1) setMagnify((pinch.magnify * distance) / pinch.distance)
    }
    return
  }
  if (!e.isPrimary) return
  control(e.clientX, e.clientY)
  if (touch && down && held >= 0 && Math.hypot(e.clientX - startX, e.clientY - startY) > 9) {
    rotating = true
    waiting = false
    bite = null
  }
  if (rotating && held >= 0) {
    foods[held].rotateOnWorldAxis(new V(0, 1, 0), (e.clientX - lastX) * 0.012)
    foods[held].rotateOnWorldAxis(new V(1, 0, 0), (e.clientY - lastY) * 0.012)
  }
  lastX = e.clientX
  lastY = e.clientY
}
function forgetPointer(e: PointerEvent) {
  if (e.pointerType !== 'touch') return
  activeTouches.delete(e.pointerId)
  if (activeTouches.size < 2) pinch = null
}
canvas.onpointerup = (e) => {
  forgetPointer(e)
  if (!e.isPrimary) return
  if (waiting && !rotating) chomp()
  rotating = down = waiting = false
  if (e.pointerType !== 'mouse') control(-900, -900)
}
canvas.onpointercancel = (e) => {
  forgetPointer(e)
  cancel()
}
window.addEventListener('blur', () => {
  activeTouches.clear()
  pinch = null
  cancel()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'F3') {
    debug = !debug
    e.preventDefault()
  }
  if (e.key === 'Escape' && !lobby.open && !(guide.open || menu.open) && !game.ended) select(-1)
})
const menu = $('levels') as HTMLDialogElement
// Replays replace only their own stage. A failed attempt is previewed but never saved.
const meals:number[]=levels.map(()=>0)
let previousEnergy=0
let cleared = 0
try {
  cleared = Number(localStorage.getItem('belly-clear')) || 0
  const saved=JSON.parse(localStorage.getItem('belly-meals')||'[]')
  for(let i=1;i<levels.length;i++) if(cleared & (1<<i)){
    meals[i]=Number.isFinite(saved?.[i])&&saved[i]>0?saved[i]:levels[i].target
  }
} catch {}
function unlocked(i: number) {
  for (let j = 1; j < i; j++) if (!(cleared & (1 << j))) return false
  return true
}
let practice=false
function openMenu(lab=false) {
  menu.classList.toggle('lab',lab)
  menu.querySelector('h2')!.textContent=lab?tr('实验选关','Stage lab'):tr('选择关卡','Select a stage')
  cancel()
  special.restore()
  renderer.render(special.draw(0), camera)
  $('choices').replaceChildren()
  for (let i = 1; i < levels.length; i++) {
    if (i % 3 === 1) {
      const heading = document.createElement('h3')
      heading.textContent = venueName(levels[i].venue)
      $('choices').append(heading)
    }
    const l = levels[i],
      option = document.createElement('button')
    option.dataset.stage = String(i)
    option.disabled = !lab&&!unlocked(i)
    option.classList.toggle('selected', game.stage === i)
    option.innerHTML =
      '<b>' +
      (option.disabled ? '🔒 ' + stageCode(i) + ' ' : stageCode(i) + '　') +
      stageName(i) +
      (cleared & (1 << i) ? ' ✓' : '') +
      '</b><span>' +
      l.target + ' kcal · ' + l.seconds + tr('秒','s') +
      '</span>'
    option.onclick = () => {
      if (!lab&&!unlocked(i)) return
      practice=lab
      menu.close()
      reset(i, i)
    }
    $('choices').append(option)
  }
  $('levelNote').textContent = lab ? tr('任意选关，实验成绩不会写入存档。','Play any stage without changing your save.') : game.running
    ? tr('选择关卡会重新开局，返回可继续当前游戏。','Choosing a stage starts a new round. Go back to resume.')
    : tr('限时内咽下目标热量即可过关。胃满或倒计时结束时结算。','Reach the calorie goal before time or stomach space runs out.')
  menu.showModal()
  menu.scrollTop = 0
  if (game.stage > 6) $('choices').querySelector('.selected')?.scrollIntoView({ block: 'center' })
}
function randomSeed() {
  return 1 + Math.floor(Math.random() * 100000)
}

$('closeLevels').onclick = () => menu.close()
menu.onclose = () => {
  if(lobby.open) special.restore()
  time = performance.now()
}
$('play').onclick = () => {
  wake()
  select(places[0])
}
$('sound').onclick = () => {
  toggle()
  $('sound').setAttribute('aria-pressed', String(!muted))
  $('sound').title = muted ? tr('开启音效','Sound on') : tr('关闭音效','Sound off')
  wake()
  fx('tap')
  $('wave').setAttribute('d', muted ? 'M22 12l8 8m-8 0 8-8' : 'M22 11q4 5 0 10m4-15q8 10 0 20')
}
$('help').onclick = () => {
  cancel()
  $('beltHelp').hidden = !game.endless
  $('sipHint').textContent=drinkName(levels[game.stage].venue)+tr('每口占 12 容量，增加 ',' uses 12 space per sip and adds ')+(game.beverage.energy*colaSize/100).toFixed(1)+tr(' kcal。',' kcal.')
  $('cupHelp').hidden = $('courseHelp').hidden = game.endless
  $('restart').hidden = !game.running
  guide.showModal()
}
$('restart').onclick = () => {
  guide.close()
  reset(seed)
}
$('ok').onclick = () => guide.close()
guide.onclose = () => {
  time = performance.now()
}
end.oncancel = (e) => e.preventDefault()
function setRoundLabels(stage:number){
  $('clock').setAttribute('aria-label',stage?tr('剩余时间','Time left'):tr('生存时间','Time survived'))
  const v=levels[stage].venue
  $('sceneTitle').textContent=venueName(v)+' · '+stageName(stage)
  $('stageNo').textContent=stage ? (practice?tr('实验 ','Lab '):'')+stageCode(stage) : tr('生存挑战','Survival')
  $('drinkName').textContent=stage ? drinkName(v) : ''
  $('gaugeName').textContent=stage ? tr('胃容量','Stomach') : tr('饥饿值','Hunger')
  $('play').lastChild!.textContent=stage?tr('开始闯关','Start'):tr('开始挑战','Start')
}
function reset(s: number, stage = game.stage) {
  if(!stage)practice=false
  lobby.close()
  $('clock').hidden = false
  document.body.classList.remove('complete')
  seed = s
  lastChat = lastDiscovery = -Infinity
  game = new Round(stage)
  recentAim=null

  setRoundLabels(stage)



  travel = 0
  batch = 0
  advanceDepartures(1)
  bag = stage ? [] : beltBatch(0, 0, -1,Math.random,seed)
  $('start').hidden = false
  resize()
  if (!stage) say(tr('吃得太急的话，我就来口布丁或西瓜。','Melon or flan will help me swallow.'))
  if (stage) say(english?["","I’ll start with the patty.","Which burger first?","What’s under the syrup?","I’ll try the fatty edge.","Time to check the layers.","I’ll start with the duck skin.","I can smell the grilled chicken.","Where’s the ghee between those layers?","The ends look like all potato.","There’s more behind the shell.","I’ll bite under that drizzle.","I’ll look for chorizo inside the fold.","That sauce looks thick!","A speck of hazelnut!","These mochi look different."][stage]:[
    '', '芝士下面好像有一层肉饼！','这两个汉堡，我先咬哪个呢？','华夫饼上满是酱，里面呢？',
    '我就挑肥瘦相间的地方下口。','我从侧面咬，肥瘦都能吃到。','鸭皮蘸糖，还是卷葱丝黄瓜？',
    '这鸡肉卷一股炭烤香。','饼边这么酥，里面抹了多少酥油？','两头都是土豆，羊肉藏在哪儿了？',
    '脆壳后面还有一层！','我从淋酱那圈咬进去试试。','我得顺着烤饼的断面找辣肠。',
    '猪排上有几道酱特别厚','大福上有一小块榛果碎','两颗大福的花纹不一样！'
  ][stage])
  chewing = null
  cancel()
  held = -1
  places = stage ? [...levels[stage].dishes.keys(),5,6] : [2, 0, 1, 2, 3, 4]
  miniature.clear()
  scene.remove(drinks[1])
  drinks[1]=cups[levels[stage].venue]
  scene.add(drinks[1])
  for (const cup of drinks) cup.visible = !!stage
  shadows.forEach((shadow, i) => shadow.visible = i < layout.length)

  zoom = 1
  setMagnify(1)
  activeTouches.clear()
  pinch = null
  preparation?.food.dispose()
  preparation = undefined
  for (const f of templates) f?.dispose()
  templates = []
  for (const f of foods) {
    scene.remove(f)
    f.dispose()
  }
  if (stage) {
    foods = levels[stage].dishes.map((kind, slot) => new Food(kind, stage + slot, materials[kind],undefined,false,stage))
  } else {
    foods = levels[0].dishes.map(() => nextDish())
    syncMiniature(places[0])
  }
  objects = [...foods]
  if(stage) { objects[5]=drinks[0]; objects[6]=drinks[1] }
  for (const [i, f] of foods.entries()) {
    f.rotation.set(0.43, phases[f.kind], f.kind === 4 ? 0.32 : 0)
    if(stage){
      // Measure once before placement. Bites and rotations must not resize a dish.
      const top=new T.Box3().setFromObject(f,true).max.y
      f.userData.tableHeight=top+.91*offsets[f.kind]
    }
    scene.add(f)
  }
  $('notice').textContent = ''
  end.close()
  time = performance.now()
  concluded = 0
  cooldown = 0
}
$('again').onclick = () => {
  if (game.stage === 0) reset(randomSeed(), 0)
  else if (!game.passed) reset(seed)
  else if (game.stage === levels.length - 1) showHome()
  else reset(game.stage + 1, game.stage + 1)
}
$('same').onclick = () => reset(seed)
let concluded = 0,
  dt = 0,
  debugText = ''
function conclude(t: number) {
  if (!concluded) {
    concluded = t
    magnify = 1
    chewing = null
    cancel()
    held = -1
    document.body.classList.add('complete')
    previousEnergy=practice?0:meals.slice(0,game.stage).reduce((a,b)=>a+b,0)
    if (game.stage && game.passed && !practice) {
      meals[game.stage]=Math.round(game.total)
      cleared |= 1 << game.stage
      try {
        localStorage.setItem('belly-clear', String(cleared))
        localStorage.setItem('belly-meals',JSON.stringify(meals))
      } catch {}
    }
    if (game.stage) $('reason').textContent = game.passed ? stageCode(game.stage) + tr(' 通过',' cleared') : (game.remaining===0?tr('时间到','Time up'):tr('胃已满','Full')) + tr(' · 还差 ',' · Short by ') + (levels[game.stage].target-Math.round(game.total)) + ' kcal'
    $('again').textContent = !game.stage
      ? tr('再来一局','Play again')
      : !game.passed
        ? tr('重试本关','Retry')
        : game.stage === levels.length - 1
          ? tr('完成挑战','Done')
          : tr('下一关','Next')
    const finale=game.passed && game.stage===levels.length-1
    end.classList.toggle('finale',finale)
    $('finalNote').hidden=!finale
    $('again').hidden=finale
    if(finale) $('reason').textContent=tr('万卡挑战成功！','10,000 kcal challenge complete!')
    $('same').hidden = true

    $('total').textContent = Math.round(game.total) + ' kcal'
    const best = Math.max(...game.contributions)
    if (game.endless) {
      $('reason').textContent = tr('饥饿值耗尽','Out of energy')
      try {
        const record = Math.max(game.total, Number(localStorage.getItem('belly-record')) || 0)
        localStorage.setItem('belly-record', String(record))
        $('best').textContent = tr('最高纪录 ','Best ') + Math.round(record) + ' kcal'
      } catch {
        $('best').textContent = tr('回转餐台','Conveyor')
      }
    } else $('best').textContent = stageName(game.stage) + tr(' · 目标 ',' · Goal ') + levels[game.stage].target + tr(' kcal · 用时 ',' kcal · ') + game.elapsed.toFixed(1) + tr(' 秒',' s')
    $('best').textContent +=
      '\n' +
      (game.endless ? tr('坚持 ','Time ') + game.elapsed.toFixed(1) + tr(' 秒',' s') : tr('胃容量 ','Stomach ') + Math.round(100 * game.volume / limit) + '%') +
      (best ? tr(' · 最爱',' · Favorite ') + (game.contributions.indexOf(best)===6?drinkName(levels[game.stage].venue):foodName(game.contributions.indexOf(best))) : '')
    $('gain').hidden=game.endless
    $('energyTitle').textContent=practice?tr('实验 · 不保存','Lab · Not saved'):game.endless?tr('本局累计热量','This round'):game.passed?tr('累计热量','Total calories'):tr('累计热量 · 本关未保存','Total · Stage not saved')
  }
  zoom = 1 - 0.13 * Math.min(1, (t - concluded) / 690)
  if (!end.open && t - concluded > 1060) {
    end.showModal()
    if(end.classList.contains('finale')) fx('victory')
    else fx('burp',game.endless ? game.total/500 : game.volume/limit)
    showFigure(previousEnergy,Math.round(game.total))
  }
}
function drawUI(t: number) {
  const pct = game.endless ? game.hunger : (game.volume / limit) * 100
  $('time').textContent = String(game.endless ? Math.floor(game.elapsed) : Math.ceil(game.remaining))
  $('clock').classList.toggle('urgent',game.remaining<=10 && game.running)
  const score=Math.round(game.total)
  const goal=game.endless?Math.max(500,Math.ceil(score/500)*500):levels[game.stage].target
  // Keep a common scale across stages, extending it only if the player fills the entire rail.
  const maxEnergy=Math.max(625,score,goal)
  $('score').textContent=String(score)
  $('targetText').textContent=game.endless?'':' / '+goal
  const scale=$('energyScale')
  scale.style.setProperty('--target',100*goal/maxEnergy+'%')
  scale.style.setProperty('--earned',100*Math.min(score,goal)/maxEnergy+'%')
  scale.style.setProperty('--extra',100*Math.max(0,score-goal)/maxEnergy+'%')
  scale.setAttribute('aria-valuenow',String(score))
  scale.setAttribute('aria-valuemax',String(Math.max(score,goal)))
  scale.setAttribute('aria-valuetext',score+tr(' kcal，目标 ',' kcal, goal ')+goal+' kcal')
  $('pct').textContent = (game.ended ? Math.round(pct) : Math.floor(pct)) + '%'
  $('fill').style.width = pct + '%'
  $('fill').style.background = game.endless
    ? pct < 30
      ? '#ff5058'
      : '#ffbc5e'
    : pct > 85
      ? '#ff6841'
      : '#68c78a'
  const level = Math.floor((game.load / throatLimit) * 100)
  const full = game.blocked && game.running
  const spec = levels[game.stage]
  if (!game.endless) {
    drinks[1].userData.mark('×' + game.cola)
    const fraction = game.cola / spec.cola
    const liquid = drinks[1].getObjectByName('liquid')!,
      surface = drinks[1].getObjectByName('surface')!
    if(spec.venue===2) for(const obj of drinks[1].children) if(obj.name==='pearl') obj.visible=!!game.cola
    liquid.visible = surface.visible = !!game.cola
    liquid.scale.y = fraction
    liquid.position.y = -2.6 + 2.16 * fraction
    surface.position.y = -2.6 + 4.32 * fraction
  }
  $('goal').textContent = game.stage
    ? (game.passed ? tr('结算','Finish') : Math.floor(score*100/spec.target)+'%')
    : ''
  if (game.endless)
    $('goal').textContent = game.hunger < 30 ? tr('快吃！饥饿值过低','Eat now!') : tr('消耗 ','Drain ') + game.drain.toFixed(1) + tr(' / 秒',' / s')
  $('goal').classList.toggle('met', game.passed)
  $('goal').classList.toggle('timed',!game.endless)
  $('goal').hidden = !game.endless && !game.running && !game.passed
  ;($('goal') as HTMLButtonElement).disabled = !game.passed || !game.running || !!bite || !!chewing

  $('throat').classList.toggle('warn', level >= 75)
  $('throat').classList.toggle('full', full)
  $('loadLabel').textContent = full ? tr('食道已满','Full') : tr('食道负荷','Load')
  $('loadPct').textContent = level + '%'

  $('loadTrack').setAttribute('aria-valuenow', String(level))
  $('loadFill').style.width = level + '%'
  const reminder = game.endless ? tr('咽不下了……我得等两秒，或者喝口可乐！','I need two seconds or a cola!') : tr('咽不下了……我得喝口水，水杯在左边！','I need water from the left cup!')
  if (full && $('chatLine').textContent !== reminder) say(reminder)
  if (!full && game.endless && $('chat').classList.contains('urgent')) say(tr('呼，咽下去了！我还能吃。','Phew! Ready for more.'))
  $('chat').classList.toggle('urgent', full)
  const state = full ? 0 : game.state
  $('status').textContent = game.ended ? '' : ['', tr('牙疼 · 换点软食','Ouch! Try softer food'), tr('好辣 · 缓一缓','Spicy! Take a break')][state]
  if (t > popup) $('notice').textContent = ''
  frames++
  if (t - epoch >= 1000) {
    fps = Math.round((frames * 1000) / (t - epoch))
    frames = 0
    epoch = t
  }
  $('debug').textContent = debug ? fps + ' fps  seed ' + seed + '\n' + debugText : ''
}
function updateSoundscape(){
  // Keep the same source playing across the menu and Japanese dining room.
  const home=lobby.open
  const venue=home?5:levels[game.stage].venue
  const level=document.hidden||intro.open ? 0 : home ? 1 : guide.open||menu.open ? .24 : game.ended ? .32 : 1
  soundscape(venue,venueMusic[venue],roomNoise,level,!home)
}
document.addEventListener('visibilitychange',updateSoundscape)
function frame(t: number) {
  updateSoundscape()
  dt = Math.max(0, (t - time) / 1000)
  time = t
  if (lobby.open) {
    if (!menu.open && !about.open && !language.open) renderer.render(special.draw(dt), camera)
    requestAnimationFrame(frame)
    return
  }
  if (!(guide.open || menu.open) && game.running) {
    if (chewing && chewing.total - chewing.elapsed <= dt) {
      const remaining = chewing.total - chewing.elapsed
      game.tick(remaining)
      if (game.running) advanceMouth(remaining)
      game.tick(dt - remaining)
    } else {
      game.tick(dt)
      if (game.running) advanceMouth(dt)
    }
  }
  if (game.ended) conclude(t)
  if (!guide.open && !menu.open) advanceDepartures(dt)
  moveRail()
  arrange(t)
  if (waiting && t - pressed > 300) waiting = false
  if (down && !waiting && !rotating && !bite) chomp()
  if (bite && game.running && !(guide.open || menu.open)) {
    bite.t += dt * 1000
    if (bite.t >= bite.ms) {
      finishBite()
      if (game.ended) conclude(t)
    }
  }
  const hover = game.ended || rotating || pinch || guide.open || menu.open ? -1 : target()
  drawMouth(held >= 0 && hover === held)
  canvas.style.cursor = rotating || pinch
    ? 'grabbing'
    : hover < 0
      ? 'default'
      : hover === held
        ? game.blocked
          ? 'not-allowed'
          : 'none'
        : 'pointer'
  const caption = $('caption')
  caption.textContent =
    !chewing && hover >= 0 && hover !== held ? (hover===6?drinkName(levels[game.stage].venue):foodName(hover < 5 ? foods[hover].kind : hover)) : ''
  caption.style.left = Math.min(W - 55, Math.max(55, pointer.x)) + 'px'
  caption.style.top = pointer.y - 20 + 'px'
  for (let i = crumbs.length - 1; i >= 0; i--) {
    const c = crumbs[i]
    c.v.y -= 1050 * dt
    c.mesh.position.addScaledVector(c.v, dt)
    c.mesh.rotation.z += 6 * dt
    if (c.life < 0.15) c.mesh.scale.multiplyScalar(Math.max(0, 1 - dt / c.life))
    if ((c.life -= dt) < 0) {
      scene.remove(c.mesh)
      crumbs.splice(i, 1)
    }
  }
  drawUI(t)
  if (game.ended) {
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    $('rail').style.transform = $('plates').style.transform = 'scale(' + zoom + ')'
  } else if (camera.zoom !== 1) {
    camera.zoom = 1
    camera.updateProjectionMatrix()
    $('rail').style.transform = $('plates').style.transform = ''
  }
  renderer.render(scene, camera)
  if (game.endless && !game.ended && !menu.open && !guide.open) prepareNextDish()
  requestAnimationFrame(frame)
}
function showHome() {
  cancel()
  end.close()
  camera.zoom = 1
  magnify = 1
  $('rail').style.transform = $('plates').style.transform = ''
  updateReceipt()
  special.restore()
  lobby.showModal()
  resize()
}
function updateReceipt(){
  $('resume').hidden = !game.running
  const won = levels.slice(1).filter((_, i) => cleared & (1 << (i + 1))).length
  $('progress').textContent = tr('已通关 ','Cleared ') + won + ' / ' + (levels.length - 1)
  let record = 0
  try { record = Number(localStorage.getItem('belly-record')) || 0 } catch {}
  $('record').textContent = tr('无尽纪录 ','Endless best ') + Math.round(record) + ' kcal'
}
$('goal').onclick = () => {
  if (game.running && game.passed && !bite && !chewing) game.finish()
}
$('home').onclick = $('endHome').onclick = showHome
$('sample').onclick = () => { wake(); special.nibble($('sample')) }
function resumeGame() {
  lobby.close()
  resize()
  time = performance.now()
}
lobby.oncancel = e => {
  e.preventDefault()
  if (game.running && !menu.open && !ordering) resumeGame()
}
let ordering = false
function order(id: string, enter: () => void) {
  const button = $(id)
  button.onclick = () => {
    if (ordering) return
    ordering = true
    wake()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    lobby.classList.add('ordering')
    special.nibble(button)
    button.classList.add('bitten')
    if (!reduced) {
      for (let i=0; i<14; i++) {
        const crumb = document.createElement('i')
        crumb.className='orderCrumb'
        crumb.style.left = button.offsetLeft + button.offsetWidth * (Math.random()-.5)*.7 + 'px'
        crumb.style.top = button.offsetTop + button.offsetHeight*(Math.random()-.5)*.5 + 'px'
        button.parentElement!.append(crumb)
        const dx = (Math.random()-.5)*125
        const dy = -12-Math.random()*36
        crumb.animate([{transform:'translate(0,0)'}, {transform:'translate('+dx*.55+'px,'+dy+'px) rotate(140deg)',offset:.4},
          {transform:'translate('+dx+'px,42px) rotate(360deg)',opacity:0}],{duration:390,easing:'ease-out'}).onfinish=()=>crumb.remove()
      }
    }
    setTimeout(() => {
      button.classList.remove('bitten')
      lobby.classList.remove('ordering')
      ordering = false
      enter()
    }, reduced ? 160 : 550)
  }
}
order('resume', resumeGame)
const about=$('about') as HTMLDialogElement
const language=$('language') as HTMLDialogElement
const confirmation=$('confirmErase') as HTMLDialogElement
$('aboutButton').onclick=()=>{
  $('eraseStatus').textContent=''
  about.showModal()
}
$('langButton').onclick=()=>language.showModal()
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-close]')){
  b.onclick=()=>b.closest('dialog')!.close()
}
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-lang]')){
  b.onclick=()=>{
    applyLocale(b.dataset.lang==='en')
    try{localStorage.setItem('belly-language',english?'en':'zh')}catch{}
    updateReceipt()
    if(game.running){
      setRoundLabels(game.stage)
      say(tr('我准备好了，继续吧！','Ready for another bite!'))
    }
    language.close()
    resize()
  }
}
$('erase').onclick=()=>confirmation.showModal()
$('eraseYes').onclick=()=>{
  confirmation.close()
  try{
    for(const key of ['belly-clear','belly-meals','belly-record'])localStorage.removeItem(key)
  }catch{
    $('eraseStatus').textContent=tr('无法访问浏览器存档。','Browser storage is unavailable.')
    return
  }
  cleared=previousEnergy=0
  meals.fill(0)
  practice=false
  game=new Round(1)
  updateReceipt()
  $('eraseStatus').textContent=tr('存档已清除。','Save deleted.')
}
let lastTap=-Infinity
function revealLab(){
  $('labCorner').hidden=true
  $('labButton').hidden=false
}
$('labCorner').ondblclick=revealLab
$('labCorner').onclick=()=>{
  const now=performance.now()
  if(now-lastTap<380)revealLab()
  lastTap=now
}
$('labButton').onclick=()=>openMenu(true)
applyLocale(english)
order('campaign', openMenu)
order('survival', () => reset(randomSeed(), 0))
const intro=$('intro') as HTMLDialogElement
showHome()
// Browsers may suspend autoplay until the first gesture after a timed intro.
document.addEventListener('click',wake,{once:true,capture:true})
if(location.hash!=='#test'){
  $('introVersion').textContent=$('copyright').textContent!.split('·')[0].trim()
  intro.showModal()
  const timer=window.setTimeout(()=>intro.close(),4600)
  intro.onclick=()=>intro.close()
  intro.onclose=()=>{clearTimeout(timer);wake()}
}
if (location.hash === '#test')
  Object.assign(window, {
    check: () => ({ game, foods, layout, held, places, bite, chewing, fps, seed, renderer, departures, magnify, camera, target, control }),
    select,
    reset,
    setMagnify,
  })
requestAnimationFrame(frame)
