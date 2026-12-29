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
  import {missions,locker} from './wardrobe.js'
  window.notices=[]
  window.award=(event,n)=>earn(event,n,msg=>notices.push(msg))
  window.nextGoals=nextSet
  window.goalCatalog=missions
  window.wallet=locker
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
  assert.equal(await page.locator('#homeTasks .task').count(),3)
  const catalog=await page.evaluate(()=>goalCatalog)
  assert.equal(new Set(catalog.flat().map(m=>m[0])).size,24)
  assert(catalog.every(tier=>tier.length>=8))
  await tap('shop')
  assert.equal(await page.locator('#tasks progress').count(),3)
  assert.equal(await page.locator('#boards button').count(),5)
  assert.equal(await page.locator('#suits button').count(),4)
  await tap('board1');await balance(0)
  assert.match(await page.textContent('#receipt'),/500 more/)
  await tap('leave')
  await page.evaluate(()=>{award('coin',49);award('clear',3);award('distance',499)})
  await balance(49)
  await page.reload()
  await page.evaluate(()=>award('coin',1))
  assert.deepEqual(await page.evaluate(()=>notices),['MISSION COMPLETE +50'])
  await balance(100)
  await page.evaluate(()=>{wallet.bags=[[1],[1],[1]];nextGoals()})
  assert.deepEqual(await page.evaluate(()=>[wallet.slots,wallet.progress]),[[1,0,0],[0,3,0]])
  await page.evaluate(()=>{award('board',1);award('clear',1);award('distance',3000)})
  await balance(415)
  await page.evaluate(()=>{award('clear',4);award('distance',500);award('coin',15695)})
  await balance(16110)
  await tap('shop')
  let bank=16110
  for(const [item,cost] of Object.entries({board1:500,board2:1200,board3:2500,board4:5000,suit1:800,suit2:2000,suit3:4000})){
   await tap(item);bank-=cost;await balance(bank)
  }
  await tap('board2');await tap('suit1');await balance(110)
  await page.reload();await tap('shop');await balance(110)
  for(const id of ['board2','suit1'])assert.equal(await page.getAttribute('#'+id,'aria-pressed'),'true')
  await page.setViewportSize({width:740,height:360})
  assert(await page.locator('#store').evaluate(d=>d.scrollWidth<=d.clientWidth))
  await tap('leave')
  await page.evaluate(()=>window.danger())
  assert.deepEqual(await page.evaluate(()=>loops),[['start',16],['start',8],['stop',16],['start',8],['stop',8]])
  assert.deepEqual(await page.evaluate(()=>wallet.progress),[0,0,0])
  await balance(110)
  // Import the actual pre-update schema with paid items and partial progress.
  const legacy={bank:327,board:4,suit:3,owned:['board0','suit0','board4','suit3','board2'],progress:[50,3,440]}
  await page.evaluate(data=>localStorage.setItem('ts-run-locker-v1',JSON.stringify(data)),legacy)
  await page.reload();await balance(327)
  assert.deepEqual(await page.evaluate(()=>wallet),{...legacy,slots:[0,0,8]})
  await page.evaluate(()=>{wallet.bags=[[2,1],[2,1],[2,1,0]];nextGoals();award('clear',1);award('distance',60)})
  await balance(452)
  assert.deepEqual(await page.evaluate(()=>notices),['MISSION COMPLETE +75','MISSION COMPLETE +50'])
  await page.reload();await balance(452)
  assert.deepEqual(await page.evaluate(()=>[wallet.board,wallet.suit,wallet.owned]),[4,3,legacy.owned])
  await page.evaluate(()=>{nextGoals();award('escape',2);award('distance',3000);nextGoals();award('clear',14);nextGoals()})
  assert.deepEqual(await page.evaluate(()=>[wallet.slots,wallet.progress]),[[1,1,1],[0,2,0]])
  await page.evaluate(()=>{award('clear',15);award('escape',1);nextGoals();award('distance',1999);award('crash',1);award('distance',1)})
  assert.deepEqual(await page.evaluate(()=>[wallet.slots,wallet.progress]),[[1,2,2],[0,0,1]])
  await page.evaluate(()=>{award('distance',1999);award('crash',1)})
  assert.equal(await page.evaluate(()=>wallet.progress[2]),2000)
  assert.equal(await page.evaluate(()=>notices.at(-1)),'MISSION COMPLETE +200')
  const cycle=await page.evaluate(()=>{
   delete wallet.bags
   const ids=[wallet.slots.slice()]
   for(let n=1;n<8;n++){
    wallet.progress=wallet.slots.map((id,i)=>goalCatalog[i][id][2])
    nextGoals();ids.push(wallet.slots.slice())
   }
   wallet.progress=wallet.slots.map((id,i)=>goalCatalog[i][id][2]);nextGoals()
   return [ids,wallet.bags]
  })
  for(let i=0;i<3;i++)assert.equal(new Set(cycle[0].map(s=>s[i])).size,8)
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>wallet.bags),cycle[1])
  assert.deepEqual(errors,[])
  console.log('Mission rewards, shop, all purchases, saved loadout, repeat sets and chase music passed.')
 }finally{await browser.close()}
})()
