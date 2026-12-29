// Use the real wallet, rewards, UI, storage and audio nodes. Only the test bundle
// exposes the event sources so we can cross thresholds without preloading a save.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  const page=await browser.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:360,height:740}})
  const errors=[],url='http://localhost/index.html'
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)errors.push(r.url())})
  const source=fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(loop)','')+`
  window.award=(group,n)=>earn(group,n,()=>{})
  window.danger=()=>{
   start();chase.schedule(chase.next,()=>{});syncMusic();syncMusic()
   chase.clear();chase.clear();syncMusic()
  }
  `
  const code=require('esbuild').buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
  const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
  await page.route(url,r=>r.fulfill({body:html,contentType:'text/html; charset=utf-8'}))
  await page.addInitScript(()=>{
   window.loops=[]
   for(const method of ['start','stop']){
    const proto=AudioBufferSourceNode.prototype
    proto[method]=new Proxy(proto[method],{apply(fn,src,args){
     if(src.loop)loops.push([method,src.buffer.duration])
     return Reflect.apply(fn,src,args)
    }})
   }
  })
  await page.goto(url)
  const tap=id=>page.tap('#'+id)
  const balance=async n=>assert.equal(await page.textContent('#balance'),String(n))
  await tap('shop')
  assert.equal(await page.locator('#tasks progress').count(),3)
  assert.equal(await page.locator('#boards button').count(),5)
  assert.equal(await page.locator('#suits button').count(),4)
  await tap('board1');await balance(0)
  assert.match(await page.textContent('#receipt'),/60 more/)
  await tap('leave')
  await page.evaluate(()=>{award(0,49);award(1,3);award(2,499)})
  await balance(49)
  await page.reload()
  await page.evaluate(()=>{award(0,1);award(1,1);award(2,1)})
  await balance(165)
  await page.evaluate(()=>{award(1,4);award(2,500);award(0,800)})
  await balance(965)
  await tap('shop')
  for(const item of ['board1','board2','board3','board4','suit1','suit2','suit3'])await tap(item)
  await balance(110)
  await tap('board2');await tap('suit1');await balance(110)
  await page.reload();await tap('shop');await balance(110)
  for(const id of ['board2','suit1'])assert.equal(await page.getAttribute('#'+id,'aria-pressed'),'true')
  await page.setViewportSize({width:740,height:360})
  assert(await page.locator('#store').evaluate(d=>d.scrollWidth<=d.clientWidth))
  await tap('leave')
  await page.evaluate(()=>window.danger())
  assert.deepEqual(await page.evaluate(()=>loops),[['start',16],['start',8],['stop',16],['start',8],['stop',8]])
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('ts-run-locker-v1')).progress),[0,0,0])
  await balance(110)
  assert.deepEqual(errors,[])
  console.log('Mission rewards, shop, all purchases, saved loadout, repeat sets and chase music passed.')
 }finally{await browser.close()}
})()
