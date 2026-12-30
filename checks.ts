import { ingredients,biteLabels, firstFilling, fillings, props, colors, texture, eating } from './foods'
import * as T from 'three'
import { Food } from './volume'
import { stats, Round, limit, throatLimit, levels, beltBatch, beltClass } from './rules'
function verify(pass: boolean, reason: string) {
  if (!pass) throw new Error(reason)
}
function bite(id: number, v = 12) {
  const a = new Float64Array(props.length)
  a[id] = v
  return stats(a)
}
function round() {
  const g = new Round()
  g.running = true
  return g
}
const g = round()
verify(g.duration(bite(1)) < g.duration(bite(13)), 'hardness')
verify(bite(1).kcal < bite(3).kcal, 'density')
g.add(1, bite(13))
g.add(1, bite(13))
verify(g.pain > 10, 'toothache')
g.tick(10)
verify(g.pain === 0, 'recovery')
g.add(2, bite(6))
g.add(2, bite(6))
verify(g.needsWater, 'bread fills load')
verify(g.add(5, bite(21, 24)) === 0 && !g.needsWater, 'water')
g.add(4, bite(18))
verify(g.state === 2, 'heat')
verify(g.add(6, bite(22)) === 5.04 && g.load === 0 && g.cola === 1, 'cola')
g.volume = limit - 3
verify(g.add(0, bite(3)) === bite(3, 3).kcal && g.ended, 'capacity')
for (const [stage,energy] of [[1,42],[4,74],[7,82],[10,64],[13,58]]) {
  const drinkTest=new Round(stage)
  drinkTest.running=true
  drinkTest.load=throatLimit
  verify(drinkTest.add(6,bite(22))===12*energy/100 && drinkTest.load===0 && drinkTest.volume===12,'restaurant drink '+stage)
}
const clock = round()
clock.tick(levels[1].seconds-.1)
verify(clock.running && clock.remaining>0,'last fraction playable')
clock.tick(3600)
verify(clock.ended && clock.remaining===0 && !clock.passed && clock.add(1,bite(1))===0,'deadline rejects late food')
const winner=round()
winner.total=levels[1].target
winner.tick(levels[1].seconds)
verify(winner.ended && winner.passed,'deadline preserves win')
const pacing = round(),
  paced = round()
pacing.add(2, bite(6, 18))
paced.add(2, bite(6, 18))
const initial = pacing.load
pacing.tick(1)
verify(pacing.load < initial && !pacing.recoveringFast, 'passive recovery')
pacing.tick(2)
verify(Math.abs(initial - pacing.load - 3.675) < 1e-8, 'three-second recovery')
for (let i = 0; i < 180; i++) paced.tick(1 / 60)
verify(
  pacing.recoveringFast && Math.abs(pacing.load - paced.load) < 1e-8,
  'rest bonus independent of frame rate',
)
pacing.tick(25)
verify(pacing.load === 0 && pacing.volume === 18, 'recovery only reduces throat load')
const meal = round()
meal.add(4, bite(17, 5))
meal.add(3, bite(14, 5))
verify(Math.abs(meal.load / throatLimit - 0.16) < 1e-8 && meal.volume === 10, 'crust then watermelon')
meal.add(2, bite(6, 5))
meal.add(6, bite(22))
verify(meal.load === 0, 'cola clears load')
meal.add(3, bite(14, 10))
verify(meal.load === 0, 'no negative load')
const mix = new Float64Array(props.length)
mix[1] = mix[2] = 2.5
verify(stats(mix).loadPoints === 5.5, 'mixed bite')
const easy = round()
const beef = easy.timing(bite(11, 5)),
  bread = easy.timing(bite(6, 5)),
  watermelon = easy.timing(bite(14, 5))
