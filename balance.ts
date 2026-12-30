import {Food} from './volume'
import {stats,Round,levels,beltBatch,beltSpeed} from './rules'
import * as T from 'three'
import {props} from './foods'
// Reproducible comparison using the same voxel, chewing and stomach calculations as play.
const V=T.Vector3
let seed=4821
const rand=()=> (seed=seed*16807%2147483647)/2147483647
// Unfocused bites, with a pause for aiming and a drink whenever required.
for (let i=1;i<levels.length;i++) {
 const g=new Round(i);g.running=true
 const plates=levels[i].dishes.map((k,j)=>new Food(k,i+j,new T.MeshBasicMaterial(),undefined,false,i))

 for(let n=0;n<400 && g.running;n++){
 const f=plates[Math.floor(rand()*plates.length)]
 const ray=new T.Raycaster(new V(rand()*8-4,rand()*5-2.5,10),new V(0,0,-1))
 const hit=ray.intersectObject(f)[0];if(!hit)continue
 const p=f.plan(hit.point,ray.ray.direction,new V(1,0,0),new V(0,1,0))
 const b=stats(p.amount);if(!b.vol)continue
 p.commit();g.tick(g.duration(b)+.25);g.add(f.kind,b)
 if(g.needsWater){const v=new Float64Array(props.length);v[g.cola?22:21]=g.cola?12:24;g.tick(.8);g.add(g.cola?6:5,stats(v))}
 }
 console.log(i,Math.round(g.total),levels[i].target,g.passed)
 plates.forEach(f=>f.dispose())
}
// Approximate a desktop conveyor at the same speed, with a separate RNG for input.
for(const smart of [false,true]){
 seed=191
 const g=new Round(0);g.running=true
 let batch=0,previous=-1,travel=0
 const more=()=>{const a=beltBatch(g.elapsed,batch++,previous,rand); previous=a[4];return a}
 const queue=more()
 const next=()=>{const kind=queue.shift()!;if(!queue.length)queue.push(...more());return {kind,model:null as Food|null,n:0}}
 const active=Array.from({length:5},next)
 let pseed=5823
 const pick=()=> (pseed=pseed*16807%2147483647)/2147483647
 let dishSeed=6712
 let selected=active[2]
 function tick(t:number){
   travel+=t*beltSpeed(g.elapsed+t/2)
   g.tick(t)
   if(travel>.088){travel-=.25;active.shift()?.model?.dispose();active.push(next())}
 }
 while(g.running && g.elapsed<100){
   if(g.blocked){tick(.25);continue}
   const avail=active.filter((_,i)=>i*.25-travel<1)
   const rank=[3,2,3,0,1,0,0,2,1,6,2,5,4,2,4,4,4,2,1,1,1,1,5,5,4,4,1,1,1,1,1,1,1,4,4,3,1,1,2,1,4,2,1,4,1,1,2,3,1,2,4,1,4,3,1]
   const weight=(f:typeof selected)=>[3,26,6].includes(f.kind) && g.load>32 && (f.kind!==6||!f.n)?12:rank[f.kind]-f.n*.22+(selected===f ? .45 : 0)
   const f=smart?avail.sort((a,b)=>weight(b)-weight(a))[0]:avail[Math.floor(pick()*avail.length)]
   if(selected!==f){tick(.26);selected=f}
   if(!active.includes(f)) continue
   if(f.kind===6){
     if(!f.n){const v=new Float64Array(props.length);v[22]=12;g.add(6,stats(v));f.n++}
     tick(.36);continue
   }
   const model=f.model??=new Food(f.kind,dishSeed=dishSeed*16807%2147483647,new T.MeshBasicMaterial())
   const x=smart?[0,0,0,1.4,1.4,1.4,-1.4,-1.4,-1.4,2.8][f.n%10] :pick()*7-3.5
   const y=smart?(f.kind===11?1.52:f.kind===12?-.1:f.kind===15?.38:f.kind===2?-1:f.kind===0?-1:0):pick()*4-2
   const ray=new T.Raycaster(new V(x,y,10),new V(0,0,-1))
   const hit=ray.intersectObject(model)[0]
   f.n++
   if(!hit){tick(.2);continue}
   const plan=model.plan(hit.point,ray.ray.direction,new V(1,0,0),new V(0,1,0))
   const b=stats(plan.amount)
   if(!b.vol){tick(.25);continue}
   plan.commit()
   tick(g.duration(b)+.06)
   g.add(f.kind,b)
 }
 active.forEach(f=>f.model?.dispose())
 console.log('endless',smart,g.elapsed,g.total)
}
