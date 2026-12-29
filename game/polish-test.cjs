// Offline, sandboxed Web Share and vibration calls. No real share or device input.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 for(const route of ['rail','street']){
  const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:360,height:740}})
  const errors=[],url='http://localhost/index.html'
  page.on('pageerror',e=>errors.push(e.message))
  const body=fs.readFileSync('../Trump-Simulator.html','utf8')
  await page.route(url,r=>r.fulfill({body,contentType:'text/html; charset=utf-8'}))
  await page.addInitScript(()=>{
   const queue=[]
   let ms=0
   window.requestAnimationFrame=f=>queue.push(f)
   Object.defineProperty(performance,'now',{value:()=>ms})
   window.pulses=[]
   const stub=(key,value)=>Object.defineProperty(navigator,key,{configurable:true,value})
   stub('vibrate',sessionStorage.silent?undefined:n=>pulses.push(n))
   stub('share',async data=>window.payload=data)
   stub('clipboard',{writeText:async value=>window.copied=value})
   window.run=route=>{
    const el=id=>document.getElementById(id)
    el(route).click();el('start').click()
    let hints=[],coins=[]
    for(let i=0;i<130;i++){
     ms+=100
     queue.splice(0).forEach(fn=>fn(ms))
     if(el('toast').classList.contains('hint')&&!hints.includes(el('toast').textContent))hints.push(el('toast').textContent)
     if(document.body.dataset.view==='end')coins.push(Number(el('total').textContent))
    }
    return {hints,pulses,coins}
   }
  })
  await page.goto(url)
  const first=await page.evaluate(id=>run(id),route)
  assert.equal(first.hints.length,4)
  ;['MOVE','JUMP','SLIDE','SKATE'].forEach((s,i)=>assert(first.hints[i].includes(s)))
  assert(first.pulses.includes(65))
  assert.equal(first.coins[0],0)
  assert(first.coins.at(-1)>0&&first.coins.some(n=>n>0&&n<first.coins.at(-1)))
  const data=await page.evaluate(async()=>{
   const button=document.getElementById('share')
   await button.onclick();delete navigator.share
   Object.defineProperty(navigator,'share',{value:undefined})
   await button.onclick()
   navigator.clipboard.writeText=async()=>{throw Error('denied')}
   await button.onclick()
   return [payload,copied,document.getElementById('scoreCopy').value,document.getElementById('result').textContent]
  })
  assert(data[0].text.includes(data[3])&&data[0].text.includes(route==='rail'?'Skyline Express':'Capitol Run'))
  assert.equal(data[0].url,'https://wtfdivyanshh.github.io/donald-trump-simulator/')
  assert.equal(data[1],data[0].text+' '+data[0].url)
  assert.equal(data[1],data[2])
  await page.evaluate(()=>document.getElementById('vibration').click())
  await page.reload()
  assert.equal(await page.getAttribute('#vibration','aria-pressed'),'false')
  const second=await page.evaluate(id=>run(id),route)
  assert.deepEqual(second.hints,[])
  assert.deepEqual(second.pulses,[])
  await page.evaluate(()=>{sessionStorage.silent='1'})
  await page.reload()
  assert(await page.isHidden('#vibration'))
  assert.deepEqual(errors,[])
  await page.close()
  console.log(route,'hints, haptics, count-up and sharing passed.')
 }
 }finally{await browser.close()}
})()
