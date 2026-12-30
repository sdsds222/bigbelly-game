import { props, eating, names } from './foods'
export const limit = 180
export const throatLimit = 48
const recoveryPerSecond = 0.98
const restDelay = 2.25
export function stats(volumes: Float64Array) {
  let vol = 0,
    kcal = 0,
    hard = 0,
    toughness = 0,
    difficulty = 0,
    loadPoints = 0,
    hot = 0,
    main = 0
  for (let i = 1; i < volumes.length; i++) {
    const v = volumes[i]
    if (!v || !props[i][0]) continue
    const [density, energy, h, points, s] = props[i]
    vol += v
    kcal += (v * density * energy) / 100
    hard += v * h
    toughness += v * eating[i][0]
    difficulty += v * eating[i][1]
    loadPoints += (v * points) / 5
    hot += v * s
    if (v > volumes[main]) main = i
  }
  return {
    vol,
    kcal,
    hard: hard / (vol || 1),
    toughness: toughness / (vol || 1),
    difficulty: difficulty / (vol || 1),
    loadPoints,
    hot,
    main,
  }
}
export const venues = ['回转餐台', '美式快餐', '中式茶楼', '印度餐厅', '墨西哥餐厅', '日式食堂']
export const beverages = [
  {name:'可乐',energy:42, color:0x662207}, {name:'可乐',energy:42,color:0x662207},
  {name:'珍珠奶茶',energy:74,color:0xc68957}, {name:'芒果拉西',energy:82,color:0xffb222},
  {name:'肉桂米浆',energy:64,color:0xe7ca9e}, {name:'抹茶拿铁',energy:58,color:0x88af46},
]
function course(venue: number, name: string, target: number, seconds: number, cola: number, dishes: number[]) {
  return { venue, name, target, seconds, cola, dishes }
}
// Plate order: centre, back left, front left, back right, front right.
export const levels = [
  course(0, '无尽模式', 0, 0, 0, [0, 1, 2, 3, 4]),
  course(1, '经典套餐', 375, 63, 2, [2, 8, 0, 3, 4]),
  course(1, '厚切挑战', 389, 67, 2, [1, 4, 2, 2]),
  course(1, '双堡派对', 398, 63, 1, [2, 27, 2]),
  course(2, '红烧小馆', 404, 68, 2, [57, 40, 11, 39, 41]),
  course(2, '脆皮烧肉', 408, 60, 2, [33, 37, 39, 35, 36]),
  course(2, '京味烤鸭', 414, 46, 2, [34, 38, 39, 38]),
  course(3, '炭烤鸡肉卷', 425, 60, 2, [55, 51, 54, 55]),
  course(3, '千层烤饼', 435, 54, 2, [56, 54, 51, 56]),
  course(3, '香料多萨', 449, 75, 2, [58, 51, 54, 58]),
  course(4, '塔可街角', 455, 83, 2, [16, 17, 42, 16]),
  course(4, '巧克力夜', 464, 72, 1, [23, 18, 30, 23, 42]),
  course(4, '夹饼迷阵', 470, 47, 1, [43, 17, 42, 43]),
  course(5, '炸物定食', 480, 49, 2, [25, 19, 45, 25]),
  course(5, '抹茶时刻', 490, 65, 3, [24, 31, 44, 24]),
  course(5, '深夜压轴', 500, 71, 3, [46, 24, 20, 21, 24]),
]

