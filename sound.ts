import type { Texture } from './foods'
let ctx: AudioContext | undefined
let master: GainNode | undefined
export let muted = false
export function toggle() {
  muted = !muted
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.004)
}
export function wake() {
  if (!muted) {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' })
      master = ctx.createGain()
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -9
      limiter.knee.value = 7
      limiter.ratio.value = 8
      limiter.attack.value = 0.002
      limiter.release.value = 0.09
      master.connect(limiter).connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume()
  }
}
// Same breakpoints as the floating calorie text.
export function scoreTier(kcal:number){
  const points=Math.round(kcal)
  return points>=20?3:points>=13?2:points>=6?1:0
}
export function fx(mode: 'victory' | 'score' | 'choke' | 'burp' | 'wood' | 'drink' | 'bite' | 'tap' | 'bone' | 'gulp' | 'chew', h = 0, style: Texture = 'air', material = 0) {
  if (muted || !ctx) return
  const t = ctx.currentTime
  const sound = (start: number, dur: number, f: number, end: number, amount: number, noise = false) => {
    const c = ctx!,
      g = c.createGain(),
      filter = c.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = f
    const s = t + start
    if (noise) {
      const a = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate),
        data = a.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const b = c.createBufferSource()
      b.buffer = a
      b.connect(filter)
      filter.connect(g)
      b.start(s)
    } else {
      const osc = c.createOscillator()
      osc.frequency.setValueAtTime(f, s)
      osc.frequency.exponentialRampToValueAtTime(end, s + dur)
      osc.connect(g)
      osc.start(s)
      osc.stop(s + dur)
    }
    g.gain.setValueAtTime(0, s)
    g.gain.linearRampToValueAtTime(amount, s + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur)
    g.connect(master!)
  }
  if(mode==='wood'){
    sound(0,.063,795,392,.117)
    sound(.002,.051,2460,0,.28,true)
  }
  if(mode==='score' && Math.round(h)>0){
    const tier=scoreTier(h)
    const f=[475,690,910,1180][tier]
    sound(.018,.15+.028*tier,f*.87,f,.154)
    sound(.024,.118,f*2.04,f*2,.044)
    if(tier>0) sound(.073,.18,f*1.23,f*1.28,.089)
    if(tier>1) sound(.132,.228,f*1.47,f*1.51,.101)
    if(tier===3) sound(.196,.31,f*1.97,f*2,.088)
  }
  if(mode==='victory'){
    // A rising arcade flourish with a longer, shimmering final chord.
    for(const [i,f] of [523,659,784,1047,1319].entries()){
      const start=i*.112
      sound(start,.47,f*.976,f,.14)
      sound(start,.31,f*2.01,f*2,.036)
    }
    for(const f of [392,523,659,784,1047]){
      sound(.735,1.32,f,f,.093)
      sound(.75,.84,f*2.008,f*2,.024)
    }
    sound(.73,.46,186,72,.18)
    sound(.74,.58,6100,0,.062,true)
  }
  if(mode==='choke'||mode==='burp') throat(ctx,mode==='burp',h)
  if (mode === 'drink') {
    for (let i = 0; i < 3; i++) sound(0.105 * i, 0.125, 240 + Math.random() * 130, 690, 0.13)
  }
  if (mode === 'chew') gnaw(ctx, style, h, true, material)
  if (mode === 'gulp') {
    sound(0, 0.132, 310, 107, 0.074)
    sound(0.018, 0.12, 392, 0, 0.19, true)
  }
  if (mode === 'tap') sound(0, 0.127, 330, 720, 0.1)
  if (mode === 'bone') {
    sound(0, 0.078, 1350, 580, 0.11)
    sound(0.01, 0.08, 457, 134, 0.15)
  }
  if (mode === 'bite') gnaw(ctx, style, h, false, material)
}