verify(
  beef.chew > bread.chew && bread.swallow > beef.swallow && watermelon.total < bread.total,
  'different eating profiles',
)
const mixed = new Float64Array(props.length)
mixed[6] = mixed[11] = 2.5
const blend = easy.timing(stats(mixed))
verify(Math.abs(blend.swallow - (bread.swallow + beef.swallow) / 2) < 0.0001, 'weighted mix')
console.log('5 cm³ sample timings', { beef, bread, watermelon })
const loadTest = round()
loadTest.add(2, bite(6, 26))
verify(loadTest.needsWater, 'dry solids fill load')
const lockedVolume = loadTest.volume
loadTest.tick(8)
verify(
  loadTest.needsWater && loadTest.add(0, bite(1)) === 0 && loadTest.volume === lockedVolume,
  'drink required',
)
loadTest.add(5, bite(21, 24))
verify(
  !loadTest.needsWater && loadTest.load === 0 && loadTest.volume === lockedVolume + 24,
  'no double counting after water',
)
loadTest.add(3, bite(14, 44))
verify(!loadTest.needsWater, 'wet fruit is lighter')
loadTest.add(5, bite(21, 24))
verify(loadTest.load === 0, 'early sip')
const last = new Round(3)
last.running = true
last.load = 48
verify(last.add(6, bite(22)) === 5.04 && !last.needsWater && last.cola === 0, 'last cola')
verify(last.add(6, bite(22)) === 0 && last.volume === 12, 'empty glass')
const second = new Round(2)
second.total = levels[2].target - 1
verify(!second.passed, 'below target')
second.total = levels[2].target
verify(second.passed, 'reached target')
const endless = new Round(0)
endless.running = true
for (let n = 0; n < 80; n++) {
  endless.tick(1)
  endless.add(0, bite(3, 4))
  verify(!endless.needsWater, 'no drink required in endless')
}
verify(endless.running && endless.elapsed > 60 && endless.volume > 180 && endless.hunger <= 100, 'unlimited')
const dry = new Round(0)
dry.running = true
dry.add(2, bite(6, 26))
verify(dry.blocked && !dry.needsWater && dry.cola === 0, 'temporary overload')
const reward=new Round(0)
reward.running=true
reward.load=48
verify(reward.add(6,bite(22))===5.04 && !reward.blocked && !reward.cola,'belt cola clears overload')
reward.load=30
reward.add(26,bite(42,5))
reward.add(3,bite(14,5))
verify(reward.load < 14,'custard and fresh watermelon reduce load')
const volumeBefore = dry.volume
dry.add(5, bite(21, 24))

dry.tick(1.9)
verify(dry.blocked && dry.volume === volumeBefore, 'drinks unavailable')
dry.tick(0.11)
verify(!dry.blocked && dry.hunger < 100 && dry.add(2, bite(6, 2)) > 0, 'automatic recovery')
endless.tick(30)
verify(endless.ended && endless.hunger === 0, 'hunger ends run')
const V = T.Vector3
// Compare identical hits on the same flat surface, changing only its material.
const slab = new Food(3, 1, new T.MeshBasicMaterial())
const origin = new V(0, 0, 1.94),
  forward = new V(0, 0, -1)
function testMaterial(id: number) {
  slab.ids.fill(id)
  const plan = slab.plan(origin, forward, new V(1, 0, 0), new V(0, 1, 0))
  const s = stats(plan.amount)
  return { vol: +s.vol.toFixed(3), ms: Math.round(round().duration(s) * 1000) }
}
const cream = testMaterial(2),
  chickenMeat = testMaterial(20),
  crust = testMaterial(17)
console.log({ cream, chickenMeat, crust })
verify(
  cream.vol > chickenMeat.vol &&
    chickenMeat.vol > crust.vol &&
    cream.ms < chickenMeat.ms &&
    chickenMeat.ms < crust.ms,
  'material response',
)
// Cut a thin bridge linking a small island to a larger body. Its crumbs must
// leave the mesh without increasing the amount actually swallowed.
const side = Math.round(Math.cbrt(slab.field.length)),
  mid = (side - 1) / 2
