const {chromium}=require("playwright");
(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
let page=await b.newPage({viewport:{width:960,height:540}})
page.on('console',m=>console.log(m.text().slice(0,200)));page.on('pageerror',e=>console.log(e))
await page.setContent(require("fs").readFileSync(process.argv[2],'utf8'))
console.log(await page.evaluate(async()=>{
let st=performance.now()
document.getElementById('start').click()
const load=performance.now()-st,t=performance.now()
let prev=t,frames=[],dist=[]
for(let i=0;i<500;i++){
 await new Promise(r=>requestAnimationFrame(r))
 const now=performance.now(),n=+document.getElementById('distance').textContent
 if(i===0)window.initial=now-st;
 if(n>4&&n<10)window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft"}))
 if(n>45&&n<50)window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight"}))
 if(n>58&&n<60)window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown"}))
 if(n>77&&n<82)window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft"}))
 frames.push(Math.round(now-prev));dist.push(n);prev=now
 if(now-t>5400||document.body.dataset.view!=='run')break
}
return {load,initial,elapsed:prev-t,fps:1000*frames.length/(prev-t),frames:frames.slice(0,12),dist:dist.at(-1)}
}))
await b.close()})()