// Five incoming plates form a flight. The venue supplies the first choice
// in each category, then a different restaurant can supply a missing course.
const specials = [
  [], [1,2,4,7,8,9,0,27], [11,33,34,35,36,37,38,39,40,41,57], [50,51,52,53,54,55,56,58], [16,17,18,23,30,42,43], [19,20,21,24,25,31,44,45,46], [13,14,15,22,29,32]
]
const pools = {
  rich: [1,7,9,11,14,16,33],
  core: [0,2,8,10,12,13,15,17,20,21,22,23,24,25,34,35,38,40,41,43,50,52,53,55,56,57,58],
  light: [4,18,19,27,28,29,30,31,32,36,37,39,42,44,45,46,51,54],
  bonus: [3,26,6],
}
export const beltSpeed=(elapsed:number)=>Math.min(.21,.059+.00095*elapsed)
export function beltClass(kind: number) {
  return kind>=47&&kind<=49?'core':pools.bonus.includes(kind) ? 'bonus' : pools.rich.includes(kind) ? 'rich' : pools.core.includes(kind) ? 'core' : 'light'
}
export function beltBatch(elapsed: number, batch: number, previous: number, random = Math.random, specialSeed=0) {
  const richCount = elapsed < 25 ? 2 : elapsed < 52 ? 1 : elapsed < 85 ? batch % 2 : 0
  const pattern: (keyof typeof pools)[] = richCount === 2
    ? ['rich','core','core','bonus','rich']
    : richCount === 1 ? ['core','light','rich','bonus','core'] : ['core','light','core','bonus','core']
  const venue = specials[1 + batch % (specials.length - 1)]
  const result: number[] = []
  for (const category of pattern) {
    if(category==='bonus') { previous=pools.bonus[batch%3]; result.push(previous); continue }
    const pool=elapsed>=85 && category==="core"?[2,10,12,17,20,21,22,23,24,25,38,41,43,52,53,55,56,58]:pools[category]
    const available = pool.filter(k=>!result.includes(k) && k!==previous)
    const local = available.filter(k=>venue.includes(k))
    const options = local.length ? local : available
    previous = options[Math.floor(random()*options.length)]
    result.push(previous)
  }
  // Alternate batches, rotating the trio from a random starting point each run.
  // Only replace a core dish, preserving easy-food and bonus quotas.
  if(batch%2===0)result[pattern[2]==="core"?2:0]=47+(specialSeed+batch/2)%3
  return result
}
export function stageCode(i: number) {
  return levels[i].venue + '-' + ((i - 1) % 3 + 1)
}
export const colaSize = 12
export class Round {
  cola: number
  constructor(public stage = 1) {
    this.cola = levels[stage].cola
  }
  hunger = 100
  get beverage() { return beverages[levels[this.stage].venue] }
  get endless() {
    return this.stage === 0
  }
  get drain() {
    return Math.min(15.8,7.1+.075*this.elapsed+.016*Math.max(0,this.elapsed-55))
  }
  get variety() {
    return this.contributions.filter((v, i) => i !== 5 && i !== 6 && v > 0).length
  }
  get passed() {
    const goal = levels[this.stage]
    return this.stage > 0 && Math.round(this.total) >= goal.target
  }
  total = 0
  volume = 0
  load = 0
  private sinceSwallow = 0
  get recoveringFast() {
    return this.load > 0 && !this.blocked && this.sinceSwallow >= restDelay
  }
  get blocked() {
    return this.load >= throatLimit
  }
  get needsWater() {
    return !this.endless && this.blocked
  }
  heat = 0
  pain = 0
  contributions = Array(names.length).fill(0)
  get remaining() {
    return this.endless ? Infinity : Math.max(0,levels[this.stage].seconds-this.elapsed)
  }
  elapsed = 0
  running = false
  ended = false
  tick(dt: number) {
    if (!this.running) return
    if (this.endless) {
      // Integrate hunger in small increments, including long frames.
      let remaining = dt
      while (remaining > 0 && this.hunger > 0) {
        const step = Math.min(0.1, remaining, this.hunger / this.drain)
        this.hunger = Math.max(0, this.hunger - step * this.drain)
        this.elapsed += step
        remaining -= step
        if (this.hunger < 1e-7) this.hunger = 0
      }
    } else {
      dt = Math.min(dt,this.remaining)
      this.elapsed += dt
      if (this.remaining <= 1e-8) {
        this.elapsed = levels[this.stage].seconds
        this.finish()
      }
    }
    // A bonus cola can interrupt the two-second overload.
    if (this.endless && this.blocked) {
      this.sinceSwallow += dt
      if (this.sinceSwallow >= 2) {
        this.load = throatLimit * 0.45
        this.sinceSwallow = 0
      }
    } else if (!this.blocked && this.load > 0) {
      const resting = Math.max(0, dt - Math.max(0, restDelay - this.sinceSwallow))
      this.sinceSwallow += dt
      this.load = Math.max(0, this.load - recoveryPerSecond * (dt + resting))
    }
    this.pain = Math.max(0, this.pain - dt * 1.9)
    this.heat = Math.max(0, this.heat - dt * 0.78)
    if (this.endless && this.hunger <= 0) this.finish()
  }
  finish() {
    this.ended = true
    this.running = false
  }
  get state() {
    return this.heat > 6 ? 2 : this.pain > 10 ? 1 : 0
  }
  timing(b: ReturnType<typeof stats>) {
    const size = Math.min(1, b.vol / 7)
    const close = 0.095 + 0.16 * b.hard
    const mouthSlow = 1 + (this.pain > 10 ? 0.45 : 0) + (this.heat > 6 ? 0.25 : 0)
    const throatSlow = 1 + (this.heat > 6 ? 0.25 : 0)
    const chew = (0.115 + 0.34 * b.hard + 0.54 * b.toughness + 0.095 * size) * mouthSlow
    const swallow = (0.105 + 0.41 * b.difficulty + 0.074 * size) * throatSlow
    return { close, chew, swallow, total: close + chew + swallow }
  }
  duration(b: ReturnType<typeof stats>) {
    return this.timing(b).total
  }
  add(kind: number, b: ReturnType<typeof stats>) {
    const drink = kind === 5 || kind === 6
    if (kind===5 && this.endless) return 0
    if (!this.running || !b.vol || (this.blocked && !drink) || (kind === 6 && !this.endless && !this.cola)) return 0
    const take = this.endless ? b.vol : Math.min(limit - this.volume, b.vol),
      ratio = take / b.vol
    // Count the portion just once, when swallowed.
    if (kind === 6 && !this.endless) this.cola--
    if (drink) {
      this.load = 0
      this.heat = Math.max(0, this.heat - 6)
    }
    else {
      this.sinceSwallow = 0
      const delta = (b.loadPoints * ratio * throatLimit) / 100 * (this.endless && kind===3 && b.loadPoints<0 ? 4 : 1)
      this.load = Math.max(0, Math.min(throatLimit, this.load + delta))
    }
    this.volume += take
    const kcal = kind===6 ? take*this.beverage.energy/100 : b.kcal*ratio
    this.total += kcal
    this.contributions[kind] += kcal
    this.pain = Math.min(28, Math.max(0, this.pain + take * (b.hard - 0.37)))
    this.heat = Math.min(27, this.heat + b.hot * ratio)
    if (this.endless) {
      this.hunger = Math.min(100, this.hunger + Math.min(21, b.kcal * .72))
    } else if (this.volume >= limit) this.finish()
    return kcal
  }
}
