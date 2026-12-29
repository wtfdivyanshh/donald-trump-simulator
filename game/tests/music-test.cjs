// Exercise the shipped page offline, without waiting on real-time playback.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const clock=`<script>
   window.requestAnimationFrame=()=>{}
   window.now=0
   window.events=[]
   window.AudioContext=class extends OfflineAudioContext{
    constructor(){super(1,48000*12,48000)}
    get state(){return 'running'}
    get currentTime(){return window.now}
   }
   for(const method of ['start','stop']){
    const proto=AudioBufferSourceNode.prototype
    proto[method]=new Proxy(proto[method],{apply(fn,src,args){
     if(src.loop)events.push([method,src.buffer.duration,args[1]||0])
     return Reflect.apply(fn,src,args)
    }})
   }
  </script>`
  const html=fs.readFileSync('../Trump-Simulator.html','utf8')
  await page.setContent(html.replace('<script>',()=>clock+'<script>'))
  const actions=await page.evaluate(()=>{
   function tap(id,t){window.now=t;document.getElementById(id).click()}
   tap('start',0)
   tap('pause',9.5)
   tap('again',10)
   tap('pause',10.5)
   tap('music',10.6)
   tap('again',10.7)
   tap('pause',10.8)
   tap('back',10.9)
   tap('music',11)
   tap('start',11.1)
   tap('pause',11.2)
   tap('sound',11.3)
   tap('again',11.4)
   return events
  })
  assert.deepEqual(actions,[['start',8,0],['stop',8,0],['start',8,1.5],['stop',8,0],['start',16,0],['start',8,0],['stop',16,0],['stop',8,0]])
  assert.deepEqual(errors,[])
  console.log('Music loop length, pause offset, mute, music switch and restart passed.')
 }finally{await browser.close()}
})()
