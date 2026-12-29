// One run from the first frame after Play. No splicing, time jumps, HUD
// overrides, score changes, invulnerability, or changes to the game rules.
const fs=require('fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling']})
 try{
 const page=await browser.newPage({viewport:{width:720,height:1280}})
 page.on('pageerror',e=>console.error(e))
 // Use a fixed frame clock for recording. Only the capture resolution is
 // increased on machines without a hardware GPU. Reuse the normal loop.
 const code=fs.readFileSync('main.js','utf8')
 .replace('const d=mark','const d=mark;plans.push({d,path,action:r[path+1],r})')
 .replace('while(mark<148)','plans=[];while(mark<148)')
 .replace('hud();renderer.render(scene,camera)',process.env.CHECK?'return;':'hud();renderer.render(scene,camera)')
 .replaceAll('pixelLimit=480000','pixelLimit=921600')
 .replaceAll('requestAnimationFrame(loop)\n','')+`
 let plans=[],ticks=0,previous=0,scares=0
 window.go=()=>{
  let seed=20260815
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  $('start').click()
  last=0
  return ac instanceof OfflineAudioContext
 }
 function press(key){window.dispatchEvent(new KeyboardEvent('keydown',{key}))}
 window.frame=()=>{
  for(let j=0;j<2;j++){
   const section=line.upcoming
   const next=plans.find(a=>a.d>=meters-2.4)
   const steer=goal=>{if(lane!==goal)press(goal<lane?'ArrowLeft':'ArrowRight')}
   if(!board&&!reload&&meters>112&&section&&section.d-meters<17)press('b')
   if(section&&section.d-meters<17){
    const gap=section.center-meters
    const cross=Math.round(section.d/50)%3===0
    steer(cross&&gap<9&&gap> -14?section.neighbor:section.l)
    if(!cross&&section.gap&&gap>0&&gap<speed*.41&&!air)press('ArrowUp')
   }else if(next&&next.d-meters<16){
    const remain=next.d-meters
    // Occasionally take a protected hit to demonstrate chase recovery.
    const risk=next.d===99||(next.d>620*Math.max(1,scares)&&scares<3&&!chase.danger&&!rush&&!grace&&stacks===15)
    const goal=risk?next.r.findIndex(v=>v)-1:next.path
    if(remain>2.65)steer(goal)
    if(!risk&&remain<speed*.36&&remain>0&&!air&&!duck){
     if(next.action==='jump')press('ArrowUp')
     if(next.action==='slide')press('ArrowDown')
    }
   }
   const was=chase.danger
   window.soundTime=ticks/60
   loop(++ticks*1000/60)
   if(!was&&chase.danger)scares++
  }
  if(mode!=='run'||hit||meters<=previous)throw Error('Run stopped at '+meters)
  previous=meters
  for(const anim of document.getAnimations()){anim.pause();anim.currentTime=(1.13-toastClock)*1000}
  return [ticks,meters,coins,scares]
 }
 window.finishAudio=async()=>{
  const output=await ac.startRendering()
  let data=output.getChannelData(0)
  window.samples=new Uint8Array(data.buffer)
  return window.samples.length
 }
 `
 const clock=`
 window.soundTime=0
 window.AudioContext=class extends OfflineAudioContext{
  constructor(){super(1,48000*60,48000)}
  get currentTime(){return window.soundTime}
  get state(){return 'running'}
 }
 `
 const js=require("esbuild").buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 await page.setContent(fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+clock+';'+js.replace(/<\/script/gi,'<\\/script')+'</script>'))
 await page.evaluate(()=>document.fonts.ready)
 const cdp=await page.context().newCDPSession(page)
 assert(await page.evaluate(()=>window.go()))
 const check=process.env.CHECK
 if(check){
  console.log(await page.evaluate(()=>{
   let s
   for(let i=0;i<1800;i++)s=window.frame()
   return s
  }))
  console.log(await page.evaluate(()=>window.finishAudio()))
  return
 }
 const base=fs.mkdtempSync('../recording-')
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-r','30','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-b:v','2640k','-maxrate','2900k','-bufsize','4200k','-pix_fmt','yuv420p',base+'/run.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 try{
 for(let i=0;i<1800;i++){
  const status=await page.evaluate(()=>window.frame())
  assert.equal(status[0],(i+1)*2)
  const bytes=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,fromSurface:true})).data,'base64')
  if(i%150===0||i===1799){
   console.log(i,status)
   fs.writeFileSync(base+'/frame'+i+'.jpg',bytes)
  }
  if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
 }
 }finally{ff.stdin.end();assert.equal((await done)[0],0)}
 console.log('Video render complete',base)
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