// A jaw closure followed by short, irregular fracture transients and a damp release.
// Render a single short buffer per bite so tiny cracks stay sample-accurate.
function gnaw(c: AudioContext, style: Texture, hardness: number, chew: boolean, material: number) {
  const rate = c.sampleRate
  const span = chew ? 0.164 : 0.32
  const buffer = c.createBuffer(1, Math.ceil(rate * span), rate)
  const samples = buffer.getChannelData(0)
  const pitch = (0.93 + Math.random() * 0.14) * (chew ? 0.74 : 1) * (0.95 + hardness * 0.16)
  function burst(delay: number, length: number, hz: number, gain: number, tone = 0) {
    const offset = Math.floor(rate * delay)
    const n = Math.min(samples.length - offset, Math.floor(rate * length))
    let a = 0, b = 0, phase = 0
    const cut = Math.min(0.95, hz * pitch * 5 / rate)
    for (let i = 0; i < n; i++) {
      const x = i / n
      a += cut * (Math.random() * 2 - 1 - a)
      b += cut * 0.32 * (a - b)
      phase += Math.PI * 2 * hz * pitch * (1 - 0.64 * x) / rate
      const env = Math.min(1, i / (rate * 0.0014)) * (1 - x) ** 3
      samples[offset + i] += env * gain * ((a - b) * 2.4 + tone * Math.sin(phase))
    }
  }
  const speed = chew ? 0.54 : 1
  const random = Math.random
  // All sounds have a little jaw contact. The envelope and spectrum of the
  // food itself carry the rest of the sound, even on later chewing strokes.
  burst(0, .072, 160 + 85*hardness, .36, .42)
  if (style === 'crust' || style === 'crisp') {
    // Brittle shell: first snap, then an irregular cascade of small cracks.
    burst(.001, .038, 3900, .56)
    const count = chew ? 6 : 17
    for (let i=0;i<count;i++) {
      const x=(i+random()*.72)/count
      burst(x*.205*speed, .012+random()*.026, 2600+random()*5100, .65-.31*x)
    }
    burst(.057*speed,.082*speed,1250,.42)
  } else if (material === 41 || material === 25 || material === 32 || material === 35 || material === 33) {
    // Sticky rice, thick paste, melted cheese: a low press and a tacky release.
    burst(.006,.16*speed,440,.7,.15)
    for (let i=0;i<4;i++) burst((.076+.035*i)*speed,.053,310+96*i,.57,.31)
    burst(.22*speed,.038,1340,.32)
  } else if (style === 'fiber' && material !== 27) {
    // Fibres give way in rough, overlapping strands with a second tug.
    for (let i=0;i<10;i++) {
      const x=i/10
      burst((.004+.195*x)*speed,.079*speed,520+1250*x,.32+.18*Math.sin(15*x))
    }
    burst(.128*speed,.14*speed,285,.7,.15)
  } else if (style === 'juicy' || style === 'sauce' || material === 27) {
    // A fruit skin pops first. The wetter pulp has short resonant splashes.
    if (style === 'juicy') burst(.003,.038,2550,.49)
    for (let i=0;i<8;i++) {
      const x=(i+random())/8
      burst(x*.2*speed,.058*speed,320+random()*940,.48,.28)
    }
    burst(.11*speed,.15*speed,375,.71,.19)
  } else if (style === 'cream' || material === 34) {
    burst(.002,.155*speed,295,.72,.22)
    burst(.089*speed,.136*speed,490,.58,.19)
    burst(.166*speed,.055*speed,750,.34,.17)
  } else if (style === 'leaf') {
    for(let i=0;i<5;i++) burst((i*.022+random()*.01)*speed,.047*speed,2200+random()*2300,.35)
    burst(.085*speed,.071*speed,850,.45)
  } else if (style === 'fudge') {
    burst(.002,.043,1850,.66,.21)
    burst(.03*speed,.055,2600,.4)
    burst(.078*speed,.12*speed,620,.67,.11)
  } else {
    // Bread compresses gradually with a low, airy rustle.
    for(let i=0;i<6;i++) burst(.027*i*speed,.099*speed,790+random()*610,.22+.07*Math.sin(i*.8))
    burst(.12*speed,.12*speed,390,.51,.09)
  }
  for (let i = 0; i < samples.length; i++) samples[i] = Math.tanh(samples[i] * 1.6)
  const source = c.createBufferSource()
  source.buffer = buffer
  const volume = c.createGain()
  volume.gain.value = chew ? 0.38 : 0.87
  source.connect(volume).connect(master!)
  source.start()
}

