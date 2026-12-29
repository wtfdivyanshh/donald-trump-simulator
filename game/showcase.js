import * as T from 'three'
import {runner} from './models.js'
import {softwareRenderer} from './software.js'

const $=id=>document.getElementById(id)
const tau=Math.PI*2
// The illustrated riser is anchored to the dancer’s shoe line.
function riser(){
 const c=$('platform'),g=c.getContext('2d')
 c.width=1500;c.height=460
 function fill(a){g.fillStyle=a;g.fill()}
 function oval(x,y,w,h,a){
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau);fill(a)
 }
 function gradient(...colors){
  const f=g.createLinearGradient(52,0,1448,0)
  colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v))
  return f
 }
 function band(top,d,a){
  g.beginPath();g.ellipse(750,top,706,139,0,0,Math.PI)
  g.lineTo(44,top+d)
  g.ellipse(750,top+d,706,139,0,Math.PI,0,true)
  fill(a)
 }
 function star(x,y,size,scale){
  g.save();g.translate(x,y);g.scale(scale,1)
  g.beginPath()
  for(let i=0;i<10;i++){
   const angle=i*Math.PI/5,r=size*(i%2?.448:1)
   g.lineTo(Math.sin(angle)*r,-Math.cos(angle)*r)
  }
  fill('#fff8df');g.restore()
 }
 const gold=gradient('#9c4911','#ffbd3a','#fff2af','#ffb11b','#ffef81','#ed891c','#ffcf59')
 const white=gradient('#7386ae','#d7e4ff','white','#fff5d4','#9fa9ca')
 const red=gradient('#700e2f','#f72a3e','#ff5443','#d00a27','#890c23')
 const blue=gradient('#03173c','#10367f','#2259bc','#103677','#071735')
 band(141,176,blue)
 band(272,11,gold);band(251,21,red);band(241,11,white)
 for(let j=-8;j<=8;j++){
  const a=j*.18
  star(750+706*Math.sin(a),208+139*Math.cos(a),23,Math.cos(a))
 }
 band(145,26,red);band(167,9,white);band(136,13,gold)
 oval(750,139,706,139,gold);oval(750,139,688,132,blue)
 oval(750,139,632,123,white);oval(750,139,622,120,red)
 oval(750,139,561,106,white);oval(750,139,549,103,blue)
 const f=g.createRadialGradient(760,105,10,760,105,560)
 f.addColorStop(0,'#6fb3ff');f.addColorStop(1,'#143486')
 oval(750,139,540,101,f)
 g.save();g.translate(735,143);g.scale(1,.16)
 const shade=g.createRadialGradient(0,0,22,0,0,369)
 shade.addColorStop(0,'#03102cee');shade.addColorStop(.41,'#00062fc1');shade.addColorStop(1,'#00153000')
 oval(0,0,369,369,shade);g.restore()
}
function streamers(){
 const bits=document.createDocumentFragment()
 for(let i=0;i<48;i++){
  const p=document.createElement('i')
  p.style.cssText='left:'+(i*61.8%100)+'%;background:'+['#ffe055','#ef243d','#fff8e6','#1454d3'][i%4]+';animation-delay:-'+(i*2.23%9)+'s;animation-duration:'+(6+i%7)+'s'
  bits.appendChild(p)
 }
 $('confetti').appendChild(bits)
}
export function showcase(active){
 $('panorama').style.backgroundImage='url("'+$('sky').src+'")'
 riser();streamers()
 let actor,last=-100,ready=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(21,.79,.1,30)
 camera.position.set(0,1.235,7.52)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Only render the transparent character area, leaving the game renderer idle.
 const renderer=softwareRenderer(),target=$('performer')
 target.append(renderer.domElement)
 function resize(){
  const h=Math.min(1220,Math.max(530,Math.round(target.clientHeight*1.57)))
  renderer.setSize(Math.round(h*camera.aspect),h)
  last=-100
 }
 function animate(now){
  requestAnimationFrame(animate)
  if(!ready||!active()||document.hidden||now-last<31)return
  if(reduced.matches&&last>=0)return
  last=now;actor.dance(reduced.matches?.3:now*.001)
  renderer.render(scene,camera)
 }
 $('portrait').decode().then(()=>{
  actor=runner(scene,false,true);ready=true;resize();requestAnimationFrame(animate)
 })
 new ResizeObserver(resize).observe(target)
 reduced.addEventListener('change',()=>{last=-100})
 return ()=>{
  if(!actor)return
  scene.remove(actor.root);actor=runner(scene,false,true);last=-100
 }
}
