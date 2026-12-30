import {english} from './locale'
import * as T from 'three'

// One reusable studio for the results screen. Units are relative to the planted feet.
function studio() {
  const canvas=document.querySelector<HTMLCanvasElement>('#figure canvas')!
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setSize(480,480,false)
  const scene=new T.Scene(), body=new T.Group()
  const camera=new T.OrthographicCamera(-2.6,2.6,2.6,-2.6,.1,30)
  camera.position.set(0,3.85,12)
  camera.lookAt(0,2.24,0)
  const key=new T.DirectionalLight(0xfff6df,2.1), rim=new T.DirectionalLight(0xffcf96,3)
  key.position.set(-4,6,4)
  rim.position.set(3,4,-4)
  scene.add(body,key,rim,new T.HemisphereLight(0xfffbff,0xb39dbd,1.64))
  const cream=new T.MeshStandardMaterial({color:0xfffaf1})
  const red=new T.MeshStandardMaterial({color:0xec3340})
  const trim=new T.MeshStandardMaterial({color:0x9b1534})
  const gold=new T.MeshStandardMaterial({color:0xffb422})
  const sphere=new T.SphereGeometry(1,40,32)
  function part(material=cream,geometry:T.BufferGeometry=sphere) {
    const mesh=new T.Mesh(geometry,material)
    body.add(mesh)
    return mesh
  }
  type Part=ReturnType<typeof part>
  function place(mesh:Part,x:number,y:number,z:number,w:number,h:number,d:number){
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
  }
  const head=part(),hips=part(),collar=part(trim),shirt=part(red),badge=part(),yolk=part(gold)
  const arms=[-1,1].map(side=>({side,leg:part(),foot:part(),arm:part(),hand:part(),sleeve:part(red),band:part(gold)}))
  const up=new T.Vector3(0,1,0)
  function segment(mesh:Part,a:T.Vector3,b:T.Vector3,r:number,extra:number){
    mesh.position.lerpVectors(a,b,.5)
    mesh.scale.set(r,a.distanceTo(b)/2+extra,r)
    mesh.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
  }
  return (score:number,yaw:number,action:number,seconds:number)=>{
    const ease=(v:number)=>T.MathUtils.smoothstep(v,0,1)
    const amount=ease(seconds/.55)*ease((2.4-seconds)/.55)
    const wave=action===0?amount:0
    const admire=action===1?amount:0
    const proud=action===2?amount:0
    const g=1-Math.exp(-Math.pow(score/4400,.83))
    const w=.66+g*1.08, d=.58+g*1.35
    body.rotation.y=yaw
    body.position.x=-.26*g*Math.sin(yaw)
    place(hips,0,1.38,0,.58+.72*g,.54,.52+.52*g)
    place(shirt,0,2.12-.18*g,.04+.4*g,w,1.05+.17*g,d)
    place(collar,0,3.04,0,.49,.14,.46)
    head.rotation.z=.16*wave-.12*proud
    place(head,-.11*wave,3.77-.13*admire,.25*admire-.08*g,.73+.13*g,.79+.05*g,.72+.13*g)
    // A fried-egg patch follows the front of the pullover.
    place(badge,0,2.19-.18*g,.04+.4*g+d,.29+.06*g,.24,.028)
    place(yolk,.025,2.21-.18*g,.06+.4*g+d,.135,.135,.056)
    for(const {side:s,leg,foot,arm,hand,sleeve,band} of arms){
      const x=s*(.32+.4*g), r=.27+.24*g
      place(leg,x,.81,0,r,.79,r)
      place(foot,x,.23,.09,r+.03,.24,r+.14)
      foot.rotation.y=s*.22
      const a=new T.Vector3(s*w*.68,2.78,0)
      const b=new T.Vector3(s*(w+.235),2.14,.05)
      const c=new T.Vector3(s*(w+.33),1.32,.25)
      // Rotate the forearm around the elbow without scaling the torso.
      if(s===1 && wave){
        b.y+=.78*wave
        b.x+=.12*wave
        b.z+=.18*wave
        const angle=wave*(2.94+.32*Math.sin(10*seconds))
        c.set(b.x+.09+.30*Math.sin(angle),b.y-.82*Math.cos(angle),b.z+.20+.76*Math.sin(angle))
      }else if(admire){
        b.z+=admire*(.43+.22*g)
        b.y-=.13*admire
        c.lerp(new T.Vector3(s*w*.69,2.03+.13*Math.sin(7*seconds),.19+.4*g+.82*d),admire)
      }else if(proud){
        b.x+=s*.24*proud
        b.y+=.28*proud
        c.lerp(new T.Vector3(s*(w+.035),1.86,.47+.26*g),proud)
      }
      segment(arm,b,c,r*.84,.19)
      place(hand,c.x,c.y,c.z,r*.94,r,r*.94)
      segment(sleeve,a,b,r+.044,.18)
      segment(band,a.clone().lerp(b,.74),b,r*.97,.01)
    }
    renderer.render(scene,camera)
  }
}
let pose:ReturnType<typeof studio>|undefined, frame=0
export function showFigure(start:number, gain:number){
  cancelAnimationFrame(frame)
  pose ??= studio()
  const counter=document.getElementById('cumulative')!
  const el=document.getElementById('figure')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas=el.querySelector('canvas')!
  const begin=performance.now()
  let yaw=.43, pointer=-1, origin=0, initial=0, moved=false
  let action=1, since=begin+1600, last=-Infinity, manual=false
  function animate(){
    manual=true
    action=(action+1)%3
    since=performance.now()
    last=-Infinity
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointer=e.pointerId
    origin=e.clientX
    initial=yaw
    moved=false
  }
  canvas.onpointermove=e=>{
    if(e.pointerId!==pointer)return
    const dx=e.clientX-origin
    if(Math.abs(dx)>4)moved=true
    if(moved){
      yaw=initial+dx*2*Math.PI/canvas.clientWidth
      last=-Infinity
    }
  }
  canvas.onpointerup=e=>{
    if(e.pointerId!==pointer)return
    pointer=-1
    if(!moved)animate()
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{pointer=-1}
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      yaw+=e.key==='ArrowLeft'?-.28:.28
      last=-Infinity
    }else if(e.key==='Enter'||e.key===' ')animate()
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  function draw(now:number){
    if(!el.isConnected||!el.closest('dialog[open]'))return
    frame=requestAnimationFrame(draw)
    if(now-last<30)return
    if(!reduced && now-since>4600){action=(action+1)%3;since=now}
    const seconds=(now-since)/1000
    if(last!==-Infinity && (reduced || (seconds>2.45 && last>=since+2400)))return
    last=now
    const t=reduced||!gain?1:Math.min(1,Math.max(0,(now-begin-160)/1480))
    const score=start+gain*(.5-.5*Math.cos(t*Math.PI))
    counter.textContent=Math.round(score).toLocaleString('zh-CN')
    const label=score<350?'轻盈':score<1400?'微饱':score<3200?'小肚腩':score<5400?'圆滚滚':'超级大胃袋'
    el.querySelector('b')!.textContent=english?(score<350?'Light':score<1400?'Satisfied':score<3200?'Little belly':score<5400?'Round':'Big belly'):label
    pose!(score,yaw,action,reduced?(manual?1:0):seconds)
  }
  draw(begin)
}
