// Camera-space effects are composited once, on top of either renderer.
import {finishWeather} from './weather.js'
import * as T from 'three'
const pos=new T.Vector3()
function halo(color){
 const el=document.createElement('canvas');el.width=el.height=128
 const g=el.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
 for(const [r,a] of [[0,'cf'],[.24,'60'],[.55,'26'],[1,'00']])grad.addColorStop(r,color+a)
 g.fillStyle=grad;g.fillRect(0,0,128,128);return el
}
export function effects(){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 const warm=halo('#ffb42e'),lamp=halo('#fff6b4'),red=halo('#ff2115'),blue=halo('#41cfff')
 const rays=Array.from({length:46},(_,i)=>({angle:i*2.39996,p:(i*.763)%1,length:.07+.14*Math.random()}))
 const leaves=Array.from({length:42},()=>({x:(Math.random()-.5)*13,y:Math.random()*6.5,z:Math.random()*31,a:Math.random()*10}))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function draw(camera,items,meters,time,x,y,boost,hit,land,inv,world,board,magnet,beatClock,flash,alertTime){
  const w=canvas.width,h=canvas.height,cx=w*.5,cy=h*(.5+camera.projectionMatrix.elements[5]*.5*Math.tan(camera.rotation.x))
  g.clearRect(0,0,w,h)
  function project(xx,yy,zz){
   pos.set(xx,yy,zz).project(camera)
   pos.x=cx*(pos.x+1);pos.y=(1-pos.y)*h*.5
   return h/(camera.position.z-zz)*camera.projectionMatrix.elements[5]*.5
  }
  function flare(tex,x,y,r){g.drawImage(tex,x-r,y-r,2*r,2*r)}
  const radius=project(x,y+1.53,0)
  const heroX=pos.x,heroY=pos.y
  // Two beats per second, with the first transient 125 ms into the clip.
  const pulse=reduced?0:Math.pow(.5+.5*Math.cos((beatClock-.125)*4*Math.PI),4)
  if(board){
   g.globalCompositeOperation='lighter'
   for(const s of [-1,1]){
    for(let i=0;i<14;i++){
     const d=i/14
     const r=project(x+s*(.26+d*.1),y+.19+.034*Math.sin(time*42+i),.85+d*1.65)
     g.globalAlpha=(.57+.27*pulse)*(1-d)
     flare(blue,pos.x,pos.y,r*(.28-d*.11))
     g.fillStyle='#65faff';g.fillRect(pos.x-r*.028,pos.y,r*.055,r*.075)
    }
   }
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
  }
  finishWeather(g,w,h,time,hit?{...world.weather,rain:world.weather.rain*.42}:world.weather,reduced)
  const {night,rain}=world.weather
  if(rain&&!hit){
   // Ground streaks follow the vanishing point and stop at train roofs.
   g.save();g.globalCompositeOperation='screen'
   const roofs=world.roofs||[]
   const other=world.pursuer
   const span=other?project(other.x,other.y+1.25,other.z):0
   const otherX=pos.x,otherY=pos.y
   function gleam(xx,yy,z,len,width,color,amount){
    if(z>3||z< -38)return
    const scale=project(xx,yy,z),u=pos.x,v=pos.y
    project(xx,yy,z-len)
    // A reflected line can cross a runner even when its first point is clear.
    function overlaps(x,y,r){
     return Math.min(u,pos.x)<x+r*.8&&Math.max(u,pos.x)>x-r*.8&&Math.min(v,pos.y)<y+r*1.5&&Math.max(v,pos.y)>y-r*1.5
    }
    if(overlaps(heroX,heroY,radius)||other&&overlaps(otherX,otherY,span))return
    g.globalAlpha=rain*amount;g.strokeStyle=color;g.lineWidth=Math.max(.75,width*scale)
    g.beginPath();g.moveTo(u,v);g.lineTo(pos.x,pos.y);g.stroke()
   }
   for(let j=0;j<34;j++){
    const z=(meters+j*1.91)%40-37
    for(const side of [-1,1]){
     const xx=side*(world.rail?(.736+2.64*(j%2)):3.33+.2*Math.sin(j))
     if(roofs.some(([x,a,b])=>Math.abs(x-xx)<1.3&&z<a+1&&z>b-2))continue
     gleam(xx,.04,z,1.5+j%4,world.rail?.056:.14,world.rail?'#a7eaff':j%3?'#ffaf68':'#97b9ff',.22+.14*Math.sin(time*4+j))
    }
   }
   for(const [x,a,b] of roofs)for(let z=Math.min(3,a-.5);z>b+2&&z> -32;z-=2.53){
    for(const s of [-1,1])gleam(x+s*.76,2.65,z,2,.117,'#c5f6ff',.3+.18*Math.sin(z+time*5))
    gleam(x+.33,2.65,z,1.6,.33,'#fffaba',.16)
   }
   g.restore()
  }
  if(world.night){
   g.globalAlpha=(.34-.23*night)*world.night;g.fillStyle='#0b0927';g.fillRect(0,0,w,h)
  }
  g.globalCompositeOperation='lighter'
  for(const [xx,yy,zz,size,kind] of world.lights||[]){
   if(zz>2||zz< -55||hit&&zz< -8)continue
   const r=project(xx,yy,zz)
   if(pos.x< -r*size||pos.x>w+r*size)continue
   if(kind==='city'){
    g.globalAlpha=night*.86;flare(warm,pos.x,pos.y,size*r)
    flare(lamp,pos.x,pos.y,.52*r)
    continue
   }
   g.globalAlpha=yy>0?.52+.28*world.weather.night:.78;flare(yy>0?warm:lamp,pos.x,pos.y,size*r)
  }
  if(world.rail&&!world.night){
   g.globalAlpha=.24*(1-world.weather.night)*(1-world.weather.dawn);flare(warm,cx+w*.179,cy-h*.092,h*.53)
  }

  for(const a of items){
   const z=meters-a.d
   if(z>1||z< -42||a.done||!a.m.visible)continue
   if(a.occluded)continue
   const xx=a.m.position.x
   if(a.type==='magnet'||a.type==='sky'){
    const r=project(xx,a.m.position.y,z)
    if(a.type==='sky'){
     g.globalAlpha=.65;flare(warm,pos.x,pos.y,r*2.05)
     g.globalAlpha=.85;g.strokeStyle='#ffec80';g.lineWidth=Math.max(1,r*.06)
     g.beginPath();g.arc(pos.x,pos.y,r*1.25,time*3,time*3+4.8);g.stroke()
    }
    g.globalAlpha=.53+.23*pulse;flare(blue,pos.x,pos.y,r*1.55)
    g.strokeStyle='#b0ffff';g.lineWidth=Math.max(1,r*.04)
    g.beginPath();g.arc(pos.x,pos.y,r*(.86+.13*pulse),0,2*Math.PI);g.stroke()
   }else if(a.type==='coin'||a.type==='aircoin'){
    const r=project(xx,a.m.position.y,z)
    if(Math.abs(heroX-pos.x)<radius*.51&&Math.abs(heroY-pos.y)<radius*1.23)continue
    if(a.magnetic&&magnet){
     const u=pos.x,v=pos.y
     project(a.l*2.64,a.h,z-1.4)
     g.globalAlpha=.48;g.lineWidth=r*.048;g.strokeStyle='#7effff'
     g.beginPath();g.moveTo(u,v);g.lineTo(u*.67+pos.x*.33,v*.67+pos.y*.33);g.stroke()
     pos.x=u;pos.y=v
    }
    g.globalAlpha=.41+.22*pulse+.21*night;flare(warm,pos.x,pos.y,r*.73)
    const glint=Math.pow(.5+.5*Math.sin(a.d+time*6),7)
    if(glint>.04){
     const u=pos.x+r*.195,v=pos.y-r*.253,l=r*.28*glint
     g.globalAlpha=.94;flare(lamp,u,v,r*.22*glint)
     g.fillStyle='#fff8bc';g.fillRect(u-.7,v-l,1.4,l*2);g.fillRect(u-l,v-.7,l*2,1.4)
    }
   }else if(a.type==='jump'||a.type==='slide'){
    g.globalAlpha=.32+.59*pulse+.08*night
    for(const s of [-1,1]){
     const r=project(xx+s*1.03,a.type==='jump'?1.045:2.295,z+.12);flare(warm,pos.x,pos.y,r*.33)
    }
   }else for(const s of [-1,1]){
    const r=project(xx+s*.77,.917,z+2.11);g.globalAlpha=.64;flare(red,pos.x,pos.y,.49*r)
    if(!world.rail&&(a.skin==='suv'||a.skin==='rescue')){
     project(xx+s*.37,a.skin==='rescue'?2.57:2.09,z)
     g.globalAlpha=.52+Math.sin(time*12)*.395*s;flare(s===1?blue:red,pos.x,pos.y,r*.74)
    }
   }
  }
  g.globalCompositeOperation='source-over'
  if(!reduced){
   const zone=Math.floor(meters/288)%3
   if(world.rail&&(boost>.05||magnet))for(const a of leaves){
    const z=(a.z+meters*.86)%31-27
    const r=project(Math.sign(a.x)*(1.9+Math.abs(a.x)*.72),y*.65+(a.y+time*1.21)%6.5,z)
    if(pos.x<0||pos.x>w||pos.y<0||pos.y>h)continue
    g.globalAlpha=Math.min(1,Math.max(0,(1-z)*.3))*Math.max(boost,Math.min(1,magnet))
    g.fillStyle=boost>.1?['#ff3544','#ffffff','#23baff','#ffce40'][Math.floor(a.a)%4]:'#67faff'
    g.save();g.translate(pos.x,pos.y);g.rotate(time*4+a.a)
    g.fillRect(-.035*r,-.076*r,.07*r*Math.cos(a.a+time*7),.153*r);g.restore()
   }
   if(!world.rail)for(const a of leaves){
    const z=(a.z+meters*.96)%31-28
    if(z>0&&Math.abs(a.x)<1.4)continue
    const r=project(a.x+Math.sin(time*1.82+a.a),.23+(a.y+6.5-(time*.78)%6.5)%6.5,z)
    if(pos.x<0||pos.y<0||pos.x>w||pos.y>h)continue
    g.globalAlpha=Math.min(.88,Math.max(0,(1-z)*.22))
    g.fillStyle=zone===2?(a.a<5?'#ffc5dc':'#fff3eb'):zone===1?(a.a<5?'#ff3e44':'#fffaf2'):(a.a<5?'#ffb442':'#ffe79a')
    g.beginPath();g.ellipse(pos.x,pos.y,r*.048,r*(.01+.017*Math.abs(Math.sin(time*6+a.a))),a.a+time*2.4,0,Math.PI*2);g.fill()
   }
   for(const ray of rays){
    const p=(ray.p+meters*.073)%1,dist=.59+.68*p
    const u=cx*1.22*Math.cos(ray.angle),v=h*.72*Math.sin(ray.angle)
    const end=dist+ray.length*(.62+boost)
    g.globalAlpha=Math.sin(p*Math.PI)*(.158+.42*boost+.17*land+.065*pulse)
    g.fillStyle=boost>.25?'#ffecac':'#fffcf5'
    g.beginPath();g.moveTo(cx+dist*u,cy+dist*v);g.lineTo(cx+end*u-v*.004,cy+end*v+u*.004);g.lineTo(cx+end*u,cy+end*v);g.fill()
   }
  }
  if(flash>0){
   g.globalAlpha=flash/.3;g.strokeStyle='#97ffff';g.lineWidth=radius*.055*flash/.3
   g.beginPath();g.arc(heroX,heroY+radius*.36,radius*(1.65-flash*2.7),0,Math.PI*2);g.stroke()
   g.globalAlpha=.62*flash/.3;flare(blue,heroX,heroY,radius*2.1)
  }
  function edge(color,strength){
   g.save();g.globalAlpha=Math.min(1,strength)
   for(const [x,y,u,v] of [[0,0,w*.11,0],[w,0,w*.89,0],[0,0,0,h*.085],[0,h,0,h*.915]]){
    const grad=g.createLinearGradient(x,y,u,v)
    grad.addColorStop(0,color);grad.addColorStop(.31,color+'61');grad.addColorStop(1,color+'00')
    g.fillStyle=grad;g.fillRect(Math.min(x,u),Math.min(y,v),Math.abs(x-u)||w,Math.abs(y-v)||h)
   }
   g.restore()
  }
  if(boost>.001)edge('#ffd547',boost*(.63+pulse*.24))
  if(alertTime>0)edge('#ff2137',alertTime/.46)
  if(inv>1.04||hit>0){
   g.globalAlpha=hit?Math.max(0,.95-hit*2):Math.max(0,inv-1)*1.9
   const wash=g.createRadialGradient(cx,h*.5,h*.26,cx,h*.5,Math.max(cx,h*.63))
   wash.addColorStop(0,'#ffdd4700');wash.addColorStop(1,hit?'#dc1426':'#45ddff')
   g.fillStyle=wash;g.fillRect(0,0,w,h)
  }
  g.globalAlpha=1
 }
 return {canvas,draw,resize(w,h,budget){const r=Math.min(1,Math.sqrt(budget/(w*h)));canvas.width=Math.round(r*w);canvas.height=Math.round(r*h)}}
}
