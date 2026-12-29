// Check each synthesized effect at the recording sample rate. Render into
// independent contexts so that a missing sound can't be masked by another.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  const page=await browser.newPage()
  const code=require('esbuild').buildSync({entryPoints:['src/sound.js'],bundle:true,globalName:'sfx',write:false}).outputFiles[0].text
  await page.addScriptTag({content:code})
  const results=await page.evaluate(async()=>{
   const events=['jump','land','slide','impact','shield','catch','escape','horn','pass','metal','board','roll','break','magnet','coin','train-impact','train-shield','train-catch','train-break']
   let measurements=[]
   for(const event of events){
    const ac=new OfflineAudioContext(1,48000,48000)
    if(event.startsWith('train-'))sfx.actionSound(ac,event.slice(6),'train')
    else sfx.actionSound(ac,event,event==='coin'?1:'jump')
    const buffer=await ac.startRendering()
    const samples=buffer.getChannelData(0)
    let peak=0,last=0,first=-1,sum=0
    for(let i=0;i<samples.length;i++){
     peak=Math.max(peak,Math.abs(samples[i]))
     sum+=samples[i]**2
     if(Math.abs(samples[i])>.001){last=i;if(first<0)first=i}
    }
    measurements.push({event,firstMs:first/48,lastMs:last/48,peak,rms:Math.sqrt(sum/samples.length)})
   }
   return measurements
  })
  console.table(results)
  for(const s of results){
   if(s.event.startsWith('train-')){
    assert(s.peak<.42&&s.lastMs<270,s.event+' needs a short, controlled impact')
   }
   assert(s.firstMs>=0&&s.firstMs<10,s.event+' attack')
   assert(s.peak<1&&s.peak>.03,s.event+' peak level')
   assert(s.rms>.002&&s.lastMs>50&&s.lastMs<900,s.event+' duration')
  }
 }finally{await browser.close()}
})()
