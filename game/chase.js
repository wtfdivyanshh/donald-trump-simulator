import {MathUtils} from 'three'
import {runner} from './models.js'
const {clamp,smoothstep,lerp}=MathUtils

// The opening chase and a real collision are the only ways to bring the
// follower into view. Once he's offscreen, changing speed or lanes can't
// summon him. Keep a short history so he can rejoin the correct lane.
export function pursuit(scene){
 const actor=runner(scene,true)
 const trail=[]
 const chip=document.getElementById('pursuit'),gap=document.getElementById('gap'),bar=document.querySelector('#lead div')
 let returning=false,side,lead,close,phase,offset,previous,opening,presence
 function reset(){
  returning=false;trail.length=0;lead=2.65;close=0;phase=1.9;side=1;offset=1.04;previous=''
  opening=1.14;presence=1;actor.root.visible=true
  chip.style.display='none';chip.classList.remove('close')
 }
 function advance(dt,meters,x,y,slide,tilt,speed,boost,lift){
  trail.push({m:meters,x,y:y-lift,slide,tilt,lift})
  while(trail.length>2&&trail[1].m<meters-8)trail.shift()
  opening=Math.max(0,opening-dt)
  close=Math.max(0,close-dt)
  if(close)presence=Math.min(1,presence+dt/.42)
  else if(!opening)presence=Math.max(0,presence-dt*(1+boost*.9)/.94)
  if(x>2.02)side=-1
  if(x< -2.02)side=1
  offset=lerp(offset,side*(close?.83:1.02),1-Math.exp(-dt*11))
  if(!presence)return
  phase+=dt*(10.64+.183*speed+(close?.95:0))
  lead=lerp(lead,close?1.19:2.61,1-Math.exp(-dt*(close?6.4:2.5)))
 }
 function reward(n){
  close=Math.max(0,close-n)
 }
 function stumble(shield=false){
  if(close>0&&!shield)return true
  opening=0;returning=true
  close=shield?2.8:4.8
  return false
 }
 function draw(time,meters,x,narrow,hit,cameraZ){
  actor.root.visible=presence>0||!!hit
  if(!actor.root.visible){
   chip.style.display='none';chip.classList.remove('close')
   return
  }
  const caught=smoothstep(hit,0,.56),turn=smoothstep(time,.48,1.11)
  // Run out through the bottom of the frame, reversing the same path
  // on a stumble. The exit follows the lens across different screen sizes.
  const weight=smoothstep(presence,0,1)
  const z=lerp(-.94,lerp(cameraZ-.6,lead,weight),turn)
  const ahead=meters-z
  let k=0
  while(k<trail.length-2&&trail[k+1].m<ahead)k++
  const a=trail[k]||{m:0,x,y:0,lift:0,slide:0,tilt:0},b=trail[k+1]||a
  const t=clamp((ahead-a.m)/(b.m-a.m||1),0,1)
  const sample=key=>lerp(a[key],b[key],t)
  const startX=.86+.06*narrow
  const dx=clamp(sample('x')+offset,-3.5,3.5)
  actor.root.position.set(lerp(lerp(x+startX,dx,turn),x+.55,caught),sample('lift'),lerp(z,.57,caught))
  actor.root.rotation.y=Math.PI*(1-smoothstep(time,.59,1.06))+turn*(.12*offset+sample('tilt')*.07)
  const reach=close?(.67+.24*Math.sin(time*7))*(1-sample('slide')):0
  actor.pose(phase+hit*5,sample('y')*(1-caught)*weight,sample('slide')*(1-caught),sample('tilt'),false,0,Math.max(reach,caught))
  const value=Math.max(0,z*(1-caught))
  const label=value.toFixed(1)+' m'
  if(label!==previous){gap.textContent=label;previous=label}
  chip.classList.toggle('close',!!close||!!hit)
  bar.style.transform='scaleX('+Math.min(1,value/4)+')'
  chip.style.display=close||hit?'flex':'none'
  chip.style.opacity=String(smoothstep(presence,.08,.48))
 }
 // Play the escape cue once after a real pursuit, including a very early hit.
 function escaped(){
  if(!returning||presence||close)return false
  returning=false
  return true
 }
 return {advance,reset,draw,reward,stumble,escaped,get focus(){return smoothstep(presence,0,1)},
  get visible(){return actor.root.visible},get danger(){return close}}
}
