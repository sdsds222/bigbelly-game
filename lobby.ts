import * as T from 'three'
import { Food } from './volume'
import { paintKitchen } from './kitchen'
import { fx } from './sound'

// A separate serving keeps the menu animation away from the player's bite history.
export function createSpecial(surface: T.Material) {
  const scene = new T.Scene()
  const original = new Food(2, 1, surface)
  const dish = new Food(2, 1, surface, original)
  scene.add(dish)
  const crumb = new T.IcosahedronGeometry(1, 0)
  const dust = [0xe78631,0xf1b65c,0xf7d49c,0x994521].map(color=>new T.MeshBasicMaterial({color}))
  const crumbs = Array.from({length:24}, (_,i)=>{
    const particle = new T.Mesh(crumb, dust[i%4])
    particle.visible=false
    scene.add(particle)
    return { particle, velocity:new T.Vector3(), start:new T.Vector3() }
  })
  let count=0, last=-10, age=0, scale=1, x=0, y=0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function restore() {
    if (count) {
      dish.field.set(original.field)
      dish.updateRegion([0,0,0],[96,96,96])
    }
    count=0
    last=-10

  }
  function resize(w:number,h:number) {
    const r = Math.min(w*.535,h*.412)
    const cx = .5, cy = .54 + r*.54/h
    document.getElementById('lobby')!.style.setProperty('--radius', r+'px')
    x = 0
    y = -.04*h
    scale = r*.181
    paintKitchen(document.getElementById('kitchen') as HTMLCanvasElement, [[cx,cy,r],[2,2,1]], false, 0)
  }
  function nibble(button:HTMLElement) {
    if (count) restore()
    const rect=button.getBoundingClientRect()
    const cx=(rect.left+rect.width/2-innerWidth/2-x)/scale
    const cy=(innerHeight/2-rect.top-rect.height/2-y)/scale
    dish.menuBite(cx,cy,rect.width*.61/scale,rect.height*.72/scale)
    count++
    last=age
    fx('bite',.48,cy<0?'fiber':'crust')
    for(const {particle,start,velocity} of crumbs) {
      start.set(cx+Math.random()-.5,cy+Math.random()-.5,5.5)
      velocity.set(Math.random()*10-3,Math.random()*11-2,Math.random()*6)
      particle.scale.setScalar(scale*(.026+Math.random()*.09))
    }
  }
  function draw(delta:number) {
    age += Math.min(.06,delta)
    if (count && age-last>1.4) restore()
    const t=age-last
    const kick = !reduce.matches && t<.3 ? Math.sin(t*21)*(1-t/.3) : 0
    dish.rotation.set(.33,count ? dish.rotation.y : reduce.matches ? 0 : .1*Math.sin(age*.87),0)
    dish.position.set(x-kick*scale*.24,y+kick*scale*.11,0)
    dish.scale.setScalar(scale)
    for(const {particle,start,velocity} of crumbs){
      particle.visible=!reduce.matches && t<.51
      if (!particle.visible) continue
      particle.position.copy(start).addScaledVector(velocity,t)
      particle.position.y-=25*t*t
      particle.position.multiplyScalar(scale).add(dish.position)
      particle.rotation.z=t*10
      if (t>.34) particle.scale.multiplyScalar(.85)
    }
    return scene
  }
  return { resize, draw, nibble, restore }
}
