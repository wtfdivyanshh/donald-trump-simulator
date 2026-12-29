import {initShop,earn,nextSet,outfit,missionPanel,runStats} from './wardrobe.js'
import {illuminate} from './lighting.js'
import {atmosphere} from './weather.js'
import {finishMusic,stopEnding,layer,playTheme,stopTheme,duckTheme,themeTime} from './music.js'
import {caught,stopReaction} from './reaction.js'
import {showcase} from './showcase.js'
import {railway} from './rail.js'
import {pursuit} from './chase.js'
import {express,freight} from './express.js'
import {effects} from './effects.js'
import {noise,actionSound} from './sound.js'
import {softwareRenderer} from './software.js'
document.querySelectorAll("kbd").forEach(k=>k.innerHTML='<svg viewBox="0 0 24 24"><use href="#up"/></svg>')
import * as T from 'three'
import {runner,hurdle,car,token,magnetModel,skyPickup,newObstacle,box,group} from './models.js'
import {course} from './course.js'
const $=id=>document.getElementById(id)
const get=(key)=>{try{return +localStorage.getItem('ts-run-'+key)||0}catch{return 0}}
const save=(key,val)=>{try{localStorage.setItem('ts-run-'+key,val)}catch{}}
const gameURL='https://wtfdivyanshh.github.io/donald-trump-simulator/'
const vibrate=$('vibration')
let haptics=!get('noBuzz')
function buzz(ms){
 if(!vibrate.hidden&&haptics&&!document.hidden){try{navigator.vibrate(ms)}catch{}}
}
function vibrationLabel(){
 vibrate.setAttribute('aria-pressed',haptics)
 vibrate.title=haptics?'Turn off vibration':'Turn on vibration'
}
vibrate.hidden=typeof navigator.vibrate!=='function'||!matchMedia('(pointer:coarse)').matches
vibrationLabel()
vibrate.onclick=()=>{
 haptics=!haptics;save('noBuzz',+!haptics);vibrationLabel();buzz(22)
}
$('share').onclick=async()=>{
 const text='I ran '+Math.floor(meters).toLocaleString('en-US')+' m on '+(rail?'Skyline Express':'Capitol Run')+' in Donald Trump Simulator. Can you beat my score?'
 const value=text+' '+gameURL
 if(navigator.share){
  try{await navigator.share({title:'Donald Trump Simulator',text,url:gameURL});return}
  catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(value);$('shareStatus').textContent='Score and game link copied'}
 catch{
  const field=$('scoreCopy');field.hidden=false;field.value=value;field.focus();field.select()
  $('shareStatus').textContent='Copy your score and game link'
 }
}
let resultsTime=0,coinStep=-1,shieldTime=0,tutorial=false,hintIndex=0
const hints=['←  SWIPE TO MOVE  →','↑  SWIPE UP TO JUMP','↓  SWIPE DOWN TO SLIDE','DOUBLE-TAP TO SKATE']
let mute=get('mute'),silentMusic=get('silentMusic'),ac
function syncMusic(){
 if(!ac)return
 const enabled=!mute&&!silentMusic&&!document.hidden
 if(!enabled||mode!=='end')stopEnding()
 layer(ac,'band',enabled&&(mode==='home'||mode==='end'&&resultsTime>=2.4),mode==='end')
 layer(ac,'drums',enabled&&mode==='run'&&!hit&&!!chase?.danger)
}
// Browser audio starts on an intentional menu gesture.
function unlock(){
 if(mode!=='home'||mute||silentMusic||!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 syncMusic()
}
window.addEventListener('pointerdown',e=>{if(!e.target.closest('#start,#sound,#music'))unlock()})
window.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')unlock()})
function cue(event,object){if(['board','magnet'].includes(event))buzz(25);if(!mute)actionSound(ac,event,object)}
function foley(...args){if(!mute)noise(ac,...args)}
function toggleSound(){
 $('music').setAttribute('aria-pressed',!silentMusic)
 $('music').title=silentMusic?'Enable running music':'Turn off running music'
 $('sound').title=mute?'Enable all sound':'Mute all sound'
 $('sound').querySelector('use').setAttribute('href',mute?'#mute':'#volume')
 $('sound').setAttribute('aria-label',mute?'Enable sound':'Mute sound')
}
function effect(from,to,length,vol=.05,wave='sine'){
 if(mute||!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.type=wave;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+length)
}
toggleSound()
$('music').onclick=()=>{silentMusic=+!silentMusic;save('silentMusic',silentMusic);toggleSound();unlock();syncMusic()}
$('sound').onclick=()=>{mute=+!mute;if(mute)stopReaction();save('mute',mute);toggleSound();effect(440,660,.15);syncMusic()}
if(!document.fullscreenEnabled)$('full').style.display='none'
$('full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{$('full').style.display='none'}}
document.onfullscreenchange=()=>{
 const fs=!!document.fullscreenElement
 $('full').querySelector('use').setAttribute('href',fs?'#shrink':'#expand')
 $('full').setAttribute('aria-label',fs?'Exit full screen':'Full screen')
}
let chase,stumble=0,camera,scene,renderer,player,scroll,templates,particles,items=[],mode='home',best=get('best')
let runBest=0,afterFlight=0,alertTime=0,traffic=''
let lane,x,meters,time,phase,coins,stacks,inv,air,duck,speed,mark,pattern,toastClock,hit=0,hitType,last=0,oldZone
let line,height=0,vertical=0,ground=0,lift=0,camLift=0,board=0,reload=0,ride=0,tap=0,jolt=0
const duration=12,cooldown=9,span=.76,slideSpan=.65,gravity=8*1.95/(span**2)
const shieldCost=40,messages=[]
let flight=0,flightY=0,skyMark=600,airCoin=0,landing=null,flightOrigin=0,flash=0,lastClear=-1,magnet=0,fx,charge=0,rush=0,boost=0,steps=0,runwayLane=null,frontStop=false
const lanes=2.64,clamp=T.MathUtils.clamp,random=arr=>arr[Math.floor(Math.random()*arr.length)]
let pixelLimit=1920000,lagTime=0,stalls=0,slow=0,camX=0,lean=0,land=0,queue=0
const pace=m=>Math.min(38,24+m*.017)
const setWeather=atmosphere()
const originalSky=$('sky').src,tracks={}
let riverShowing=false,rail=!get('street')
function choose(value){
 rail=value
 document.body.dataset.route=rail?"rail":"street"
 $('rail').setAttribute('aria-pressed',rail)
 $('street').setAttribute('aria-pressed',!rail)
 save('street',+!rail)
}
choose(rail)
$('street').onclick=()=>choose(false)
$('rail').onclick=()=>choose(true)
function loadRoute(){
 const id=rail?'rail':'street'
 if(!tracks[id]){
  const root=group(scene),scroll=rail?express(root):course(root,renderer.software)
  const obstacles=rail?{suv:freight('#953a27'),taxi:freight('#254465')}:{taxi:car('#ffc002'),suv:car('#1a2842'),sport:car('#ed3039','sport'),van:car('#44bed1','van'),rescue:car('#f7f2e4','rescue')}
  renderer.warm?.([...root.userData.props,...(rail?line.props:[]),...Object.values(obstacles)])
  tracks[id]={root,scroll,obstacles}
 }
 const active=tracks[id]
 for(const t of Object.values(tracks))t.root.visible=t===active
 scroll=active.scroll;scene.userData=active.root.userData;scene.fog=active.root.fog
 Object.assign(templates,active.obstacles)
 const source=rail?$('sun').src:originalSky
 if($('sky').src!==source)$('sky').src=source
 riverShowing=false;$('world').classList.remove('water');$('river').style.display='none'
 $('river').style.backgroundImage='linear-gradient(0deg,#103355b3,transparent),url("'+$('sun').src+'")'
 $('world').style.background=rail?'#806957':'#8c9ab1'
}
function makeRenderer(){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
 const dbg=gl?.getExtension('WEBGL_debug_renderer_info')
 const adapter=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):''
 if(!gl||/swiftshader|llvmpipe|software|lavapipe|microsoft basic/i.test(adapter)){
  pixelLimit=480000
  return softwareRenderer()
 }
 return new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'high-performance'})
}
function resize(){
 if(!renderer||!fx)return
 const w=innerWidth,h=innerHeight,ar=w/h
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(pixelLimit/(w*h))))
 renderer.setSize(w,h);fx.resize(w,h,renderer.software?pixelLimit:840000)
 camera.aspect=ar;camera.fov=ar<.83?69:58;camera.updateProjectionMatrix()
 if(player&&mode!=='home')render()
}
window.addEventListener('resize',resize)
function init(){
 scene=new T.Scene();camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.07,255)
 try{renderer=makeRenderer()}catch{
  pixelLimit=480000;renderer=softwareRenderer()
 }
 if(!renderer.software){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap}
 fx=effects()
 $('world').append(renderer.domElement,fx.canvas)
 scene.add(new T.HemisphereLight(0xfff4ee,0x96b9ff,1.65))
 const key=new T.DirectionalLight(0xffe0b1,2.62)
 key.position.set(17,17,-31);key.target.position.set(0,0,-16);key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.5,far:70})
 key.shadow.normalBias=.023;key.shadow.bias=-.00028;scene.add(key,key.target)
 camera.layers.enable(1)
 scene.traverse(m=>{if(m.isLight)m.layers.enable(1)})
 player=runner(scene);chase=pursuit(scene);line=railway(scene,add,cue)
 templates={sky:skyPickup(),fence:newObstacle(false),gate:newObstacle(true),jump:hurdle(false),slide:hurdle(true),coin:token(),magnet:magnetModel()}
 particles=Array.from({length:42},(_,i)=>{
  const m=box(scene,['#ffc000','#fff0a4','#ff7d09'][i%3],0,0,0,.084,.117,.044)
  m.visible=m.castShadow=m.receiveShadow=false;return m
 })
 resize()
}
function burst(x,y,z,size=7){
 for(let i=0;i<size;i++){
  const m=particles.find(a=>!a.visible);if(!m)break
  m.visible=true;m.scale.set(.084,.117,.044);m.position.set(x,y,z);m.userData={life:.24+Math.random()*.26,dx:Math.random()*6-3,dy:Math.random()*6,dz:Math.random()*4}
 }
}
function add(type,l,d,h=0,skin=type){
 if(type==='sky'&&(chase.warning||chase.sprint))return
 const model=pattern>=3&&pattern%3!==0?(type==='jump'?'fence':type==='slide'?'gate':skin):skin
 const m=templates[model==='aircoin'?'coin':model].clone();m.position.set(l*lanes,h,meters-d);scene.add(m)
 const item={type,l,d,h,m,skin,done:false};items.push(item);return item
}
// One tier per kilometre. Even at top board speed the shortest interval
// allows a complete jump. Rush still requires a safe path around solid obstacles.
const level=d=>Math.max(0,1+Math.floor((d-1500)/1000))
function spacing(d){
 const n=level(d)
 if(!n)return random([26,29,31,33])+Math.min(8,d/180)
 return 32.3+(3.3+Math.random()*4)*Math.pow(.69,n-1)
}
function row(){
 const tier=level(mark)
 const veh=()=>random(['taxi','suv'])
 let r,path
 // First encounters introduce one action at a time. Later rows always have a route.
 if(pattern===0){r=[null,'jump',null];path=0}
 else if(pattern===1){r=['taxi','slide',null];path=0}
 else if(pattern===2){r=[null,'suv','jump'];path=-1}
 else{
  path=random([-1,0,1]);const goal=random([null,null,'jump','slide','jump'])
  r=[veh(),veh(),veh()];r[path+1]=goal
  if(Math.random()<.78)r[(path+random([2,3]))%3]=random([null,'slide','jump'])
  if(tier&&pattern%6!==3&&pattern%6!==5){
   // A single, coin-marked path through a staggered pair or a mixed row.
   path=[-1,0,1,0][(pattern+Math.floor(pattern/6))%4]
   r=[veh(),veh(),veh()]
   r[path+1]=pattern%2?'jump':'slide'
   if(tier===1&&pattern%2===0)r[path+1]=null
   if(tier>=3&&pattern%3===1)r[(path+2)%3]=pattern%2?'slide':'jump'
  }
  if((pattern+1)%6===0){r=Array(3).fill(random(['slide','jump']));path=0}
 }
 // Reserve the outside coin path. The express crosses only the other two lanes.
 const switching=pattern>=3&&pattern%6===3
 if(switching){
  path=pattern%12===3?-1:1
  r=[null,null,null]
  if(rail)line.train(0,mark,1,.44,false,3+Math.floor(pattern/6)%3,-path)
  else add('suv',0,mark,0,['rescue','van','sport'][Math.floor(pattern/6)%3]).from=-path
 }
 const d=mark
 const canPlace=!chase.sprint&&!chase.warning&&!flight
 if(canPlace&&d>=skyMark-22){
  add('sky',path,d-13,1.25);skyMark=d+1250+Math.floor(Math.random()*380)
 }
 if(rail&&pattern===0)line.train(1,d+1,1,.46)
 for(let l=-1;l<=1;l++)if(r[l+1]){
  const type=r[l+1]
  if(rail&&['taxi','suv'].includes(type)&&(pattern===1||pattern>2&&Math.random()<.74)){
   line.train(l,pattern===1?d-5:d,1,pattern===1?0:.52,false,type==='taxi'?1:0)
  }else{
   const variant=!rail&&pattern>=3&&(type==='suv'||type==='taxi')?['sport','van','rescue',type][(pattern+l+1)%4]:type
   add(type,l,d,0,variant)
  }
 }
 const jump=r[path+1]==='jump',slide=r[path+1]==='slide'
 const origin=pattern===0?6:d-14
 for(let a=origin;a<=d+6;a+=2.7){
  let h=.94
  if(jump)h+=1.65*Math.max(0,1-((a-d)/(pace(d)*span*.47))**2)
  if(slide&&Math.abs(a-d)<4)h=.54
  add('coin',path,a,h)
 }
 // Offer the first magnet before the second hurdle. Later drops follow
 // the coin line, with alternate-lane caches on open stretches.
 if(pattern%6===1)add('magnet',path,d-17,1.34)
 if(pattern>2&&pattern%6<4){
  const side=path===0?(pattern%2?1:-1):0
  for(let a=d-18;a<=d-8;a+=2.7)add('coin',side,a,1.12)
 }
 pattern++
 if(rail&&pattern%3===0){
  mark=line.section(d+25)+32
  if(canPlace&&skyMark>=d+5&&skyMark<mark-22){
   const roof=line.latest
   add('sky',roof.l,d+44,3.94);skyMark=d+1400+Math.floor(Math.random()*380)
  }
  return
 }
 mark+=pattern<4?32:spacing(d)
}
function set(v){
 if(v==='home')missionPanel('homeTasks')
 mode=v;document.body.dataset.view=v;document.activeElement?.blur()
 if(v==='run'){
  if(!mute&&!silentMusic)playTheme(ac)
 }else stopTheme(v==='paused')
 syncMusic()
}
let shownDist=-1,shownCoins=-1,shownCharge=-1,shownStacks=-1
function hud(){
 $('flight').hidden=!flight
 if(flight&&$('flight').textContent!=='SKYBOARD  '+Math.ceil(flight)+'s')$('flight').textContent='SKYBOARD  '+Math.ceil(flight)+'s'
 const notice=flight||hit?'':rail?line.warning:traffic
 $('switch').hidden=!notice
 if(notice&&$('switch').textContent!==notice)$('switch').textContent=notice
 const label=board?Math.ceil(board)+'s':reload?Math.ceil(reload)+'s':'BOARD'
 if($('boardTime').textContent!==label)$('boardTime').textContent=label
 const state=board?'active':reload?'reloading':'ready'
 if($('board').dataset.state!==state)$('board').dataset.state=state
 $('boardFill').style.transform='scaleX('+(board?board/duration:1-reload/cooldown)+')'
 if(shownCharge!==charge){
  shownCharge=charge
  for(let i=0;i<3;i++)$('speed').children[i].classList.toggle('lit',i<charge)
 }
 syncMusic()
 $('power').classList.toggle('locked',chase.nearby&&stacks<shieldCost)
 const status=stacks===shieldCost?'READY · '+Math.ceil(shieldTime)+'s':stacks+'/40'
 if($('shieldCount').textContent!==status)$('shieldCount').textContent=status
 $('magnet').hidden=!magnet
 if(magnet&&$('magTime').textContent!==Math.ceil(magnet)+'s')$('magTime').textContent=Math.ceil(magnet)+'s'
 $('rush').hidden=!rush
 if(rush)$('rushTime').style.transform='scaleX('+rush/3.2+')'
 if(Math.floor(meters)!==shownDist){shownDist=Math.floor(meters)
 $('distance').textContent=Math.floor(meters)
 }
 if(coins!==shownCoins){
  shownCoins=coins
  $('coins').textContent=coins
 }
 if(stacks===shownStacks)return
 shownStacks=stacks
 $('fill').style.width=(stacks*100/shieldCost)+'%'
}
function clearToast(){
 $('toast').getAnimations().forEach(a=>a.cancel())
 $('toast').textContent='';$('toast').className='';toastClock=0
}
function toast(t){
 const saved=t==='BOARD SAVED YOU'||t==='SHIELD USED'
 const warning=t==='OBAMA IS COMING!'
 if(toastClock>0){
  if(!warning&&!saved){if(t.startsWith('MISSION COMPLETE')||!messages.includes(t))messages.push(t);return}
  if(toastClock>.48&&!$('toast').classList.contains('saved'))messages.unshift($('toast').textContent)
 }
 $('toast').classList.toggle('hint',hints.includes(t))
 $('toast').classList.toggle('alert',warning)
 $('toast').classList.toggle('saved',saved)
 $('toast').classList.toggle('reward',t.startsWith('MISSION COMPLETE'))
 $('toast').getAnimations().forEach(anim=>anim.cancel())
 const duration=hints.includes(t)?.78:1.13
 $('toast').textContent=t;toastClock=duration
 $('toast').animate([{transform:'translateX(-50%) scale(.74) rotate(-5deg)',opacity:.3},{transform:'translateX(-50%) scale(1.06) rotate(-4deg)',opacity:1,offset:.18},{transform:'translateX(-50%) scale(1) rotate(-4deg)',opacity:1,offset:.74},{transform:'translate(-50%,-25%) rotate(-4deg)',opacity:0}],{duration:duration*1000})}
