// Native aspect ratios. Normal-speed gameplay excerpts from the same simulation.
// Skip the lead-ins by playing through them with muted audio before the take.
const vertical=process.env.VERTICAL==='1',width=vertical?720:1920,height=vertical?1280:1080
const crashes=process.env.CRASHES==='1',seconds=crashes?24:60,frames=seconds*30
const name=crashes?'trump-simulator-crashes':vertical?'trump-simulator-9x16':'trump-simulator-16x9'
const fs=require('fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-gpu','--window-size='+width+','+height]})
 try{
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true})
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(m.type()==='log')console.log(m.text())})
 // Preserve every 60 Hz update and render the even ticks at 30 fps.
 // Reserve the full native resolution when capturing on a software GPU.
 const sample=!!process.env.SAMPLES
 let code=fs.readFileSync('src/main.js','utf8')
 .replace('const d=mark','const d=mark;plans.push({d,path,action:r[path+1],r})')
 .replace('while(mark<148)','plans=[];while(mark<148)')
 .replace('hud();drawScene()',process.env.CHECK?'return;':sample?'if(!window.snaps.includes(ticks))return;hud();drawScene()':'if(ticks%2)return;hud();drawScene()')
 .replaceAll('pixelLimit=480000','pixelLimit='+width*height)
 .replaceAll('requestAnimationFrame(loop)\n','')+`
 let plans=[],ticks=0,runStart=0
 const events={}
 let seed
 function begin(route,lead,key){
  if(mode==='run'){$('pause').click();$('back').click()}
  seed=key
  $('sound').click();$(route).click();$('start').click()
  runStart=ticks
  for(let i=0;i<lead*60;i++){
   if(lead===60&&chase.sprint&&meters>1010&&meters<1570)break
   drive();update(1/120);update(1/120)
   if(hit)throw Error('Caught in '+route+' lead-in at '+meters+'m')
  }
  $('pause').click();$('sound').click();$('again').click()
  last=ticks*1000/60
  console.log(route,'clip begins',meters,chase.sprint,ticks/60)
 }
 window.go=()=>{
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  begin('rail',60,${Number(process.env.RAIL||314)})
  const canvas=renderer.domElement
  if(innerWidth!==${width}||innerHeight!==${height}||canvas.width!==innerWidth||canvas.height!==innerHeight)throw Error('Wrong native resolution '+innerWidth+'x'+innerHeight+' canvas '+canvas.width+'x'+canvas.height)
  console.log('Native recording',innerWidth,innerHeight,canvas.width,canvas.height)
  return ac instanceof OfflineAudioContext
 }
 function press(key){window.dispatchEvent(new KeyboardEvent('keydown',{key}))}
 function drive(){
  const elapsed=(ticks-runStart)/60
  const section=line.upcoming
  const next=plans.find(a=>a.d>=meters-2.4)
  const steer=goal=>{if(lane!==goal)press(goal<lane?'ArrowLeft':'ArrowRight')}
  if(!rail&&elapsed>=${Number(process.env.MISS||20)}){steer(${Number(process.env.FINISH||1)});return}
  if(!board&&!reload&&meters>112&&(rail?section&&section.d-meters<13&&meters<1250:meters<1200))press('b')
  if(flight){steer(0);return}
  const pickup=items.find(a=>a.type==='sky'&&a.d>meters&&a.d-meters<13)
  if(pickup){steer(pickup.l);return}
  if(section&&section.d-meters<12.5){
   const gap=section.center-meters
   const cross=false
   if(!pickup){
    steer(cross&&gap<9&&gap> -14?section.neighbor:section.l)
    if(!cross&&section.gap&&gap>0&&gap<speed*.41&&!air)press('ArrowUp')
   }
  }else if(next&&next.d-meters<16){
   const remain=next.d-meters
   const goal=next.path
   if(remain>2.65)steer(goal)
   if(remain<speed*.36&&remain>0&&!air&&!duck){
    if(next.action==='jump')press('ArrowUp')
    if(next.action==='slide')press('ArrowDown')
   }
  }
 }
 window.frame=()=>{
  for(let j=0;j<2;j++){
   window.soundTime=ticks/60

   if(ticks===600)begin('rail',${Number(process.env.ROOF||6)},${Number(process.env.SECOND||246)})
   if(ticks===1800)begin('street',${Number(process.env.LEAD||25)},${Number(process.env.STREET||321)})
   if(mode==='run'&&!hit)drive()
   loop(++ticks*1000/60)
   window.ticksShown=ticks
   for(const f of window.menuFrames.splice(0))f(ticks*1000/60)
   if(rail&&hit)throw Error('Skyline caught at '+meters)
   if(flight&&(chase.nearby||chase.warning))throw Error('Pursuit during flight')
   function mark(key){if(!events[key]){events[key]=ticks/60;console.log(key,ticks/60,meters)}}
   if(chase.sprint&&scene.userData.weather.night>.9)mark('sprint')
   if(!rail)mark('capitol')
   if(rail&&ground>2.5&&!flight)mark('roofs')
   if(chase.danger&&!hit&&!chase.sprint)mark('close')
   if(chase.warning)mark('warning')
   if(flight)mark('skyboard')
   if(scene.userData.weather.night>.9)mark('night')
   if(scene.userData.weather.rain>.78)mark('rain')
   if(hintIndex)mark('hint'+hintIndex)
   if(mode==='end'&&resultsTime>=2.4)mark('music')
   if(rail&&$('toast').textContent.includes('MISSION COMPLETE'))mark('mission')
   if(!rail&&hit)mark('caught')
   if(!rail&&mode==='end')mark('results')
  }
  for(const anim of document.getAnimations()){
   anim.pause()
   anim.currentTime=anim.effect.target===$('toast')?anim.effect.getTiming().duration-toastClock*1000:ticks*1000/60
  }
  return [ticks,meters,coins,flight,mode,chase.sprint]
 }
 window.outcome=()=>({events,mode,meters,coins})
 window.finishAudio=async()=>{
  const output=await ac.startRendering()
  let data=output.getChannelData(0)
  window.samples=new Uint8Array(data.buffer)
  return window.samples.length
 }
 `
 if(crashes){
  const src=fs.readFileSync('tools/crash-take.js','utf8')
  code=code.slice(0,code.indexOf(' let plans=[],ticks='))+'let plans=[];'+src+code.slice(code.indexOf(' window.outcome='))
 }
 const clock=`
 window.soundTime=0
 window.ticksShown=0;window.snaps=[2,30,80,140,210,290,420,520,610,720,850,1010,1200,1380,1480,1550,1700,1798,1810,1970,2220,2450,2600,2740,2900,3000,3060,3120,3150,3180,3210,3240,3270,3300,3330,3360,3390,3420,3500,3598]
 window.menuFrames=[]
 window.voices=[]
 window.requestAnimationFrame=f=>window.menuFrames.push(f)
 Object.defineProperty(performance,'now',{value:()=>window.soundTime*1000})
 window.AudioContext=class extends OfflineAudioContext{
  constructor(){super(1,48000*${seconds},48000)}
  get currentTime(){return window.soundTime}
  get state(){return 'running'}
  createBufferSource(){
   const src=super.createBufferSource()
   const start=src.start.bind(src),stop=src.stop.bind(src)
   src.start=(...args)=>{
    if(!src.loop&&src.buffer?.sampleRate===24000)window.voices.push(args[0])
    start(...args)
   }
   // An offline context renders later. Match live stop() calls to their tick.
   src.stop=(when=this.currentTime)=>stop(when)
   return src
  }
 }
 `
 const js=require("esbuild").buildSync({stdin:{contents:code,resolveDir:'src'},bundle:true,write:false}).outputFiles[0].text
 await page.setContent(fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+clock+';'+js.replace(/<\/script/gi,'<\\/script')+'</script>'))
 await page.evaluate(()=>Promise.all([document.fonts.ready,document.getElementById('portrait').decode()]))
 const cdp=await page.context().newCDPSession(page)
 assert(await page.evaluate(()=>window.go()))
 function verifySession(outcome){
  console.log(outcome)
  if(crashes){
   for(const tag of ['top','rush','rushHit','save','trip','second','results'])assert(outcome.events[tag],tag+' missing')
   return
  }
  assert(outcome.events.sprint<=3,'late sprint')
  for(const key of ['sprint','roofs','skyboard','capitol','rain','caught','results','music'])assert(outcome.events[key],key+' missing')
 }
 if(sample){
  if(crashes)await page.evaluate(()=>window.snaps=[22,90,125,142,150,175,214,260,340,428,500,530,550,570,590,610,645,705,800,850,870,900,935,1000,1080,1140,1200,1230,1260,1280,1300,1320,1350,1390,1438])
  for(const t of await page.evaluate(()=>window.snaps)){
   await page.evaluate(t=>{while(ticksShown<t)window.frame()},t)
   await page.screenshot({path:'/tmp/'+name+t+'.jpg'})
  }
  verifySession(await page.evaluate(()=>window.outcome()))
  return
 }
 const check=process.env.CHECK
 if(check){
  console.log(await page.evaluate(frames=>{
   let s
   for(let i=0;i<frames;i++)s=window.frame()
   return s
  },frames))
  verifySession(await page.evaluate(()=>window.outcome()))
  return
 }
 const base=fs.mkdtempSync('../recording-')
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-r','30','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-profile:v','high','-b:v',vertical?'4100k':'5900k','-maxrate',vertical?'4800k':'6200k','-bufsize','6700k','-vf','scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-pix_fmt','yuv420p',base+'/run.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 try{
 for(let i=0;i<frames;i++){
  const status=await page.evaluate(()=>window.frame())
  assert.equal(status[0],(i+1)*2)
  const bytes=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:93,fromSurface:true})).data,'base64')
  if(crashes&&[48,67,94,271,290,324,431,448,579,608,646,691].includes(i)||i%150===0||i===1799||i===1720||i===560||i===536||i===1020){
   console.log(i,status)
   fs.writeFileSync(base+'/frame'+i+'.jpg',bytes)
  }
  if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
 }
 }finally{ff.stdin.end();assert.equal((await done)[0],0)}
 console.log('Video render complete',base)
 verifySession(await page.evaluate(()=>window.outcome()))
 const size=await page.evaluate(()=>window.finishAudio())
 assert.equal(size,seconds*48000*4)
 for(let offset=0;offset<size;offset+=32768){
  const b=await page.evaluate(i=>btoa(String.fromCharCode(...window.samples.subarray(i,i+32768))),offset)
  fs.appendFileSync(base+'/run.f32',Buffer.from(b,'base64'))
 }
 const mix=spawn('ffmpeg',['-loglevel','error','-y','-i',base+'/run.mp4','-f','f32le','-ar','48000','-ac','1','-i',base+'/run.f32','-c:v','copy','-c:a','aac','-ac','2','-ar','48000','-b:a','144k','-metadata','title=Donald Trump Simulator','-movflags','+faststart','../site/'+name+'.mp4'],{stdio:'inherit'})
 assert.equal((await once(mix,'close'))[0],0)
 console.log('Finished',frames,'frames and',seconds,'seconds of game audio.')
 }finally{await browser.close()}
})()
