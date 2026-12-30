import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:1100,height:710},hasTouch:true,reducedMotion:'reduce'})
p.setDefaultTimeout(8000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL('index.html')+'#test')
const click=s=>p.click(s)

await click('#aboutButton');
await click('#about [data-close]')
await click('#langButton');await click('[data-lang=en]')
await p.reload()
assert.equal(await p.innerText('#campaign b'),'Campaign')

await click('#aboutButton');assert.match(await p.innerText('#about'),/sdsds222/);await click('#about [data-close]')
await p.mouse.dblclick(1070,680)
await click('#labButton');
assert.equal(await p.locator('#choices button:enabled').count(),15)
await click('[data-stage="15"]')

await click('#play')
await p.evaluate(()=>{check().game.total=510;check().game.finish()})
await p.waitForSelector('#end[open]')

assert.equal(await p.evaluate(()=>localStorage.getItem('belly-clear')),null)
await click('#endHome')
await click('#campaign')
await p.waitForSelector('#levels[open]')
assert.equal(await p.locator('#choices button:enabled').count(),1)
await click('#closeLevels')
await p.evaluate(()=>{localStorage.setItem('belly-clear','2');localStorage.setItem('belly-record','222');localStorage.setItem('belly-meals','[0,409]');localStorage.setItem('other-game','12')})
await p.reload()
await click('#campaign');await click('[data-stage="2"]');await click('#play');await click('#home')
await click('#aboutButton');await click('#erase');await click('#confirmErase [data-close]')
assert.equal(await p.evaluate(()=>localStorage.getItem('belly-record')),'222')
await click('#erase');await click('#eraseYes');await click('#about [data-close]')
assert(await p.isHidden('#resume'))
assert.deepEqual(await p.evaluate(()=>['belly-clear','belly-meals','belly-record','belly-language','other-game'].map(k=>localStorage.getItem(k))),[null,null,null,'en','12'])
await p.setViewportSize({width:390,height:844});
await p.touchscreen.tap(365,820);await p.touchscreen.tap(365,820)
await click('#labButton');await click('[data-stage="4"]');
await click('#home');await click('#langButton');await click('[data-lang=zh]')

await p.setViewportSize({width:568,height:320});await p.waitForSelector('#aboutButton')
assert.deepEqual(errors,[])
console.log('settings passed')
}finally{await b.close()}
