import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage({viewport:{width:1050,height:680},hasTouch:true})
 p.setDefaultTimeout(8500)
 p.on('pageerror',console.error)
 const file=pathToFileURL('index.html').href
 const shot=async name=>p.screenshot({path:'.tools/'+name+'.jpg',quality:92})
 await p.goto(file)
 await p.waitForSelector('#intro[open]')
 await p.waitForTimeout(680)
 await shot('splash')
 await p.touchscreen.tap(180,270)
 assert.equal(await p.locator('#intro').isVisible(),false)
 assert.ok(await p.locator('#lobby').isVisible())
 await p.reload()
 await p.waitForSelector('#intro[open]')
 await p.waitForSelector('#intro',{state:'hidden'})
 await p.addInitScript(()=>localStorage.setItem('belly-clear','32766'))
 await p.addInitScript(()=>localStorage.setItem('belly-meals',JSON.stringify([0,417,447,420,493,441,416,459,463,469,496,491,482,500,508])))
 await p.goto(pathToFileURL('dist/index.html').href+'#test')
 await p.click('#campaign')
 await p.click('[data-stage="1"]')
 await p.evaluate(()=>{
   window.wins=0
   const start=AudioParam.prototype.exponentialRampToValueAtTime
   AudioParam.prototype.exponentialRampToValueAtTime=function(...a){
     if(a[0]===72)wins++
     return start.apply(this,a)
   }
 })
 for(const [stage,score,win] of [[15,540,true],[15,430,false],[14,530,false]]){
   await p.evaluate(([s,k])=>{reset(s,s);const g=check().game;g.total=k;g.elapsed=68;g.volume=180;g.finish()},[stage,score])
   await p.waitForSelector('#end[open]')
   await p.waitForTimeout(350)
   assert.equal(await p.locator('#finalNote').isVisible(),win)
   assert.equal(await p.locator('#again').isVisible(),!win)
   assert.equal(await p.evaluate(()=>wins),1)
   if(win){
     await p.waitForTimeout(1800)
     assert.ok(Number((await p.locator('#cumulative').innerText()).replaceAll(',',''))>6000)
     for(const [width,height] of [[1050,680],[390,844],[320,568],[568,320]]){
       await p.setViewportSize({width,height})
       await p.waitForTimeout(500)
       await shot('ending'+width)
       assert.deepEqual(await p.locator('#end').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]),[0,0])
     }
   }
 }
 console.log('intro and ending passed')
}finally{await b.close()}
