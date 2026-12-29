// Run against the built file on disk with all network access disabled.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url='http://localhost/index.html'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 for(const touch of [false,true]){
  const page=await browser.newPage({offline:true,isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)errors.push(r.url().slice(0,70))})
  await page.addInitScript(()=>{
   const frames=[]
   let ms=0
   Object.defineProperty(performance,'now',{value:()=>ms})
   window.requestAnimationFrame=fn=>frames.push(fn)
   window.step=dt=>{ms+=dt;frames.splice(0).forEach(fn=>fn(ms))}
  })
  // Fulfil the one local document in memory so storage has a stable origin.
  await page.route(url,r=>r.fulfill({path:'../Trump-Simulator.html',contentType:'text/html; charset=utf-8'}))
  await page.goto(url)
  const cdp=await page.context().newCDPSession(page)
  const step=dt=>page.evaluate(dt=>step(dt),dt)
  const action=async(key,dx,dy)=>{
   if(!touch)return page.keyboard.press(key)
   const {width,height}=page.viewportSize()
   const point={x:width/2,y:height*.65}
   for(const [type,touchPoints] of [['touchStart',[point]],['touchMove',[{x:point.x+dx,y:point.y+dy}]],['touchEnd',[]]]){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   }
  }
  // With the game clock frozen, the first coins let us check actual lane changes.
  for(const viewport of [{width:390,height:844},{width:844,height:390}]){
   await page.setViewportSize(viewport)
   await page.evaluate(()=>document.fonts.ready)
   assert(await page.isVisible(touch?'.touch':'.keys'))
   assert(!await page.isVisible('#confetti'))
   await page.evaluate(()=>document.getElementById('rail').click())
   if(touch)await page.evaluate(()=>document.getElementById('start').click())
   else await page.keyboard.press('Enter')
   await action('ArrowLeft',-45,0);await step(220);await step(140)
   assert.equal(await page.textContent('#coins'),'0')
   await action('ArrowRight',45,0);await step(180);await step(160)
   assert(+await page.textContent('#coins')>0)
   for(let i=0;i<2;i++)await step(200)
   await action('ArrowUp',0,-48);await step(220);await step(220)
   assert.equal(await page.locator('#speed .lit').count(),1)
   for(let i=0;i<4;i++)await step(200)
   await action('ArrowDown',0,48);await step(220);await step(220)
   assert.equal(await page.locator('#speed .lit').count(),2)
   assert(await page.isVisible('#magnet'))
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   assert.equal(await page.textContent('#heading'),'PAUSED')
   const distance=await page.textContent('#distance')
   await step(200)
   assert.equal(await page.textContent('#distance'),distance)
   // touch-test exercises native pause/resume taps with a live clock.
   // A synthetic blur during a frozen touch sequence can cancel its next click.
   if(touch)await page.evaluate(()=>document.getElementById('again').click())
   else await page.keyboard.press('Escape')
   await page.waitForSelector('body[data-view=run]',{state:'attached',timeout:5000})
   await step(120)
   assert(+await page.textContent('#distance')>+distance)
   await page.evaluate(()=>{ document.getElementById('pause').click();document.getElementById('back').click() })
   console.log(touch?'Touch':'Keyboard',viewport,'passed')
  }
  await page.evaluate(()=>{for(const id of ['music','sound','street'])document.getElementById(id).click()})
  await page.reload()
  assert.equal(await page.getAttribute('#street','aria-pressed'),'true')
  assert.equal(await page.getAttribute('#music','aria-pressed'),'false')
  assert.equal(await page.getAttribute('#sound','aria-label'),'Enable sound')
  assert(await page.evaluate(()=>Number(localStorage.getItem('ts-run-best'))>65))
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('Offline controls, auto-pause, reduced motion and saved preferences passed.')
 }finally{await browser.close()}
})()
