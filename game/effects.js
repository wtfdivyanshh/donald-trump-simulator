// Camera-space effects are composited once, on top of either renderer.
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
 function draw(camera,items,meters,time,x,y,boost,hit,land,inv,world,board){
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
  if(board){
   g.globalCompositeOperation='lighter'
   for(const s of [-1,1]){
    for(let i=0;i<14;i++){
     const d=i/14
     const r=project(x+s*(.26+d*.1),y+.19+.034*Math.sin(time*42+i),.85+d*1.65)
     g.globalAlpha=.63*(1-d)
     flare(blue,pos.x,pos.y,r*(.28-d*.11))
     g.fillStyle='#65faff';g.fillRect(pos.x-r*.028,pos.y,r*.055,r*.075)
    }
   }
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
  }
  if(world.night){
   g.globalAlpha=.34*world.night;g.fillStyle='#0b0927';g.fillRect(0,0,w,h)
  }
  g.globalCompositeOperation='lighter'
  for(const [xx,yy,zz,size] of world.lights||[]){
   if(zz>2||zz< -55)continue
   const r=project(xx,yy,zz)
   if(pos.x< -r*size||pos.x>w+r*size)continue
   g.globalAlpha=yy>0?.52:.78;flare(yy>0?warm:lamp,pos.x,pos.y,size*r)
  }
  if(world.rail&&!world.night){
   g.globalAlpha=.24;flare(warm,cx+w*.179,cy-h*.092,h*.53)
  }

  for(const a of items){
   const z=meters-a.d
   if(z>1||z< -42||a.done||!a.m.visible)continue
   const xx=a.m.position.x
   if(a.type==='coin'){
    const r=project(xx,a.m.position.y,z)
    if(Math.abs(heroX-pos.x)<radius*.51&&Math.abs(heroY-pos.y)<radius*1.23)continue
    g.globalAlpha=.47;flare(warm,pos.x,pos.y,r*.73)
    const glint=Math.pow(.5+.5*Math.sin(a.d+time*6),7)
    if(glint>.04){
     const u=pos.x+r*.195,v=pos.y-r*.253,l=r*.28*glint
     g.globalAlpha=.94;flare(lamp,u,v,r*.22*glint)
     g.fillStyle='#fff8bc';g.fillRect(u-.7,v-l,1.4,l*2);g.fillRect(u-l,v-.7,l*2,1.4)
    }
   }else if(a.type==='jump'||a.type==='slide'){
    g.globalAlpha=.46+.45*Math.sin(time*9)
    for(const s of [-1,1]){
     const r=project(xx+s*1.03,a.type==='jump'?1.045:2.295,z+.12);flare(warm,pos.x,pos.y,r*.33)
    }
   }else for(const s of [-1,1]){
    const r=project(xx+s*.77,.917,z+2.11);g.globalAlpha=.64;flare(red,pos.x,pos.y,.49*r)
    if(!world.rail&&a.type==='suv'){
     project(xx+s*.37,2.09,z)
     g.globalAlpha=.52+Math.sin(time*12)*.395*s;flare(s===1?blue:red,pos.x,pos.y,r*.74)
    }
   }
  }
  g.globalCompositeOperation='source-over'
  if(!reduced){
   const zone=Math.floor(meters/288)%3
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
    g.globalAlpha=Math.sin(p*Math.PI)*(.123+.41*boost+.17*land)
    g.fillStyle=boost>.25?'#ffecac':'#fffcf5'
    g.beginPath();g.moveTo(cx+dist*u,cy+dist*v);g.lineTo(cx+end*u-v*.004,cy+end*v+u*.004);g.lineTo(cx+end*u,cy+end*v);g.fill()
   }
  }
  if(boost>0||inv>1.04||hit>0){
   g.globalAlpha=hit?Math.max(0,.95-hit*2):Math.max(boost*.72,Math.max(0,inv-1)*1.9)
   const wash=g.createRadialGradient(cx,h*.5,h*.26,cx,h*.5,Math.max(cx,h*.63))
   wash.addColorStop(0,'#ffdd4700');wash.addColorStop(1,hit?'#dc1426':boost?'#ffb71699':'#45ddff')
   g.fillStyle=wash;g.fillRect(0,0,w,h)
  }
  g.globalAlpha=1
 }
 return {canvas,draw,resize(w,h){const r=Math.min(1,Math.sqrt(840000/(w*h)));canvas.width=Math.round(r*w);canvas.height=Math.round(r*h)}}
}
