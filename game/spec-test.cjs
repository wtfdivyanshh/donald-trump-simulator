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
 window.audit=()=>{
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
   choose(false);start()
   for(const a of items)scene.remove(a.m)
   mark=Infinity;items=[]
  }
  mute=1
  for(const route of [true,false]){
   const name=route?'Skyline Express':'Capitol Run'
   choose(route);plans=[];start()
   while(plans.length<120)row()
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
  advance(70);check(coins===3&&stacks===3,'three-lane pickup')
  advance(888);check(magnet>0,'magnet active');advance(1);check(magnet===0,'8 s magnet')
  clearRoad();for(let n=0;n<15;n++)add('coin',0,0,1.1)
  advance(1);check(stacks===15&&coins===15,'15 coin shield')
  input('board');charge=2;chase.stumble()
  add('slide',0,meters+.1);input('slide');advance(1)
  check(rush===3.2&&!chase.danger,'third clear removes danger')
  impact('train');check(board>0&&stacks===15&&!hit,'Rush protects board')
  advance(240);check(near(speed/pace(meters-speed/120),1.425),'combined board and Rush speed')
  advance(143);check(rush>0,'Rush active');advance(1)
  check(!rush&&grace===.54&&!charge,'3.2 s Rush and grace')
  advance(64);impact('train');check(board>0,'grace still active')
  advance(1);impact('train');check(!board&&reload===9&&stacks===15&&!chase.danger,'board before shield')
  advance(163);charge=2;impact('suv')
  check(!stacks&&!charge&&chase.danger===2.8&&!hit,'shield before catch')
  advance(338);check(!chase.danger,'shield danger ends')
  charge=1;impact('jump')
  check(!charge&&chase.danger===4.8&&!hit,'unprotected danger')
  chase.reward(.055);chase.reward(.79);check(near(chase.danger,3.955),'coin and obstacle reductions')
  advance(98);impact('slide')
  check(hit>0,'second unprotected hit')
  advance(120);check(mode==='end'&&$('tip').textContent==='Slide under the blue signs.','catch card')
  clearRoad();advance(2517);render()
  return checks
 }
 `
 const code=require('esbuild').buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
 await page.setContent(html)
 await page.evaluate(()=>document.fonts.ready)
 const results=await page.evaluate(()=>window.audit())
 console.log(results)
 await page.screenshot({path:"/tmp/pdf-park.jpg"})
 assert.deepEqual(errors,[])
 console.log(results.length+' rule checks passed.')
 }finally{await browser.close()}
})()
