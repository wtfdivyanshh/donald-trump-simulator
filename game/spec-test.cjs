// PDF regression suite. Expose private simulation state only in the test bundle.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 const page=await browser.newPage({viewport:{width:800,height:480},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const source=fs.readFileSync('main.js','utf8')
  .replace('const d=mark','const d=mark;plans.push({r,path,d})')
  .replace('requestAnimationFrame(loop)\n','')+ `
 let plans=[]
 window.audit=testRail=>{
  let seed=10827
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const checks=[]
  function check(ok,label){
   if(!ok)throw Error(label)
   checks.push(label)
  }
  const near=(a,b)=>Math.abs(a-b)<1e-6
  function advance(n){for(let i=0;i<n;i++)update(1/120)}
  // Keep the actual movement, exposure timers and contact logic on an empty road.
  function clearRoad(){
   choose(testRail);start();line.reset()
   for(const a of items)scene.remove(a.m)
   mark=Infinity;items=[]
  }
  mute=1
  for(const route of [true,false]){
   const name=route?'Skyline Express':'Capitol Run'
   choose(route);plans=[];start()
   while(plans.length<120)row()
   const skies=items.filter(a=>a.type==='sky')
   check(skies.length>=3&&Math.abs(skies[0].d-600)<50&&skies.slice(1).every((a,i)=>a.d-skies[i].d>=1150),'rare Skyboards from 600 m '+name)
   if(!route){
    check(['sport','van','rescue'].every(v=>items.some(a=>a.skin===v)),'all new Capitol vehicles')
    check(items.filter(a=>a.from!==undefined).every(a=>Math.abs(a.from)===1&&a.l===0),'cars cross into center only')
   }
   check(plans.every(({r,path},i)=>i%6!==3||Math.abs(path)===1&&r.every(v=>v===null)),'outside lane reserved at switches')
   check(plans.slice(1).every(({d},i)=>plans[i].d<1500||d-plans[i].d>=32.3),'reaction floor '+name)
   check(plans.every(({d,path,r},i)=>d<2500||i%6===3||['jump','slide'].includes(r[path+1])),'advanced obstacle rows '+name)
   check(plans[0].r[1]==='jump'&&plans[1].r[1]==='slide'&&plans[2].path===-1,'tutorial '+name)
   check(plans.every(({r,path})=>[null,'jump','slide'].includes(r[path+1])),'120 rows with an open or clearable lane '+name)
   check(plans.every(({r},i)=>((i+1)%6===0)===(['slide','jump'].includes(r[0])&&r.every(v=>v===r[0]))),'every sixth row only '+name)
   check(plans.slice(1).every(({d},i)=>((d-plans[i].d)>60)===(route&&(i+1)%3===0)),'train sections every three rows on rail only '+name)
  }
  clearRoad()
  check(lanes===2.64&&pace(0)===24&&pace(824)===38&&pace(5000)===38,'lane pitch and speed range')
  input('jump');advance(45);update(.005);check(near(height,1.95),'jump apex')
  advance(45);update(.005);check(!air&&height===0,'0.76 s jump')
  input('slide');advance(77);check(duck>0,'slide active');advance(1);check(!duck,'0.65 s slide')
  input('jump');advance(82);input('jump');advance(12)
  check(height>0&&vertical>0,'buffered jump')
  input('slide');advance(6);check(!height&&duck>0,'quick drop')
  clearRoad();input('board');advance(240)
  check(near(speed/pace(meters-speed/120),1.085),'board speed')
  advance(1199);check(board>0,'board active');advance(1)
  check(!board&&reload===9,'12 s board');advance(1080);check(!reload,'9 s recharge')
  clearRoad();add('magnet',0,0,1.34);advance(1)
  check(magnet===8,'magnet start')
  for(const l of [-1,0,1])add('coin',l,meters+12,1.1)
  advance(1);check(items.every(a=>a.magnetic),'12 m attraction')
  advance(70);check(coins===3&&stacks===0,'three-lane pickup during opening chase')
  advance(888);check(magnet>0,'magnet active');advance(1);check(magnet===0,'8 s magnet')
  clearRoad();advance(270)
  for(let n=0;n<39;n++)add('coin',0,meters,1.1)
  advance(1);check(stacks===39&&coins===39&&!flash,'39 coins below threshold')
  add('coin',0,meters,1.1);advance(1)
  check(stacks===40&&coins===40&&flash>0,'40 coin shield')
  input('board');charge=2;chase.stumble()
  add('slide',0,meters+.1);input('slide');advance(1)
  check(rush===3.2&&near(chase.danger,5.5-1/120),'third clear deducts only half a second')
  add('jump',0,meters+.1);advance(1);check(board>0&&stacks===40&&!hit,'Rush smashes a barrier')
  advance(239);check(near(speed/pace(meters-speed/120),1.425),'combined board and Rush speed')
  advance(143);check(rush>0,'Rush active');advance(1)
  check(!rush&&!charge,'3.2 s Rush and reset')
  impact('train');check(!board&&reload===9&&stacks===40&&chase.danger===6,'board before shield, no Rush invulnerability')
  advance(161);impact('train');check(stacks===40,'board recovery still active')
  advance(1);charge=2;impact('suv')
  check(!stacks&&!charge&&chase.danger===6&&!hit,'shield before catch')
  advance(720);check(!chase.danger,'shield danger ends after six seconds')
  charge=1;impact('jump')
  check(!charge&&chase.danger===6&&!hit,'unprotected danger')
  add('coin',0,meters,1.1);advance(1);chase.clear()
  check(near(chase.danger,5.5-1/120),'coin does not reduce danger, clear removes half a second')
  advance(98);impact('slide')
  check(hit>0,'second unprotected hit')
  advance(240);check(mode==='end'&&$('tip').textContent.includes('Slide under blue signs.')&&$('tip').textContent.includes('Front hits'),'catch card')
  clearRoad();advance(270);impact('jump')
  add('coin',0,meters,1.1);advance(1)
  check(coins===1&&!stacks&&chase.danger,'no charge after stumble')
  function sprint(){
   clearRoad();advance(270);meters=chase.next-54;advance(1);render()
   check($('gap').textContent.startsWith('SPRINT IN')&&!chase.sprint,'advance warning')
   const old=chase.next;meters=old-.01;advance(1)
   check(chase.next-old>=500&&chase.next-old<=700,'sprint spacing')
  }
  sprint();add('coin',0,meters,1.1);advance(1)
  check(!stacks&&coins===1&&chase.sprint>4.9,'sprint blocks shield charging')
  advance(597);check(chase.sprint>0&&!hit,'still sprinting before 5 seconds')
  advance(1);check(!chase.sprint&&!hit,'no automatic catch after 5 seconds')
  sprint();impact('train');check(hit>0,'unprotected sprint catch')
  sprint();input('board');impact('train');check(!hit&&!board&&chase.sprint,'board saves in sprint')
  advance(164);stacks=40;impact('suv');check(!hit&&!stacks&&flash>0,'shield saves in sprint')
  chase.clear();chase.clear()
  check(!chase.sprint&&chase.danger===5,'two clears end the sprint but deduct just one second from save danger')
  sprint();input('slide');add('slide',0,meters+.1);advance(1)
  check(chase.sprint&&charge===1,'one clear still sprinting')
  advance(90);input('jump');advance(42);add('jump',0,meters+.1);advance(1)
  check(!chase.danger&&charge===2,'two clears escape')
  clearRoad();advance(270);add('sky',0,meters,1.25);advance(1)
  check(flight===7,'Skyboard pickup')
  advance(400);impact('train')
  check(height>5&&!hit&&!chase.danger&&coins>8,'fly above trains and gather aerial coins')
  advance(320)
  add('suv',0,meters+speed*flight)
  advance(119);check(flight>0&&lane!==0&&landing===lane,'automatic safe approach')
  input(lane<0?'right':'left');advance(1)
  check(!flight&&!height&&lane!==0&&near(inv,1.5),'7 s flight and safe touchdown')
  advance(179);impact('jump');check(!chase.danger,'landing still protected')
  advance(1);impact('jump');check(chase.danger>0,'landing protection expires at 1.5 s')
  clearRoad();toast('MISSION COMPLETE +50')
  const badge=$('toast')
  check(badge.classList.contains('reward')&&getComputedStyle(badge).display!=='none','mission badge appears')
  advance(136)
  const style=getComputedStyle(badge)
  check(!badge.textContent&&!badge.className&&!badge.getAnimations().length&&style.display==='none'&&style.backgroundImage==='none'&&!badge.getClientRects().length,'empty mission badge has no background or box')
  clearRoad();advance(270)
  for(let i=0;i<40;i++)add('coin',0,meters,1.1)
  advance(1);render()
  check(shieldTime===20&&$('shieldCount').textContent==='READY · 20s','20 second shield charged')
  advance(2399);render()
  check(stacks===40&&$('shieldCount').textContent==='READY · 1s','shield final second')
  advance(1);render()
  check(!stacks&&!shieldTime&&$('shieldCount').textContent==='0/40','shield expires and returns to zero')
  clearRoad();advance(270);impact('jump');advance(105);input('right')
  let faded=false
  const side=chase.side
  for(let k=0;k<22;k+=2){
   advance(2);render()
   const p=chase.actor.root.position,c=camera.position
   check(side*(p.x-x-(c.x-x)*p.z/c.z)>1.19,'clear camera lane '+k)
   faded||=chase.faded
  }
  check(faded,'lane change fade')
  add('magnet',0,meters+23);add('coin',1,meters+3)
  const startPhase=phase
  impact('slide')
  check(hit&&!items.length,'catch clears nearby coins and powers')
  advance(60);render()
  check(near(phase-startPhase,14*.5*.21),'half second of slow motion')
  advance(93);render()
  check(chase.visible&&!chase.faded&&Math.abs(chase.actor.root.position.x-x)>1,'both actors visible during shoulder tag')
  advance(90);check(mode==='end','catch reaches scoreboard')
  clearRoad();toast('ONE');toast('TWO');toast('THREE');rush=3.2;render()
  check($('toast').textContent==='ONE'&&messages.length===2&&$('toast').getAnimations().length===1,'single active toast')
  check($('rush').getBoundingClientRect().bottom<$('toast').getBoundingClientRect().top,'Star Rush clearance')
  advance(136);check($('toast').textContent==='TWO'&&messages.length===1,'FIFO toast')
  advance(136);check($('toast').textContent==='THREE'&&!messages.length,'queue drained')
  check(!setWeather(0).night&&setWeather(1050).night===1&&setWeather(2100).rain===1&&setWeather(3110).dawn===1&&!setWeather(4000).dawn,'weather cycle')
  check(setWeather(820).night===.5&&setWeather(1750).rain===.5,'smooth weather transitions')
  check(templates.fence&&templates.gate,'new obstacle models')
  line.reset()
  for(let i=3;i<=5;i++)line.train(0,80,1,.44,false,i,1)
  let strikes=0
  for(let m=0;m<110;m++){
   line.advance(m,-lanes,0,()=>strikes++)
   if(m===22)check(line.warning.includes('CENTER'),'warning before lane change')
  }
  check(!strikes&&!line.warning,'three new trains clear the outside route')
  check(level(1499)===0&&level(1500)===1&&level(2499)===1&&level(2500)===2&&level(3500)===3,'difficulty milestones')
  for(const n of [1,2,3,4,7,12]){
   const gaps=Array.from({length:100},()=>spacing(500+n*1000))
   check(Math.min(...gaps)/(38*1.085)>span&&Math.max(...gaps)<=32.3+7.3*.69**(n-1),'safe spacing tier '+n)
  }
  clearRoad();advance(270);meters=chase.next-54;toast('BONUS');advance(1);render()
  check(chase.warning&&alertTime>0&&$('toast').textContent==='OBAMA IS COMING!'&&messages.includes('BONUS'),'warning priority and red edge cue')
  add('sky',0,meters,1.25);check(!items.length,'no pickup in warning')
  meters=chase.next;advance(1);add('sky',0,meters,1.25)
  check(!items.length&&chase.sprint,'no pickup in sprint')
  clearRoad();advance(270);meters=chase.next-56
  add('sky',0,meters+40,1.25);advance(8)
  check(chase.warning&&!items.some(a=>a.type==='sky'),'reschedule a contested upcoming pickup')
  clearRoad();advance(270);meters=chase.next-94;magnet=6;input('board')
  add('sky',0,meters,1.25);advance(1)
  const savedBoard=board,savedMagnet=magnet
  advance(839);render()
  check(flight>0&&!chase.sprint&&!chase.visible&&!chase.warning,'no chase in flight')
  advance(1)
  check(!flight&&afterFlight===3&&near(board,savedBoard)&&near(magnet,savedMagnet),'flight freezes board and magnet')
  advance(1);check(board<savedBoard&&magnet<savedMagnet,'powers resume after landing')
  advance(358);check(chase.warning&&!chase.sprint,'delayed sprint final countdown')
  advance(1);check(chase.sprint>4.9,'deferred sprint exactly three seconds after landing')
  clearRoad();advance(270);reload=4;add('sky',0,meters,1.25);advance(1)
  const cooldownAtTakeoff=reload
  advance(840);check(near(reload,cooldownAtTakeoff),'recharge frozen in flight')
  advance(1);check(reload<cooldownAtTakeoff,'recharge resumes after flight')
  clearRoad();advance(270);impact('jump');add('sky',0,meters,1.25);advance(1)
  check(!flight&&chase.danger,'ordinary chase also blocks flight')
  if(!testRail){
   clearRoad();lane=-1;x=-lanes
   const car=add('suv',0,66,0,'rescue');car.from=1
   advance(15);check(traffic.includes('CENTER')&&car.warned&&car.m.position.x===lanes,'car horn and arrow before steering')
   advance(205);check(car.m.position.x>0&&car.m.position.x<lanes,'car crosses smoothly')
   advance(150);check(!hit&&!chase.danger&&!traffic,'car leaves the outside path free')
  }
  clearRoad();advance(270);runBest=0;pause()
  check($('newBest').hidden&&$('resultTasks').children.length===3,'pause missions without record banner')
  resume();panel(false);scoreTick(1.5)
  check(!$('newBest').hidden&&$('total').textContent===String(runStats.earned)&&$('completed').textContent===runStats.completed+'/3 completed','record and earnings summary')
  clearRoad();panel(false);check($('newBest').hidden,'no false record')
  clearRoad();advance(2517);render()
  return checks
 }
 `
 const code=require('esbuild').buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
 await page.setContent(html)
 await page.evaluate(()=>document.fonts.ready)
 const results=[]
 for(const rail of [false,true]){
  const checks=await page.evaluate(r=>window.audit(r),rail)
  console.log(rail?'Skyline Express':'Capitol Run',checks.length,'passed')
  results.push(...checks)
 }
 await page.screenshot({path:"/tmp/pdf-park.jpg"})
 assert.deepEqual(errors,[])
 console.log(results.length+' rule checks passed.')
 }finally{await browser.close()}
})()