const sample = (x: number, y: number, z: number) => x + mid + (y + mid) * side + (z + mid) * side * side
slab.field.fill(1)
slab.ids.fill(1)
function block(start: number, end: number, r: number) {
  for (let x = start; x <= end; x++)
    for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) slab.field[sample(x, y, z)] = -0.1
}
block(-28, -15, 6)
block(-14, 15, 1)
block(16, 20, 2)
const sever = slab.plan(new V(0, 0, 0.16), forward, new V(1, 0, 0), new V(0, 1, 0))
const swallowed = stats(sever.amount).vol
const detached = sever.commit()
verify(
  detached.some((d) => d.center.x > 1.6 && d.material === 1),
  'crumbs originate at detached island',
)
verify(slab.field[sample(18, 0, 0)] > 0 && slab.field[sample(-21, 0, 0)] < 0, 'only the small fragment falls')
verify(swallowed === stats(sever.amount).vol, 'crumbs not scored')
slab.dispose()
const timings: number[] = []
function probe(f: Food, x: number, y: number) {
  f.updateMatrixWorld()
  const ray = new T.Raycaster(new V(x, y, 10), new V(0, 0, -1))
  const hit = ray.intersectObject(f)[0]
  if (!hit) return
  const before = performance.now()
  const p = f.plan(hit.point, ray.ray.direction, new V(1, 0, 0), new V(0, 1, 0))
  const s = stats(p.amount)
  if (s.vol > 0.012) p.commit()
  timings.push(performance.now() - before)
  return { ...s, choc: p.amount[3], filling: p.amount.slice(firstFilling,firstFilling+fillings.length).reduce((a,b)=>a+b,0)+p.amount.slice(48,52).reduce((a,b)=>a+b,0) }
}
// Check the central grill skewer through all three cubes and both peppers.
{
  const skewer=new Food(54,9,new T.MeshBasicMaterial())
  for (const x of [-3.09,-1.54,0,1.54,3.09]) {
    for(let n=0;n<4;n++) probe(skewer,x,0)
    const hit=probe(skewer,x,0)
    verify(!!hit && hit.vol===0,'exposed skewer blocks bites '+x)
  }
  for(let x=-39;x<=39;x++){
    const i=sample(x,0,0)
    verify(skewer.ids[i]===19 && skewer.field[i]<0,'continuous skewer '+x)
  }
  skewer.dispose()
}
function compare(points: number[][]) {
  const f = new Food(0, 1, new T.MeshBasicMaterial()),
    game = round()
  let choc = 0, seconds = 0
  for (const [x, y] of points) {
    const b = probe(f, x, y)
    if (!b) continue
    seconds += game.duration(b)
    game.tick(game.duration(b))
    game.add(0, b)
    choc += b.choc
  }
  f.dispose()
  return {
    kcal: +game.total.toFixed(2),
    volume: +game.volume.toFixed(2),
    seconds: +seconds.toFixed(2),
    perCC: +(game.total / game.volume).toFixed(3),
    choc: +choc.toFixed(2),
  }
}
const random = compare([
  [0, -1],
  [-2, 0],
  [2, -2],
  [1, 0.72],
  [-3, -1],
  [1, -1],
  [3, 0],
  [3, -3],
])
const vein = [
  [0, -1],
  [1, -0.68],
  [2, -0.66],
  [3, -1.16],
  [2, -1.12],
  [0, -1.41],
  [-1, -1.69],
  [-2, -1.67],
]
const follow=compare(vein)
const fixed = compare(Array.from({ length: 8 }, () => [0, -1]))
console.log({ random, follow, fixed })
verify(follow.perCC > random.perCC, 'follow vein')
const chicken = new Food(4, 1, new T.MeshBasicMaterial())
const before = chicken.field.slice()
const rayBone = new T.Raycaster(new V(5.09, 0.52, 10), new V(0, 0, -1))
const first = rayBone.intersectObject(chicken)[0]
verify(!!first, 'joint hit')
for (let n = 0; n < 6; n++) {
  const hit = rayBone.intersectObject(chicken)[0]
  const plan = chicken.plan(hit.point, forward, new V(1, 0, 0), new V(0, 1, 0))
  verify(plan.bone && !stats(plan.amount).vol, 'bone has no food value')
  plan.commit()
}
const dent = first.point.z - rayBone.intersectObject(chicken)[0].point.z
verify(dent > 0.04 && dent < 0.5, 'small bone dent')
verify(
  before.every((v, i) => chicken.boneDistance![i] > -0.28 || chicken.field[i] === v),
  'protected bone core',
)
for (const x of [-3.1, -1.95, -0.68, 0.75, 2.1]) {
  const test = new Food(4, 1, new T.MeshBasicMaterial())
  const layers = []
  for (let i = 0; i < 5; i++) {
    const result = probe(test, x, 0)
    if (!result?.vol) break
    layers.push(result.vol)
  }
  const hit = new T.Raycaster(new V(x, 0, 10), new V(0, 0, -1)).intersectObject(test)[0]
  verify(!!hit && hit.point.z > 0 && hit.point.z < 1.05 && layers.length > 0, 'bone under meat at ' + x)
  const exposed = test.field.slice()
  verify(
    probe(test, x, 0)?.vol === 0 && exposed.every((v, i) => test.field[i] === v),
    'exposed bone cannot be eaten',
  )
  verify(
    before.every((v, i) => chicken.ids[i] !== 19 || test.field[i] === v),
    'bone stays intact',
  )
  test.dispose()
}
timings.sort((a, b) => a - b)
console.log(
  'bite CPU ms median/max',
  timings[timings.length >> 1].toFixed(2),
  timings[timings.length - 1].toFixed(2),
)

