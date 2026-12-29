// Verify the production bundle's input and sound behavior with a controlled clock.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  const page=await browser.newPage({viewport:{width:360,height:740},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const test=`<script>
   window.stings=0;let ms=0,started=0,stopped=0,loops=0
   const queue=[]
   window.requestAnimationFrame=f=>queue.push(f)
   Object.defineProperty(performance,'now',{value:()=>ms})
   for(const action of ['start','stop']){
    const proto=AudioBufferSourceNode.prototype
    proto[action]=new Proxy(proto[action],{apply(f,obj,args){
     if(obj.loop)loops+=action==='start'?1:-1
     if(action==='start'&&!obj.loop&&obj.buffer?.sampleRate===24000&&obj.buffer.duration>2)stings++
     if(!obj.loop&&obj.buffer?.sampleRate===24000&&obj.buffer.duration>1.4&&obj.buffer.duration<2){
      if(action==='start')started++
      else stopped++
     }
     return Reflect.apply(f,obj,args)
    }})
   }
   window.step=()=>{
    ms+=100
    queue.splice(0).forEach(fn=>fn(ms))
    return [document.body.dataset.view,started,stopped,loops]
   }
  </script>`
  await page.setContent(fs.readFileSync('../Trump-Simulator.html','utf8').replace('<script>',()=>test+'<script>'))
  await page.evaluate(()=>document.getElementById('portrait').decode())
  const run=()=>page.evaluate(()=>{
    document.getElementById('start').click()
    let state
    for(let i=0;i<100;i++){
     state=step()
     if(state[0]==='end')break
    }
    return state
  })
  const dance=()=>page.evaluate(()=>{
   const performer=document.querySelector('#performer canvas')
   step()
   const a=performer.toDataURL()
   for(let j=0;j<3;j++)step()
   return a!==performer.toDataURL()
  })
  assert(await dance())
  await page.click('#sound')
  assert.deepEqual(await run(),['end',0,0,0])
  await page.click('#back')
  await page.click('#sound')
  assert(await dance())
  assert.deepEqual(await run(),['end',1,0,0])
  assert.equal(await page.evaluate(()=>stings),1)
  assert.deepEqual(await page.evaluate(()=>{for(let i=0;i<24;i++)step();return step()}),['end',1,0,1])
  await page.click('#again')
  assert.deepEqual(await page.evaluate(()=>step()),['run',1,1,1])
  assert.deepEqual(errors,[])
  console.log('Dance, menu return, mute, single catch line, loop stop and replay passed.')
 }finally{await browser.close()}
})()
