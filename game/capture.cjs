// Two runs in one continuous minute, including both catches. No splicing, time jumps, HUD
// overrides, score changes, invulnerability, or changes to the game rules.
const fs=require('fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling']})
 try{
 const page=await browser.newPage({viewport:{width:720,height:1280},isMobile:true,hasTouch:true})
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(m.type()==='log')console.log(m.text())})
 // Preserve every 60 Hz update and render the even ticks at 30 fps.
 // Reserve the full portrait resolution when capturing on a software GPU.
 const code=fs.readFileSync('main.js','utf8')
 .replace('const d=mark','const d=mark;plans.push({d,path,action:r[path+1],r})')
 .replace('while(mark<148)','plans=[];while(mark<148)')
 .replace('hud();renderer.render(scene,camera)',process.env.CHECK?'return;':'if(ticks%2)return;hud();renderer.render(scene,camera)')
 .replaceAll('pixelLimit=480000','pixelLimit=921600')
 .replaceAll('requestAnimationFrame(loop)\n','')+`
 let plans=[],ticks=0,runStart=0,firstEnd=0,scares=0
 const catches=[]
 function begin(){
  $('start').click()
  runStart=ticks
  last=ticks*1000/60
  scares=0
  console.log('Play',rail?'Skyline Express':'Capitol Run',ticks/60)
 }
 window.go=()=>{
  let seed=${Number(process.env.SEED||20260815)}
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  $('street').click();begin()
  return ac instanceof OfflineAudioContext
 }
 function press(key){window.dispatchEvent(new KeyboardEvent('keydown',{key}))}
 function drive(){
  const elapsed=(ticks-runStart)/60
  // Stop dodging near the end of each run. Shields and pursuit still apply.
  const late=elapsed>(rail?${Number(process.env.RAIL||23)}:${Number(process.env.STREET||22)})
  const section=line.upcoming
  const next=plans.find(a=>a.d>=meters-2.4)
  const steer=goal=>{if(lane!==goal)press(goal<lane?'ArrowLeft':'ArrowRight')}
  if(!board&&!reload&&!late&&elapsed<10&&(rail?section&&meters>112&&section.d-meters<17:elapsed>5))press('b')
  if(section&&section.d-meters<17){
   const gap=section.center-meters
   const cross=Math.round(section.d/50)%3===0
   if(late)steer(-section.l-section.neighbor)
   else{
    steer(cross&&gap<9&&gap> -14?section.neighbor:section.l)
    if(!cross&&section.gap&&gap>0&&gap<speed*.41&&!air)press('ArrowUp')
   }
  }else if(next&&next.d-meters<16){
   const remain=next.d-meters
   const risk=late||(rail&&next.d===99)
   const goal=risk?next.r.findIndex(v=>v)-1:next.path
   if(remain>2.65)steer(goal)
   if(!risk&&remain<speed*.36&&remain>0&&!air&&!duck){
    if(next.action==='jump')press('ArrowUp')
    if(next.action==='slide')press('ArrowDown')
   }
  }
 }
 window.frame=()=>{
  for(let j=0;j<2;j++){
   window.soundTime=ticks/60
   // After the first catch, use the actual menu to switch routes.
   if(firstEnd){
    const since=ticks-firstEnd
    if(since===144)$('back').click()
    if(since===237)$('rail').click()
    if(since===312)begin()
   }
   if(mode==='run'&&!hit)drive()
   const was=chase.danger,wasHit=hit
   loop(++ticks*1000/60)
   for(const f of window.menuFrames.splice(0))f(ticks*1000/60)
   if(!was&&chase.danger){scares++;console.log('Danger',ticks/60,Math.floor(meters),stacks)}
   if(!wasHit&&hit){
    if(!firstEnd)firstEnd=ticks
    catches.push([ticks/60,rail,Math.floor(meters),coins,hitType])
    console.log('Catch',JSON.stringify(catches.at(-1)))
   }
  }
  for(const anim of document.getAnimations()){
   anim.pause()
   anim.currentTime=anim.effect.target===$('toast')?(1.13-toastClock)*1000:ticks*1000/60
  }
  return [ticks,meters,coins,scares,mode,!!hit]
 }
 window.outcome=()=>({catches,voices:window.voices,mode})
 window.finishAudio=async()=>{
  const output=await ac.startRendering()
  let data=output.getChannelData(0)
  window.samples=new Uint8Array(data.buffer)
  return window.samples.length
 }
 `
 const clock=`
 window.soundTime=0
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
  assert.equal(outcome.mode,'end')
  assert.deepEqual(outcome.catches.map(c=>c[1]),[false,true])
  assert.equal(outcome.voices.length,2)
  for(const [i,start] of outcome.voices.entries()){
   const delay=start-outcome.catches[i][0]
   assert(delay>.1&&delay<.14,'Catch voice must follow impact')
  }
  assert(outcome.voices[1]+1.513<=60,'Leave time for the complete last line')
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
  if(i%150===0||i===1799||status[5]&&i%10===0||status[4]!=='run'&&i%15===0){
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
 console.log('Finished 1800 consecutive frames and 60 seconds of game audio.')
 }finally{await browser.close()}
})()