let previous=-1
for (let n=0;n<120;n++) {
  const elapsed=Math.floor(n/2)%4*35
  const batch=beltBatch(elapsed,n,previous,()=>((n*17)%99)/100)
  verify(new Set(batch).size===5 && batch[0]!==previous && batch.every(k=>k!==5),'varied dishes')
  verify(batch.filter(k=>beltClass(k)==='bonus').length===1 && batch[3]===[3,26,6][n%3],'one rotating relief dish')
  verify(batch.filter(k=>beltClass(k)==='rich').length===[2,1,n%2,0][Math.floor(n/2)%4],'rich food quota')
  verify(batch.filter(k=>k>=47&&k<=49).length===(n%2?0:1),'special plate frequency')
  previous=batch[4]
}
verify(levels.every(l=>l.dishes.every(k=>k<47||k===51||k>=54)),'specials are endless only')
verify(new Set([0,2,4].map(n=>beltBatch(90,n,-1)[2])).size===3,'all three specials rotate')
// Exercise actual bite geometry, alternating plates and drinking when load builds.
const pressure:number[]=[0]
for (let i = 1; i < levels.length; i++) {
  const game = new Round(i)
  game.running = true
  game.tick(.65)
  let reach=0
  function serve(kind:number,b:ReturnType<typeof stats>){
    if (game.blocked || game.load>37 && game.cola) {
      const cola=game.cola>0
      game.tick(.4)
      game.add(cola?6:5,cola?bite(22):bite(21,24))
      game.tick(.45)
    }
    game.tick(game.duration(b)+.16)
    game.add(kind,b)
    if(!reach && game.passed) reach=game.elapsed
  }
  verify(levels[i].target>levels[i-1].target,'rising goals')
  const kind = [0,2,2,2,11,33,34,55,56,58,16,23,43,25,24,24][i]
  const plates = levels[i].dishes.flatMap((k, j) =>
    k === kind ? [new Food(kind, i + j, new T.MeshBasicMaterial(),undefined,false,i)] : [])
  if(i===1) {
    const cake=new Food(0,3,new T.MeshBasicMaterial())
    for(const [x,y] of vein){
      const b=probe(cake,x,y)
      if(!b?.vol) continue
      serve(0,b)
    }
    cake.dispose()
  }
  let index = 0
  const rows = kind === 2 ? [-1, -.55, -.87, -1.3, 1.3] :
    kind === 19 ? [1.28, .7, -.4] : [0, .55, -.55, 1.08, -1.1, 1.65]
  const pockets=kind===58||kind===22||kind===23||kind===43
  for (const y of rows) {
    for (const x of pockets?[0,0,2.71,2.71,-2.71,-2.71,1.4,1.4,-1.4,-1.4]:[0, 1.5, -1.5, 2.8, -2.8, 0, 1.5, -1.5, 2.8, -2.8]) {
      index++
      if (plates.length > 1) game.tick(0.45)
      for (let j = 0; j < (kind !== 2 ? 3 : 4) && game.running; j++) {
        const f=plates[index % plates.length]
        const slot=levels[i].dishes.map((k,n)=>k===kind?n:-1).filter(n=>n>=0)[index%plates.length]
        const side=(i+slot)%2?1:-1
        const p=(i+slot-1)*2.43
        const cx=kind===24||kind===12 ? (kind===12?(i===6?-.8:-.74):(i===15?.97:.86))*side+x*.55 : x
        const cy=y+(kind===33?1.04:kind===34?.35:kind===24?(i===15?side*.52:-.22):kind===16?-.4-.64*Math.cos(1.12*x+p):0)+(kind===25?.93*Math.sin(x*1.04+p):kind===22?.58*Math.sin(x*1.04+p):kind===23?.26*Math.sin(.87*x)+(i===12?.44:.42)*Math.sin(x*1.4+p):0)
        const angle=p+2.37*(1+Math.round(x/2.71))
        const px=x+.32*Math.cos(angle)
        const b = kind===55?probe(f,x,y+.65*Math.sin(.97*x+p)):
          kind===56?probe(f,side*.83+x*.72,y+.93+.16*Math.sin(x+p)):
          kind===58?probe(f,px,y+.18*px+.74*Math.sin(angle)):
          pockets?probe(f,px,y+(kind===43?.46:.74)*Math.sin(angle)+(kind===23?.26*Math.sin(.87*px):0)):probe(f,cx,cy)
        if (!b?.vol) break
        serve(kind,b)
      }
    }
  }
  console.log('stage', i, Math.round(game.total), 'volume', game.volume.toFixed(1))
  console.log('target reached at',reach.toFixed(1),'of',levels[i].seconds)
  verify(game.passed && reach>0 && reach<levels[i].seconds,'timed target reachable '+i)
  pressure.push(reach/levels[i].seconds)
  if(i%3!==1) verify(pressure[i]>pressure[i-1],'time pressure rises within restaurant '+i)
  if(i>3) verify(pressure[i]>pressure[i-3],'later restaurant needs tighter execution '+i)
  plates.forEach(f => f.dispose())
}

