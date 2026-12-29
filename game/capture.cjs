// Two real-time 30-second excerpts. Play the lead-in with sound disabled,
// then resume for each clip. No distance, scoring or collision overrides.
const fs=require('fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling']})
 try{
 const page=await browser.newPage({viewport:{width:720,height:1280},isMobile:true,hasTouch:true})
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(m.type()==='log')console.log(m.text())})
 // Preserve every 60 Hz update and render the even ticks at 30 fps.
 // Reserve the full portrait resolution when capturing on a software GPU.
 const sample=!!process.env.SAMPLES
 const code=fs.readFileSync('main.js','utf8')
 .replace('const d=mark','const d=mark;plans.push({d,path,action:r[path+1],r})')
 .replace('while(mark<148)','plans=[];while(mark<148)')
 .replace('hud();renderer.render(scene,camera)',process.env.CHECK?'return;':sample?'if(!window.snaps.includes(ticks))return;hud();renderer.render(scene,camera)':'if(ticks%2)return;hud();renderer.render(scene,camera)')
 .replaceAll('pixelLimit=480000','pixelLimit=921600')
 .replaceAll('requestAnimationFrame(loop)\n','')+`
 let plans=[],ticks=0,runStart=0
 const events={}
 function begin(route,lead){
  if(mode==='run'){$('pause').click();$('back').click()}
  $('sound').click();$(route).click();$('start').click()
  runStart=ticks
  for(let i=0;i<lead*60;i++){
   drive();update(1/120);update(1/120)
   if(hit)throw Error('Caught in '+route+' lead-in at '+meters+'m')
  }
  $('pause').click();$('sound').click();$('again').click()
  last=ticks*1000/60
  console.log(route,'clip begins',meters)
 }
 window.go=()=>{
  let seed=${Number(process.env.SEED||20260815)}
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  begin('street',8)
  return ac instanceof OfflineAudioContext
 }
 function press(key){window.dispatchEvent(new KeyboardEvent('keydown',{key}))}
 function drive(){
  const elapsed=(ticks-runStart)/60
  const section=line.upcoming
  const next=plans.find(a=>a.d>=meters-2.4)
  const steer=goal=>{if(lane!==goal)press(goal<lane?'ArrowLeft':'ArrowRight')}
  if(rail&&elapsed>=${Number(process.env.MISS||18)}){steer(0);return}
  if(!board&&!reload&&meters>112&&(!rail||section&&section.d-meters<17&&meters<2350))press('b')
  if(flight){steer(0);return}
  const pickup=items.find(a=>a.type==='sky'&&a.d>meters&&a.d-meters<13)
  if(pickup){steer(pickup.l);return}
  if(section&&section.d-meters<17){
   const gap=section.center-meters
   const cross=Math.round(section.d/50)%3===0
   if(!pickup){
    steer(cross&&gap<9&&gap> -14?section.neighbor:section.l)
    if(!cross&&section.gap&&gap>0&&gap<speed*.41&&!air)press('ArrowUp')
   }
  }else if(next&&next.d-meters<23){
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
   if(ticks===1800)begin('rail',${Number(process.env.LEAD||74)})
   if(mode==='run'&&!hit)drive()
   loop(++ticks*1000/60)
   window.ticksShown=ticks
   for(const f of window.menuFrames.splice(0))f(ticks*1000/60)
   if(!rail&&hit)throw Error('Capitol caught at '+meters)
   if(flight&&(chase.nearby||chase.warning))throw Error('Pursuit during flight')
   function mark(key){if(!events[key]){events[key]=ticks/60;console.log(key,ticks/60,meters)}}
   if(!rail&&chase.sprint)mark('sprint')
   if(!rail&&chase.warning)mark('warning')
   if(!rail&&flight)mark('skyboard')
   if(!rail&&scene.userData.weather.night>.9)mark('night')
   if(rail&&scene.userData.weather.dawn>.9)mark('morning')
   if(rail&&$('toast').textContent.includes('MISSION COMPLETE'))mark('mission')
   if(rail&&hit)mark('caught')
   if(rail&&mode==='end')mark('results')
  }
  for(const anim of document.getAnimations()){
   anim.pause()
   anim.currentTime=anim.effect.target===$('toast')?(1.13-toastClock)*1000:ticks*1000/60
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
 const clock=`
 window.soundTime=0
 window.ticksShown=0;window.snaps=[2,250,530,800,1070,1100,1200,1270,1330,1420,1500,1630,1780,1802,2028,2040,2130,2160,2360,2520,2660,2750,2900,3040,3240,3440,3598]
 window.menuFrames=[]
 window.voices=[]
 window.requestAnimationFrame=f=>window.menuFrames.push(f)
 Object.defineProperty(performance,'now',{value:()=>window.soundTime*1000})
 window.AudioContext=class extends OfflineAudioContext{
  constructor(){super(1,48000*60,48000)}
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
 const js=require("esbuild").buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 await page.setContent(fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+clock+';'+js.replace(/<\/script/gi,'<\\/script')+'</script>'))
 await page.evaluate(()=>Promise.all([document.fonts.ready,document.getElementById('portrait').decode()]))
 const cdp=await page.context().newCDPSession(page)
 assert(await page.evaluate(()=>window.go()))
 function verifySession(outcome){
  console.log(outcome)
  for(const key of ['warning','sprint','night','morning','mission','caught','results'])assert(outcome.events[key],key+' missing')
 }
 if(sample){
  for(const t of await page.evaluate(()=>window.snaps)){
   await page.evaluate(t=>{while(ticksShown<t)window.frame()},t)
   await page.screenshot({path:'/tmp/up-'+t+'.jpg'})
  }
  verifySession(await page.evaluate(()=>window.outcome()))
  return
 }
 const check=process.env.CHECK
 if(check){
  console.log(await page.evaluate(()=>{
   let s
   for(let i=0;i<1800;i++)s=window.frame()
   return s
  }))
  verifySession(await page.evaluate(()=>window.outcome()))
  return
 }
 const base=fs.mkdtempSync('../recording-')
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-r','30','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-b:v','7300k','-maxrate','8300k','-bufsize','12000k','-pix_fmt','yuv420p',base+'/run.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 try{
 for(let i=0;i<1800;i++){
  const status=await page.evaluate(()=>window.frame())
  assert.equal(status[0],(i+1)*2)
  const bytes=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true})).data,'base64')
  if(i%150===0||i===1799||i===1720||i===560||i===536||i===1020){
   console.log(i,status)
   fs.writeFileSync(base+'/frame'+i+'.jpg',bytes)
  }
  if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
 }
 }finally{ff.stdin.end();assert.equal((await done)[0],0)}
 console.log('Video render complete',base)
 verifySession(await page.evaluate(()=>window.outcome()))
 const size=await page.evaluate(()=>window.finishAudio())
 assert.equal(size,60*48000*4)
 for(let offset=0;offset<size;offset+=32768){
  const b=await page.evaluate(i=>btoa(String.fromCharCode(...window.samples.subarray(i,i+32768))),offset)
  fs.appendFileSync(base+'/run.f32',Buffer.from(b,'base64'))
 }
 const mix=spawn('ffmpeg',['-loglevel','error','-y','-i',base+'/run.mp4','-f','f32le','-ar','48000','-ac','1','-i',base+'/run.f32','-c:v','copy','-c:a','aac','-b:a','128k','-metadata','title=Donald Trump Simulator','-movflags','+faststart','../Gameplay-master.mp4'],{stdio:'inherit'})
 assert.equal((await once(mix,'close'))[0],0)
 console.log('Finished two 900-frame gameplay clips and 60 seconds of game audio.')
 }finally{await browser.close()}
})()
