// Throttle the browser renderer, keep the display on its real RAF clock.
// Sample the production update, draw, effects, HUD and compositor on six moving stretches.
const fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,offline:true})
 const url='http://localhost/runner'
 const code=fs.readFileSync('main.js','utf8').replace('const d=mark','const d=mark;plans.push({d,path,act:r[path+1]})').replaceAll('requestAnimationFrame(loop)','')+`
 let plans=[],seed=178
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function drive(){
  const upcoming=line.upcoming
  const a=plans.find(p=>p.d>=meters-2.4)
  if(flight){input(lane>0?'left':lane<0?'right':null);return}
  if(upcoming&&upcoming.d-meters<12.5){
   lane=upcoming.l
   const gap=upcoming.center-meters
   if(upcoming.gap&&gap>0&&gap<speed*.41&&!air)input('jump')
  }else if(a&&a.d-meters<17){
   lane=a.path
   if(a.d-meters<speed*.36&&a.d>meters&&!duck&&!air)input(a.act)
  }
 }
 window.prepare=(route,kind)=>{
  if(mode==='run'){pause();$('back').click()}
  if(!mute)$('sound').click()
  plans=[];choose(route);start()
  const target=kind==='rain'?1940:kind==='night'?1030:3120
  for(let i=0;meters<target&&i<18000;i++){drive();update(1/120);if(hit)throw Error('approach '+meters)}
  render();pause();$('sound').click();resume()
  return renderer.software?'software':'WebGL'
 }
 window.bench=async(kind,warmup,seconds)=>{
  const samples=[],costs=[]
  let t0=await new Promise(requestAnimationFrame)
  last=t0
  if(kind==='rush'){rush=3.2;boost=1}
  while(true){
   const stamp=await new Promise(requestAnimationFrame)
   if(stamp<=last)continue
   const now=performance.now()
   if(kind==='rush')rush=3.2
   drive();loop(stamp)
   if(hit)throw Error('collision at '+meters)
   if(stamp-t0<warmup*1000)continue
   costs.push(performance.now()-now);samples.push(stamp)
   if(stamp-samples[0]>=seconds*1000)break
  }
  const fps=1000*(samples.length-1)/(samples.at(-1)-samples[0])
  const bins=Array.from({length:seconds},(_,i)=>samples.filter(t=>t-samples[0]>=1000*i&&t-samples[0]<1000*(i+1)).length)
  const worst=Math.max(...samples.slice(1).map((t,i)=>t-samples[i]))
  return {avg:+fps.toFixed(1),low:Math.min(...bins),bins,worstMs:+worst.toFixed(1),cpuMs:+(costs.reduce((a,b)=>a+b)/costs.length).toFixed(2),distance:Math.floor(meters),pixels:renderer.domElement.width*renderer.domElement.height}
 }
 `
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true}).outputFiles[0].text
 const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
 await page.route(url,r=>r.fulfill({body:html,contentType:'text/html; charset=utf-8'}))
 await page.goto(url)
 await page.evaluate(()=>document.fonts.ready)
 const cdp=await page.context().newCDPSession(page)
 for(const rail of [true,false])for(const kind of ['night','rain','rush']){
  const rate=Number(process.env.RATE||2)
  const renderer=await page.evaluate(([r,k])=>prepare(r,k),[rail,kind])
  await cdp.send('Emulation.setCPUThrottlingRate',{rate})
  const stats=await page.evaluate(([k,w,d])=>bench(k,w,d),[kind,Number(process.env.WARM||3),Number(process.env.SECONDS_TEST||5)])
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  console.log(JSON.stringify({route:rail?'Skyline Express':'Capitol Run',kind,rate,renderer,...stats}))
  await page.screenshot({path:'/tmp/perf-'+rail+kind+'.jpg'})
  if(process.env.ONE)return
 }
 }finally{await browser.close()}
})()
