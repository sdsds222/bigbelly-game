import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('index.html')+'#test')
 await p.click('#campaign')
 await p.click('[data-stage="1"]')
 for(const [w,h,n] of [[1280,720,15],[1100,710,14],[1920,1080,15],[568,320,15],[390,844,15]]){
   await p.setViewportSize({width:w,height:h})
   await p.evaluate(n=>reset(n,n),n)
   await p.waitForTimeout(600)
   await p.screenshot({path:'.tools/plate'+w+'.jpg',quality:95})
   const slots=await p.evaluate(()=>check().layout)
   async function choose(i,nearTop){
     const [x,y,r]=slots[i]
     const k=await p.evaluate(i=>check().places[i],i)
     const point=[x*w,y*h-r*(nearTop?1:.4)]
     if(w<500) await p.touchscreen.tap(...point)
     else await p.mouse.click(...point)
     assert.equal(await p.evaluate(()=>check().held),k,'slot '+i+' at '+w)
     await p.waitForTimeout(580)
     if(w>=h)for(let j=1;j+1<slots.length-2;j+=2){
       const depth=await p.evaluate(j=>{
         const {foods,places}=check()
         return [j,j+1].map(i=>foods[places[i]].position.z)
       },j)
       assert.ok(depth[0]<depth[1])
     }
   }
   await choose(2,n===15&&w>=h)
   await choose(1,false)
   if(n===15){await choose(4,false);await choose(3,false)}
   console.log('plate swap passed',w)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
