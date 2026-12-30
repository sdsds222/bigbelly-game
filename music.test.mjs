import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage({viewport:{width:1100,height:710},offline:true})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Restaurant audio'))errors.push(m.text())})
 await p.addInitScript(()=>{
   window.layers=new Set()
   const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(node,...args){
     if(this instanceof GainNode && node instanceof DynamicsCompressorNode)window.output=this
     if(this instanceof AudioBufferSourceNode)this.control=node
     return connect.call(this,node,...args)
   }
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.loop){
       layers.add(this)
       this.addEventListener('ended',()=>layers.delete(this))
     }
     return start.apply(this,args)
   }
 })
 const url=pathToFileURL('dist/index.html').href
 await p.goto(url)
 await p.click('#skipIntro')
 const menuOnly=()=>p.waitForFunction(()=>layers.size===1&&[...layers][0].buffer.duration===32&&[...layers][0].control.gain.value>.1)
 await menuOnly()
 const signature=await p.evaluate(()=>[...layers][0].buffer.getChannelData(0)[24000])
 await p.goto(url+'#test')
 await p.reload()
 await p.click('#campaign')
 await p.click('[data-stage="1"]')
 const tracks=new Set()
 for(const n of [1,4,7,10,13,0]){
   if(n!==1)await p.evaluate(n=>reset(n,n),n)
   await p.waitForTimeout(750)
   await p.waitForFunction(()=>layers.size===2&&[...layers].every(s=>s.control.gain.value>.020))
   const levels=await p.evaluate(()=>[...layers].map(s=>{
     const a=s.buffer.getChannelData(0)
     let energy=0
     for(let i=0;i<a.length;i++)energy+=a[i]*a[i]
     return {seconds:s.buffer.duration,db:20*Math.log10(Math.sqrt(energy/a.length)*s.control.gain.value),signature:a[24000]}
   }).sort((a,b)=>a.seconds-b.seconds))
   console.log(n,levels.map(o=>[o.seconds,o.db.toFixed(1)]))
   assert.ok(Math.abs(levels[0].seconds-32)<.1 && Math.abs(levels[1].seconds-41)<.1)
   assert.ok(levels[1].db<levels[0].db-14&&levels[1].db>-62)
   tracks.add(levels[0].signature)
   if(n===13){
     assert.equal(levels[0].signature,signature)
     await p.evaluate(()=>{window.japan=[...layers].find(s=>s.buffer.duration===32)})
     await p.click('#home')
     await menuOnly()
     assert.ok(await p.evaluate(()=>layers.has(japan)))
   }
 }
 assert.equal(tracks.size,6)
 await p.click('#sound')
 await p.waitForFunction(()=>output.gain.value<.001)
 await p.click('#sound')
 await p.waitForFunction(()=>output.gain.value>.99)
 await p.click('#home')
 await menuOnly()
 assert.equal(await p.evaluate(()=>[...layers][0].buffer.getChannelData(0)[24000]),signature)
 assert.deepEqual(errors,[])
 console.log('Offline layers, transitions and mute passed')
}finally{await b.close()}
