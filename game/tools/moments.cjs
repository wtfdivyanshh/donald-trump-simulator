// Capture the shipped page from the title dance through one catch.
// Drive only the frame and audio clocks. The only play input is Play.
const fs=require('node:fs'),{chromium}=require('playwright')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 const page=await browser.newPage({viewport:{width:720,height:1280},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const clock=`<script>
 const frames=[]
 let tick=0,ctx,voices=0
 window.requestAnimationFrame=f=>frames.push(f)
 Object.defineProperty(performance,'now',{value:()=>tick*1000/60})
 window.AudioContext=class extends OfflineAudioContext{
  constructor(){super(1,48000*13,48000);ctx=this}
  get currentTime(){return tick/60}
  get state(){return 'running'}
  createBufferSource(){
   const src=super.createBufferSource()
   src.start=new Proxy(src.start,{apply(f,o,args){
    if(!o.loop&&o.buffer?.sampleRate===24000)voices++
    return Reflect.apply(f,o,args)
   }})
   return src
  }
 }
 window.runFrame=()=>{
  for(let i=0;i<2;i++){
   if(tick===300)document.getElementById('start').click()
   frames.splice(0).forEach(f=>f(performance.now()))
   for(const a of document.getAnimations()){
    a.pause()
    a.startTick??=tick
    a.currentTime=(tick-a.startTick)*1000/60
   }
   tick++
  }
  return [tick,document.body.dataset.view,voices]
 }
 window.audioOut=async()=>{
  const audio=await ctx.startRendering()
  window.bytes=new Uint8Array(audio.getChannelData(0).buffer)
  return bytes.length
 }
 </script>`
 await page.setContent(fs.readFileSync('../Trump-Simulator.html','utf8').replace('<script>',()=>clock+'<script>'))
 await page.evaluate(()=>Promise.all([document.fonts.ready,document.getElementById('portrait').decode()]))
 const base=fs.mkdtempSync('/tmp/menu-'),cdp=await page.context().newCDPSession(page)
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-r','30','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',base+'/run.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 try{
  for(let i=0;i<390;i++){
   const state=await page.evaluate(()=>window.runFrame())
   if(i%30===0)console.log(i,state)
   if(i<150)assert.equal(state[1],'home')
   if(i===389)assert.deepEqual(state,[780,'end',1])
   const bytes=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,fromSurface:true})).data,'base64')
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
  }
 }finally{ff.stdin.end();assert.equal((await done)[0],0)}
 assert.deepEqual(errors,[])
 const size=await page.evaluate(()=>window.audioOut())
 for(let offset=0;offset<size;offset+=32768){
  const out=await page.evaluate(i=>btoa(String.fromCharCode(...bytes.subarray(i,i+32768))),offset)
  fs.appendFileSync(base+'/run.f32',Buffer.from(out,'base64'))
 }
 const mix=spawn('ffmpeg',['-loglevel','error','-y','-i',base+'/run.mp4','-f','f32le','-ar','48000','-ac','1','-i',base+'/run.f32','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','../Trump-Simulator-Dance-and-Catch.mp4'],{stdio:'inherit'})
 assert.equal((await once(mix,'close'))[0],0)
 }finally{await browser.close()}
})()