let seenHints=false
function start(){
 tutorial=!get('hintsSeen')&&!best&&!seenHints
 seenHints=true;save('hintsSeen',1);hintIndex=0;shieldTime=0
 runwayLane=null;frontStop=false
 nextSet();runBest=best;afterFlight=alertTime=0;traffic=''
 stopReaction()
 effect(234,680,.24)
 if(!renderer){
  try{init()}catch(error){console.error(error);alert('The course could not load. Reload the tab and try again.');return}
 }
 loadRoute()
 flight=airCoin=flightY=0;landing=null;skyMark=600
 chase.reset();stumble=0;line.reset();messages.length=0;flash=0;lastClear=-1;lagTime=0
 height=vertical=ground=lift=camLift=board=reload=ride=tap=jolt=0
 for(const a of items)scene.remove(a.m)
 for(const a of particles)a.visible=false
 items=[];lane=x=meters=time=phase=coins=stacks=inv=air=duck=pattern=hit=toastClock=oldZone=0
 magnet=charge=rush=boost=steps=camX=land=lean=queue=0;mark=35;speed=pace(0);player.root.visible=true;player.root.rotation.set(0,0,0)
 clearToast()
 while(mark<148)row()
 set('run');render();last=performance.now()
}
function panel(paused){
 gesture=null
 resultsTime=0;coinStep=-1
 $('shareStatus').textContent='';$('scoreCopy').hidden=true
 set(paused?'paused':'end')
 if(!paused)finishMusic(ac,!mute&&!silentMusic)
 $('toast').getAnimations().forEach(a=>a.pause())
 $('heading').textContent=paused?'PAUSED':'OBAMA CAUGHT YOU!'
 best=Math.max(best,Math.floor(meters));save('best',best)
 $('newBest').hidden=paused||Math.floor(meters)<=runBest
 $('completed').textContent=runStats.completed+'/3 completed'
 missionPanel('resultTasks')
 $('result').textContent=Math.floor(meters)+' m';$('best').textContent=best+' m';$('total').textContent=paused?runStats.earned:0
 const frontTip='Front hits on trains, vehicles or crates end the run, even in Star Rush. A board or shield saves you once.'
 $('tip').textContent=paused?frontTip+' Double-tap or press B to skate.':(hitType==='jump'?'Jump red barriers. ':hitType==='slide'?'Slide under blue signs. ':'')+frontTip
 $('again').textContent=paused?'RESUME':'PLAY AGAIN'
}
function scoreTick(dt){
 const previous=resultsTime
 resultsTime+=dt
 if(previous<2.4&&resultsTime>=2.4)syncMusic()
 if(previous>=1.38)return
 const t=Math.min(1,resultsTime/1.38)
 const n=Math.floor(runStats.earned*(1-(1-t)**3))
 if(n!==Number($('total').textContent))$('total').textContent=n
 if(n&&Math.floor(t*12)>coinStep){
  coinStep=Math.floor(t*12);effect(630+coinStep*48,860+coinStep*52,.06,.017)
 }
}
function pause(){if(mode==='run'&&!hit)panel(true)}
function resume(){if(mode==='paused'){$('toast').getAnimations().forEach(a=>a.play());if(!mute&&ac?.state==='suspended')ac.resume().catch(()=>{});set('run');last=performance.now()}}
$('start').onclick=start;$('pause').onclick=pause
$('again').onclick=()=>mode==='paused'?resume():start()
$('back').onclick=()=>{stopReaction();set('home');clearToast()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();syncMusic()})
window.addEventListener('blur',pause)
function input(action){
 if(mode!=='run'||hit||landing!==null||flight&&action!=='left'&&action!=='right')return
 if(action==='left'||action==='right'){foley(510,1950,.148,.056);lane=clamp(lane+(action==='left'?-1:1),-1,1)}
 if(action==='board'&&!board&&!reload){
  board=duration;earn('board',1,toast);cue('board');burst(x,height+.26,0,14)
 }
 if(action==='jump'&&air>0&&air<.13)queue=.14
 if(action==='jump'&&!air){duck=0;air=span;vertical=gravity*span/2;cue('jump')}
 if(action==='slide'){queue=0;if(air)vertical=-19;duck=slideSpan;cue('slide')}
}
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase()
 if($('store').open)return
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if((k===' '||k==='enter')&&document.activeElement.tagName==='BUTTON')return
 if(k==='escape'||k==='p'){mode==='paused'?resume():pause();return}
 if((k===' '||k==='enter')&&mode!=='run'){e.preventDefault();mode==='paused'?resume():start();return}
 let act=({arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'jump',w:'jump',' ':'jump',arrowdown:'slide',s:'slide',b:'board'})[k]
 if(act){e.preventDefault();input(act)}
})
$('board').onclick=()=>{input('board');$('board').blur()}
let gesture
window.addEventListener('pointerdown',e=>{if(mode==='run'&&!e.target.closest('button'))gesture=[e.clientX,e.clientY,e.pointerId]})
function swipe(e){
 if(!gesture||e.pointerId!==gesture[2])return
 const dx=e.clientX-gesture[0],dy=e.clientY-gesture[1]
 if(Math.max(Math.abs(dx),Math.abs(dy))<15)return
 input(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'jump':'slide')
 gesture=null
}
window.addEventListener('pointermove',swipe)
window.addEventListener('pointerup',e=>{
 swipe(e)
 if(gesture&&gesture[2]===e.pointerId){
  if(tap&&e.timeStamp-tap<320){input('board');tap=0}
  else tap=e.timeStamp
 }else tap=0
 gesture=null
})
window.addEventListener('pointercancel',()=>gesture=null)
function clearCatch(){
 items=items.filter(a=>{
  if(a.d<meters+11||a.d<meters+65&&['magnet','coin','sky','aircoin'].includes(a.type)){scene.remove(a.m);return false}
  return true
 })
 line.clearView(meters)
}
function impact(type,contact,obstacleLane){
 const small=type==='jump'||type==='slide'
 const front=!small&&contact!=='side'
 if(hit||flight||inv||rush&&small)return 'protected'
 buzz(65);earn('crash',1,toast);jolt=1;duckTheme()
 if(board||stacks===shieldCost){
  const onBoard=board>0
  if(onBoard){board=0;reload=cooldown;inv=1.35}
  else{flash=.3;stacks=shieldTime=0;inv=1.4}
  charge=0;stumble=.78;speed*=.52;chase.stumble(true)
  burst(x,height+.7,0,24)
  toast(onBoard?'BOARD SAVED YOU':'SHIELD USED')
  cue(onBoard?'break':'shield',type)
  return 'saved'
 }
 if(!front&&!chase.stumble()){
  stumble=.72;charge=0;burst(x,height+1,0,15)
  if(tutorial&&hintIndex===2){
   clearToast();toast(hints[hintIndex++]);messages.unshift(hints[hintIndex++])
  }else toast('OBAMA IS CLOSE!')
  cue('impact',type)
  if(!small){
   // Push back to the approach lane. Keep the solid object in place.
   const dir=Math.sign(x-obstacleLane*lanes)||(-Math.sign(obstacleLane)||1)
   lane=clamp(obstacleLane+dir,-1,1)
   x=obstacleLane*lanes+dir*(lanes*.5+.01)
   return 'bounce'
  }
  return 'trip'
 }
 // Halt at the bumper. Hold it for the initial hit, then clear the shot
 // for the turn toward the camera at 220 ms.
 speed=0;frontStop=front;hit=.001;hitType=type
 if(!front)clearCatch()
 else for(const a of items)if(['magnet','coin','sky','aircoin'].includes(a.type)&&a.d<meters+65){a.m.visible=false;a.done=true}
 clearToast();messages.length=0;alertTime=0;traffic=''
 stopTheme();cue('catch',type);if(!mute)caught(ac);burst(x,height+1,0,23)
 return 'caught'
}
// Keep the normal brakes and the Rush speed multiplier out of collision
// classification. Use the moving model's front plane and the runner's feet.
const roofHeights={taxi:2.11,suv:1.89,sport:1.6,van:2.9,rescue:2.64}
function solidFloor(){
 let floor=0
 for(const a of items){
  if(a.done||a.type!=='suv'&&a.type!=='taxi')continue
  const moving=a.from!==undefined
  const z=(meters-a.d)*(moving?1.19:1)
  const crate=a.m.userData.freight,half=crate?2.25:2.16
  if(z< -half||z>half)continue
  const front=!a.pastFront
  a.pastFront=true
  if(Math.abs(x-a.l*lanes)>=lanes/2)continue
  const top=crate?2.64:roofHeights[a.skin]
  if(height>=top-.045){floor=Math.max(floor,top);continue}
  a.m.position.z=z
  const result=impact(crate?'crate':a.skin,front?'front':'side',a.l)
  if(result==='caught')break
  if(result!=='bounce'){a.done=true;scene.remove(a.m)}
 }
 return floor
}
function reserveExit(){
 // Reserve the lane a second before the final second starts. Only future
 // rows are affected. A later lane change can still cause a front crash.
 const v=pace(meters)*(1.34+(board?.085:0))
 const from=meters+v*(rush-1)-3,to=meters+v*rush+v+5
 runwayLane=lane
 while(mark<=to)row()
 line.runway(lane,from,to)
 for(const a of items){
  if((a.l===lane||a.from===lane)&&a.d>=from&&a.d<=to&&['jump','slide','taxi','suv'].includes(a.type)){
   scene.remove(a.m);a.done=true
  }
 }
}
function launch(){
 earn('sky',1,toast);flight=7;flightY=height;flightOrigin=meters;airCoin=meters+21;landing=null
 duck=air=queue=vertical=0
 toast('SKYBOARD');cue('board');burst(x,height+.45,0,18)
}
function fly(dt){
 flight=tick(flight,dt)
 if(flight<.86&&landing===null){
  // Predict touchdown and keep a runway clear through the first reaction window.
  const d=meters+speed*flight
  const candidates=[lane,0,-1,1]
  landing=candidates.find(l=>!items.some(a=>a.l===l&&Math.abs(a.d-d)<14&&['taxi','suv','jump','slide'].includes(a.type)))??lane
  lane=landing
  if(rail)line.reserve(lane,d)
  for(const a of items)if(a.l===lane&&a.d>d-10&&a.d<d+20&&['taxi','suv','jump','slide'].includes(a.type)){a.done=true;scene.remove(a.m)}
  items=items.filter(a=>!a.done)
 }
 ground=rail?line.advance(meters,x,9,impact):0
 const rise=T.MathUtils.smoothstep(7-flight,0,.72),fall=T.MathUtils.smoothstep(flight,0,.82)
 height=lift=(flightY+(5.45+.12*Math.sin(time*4)-flightY)*rise)*fall
 camLift+=(height-camLift)*(1-Math.exp(-dt*11))
 while(airCoin<meters+64&&airCoin-meters<speed*(flight-.6)){
  const side=Math.round(Math.sin((airCoin-flightOrigin)*.052))
  add('aircoin',0,airCoin,6.5)
  if(side)add('aircoin',side,airCoin,6.5)
  airCoin+=3.25
 }
 if(!flight){afterFlight=3;landing=null;ground=0;inv=1.5;land=1;cue('land');toast('SAFE LANDING')}
}
function moveVertical(dt){
 if(flight){fly(dt);return}
 const wasAirborne=air>0
 ground=line.advance(meters,x,height,impact)
 if(!hit)ground=Math.max(ground,solidFloor())
 if(hit)return
 const descending=height>ground+.001||vertical>0
 if(descending){
  height+=vertical*dt-gravity*dt*dt/2
  vertical-=gravity*dt
 }
 if(height<=ground+.0001){
  if(wasAirborne&&vertical< -2){land=1;cue('land')}
  height=lift=ground;air=vertical=0
 }else{
  // Predict time to the current surface for buffered jump input.
  air=(vertical+Math.sqrt(vertical**2+2*gravity*(height-ground)))/gravity
  lift=Math.min(height,lift)
 }
 camLift+=(lift-camLift)*(1-Math.exp(-dt*10))
}
// End a timer exactly on the last substep, even after floating point roundoff.
function tick(value,dt){return value-dt<1e-9?0:value-dt}
function update(dt){
 if(hit){
  const motion=dt*(hit<=.5?.21:1)
  if(hit<1.06){phase+=motion*14;chase.slow(motion)}
  hit+=dt;jolt*=Math.exp(-dt*6)
  if(frontStop&&hit>=.21){frontStop=false;clearCatch()}
  if(hit>=1.94)panel(false)
  return
 }
 if(shieldTime){
  shieldTime=tick(shieldTime,dt)
  if(!shieldTime)stacks=0
 }
 time+=dt;flash=tick(flash,dt);alertTime=tick(alertTime,dt)
 if(!flight){
 afterFlight=tick(afterFlight,dt);magnet=tick(magnet,dt)
 if(board){
  board=tick(board,dt)
  if(!board){reload=cooldown;cue('escape')}
 }else reload=tick(reload,dt)
 }
 ride+=((board?1:0)-ride)*(1-Math.exp(-dt*9))
 jolt*=Math.exp(-dt*8)
 stumble=Math.max(0,stumble-dt)
 inv=tick(inv,dt)
 if(rush>0){
  rush=tick(rush,dt)
  if(!rush){charge=0;runwayLane=null}
 }
 boost+=((rush>0?1:0)-boost)*(1-Math.exp(-dt*9))
 speed=pace(meters)*(1+boost*.34+ride*.085)*(1-stumble*.62)
 const before=Math.floor(meters)
 meters+=speed*dt;earn('distance',Math.floor(meters)-before,toast);phase+=dt*(10.1+speed*.202)
 chase.schedule(meters,msg=>{
  alertTime=.46;toast(msg);effect(660,990,.28,.095,'triangle');effect(390,220,.46,.1)
 },flight,afterFlight)
 const delta=lane*lanes-x
 x+=clamp(delta,-dt*25,dt*25)
 camX+=(x-camX)*(1-Math.exp(-dt*14))
 lean+=(clamp(delta*1.8,-1,1)-lean)*(1-Math.exp(-dt*19))
 land*=Math.exp(-16*dt)
 moveVertical(dt)
 if(hit)return
 const foot=Math.floor((phase+.89)/Math.PI)
 if(foot!==steps){
  steps=foot
  if(!flight&&air===0&&!duck&&land<.15){
   if(board)cue('roll')
   else if(ground)cue('metal')
   else {foley(1080,112,.087,.1);effect(98+foot%2*17,48,.079,.046)}}
 }
 queue=Math.max(0,queue-dt)
 duck=tick(duck,dt)
 if(queue&&!air){queue=0;input('jump')}
 if(toastClock>0&&(toastClock-=dt)<=0){
  clearToast()
  while(messages.length){
   const message=messages.shift()
   if(message==='OBAMA IS CLOSE!'&&!chase.danger)continue
   if(message==='SHIELD READY'&&stacks!==shieldCost)continue
   toast(message);break
  }
 }
 if(tutorial&&hintIndex<hints.length&&!toastClock&&time>=[.03,.82,1.7,2.6][hintIndex])toast(hints[hintIndex++])
 const zone=Math.floor((meters+(rail?16:0))/(rail?256:288))
 if(zone!==oldZone){toast(rail?['HUDSON LINE','GRAND CENTRAL','EAST RIVER','MIDTOWN'][zone%4]:['CAPITOL AVENUE','LIBERTY BRIDGE','BLOSSOM PARK'][zone%3]);oldZone=zone}
 while(mark<meters+127)row()
 if(rush>1.95&&rush<=2&&runwayLane===null)reserveExit()
 const y=height
 chase.advance(dt,meters,x,flight?ground:y,Math.min(1,duck*10,(slideSpan-duck)*16),lean,speed,boost,flight?ground:lift)
 if(chase.escaped()){cue('escape');earn('escape',1,toast)}
 traffic=''
 for(const a of items){
  if(a.done)continue
  const {type,l,d,h,m}=a
  let z=meters-d
  if(a.from!==undefined){
   const gap=d-meters,u=T.MathUtils.smoothstep(gap,6,38)
   m.position.x=a.from*u*lanes;m.rotation.y=.12*a.from*Math.sin(Math.PI*u)
   z*=1.19
   if(gap>0&&gap<65&&!flight){
    traffic='CAR '+(a.from<0?'→':'←')+' CENTER'
    if(!a.warned){cue('horn');a.warned=true}
   }
  }
  const dx=Math.abs(l*lanes-x)
  m.position.z=z
  m.visible=z> -79&&z<5.6
  if(z>10){scene.remove(m);a.done=true;continue}
  if(type==='sky'){
   // Rebook a pickup if its path becomes contested after generation.
   if(chase.sprint||chase.warning||chase.nearby&&z> -16){
    a.done=true;scene.remove(m);skyMark=Math.min(skyMark,meters+120);continue
   }
   if(chase.nearby){m.visible=false;continue}
   m.rotation.y=.3*Math.sin(time*4);m.position.y=h+.13*Math.sin(time*5)
   if(Math.abs(z)<1.35&&dx<1.22&&Math.abs(y+.95-h)<2.25){
    a.done=true;scene.remove(m);launch()
   }
  }else if(type==='magnet'&&!flight){
   m.position.y=h+Math.sin(time*5)*.12
   m.rotation.y=.6*Math.sin(time*4)
   m.rotation.z=.14*Math.cos(time*4)
   if(Math.abs(z)<1&&dx<1.1&&Math.abs(y+.94-h)<1.86){
    a.done=true;scene.remove(m);magnet=8;earn('magnet',1,toast)
    burst(x,y+1.4,0,16);cue('magnet');toast('COIN MAGNET')
   }
  }else if(type==='coin'||type==='aircoin'){
   if(flight&&type==='coin'||!flight&&type==='aircoin')continue
   if((rush||magnet)&&z>=-12&&z<=0)a.magnetic=true
   const pull=a.magnetic?T.MathUtils.smoothstep(z,-12,-.55):0
   m.position.x=l*lanes+(x-l*lanes)*pull
   m.rotation.y=time*3.2+d*.11;m.position.y=h+Math.sin(time*5+d)*.079+pull*(1+y-h)
   if(Math.abs(z)<.86&&(a.magnetic||(dx<.91&&Math.abs(h-((duck?.52:1.05)+y))<1.22))){
    a.done=true;scene.remove(m);coins++;earn('coin',1,toast);if(type==='aircoin')earn('aircoin',1,toast);burst(m.position.x,m.position.y,z)
    cue('coin',(coins-1)%5)
    if(!chase.nearby&&stacks<shieldCost&&++stacks===shieldCost){shieldTime=20;buzz(25);earn('shield',1,toast);flash=.3;toast('SHIELD READY');effect(380,1400,.53,.083,'triangle')}
   }
  }else if(flight||type==='suv'||type==='taxi'){continue
  }else if(rush&&dx<1.28&&Math.abs(z)<.64){
   a.done=true;scene.remove(m);burst(x,1.4,z,17);foley(1760,122,.24,.16)
  }else if(!a.clear&&!inv&&dx<1.28&&Math.abs(z)<.428){
   if((type==='jump'&&y>.89)||(type==='slide'&&duck>0)){
    if(z>=0&&lastClear!==d){
     lastClear=d;chase.clear();earn('clear',1,toast);earn(type,1,toast)
     if(++charge===3){
      buzz(35);earn('rush',1,toast);rush=3.2;runwayLane=null;burst(x,1+y,0,23);foley(340,3800,.88,.3);effect(114,792,.48,.096,'triangle')
     }else{foley(930,2550,.15,.073);effect(330,690,.113,.042,'triangle')}
    }
    if(z>=0)a.clear=true
    continue
   }
   a.done=true;scene.remove(m);impact(type)
   if(hit)break
  }
 }
 items=items.filter(a=>!a.done)
}
// Only foreground tokens that actually cross the camera-to-body corridor fade.
// Keep the shared coin material intact for the rest of the trail.
let ghostCoin
function fadeCoins(){
 const eye=camera.position,hero=player.root.position
 for(const a of items){
  if(a.done||a.type!=='coin'&&a.type!=='aircoin')continue
  const p=a.m.position,t=p.z/eye.z
  const blocked=t>0&&t<1&&Math.abs(p.x-T.MathUtils.lerp(hero.x,eye.x,t))<.94&&
   Math.abs(p.y-T.MathUtils.lerp(height+1.18,eye.y,t))<1.24*(1-t)+.4
  if(blocked===!!a.occluded)continue
  const mesh=a.m.children[0].children[0]
  if(blocked){
   a.solid=mesh.material
   if(!ghostCoin){
    ghostCoin=a.solid.clone()
    ghostCoin.transparent=true;ghostCoin.opacity=.18;ghostCoin.depthWrite=false
   }
   mesh.material=ghostCoin
  }else mesh.material=a.solid
  a.occluded=blocked
 }
}
function drawScene(){
 const foreground=!!(hit||chase.danger)
 if(renderer.software){renderer.render(scene,camera,foreground);return}
 if(!foreground){renderer.render(scene,camera);return}
 // Keep all track surfaces, shadows and transparent windows in the first pass.
 camera.layers.set(0)
 renderer.render(scene,camera)
 camera.layers.set(1);renderer.autoClear=false
 renderer.clearDepth()
 renderer.render(scene,camera)
 renderer.autoClear=true;camera.layers.enable(0)
}
function render(dt=0){
 scroll(meters)
 scene.userData.weather=setWeather(meters,rail)
 illuminate(scene,scene.userData.weather,rail)
 if(rail)line.lights(scene.userData.lights,scene.userData.roofs)
 const narrow=clamp((.99-camera.aspect)*1.9,0,1),slide=Math.min(1,duck*10,(slideSpan-duck)*16)
 const y=height
 const intro=1-T.MathUtils.smoothstep(time,.46,1.11)
 const caught=T.MathUtils.smoothstep(hit,.22,1.05)
 player.root.position.set(x-intro*.52,lift,0)
 player.root.visible=true
 player.pose(phase,(y-lift)*(1-caught),slide*(1-caught),lean,stacks===shieldCost,Math.sin(stumble*4.36)*.19,0,board>0||flight>0,air/span,flight>0)
 player.root.rotation.y=Math.PI*(1-T.MathUtils.smoothstep(time,.51,.96))
 if(hit)player.settle(chase.side,caught,hit)
 const solo=1-chase.focus
 const wide=T.MathUtils.smoothstep(camera.aspect,1,1.55)*(1-intro)
 const side=T.MathUtils.lerp((camX*(1-.69*narrow)+x*.69*narrow)*(.55+narrow*.24),x*.87+camX*.13,wide)
 const jump=height-lift
 const sway=jolt*.13*Math.sin((time+hit)*89)
 camera.position.set(side+sway,4.11+camLift+.28*jump+1.24*narrow-.105*land+.017*Math.sin(phase*2),8.32+.45*narrow+boost*.48+ride*.38)
 camera.position.y+=-intro*2.31-.28*slide-.58*caught-solo*(.38-.62*narrow)+sway
 camera.position.z-=intro*(5.19-.11*narrow)+2.27*caught+solo*(2.13-.19*narrow)+.61*jolt
 camera.position.z-=wide*(1.26+1.15*(1-solo))
 camera.position.y-=wide*(.48+.11*(1-solo))
 if(chase.danger||hit){
  camera.position.x=T.MathUtils.lerp(camera.position.x,x+chase.side*.49,narrow)
  camera.position.z=Math.max(camera.position.z,5.92+2.43*narrow)
 }
 if(hit){
  // Truck to the side of the pair. Both faces stay in the portrait safe area.
  const shift=T.MathUtils.smoothstep(hit,.07,1.13)
  camera.position.lerp(new T.Vector3(x+chase.side*.58,lift+1.93,3.48+1.68*narrow),shift)
  $('switch').hidden=true
 }
 chase.draw(time,meters,x,narrow,hit,camera.position.z,camera.position.x,player)
 const fov=(camera.aspect<.83?65:58)+boost*6+ride*3+jump*1.3-jolt*3+2.2*clamp((speed-24)/14,0,1)
 if(Math.abs(camera.fov-fov)>.012){camera.fov=fov;camera.updateProjectionMatrix()}
 const fp=.5/Math.tan(camera.fov*Math.PI/360)
 const pitch=T.MathUtils.lerp(.265+.064*narrow+.011*jump+.022*Math.min(3,camLift)+.033*wide-.086*intro-.028*slide-(.026+.036*narrow)*solo,.2,caught)
 const skyH=rail?Math.max(.54,camera.aspect*.3):Math.min(.59,Math.max(.515,camera.aspect*.272))
 const sky=$('sky').style
 sky.width=Math.max(camera.aspect*1.07,rail?1.76:1.89)*100+'vh'
 sky.height=skyH*100+'vh'
 const offsetX=-camX*.68+'vh',offsetY=(.5-fp*Math.tan(pitch)+.045-(rail?.785:.895)*skyH)*100
 sky.transform='translate3d(calc(-50% + '+offsetX+'),'+offsetY+'vh,0)'
 const overWater=rail&&meters%1024>496&&meters%1024<752
 if(overWater!==riverShowing){
  riverShowing=overWater;$('river').style.display=overWater?'block':'none'
  $('world').classList.toggle('water',overWater)
 }
 if(overWater){
  const river=$('river').style
  river.top=((.5-fp*Math.tan(pitch)+.045+.01*skyH)*100)+'%'
  river.width=$('sky').style.width;river.marginLeft=offsetX
 }
 camera.rotation.x=-pitch
 camera.rotation.z=renderer.software?0:lean*.023
 for(const m of particles)if(m.visible){
  const a=m.userData;a.life-=dt;if(a.life<=0){m.visible=false;continue}
  a.dy-=14*dt;m.position.x+=a.dx*dt;m.position.y+=a.dy*dt;m.position.z+=a.dz*dt
  m.rotation.z+=9*dt;m.rotation.y+=6*dt;m.scale.set(.084,.117,.044).multiplyScalar(Math.min(1,a.life*6))
 }
 scene.userData.pursuer=chase.visible?chase.actor.root.position:null
 fadeCoins();hud();drawScene()
 fx.draw(camera,items,meters,time,x,y,boost,hit,land,inv,scene.userData,board||flight,magnet,themeTime(time),flash,alertTime)
}
function loop(now){
 requestAnimationFrame(loop)
 if(mode==='end'){scoreTick(Math.max(0,(now-last)/1000));last=now;return}
 if(mode!=='run')return
 let dt=clamp((now-last)/1000,0,.24);last=now
 // If the browser masks its GPU name, sustained slow frames still
 // trigger a one-way switch away from software-emulated WebGL.
 if(!renderer.software)lagTime=Math.max(0,lagTime+(dt>.045?dt:-2*dt))
 if(!renderer.software&&((dt>.075&&++stalls>=7)||lagTime>1.15)){
  const old=renderer
  renderer=softwareRenderer();pixelLimit=480000
  old.domElement.replaceWith(renderer.domElement);old.dispose();resize()
  last=performance.now();return
 }
 if(dt<.035)stalls=Math.max(0,stalls-1)
 const min=renderer.software?104000:490000
 if(dt>.020&&pixelLimit>min&&++slow>=8){
   pixelLimit=Math.max(min,Math.min(innerWidth*innerHeight*devicePixelRatio**2,pixelLimit)*.5)
   slow=0;resize()
 }else if(dt<.016)slow=Math.max(0,slow-1)
 for(let t=dt;t>0&&mode==='run';t-=1/120)update(Math.min(1/120,t))
 render(dt)
}
requestAnimationFrame(loop)

const refit=showcase(()=>mode==='home')
missionPanel('homeTasks')
let equipped=outfit()
initShop(()=>{effect(340,610,.15);syncMusic()},()=>{
 if(outfit()!==equipped){
  refit();equipped=outfit()
  if(player){scene.remove(player.root);player=runner(scene)}
 }
 $('shop').blur()
},()=>effect(510,920,.2))