const sampleMix=new Float64Array(props.length)
sampleMix[7]=5;sampleMix[8]=3;sampleMix[10]=2;sampleMix[19]=1
const tags=biteLabels(2,sampleMix)
verify(tags.length===3&&tags[0].name==='牛肉饼'&&tags[0].share===.5&&tags[1].share===.3,'edible volume labels')
sampleMix[6]=1
verify(biteLabels(2,sampleMix).length===4,'include all edible ingredients')
verify([ingredients,colors,texture,eating].every(table=>table.length===props.length),'material tables agree')
for (const [kind,seed,x,y] of [[2,1,0,-1],[10,4,-.8,-.5],[12,6,.74,0],[14,8,0,0],[15,9,1.8,0],[17,11,0,0],[21,14,-.74,-.7],[24,15,.72,-.22],[25,13,0,-.7]]) {
  const model = new Food(kind,seed,new T.MeshBasicMaterial())
  function route(points: number[][]) {
    const f = new Food(kind,seed,model.surface,model)
    let total=0,volume=0
    const filling:number[]=[]
    for (const [a,b] of points) {
      const r=probe(f,a,b)
      if (r) { total+=r.kcal; volume+=r.vol; filling.push(+r.filling.toFixed(2)) }
    }
    f.dispose()
    return { density: +(total/volume).toFixed(2),filling }
  }
  const broad=route([[-2,y],[2,y],[0,y],[-1,y+1.4],[1,y+1.4]])
  const deep=route([[x,y],[x,y],[x,y],[x+.52,y+.32],[x-.48,y-.31]])
  verify(deep.density > broad.density, 'deep bite efficiency ' + kind)
  if ([2,10,12,21].includes(kind)) {
    verify(deep.filling[0] === 0 && deep.filling.some(v=>v>1), 'hidden core ' + kind)
  }
  console.log('depth',kind,broad.density,deep.density)
  model.dispose()
}

// Holding still on either end must not clear a pair of filled pastries.
for(const i of [11,12])for(const side of [-1,1]){
 const k=i===12?43:23
 const g=new Round(i);g.running=true
 for(const [j,kind] of levels[i].dishes.entries()){
 if(kind!==k)continue
 const f=new Food(k,i+j,new T.MeshBasicMaterial(),undefined,false,i)
 for(let n=0;n<30&&g.running;n++){
 const ray=new T.Raycaster(new V(10*side,0,0),new V(-side,0,0))
 const h=ray.intersectObject(f)[0];if(!h)break
 const plan=f.plan(h.point,ray.ray.direction,new V(0,0,-side),new V(0,1,0))
 const b=stats(plan.amount);if(!b.vol)break
 plan.commit();g.tick(g.duration(b));g.add(k,b)
 if(g.blocked){const a=new Float64Array(props.length);a[g.cola?22:21]=g.cola?12:24;g.tick(.45);g.add(g.cola?6:5,stats(a))}
 }
 f.dispose()
 }
 verify(!g.passed,'end-on bypass '+i+' '+side)
 console.log('axis',i,side,g.total,g.volume)
}
