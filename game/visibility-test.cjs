// Compare rendered images with and without the actual pursuer's body.
// His shadows are deliberately present in both images.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
 try{
 for(const gpu of [false,true]){
  const page=await browser.newPage({viewport:{width:640,height:360},offline:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const src=fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(loop)','')
   .replace('if(!gl||','if(!gl||'+(gpu?'false&&':'true||'))+`
   window.visualCheck=(route)=>{
    const ensure=(ok,desc)=>{if(!ok)throw Error(desc)}
    mute=1;seenHints=true;choose(route);start()
    ensure(!!renderer.software===${!gpu},'Incorrect renderer')
    const cv=document.createElement('canvas')
    const output=renderer.domElement
    cv.width=output.width;cv.height=output.height
    const g=cv.getContext('2d',{willReadFrequently:true})
    function read(){
     g.clearRect(0,0,cv.width,cv.height)
     g.drawImage(output,0,0)
     return g.getImageData(0,0,cv.width,cv.height).data
    }
    const body=[]
    chase.actor.root.traverse(m=>{if(m.userData.pursuer&&m.visible)body.push(m)})
    function visible(label){
     render()
     ensure(chase.visible&&body.length>8&&body.every(m=>m.material.opacity>=.4),'missing mesh '+label)
     const on=read()
     for(const m of body)m.visible=false
     drawScene()
     const off=read()
     for(const m of body)m.visible=true
     let changed=0
     for(let i=0;i<on.length;i+=4)if(Math.abs(on[i]-off[i])+Math.abs(on[i+1]-off[i+1])+Math.abs(on[i+2]-off[i+2])>30)changed++
     ensure(changed>cv.width*cv.height*.003,'shadow only or clipped at '+label+' pixels '+changed)
     return changed
    }
    function clear(){
     line.reset();mark=Infinity
     for(const a of items)scene.remove(a.m)
     items=[];clearToast();messages.length=0
    }
    function advance(n){for(let j=0;j<n;j++)update(1/120)}
    clear();advance(415);meters=1840;impact('jump')
    ensure($('toast').textContent==='OBAMA IS CLOSE!','test must hit while alone')
    const pixels=[visible('entry')]
    advance(15);pixels.push(visible('return'))
    advance(55);input('right');advance(7);pixels.push(visible('turn'))
    advance(40);pixels.push(visible('close'))
    const coin=add('coin',1,meters-1,1.45),other=add('coin',0,meters-1,1.45)
    render()
    const mat=a=>a.m.children[0].children[0].material
    ensure(coin.occluded&&mat(coin).opacity<.3&&mat(other).opacity===1,'independent coin fade')
    coin.m.position.z=-2;render()
    ensure(!coin.occluded&&mat(coin).opacity===1,'coin restored')
    impact('taxi');advance(5);pixels.push(visible('catch starts'))
    advance(166);pixels.push(visible('catch'))
    ensure(hit&&!chase.faded&&chase.actor.head.position.x===0&&Math.abs(chase.actor.head.position.z)<.001,'catch neck alignment')
    for(const rig of [player,chase.actor]){
     rig.root.traverseVisible(m=>{
      if(m.userData.runner)ensure(!m.material.transparent&&m.material.opacity===1,'non-solid catch')
     })
    }
    // Place a vivid opaque track-colored test panel directly in front of the
    // pair. The foreground pass must still produce exactly the same torsos.
    drawScene()
    const normal=read(),samples=[]
    for(const rig of [player,chase.actor]){
     const q=rig.body.localToWorld(new T.Vector3(0,.34,0)).project(camera)
     const u=Math.round((1+q.x)*cv.width*.5),v=Math.round((1-q.y)*cv.height*.5)
     for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++)samples.push(((v+j)*cv.width+u+i)*4)
    }
    const panel=box(scene,'#00ff00',camera.position.x,1.32,1.65,9,7,.12)
    panel.castShadow=false;drawScene()
    const covered=read();scene.remove(panel)
    ensure(samples.every(i=>normal[i+3]===255&&covered[i+3]===255&&normal[i]===covered[i]&&normal[i+1]===covered[i+1]&&normal[i+2]===covered[i+2]),'track bled into catch')
    start();clear();advance(350);meters=chase.next;advance(1)
    ensure(chase.sprint>0,'missing sprint')
    pixels.push(visible('sprint begins'))
    advance(550);pixels.push(visible('late sprint'))
    render()
    return {renderer:renderer.software?'software':'WebGL',minPixels:Math.min(...pixels),samples:pixels.length}
   }`
  const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
  const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
  await page.setContent(html)
  await page.evaluate(()=>document.fonts.ready)
  for(const rail of [true,false]){
   await page.setViewportSize(rail?{width:640,height:360}:{width:360,height:640})
   const res=await page.evaluate(r=>visualCheck(r),rail)
   console.log(rail?'Skyline Express':'Capitol Run',res)
  }
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('Both renderers passed pixel visibility, solid catches, centered neck and coin fade.')
 }finally{await browser.close()}
})()
