import {MathUtils} from 'three'
import {runner} from './models.js'
const {clamp,smoothstep,lerp}=MathUtils

// Keep periodic sprints independent of ordinary collision recovery.
// The follower samples the player's recent motion by distance.
export function pursuit(scene){
 const actor=runner(scene,true)
 const trail=[]
 const surfaces=[]
 let faded=false,slowPhase=0
 actor.root.traverse(m=>{
  if(!m.isMesh||m.material.transparent)return
  m.material=m.material.clone()
  m.userData.pursuer=true
  surfaces.push(m.material)
 })
 function fade(on){
  if(faded===on)return
  faded=on
  for(const mat of surfaces){
   mat.transparent=on;mat.opacity=on?.82:1;mat.needsUpdate=true
  }
 }
 const chip=document.getElementById('pursuit'),gap=document.getElementById('gap'),bar=document.querySelector('#lead div')
 let sprint=0,clears=0,next=0,warned=false
 let hold=0
 function schedule(meters,notify,flight=0,recovery=0){
  hold=recovery
  if(flight||recovery>1.5)return
  if(!warned&&meters>=next-55){warned=true;notify('OBAMA IS COMING!')}
  if(meters<next||recovery>0)return
  sprint=5;clears=0;warned=false;returning=true;opening=0
  next=Math.max(next,Math.floor(meters))+500+Math.floor(Math.random()*201)
 }
 function clear(){
  close=Math.max(0,close-.5)
  if(sprint&&++clears>=2)sprint=0
 }
 let returning=false,side,lead,close,phase,offset,previous,opening,presence
 function reset(){
  sprint=clears=0;next=690;warned=false;hold=0
  fade(false);slowPhase=0;returning=false;trail.length=0;lead=2.65;close=0;phase=1.9;side=1;offset=1.04;previous=''
  opening=1.14;presence=1;actor.root.visible=true
  chip.style.display='none';chip.classList.remove('close')
 }
 function advance(dt,meters,x,y,slide,tilt,speed,boost,lift){
  trail.push({m:meters,x,y:y-lift,slide,tilt,lift})
  while(trail.length>2&&trail[1].m<meters-8)trail.shift()
  opening=Math.max(0,opening-dt)
  close=close-dt<1e-9?0:close-dt
  sprint=sprint-dt<1e-9?0:sprint-dt
  if(close||sprint)presence=Math.min(1,presence+dt/.42)
  else if(!opening)presence=Math.max(0,presence-dt*(1+boost*.9)/.94)
  // Pick the inside shoulder on entry. Never cross the runner to change sides.
  if(presence<.025)side=x>0?-1:1
  offset=side*(sprint?1.22:1.16)
  if(!presence)return
  phase+=dt*(10.64+.183*speed+(sprint?2:close?.95:0))
  lead=lerp(lead,sprint?1.48:close?1.19:2.61,1-Math.exp(-dt*((close||sprint)?6.4:2.5)))
 }
 function stumble(saved=false){
  if((close>0||sprint>0)&&!saved)return true
  opening=0;returning=true
  close=6
  return false
 }
 function draw(time,meters,x,narrow,hit,cameraZ,cameraX,player){
  const pursuing=!!(sprint||close||hit)
  actor.root.visible=pursuing||presence>0
  if(warned&&!hit){
   // The countdown uses the pursuit meter, so pickups cannot delay it.
   gap.textContent='SPRINT IN '+(hold&&meters>=next?Math.ceil(hold)+'s':Math.max(1,Math.ceil(next-meters))+' m');previous=''
   chip.classList.toggle('close',!!close);chip.style.display='flex';chip.style.opacity='1'
   bar.style.transform='scaleX('+clamp(Math.max((next-meters)/55,hold/1.5),0,1)+')'
   if(!actor.root.visible)return
  }else if(!actor.root.visible){
   chip.style.display='none';chip.classList.remove('close')
   return
  }
  const caught=smoothstep(hit,.22,1.05),turn=smoothstep(time,.48,1.11)
  // Enter beside the runner, already inside the lens. Only an escape
  // may carry the pursuer out through the bottom of the screen.
  const weight=smoothstep(presence,0,1)
  const spacing=Math.min(lead,1.26-.29*(1-narrow))
  const behind=pursuing?lerp(.52,spacing,weight):lerp(cameraZ-.6,Math.min(lead,1.38),weight)
  const z=lerp(-.94,behind,turn)
  const ahead=meters-z
  let k=0
  while(k<trail.length-2&&trail[k+1].m<ahead)k++
  const a=trail[k]||{m:0,x,y:0,lift:0,slide:0,tilt:0},b=trail[k+1]||a
  const t=clamp((ahead-a.m)/(b.m-a.m||1),0,1)
  const sample=key=>lerp(a[key],b[key],t)
  const startX=.86+.06*narrow
  const axis=x+(cameraX-x)*z/cameraZ
  const raw=sample('x')+offset
  const dx=axis+side*clamp((raw-axis)*side,1.26,1.5)
  const blocker=z>0&&turn>.7&&Math.abs(sample('x')-x)>.38
  fade(!hit&&blocker)
  actor.root.position.set(lerp(lerp(x+startX,dx,turn),x+side*1.16,caught),
   lerp(pursuing?Math.max(sample('lift'),player.root.position.y-.35):sample('lift'),player.root.position.y-.12,caught),lerp(z,-.15,caught))
  actor.root.rotation.y=Math.PI*(1-smoothstep(time,.59,1.06))+turn*(.12*offset+sample('tilt')*.07)
  const reach=close?(.67+.24*Math.sin(time*7))*(1-sample('slide')):0
  actor.pose(phase+slowPhase,sample('y')*(1-caught)*weight,sample('slide')*(1-caught),sample('tilt'),false,0,Math.max(reach,caught))
  if(hit){
   actor.settle(side,caught,hit)
   actor.tag(player.body,side,smoothstep(hit,.61,1.17))
  }
  if(warned&&!hit)return
  const value=Math.max(0,z*(1-caught))
  const label=sprint&&!hit?'SPRINT '+Math.ceil(sprint)+'s · '+clears+'/2':value.toFixed(1)+' m'
  if(label!==previous){gap.textContent=label;previous=label}
  chip.classList.toggle('close',!!close||!!sprint||!!hit)
  bar.style.transform='scaleX('+(sprint?sprint/5:Math.min(1,value/4))+')'
  chip.style.display=close||sprint||hit?'flex':'none'
  chip.style.opacity=pursuing?'1':'0'
 }
 // Play the escape cue once after a real pursuit, including a very early hit.
 function escaped(){
  if(!returning||presence||close||sprint)return false
  returning=false
  return true
 }
 return {advance,reset,draw,slow(dt){slowPhase+=dt*15},get side(){return side},get faded(){return faded},get actor(){return actor},stumble,escaped,schedule,clear,get warning(){return warned},get sprint(){return sprint},get next(){return next},get nearby(){return !!(close||sprint||presence)},get focus(){return smoothstep(presence,0,1)},
  get visible(){return actor.root.visible},get danger(){return Math.max(close,sprint)}}
}