// Irregular glottal pulses through moving throat and mouth resonances.
// A pair of short closures for choking, a single falling release at results.
function throat(c:AudioContext, burp:boolean, fullness:number) {
  const rate=c.sampleRate
  const fullness01=Math.max(0,Math.min(1,fullness))
  const length=burp?.54+.31*fullness01:.54
  const buffer=c.createBuffer(1,Math.ceil(rate*length),rate)
  const data=buffer.getChannelData(0)
  const tau=Math.PI*2
  const pitch=.95+Math.random()*.1
  function resonance(bandwidth:number){
    let a=0,b=0
    const r=Math.exp(-Math.PI*bandwidth/rate)
    return (input:number,hz:number)=>{
      const next=(1-r)*input+2*r*Math.cos(tau*hz/rate)*a-r*r*b
      const out=next-b
      b=a
      a=next
      return out
    }
  }
  const low=resonance(105),mid=resonance(145),air=resonance(620)
  let phase=0,jitter=1
  for(let i=0;i<data.length;i++){
    const t=i/rate
    const second=!burp && t>.21
    const x=burp?t/length:second?(t-.21)/.33:t/.21
    const noise=Math.random()*2-1
    const hz=burp?114-51*x-12*fullness01+12*Math.sin(5*x): (second?172:219)-91*x
    phase+=pitch*hz*jitter/rate
    if(phase>=1){phase--;jitter=.79+.42*Math.random()}
    const pulse=phase<.32?Math.sin(tau*phase/.32):0
    const breath=Math.min(1,x*5)
    const voice=burp?pulse*(1+.24*Math.sin(117*t))+.15*noise:
      (second?.32:.61)*pulse*(1-breath*.83)+(.18+.72*breath)*noise
    const vowel=low(voice,burp?540-245*x:second?482+90*x:633-230*x)+.55*mid(voice,burp?1050-325*x:second?1440+160*x:1240-335*x)
    const hiss=air(noise,burp?1740:2410)
    const env=burp?Math.min(1,x*12)*(1-x**2)**2:
      Math.min(1,x*(second?18:44))*(1-x)**1.3*(second?.82:1)
    data[i]=Math.tanh((vowel*2.8+hiss*(burp?.19:1.25))*env)*(burp?.29:.32)
  }
  const source=c.createBufferSource()
  source.buffer=buffer
  source.connect(master!)
  source.start()
}

// Only decode the room and the current restaurant. Keys guard against late
// decode results when switching scenes or opening the menu during loading.
type Layer = {key:number, level:number, gain?:GainNode, source?:AudioBufferSourceNode}
const music:Layer={key:-1,level:0}, room:Layer={key:-1,level:0}

function mixLayer(layer:Layer,key:number,url:string,level:number){
  const c=ctx, output=master
  if(!c || !output) return
  if(!level) key=-1
  if(key===layer.key && level===layer.level)return
  const now=c.currentTime
  layer.level=level
  if(key===layer.key){
    layer.gain?.gain.setTargetAtTime(level,now,.14)
    return
  }
  layer.gain?.gain.setTargetAtTime(0,now,.065)
  layer.source?.stop(now+.35)
  layer.key=key
  layer.source=undefined
  layer.gain=undefined
  if(key<0)return
  const gain=layer.gain=c.createGain()
  gain.gain.value=0
  fetch(url).then(r=>r.arrayBuffer()).then(bytes=>c.decodeAudioData(bytes)).then(buffer=>{
    if(gain!==layer.gain)return
    const source=layer.source=c.createBufferSource()
    const samples=buffer.getChannelData(0)
    // Smooth both sides of the splice, keeping the full 12-bar loop length.
    const fade=Math.min(Math.floor(samples.length/2),Math.round(c.sampleRate*(layer===room?.24:.012)))
    for(let i=0;i<fade;i++){
      const envelope=.5-.5*Math.cos(Math.PI*i/fade)
      samples[i]*=envelope
      samples[samples.length-1-i]*=envelope
    }
    source.buffer=buffer
    source.loop=true
    source.connect(gain).connect(output)
    gain.gain.setTargetAtTime(layer.level,c.currentTime,.24)
    source.start(0,layer===room?Math.random()*buffer.duration:0)
  }).catch(error=>console.warn('Restaurant audio unavailable',key,error))
}
export function soundscape(venue:number,track:string,ambience:string,level:number,inRestaurant:boolean){
  if(!ctx)return
  mixLayer(music,venue,track,.155*level)
  mixLayer(room,0,ambience,inRestaurant?.023*level:0)
}
