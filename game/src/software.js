// Low overhead, Z-buffered Three.js renderer for software-only browsers.
// Project the same animated meshes as WebGL, using vertex lighting and a
// perspective-correct ground scan per row instead of multiple shader passes.
import * as T from 'three'
import {lowDetail} from './detail.js'
export function softwareRenderer(){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d')
 let w,h,frame,pixels,depth,ratio=1,verts=new Float32Array(0),distance=new Float32Array(0)
 let night=0,overlay
 // A bounded cache shared by cloned meshes. Retain the JS path on browsers
 // that block WebAssembly, and for unusually large geometry.
 // Native 1080p captures need a larger depth plane than mobile screens.
 const capacity=Math.max(1000000,Math.min(2073600,innerWidth*innerHeight))
 let wasm,buffer,base,ptr,matrixData,shading
 try{
  const bytes=Uint8Array.from(atob(document.getElementById('raster').textContent),c=>c.charCodeAt(0))
  const api=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
  api.memory.grow(840+Math.ceil((capacity-1000000)/8192))
  buffer=api.memory.buffer
  base=Number(api.__heap_base);matrixData=new Float32Array(buffer,base,28)
  base+=112;ptr=base+capacity*8
  shading=new Float32Array(buffer,ptr,5*128);ptr+=shading.byteLength;wasm=api
 }catch{}
 const frustum=new T.Frustum()
 const info={render:{triangles:0}},memo=new WeakMap()
 const vp=new T.Matrix4(),mat=new T.Matrix4(),norm=new T.Matrix3(),color=new T.Color()
 const get=(g,m)=>{
  if(memo.has(g))return memo.get(g)
  const pos=g.attributes.position,idx=g.index?g.index.array:null,normal=g.attributes.normal,colors=g.attributes.color
  // Index meshes exported as a triangle soup. Identical position/normal/color
  // tuples can share the expensive lighting and projection calculation.
  const ind=idx||new Uint32Array(pos.count),v=new Float32Array(pos.count*9)
  const hash=idx?null:new Map(),col=color.copy(m.color).convertLinearToSRGB()
  let count=0,used=0,panel=0,stop=-1,skip=-1
  const panels=g.panels
  for(let i=0;i<pos.count;i++){
   if(panels){
    // Each non-indexed box has twelve vertices per opposing face pair.
    if(i===panels[panel]){
     stop=i+36;i+=panels[panel+1]*12;skip=i+12;panel+=2
    }
    if(i===skip&&i<stop){i=stop-1;continue}
   }
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i)
   if(colors)color.fromBufferAttribute(colors,i).convertLinearToSRGB()
   const k=(((x*10000|0)*173+(y*10000|0))*317+(z*10000|0))*101+((nx*4013+ny*7919+nz*13001+col.r*113+col.g*59+col.b*17)|0)
   if(!idx){
    const ref=hash.get(k)
    if(ref!==undefined){ind[used++]=ref;continue}
    ind[used++]=count/9;hash.set(k,count/9)
   }
   v[count++]=x;v[count++]=y;v[count++]=z;v[count++]=nx;v[count++]=ny;v[count++]=nz
   v[count++]=255*col.r;v[count++]=255*col.g;v[count++]=255*col.b
  }
  const result={v:v.subarray(0,count),ind:idx||ind.subarray(0,used),colored:!!colors}
  if(wasm&&result.v.length<=64000*9&&ptr+result.v.byteLength+result.ind.length*4<=buffer.byteLength){
   result.vertices=ptr;new Float32Array(buffer,ptr,result.v.length).set(result.v);ptr+=result.v.byteLength
   result.indices=ptr;new Uint32Array(buffer,ptr,result.ind.length).set(result.ind);ptr+=result.ind.length*4
  }
  memo.set(g,result);return result
 }
 function triangle(a,b,c){
  const p=verts
  if((p[a]<0&&p[b]<0&&p[c]<0)||(p[a]>=w&&p[b]>=w&&p[c]>=w)||(p[a+1]<0&&p[b+1]<0&&p[c+1]<0)||(p[a+1]>=h&&p[b+1]>=h&&p[c+1]>=h))return
  const det=(p[b]-p[a])*(p[c+1]-p[a+1])-(p[c]-p[a])*(p[b+1]-p[a+1])
  if(det>-.13)return
  let k
  if(p[b+1]<p[a+1]){k=a;a=b;b=k}
  if(p[c+1]<p[b+1]){k=b;b=c;c=k}
  if(p[b+1]<p[a+1]){k=a;a=b;b=k}
  const x=p[a],y=p[a+1],dy=p[c+1]-y
  const start=Math.max(0,Math.ceil(y)),end=Math.min(h,Math.ceil(p[c+1]))
  if(end<=start)return
  const mid=p[b+1]-y,dx=(p[c]-x)/dy,t=mid/dy,inv=1/(p[b]-x-mid*dx)
  const dz=(p[c+2]-p[a+2])/dy,dr=(p[c+3]-p[a+3])/dy,dg=(p[c+4]-p[a+4])/dy,db=(p[c+5]-p[a+5])/dy
  const zx=(p[b+2]-p[a+2]-mid*dz)*inv,rx=(p[b+3]-p[a+3]-mid*dr)*inv,gx=(p[b+4]-p[a+4]-mid*dg)*inv,bx=(p[b+5]-p[a+5]-mid*db)*inv
  const top=mid>0?(p[b]-x)/mid:0,bot=dy>mid?(p[c]-p[b])/(dy-mid):0
  for(let j=start;j<end;j++){
   const v=j-y,l=x+v*dx,r=v<mid?x+v*top:p[b]+(v-mid)*bot
   const lo=Math.max(0,Math.ceil(Math.min(l,r))),hi=Math.min(w,Math.ceil(Math.max(l,r)))
   let z=p[a+2]+v*dz+(lo-l)*zx,red=p[a+3]+v*dr+(lo-l)*rx,green=p[a+4]+v*dg+(lo-l)*gx,blue=p[a+5]+v*db+(lo-l)*bx
   for(let i=j*w+lo,lim=j*w+hi;i<lim;i++,z+=zx,red+=rx,green+=gx,blue+=bx){
    if(z<=depth[i])continue
    depth[i]=z;pixels[i]=0xff000000|(red|0)|((green|0)<<8)|((blue|0)<<16)
   }
  }
 }
 // Clip the triangles that straddle the camera before rasterization.
 // A point behind the lens cannot be projected as if it were in front.
 const near=.08,polygon=new Int32Array(4)
 function clipTriangle(a,b,c,temp){
  const p=verts
  let count=0
  for(let i=0;i<3;i++){
   const first=i===0?c:i===1?a:b,last=i===0?a:i===1?b:c
   const d0=distance[first],d1=distance[last]
   if((d0>=near)!==(d1>=near)){
    const f=(near-d0)/(d1-d0),u=(1-f)/p[first+2],v=f/p[last+2]
    p[temp]=w*.5+((p[first]-w*.5)*u+(p[last]-w*.5)*v)/near
    p[temp+1]=h*.5+((p[first+1]-h*.5)*u+(p[last+1]-h*.5)*v)/near
    p[temp+2]=1/near
    for(let k=3;k<6;k++)p[temp+k]=p[first+k]*(1-f)+p[last+k]*f
    polygon[count++]=temp;temp+=6
   }
   if(d1>=near)polygon[count++]=last
  }
  for(let i=2;i<count;i++)triangle(polygon[0],polygon[i-1],polygon[i])
 }
 function draw(m){
  const g=m.geometry,material=m.material
  if(m.userData.front&&m.matrixWorld.elements[10]>.459&&m.matrixWorld.elements[14]<6.5)return
  const litWindow=material.userData.lit
  if(litWindow&&!material.visible)return
  if((material.transparent&&!litWindow&&!m.userData.coin&&!m.userData.pursuer)||(material.map&&!m.userData.portrait)||!g.attributes.normal)return
  const mw=m.matrixWorld,dist=-mw.elements[14]
  if(dist>78||dist< -14)return
  if(w*h<210000&&dist>56&&!m.userData.coin&&!material.userData.district)return
  if(!frustum.intersectsObject(m))return
  const lod=w*h<210000&&!m.userData.portrait&&(!m.userData.coin||dist>1.5)&&!m.userData.pursuer
  const cached=get((lod||w*h<210000&&m.userData.portrait)&&lowDetail.get(g)||g,material),{v,ind,colored}=cached
  const col=colored&&!material.userData.district?color.setRGB(1,1,1):color.copy(material.color).convertLinearToSRGB()
  const matrix=mat.multiplyMatrices(vp,mw).elements,n=norm.getNormalMatrix(mw).elements
  if(cached.vertices&&w*h<=capacity){
   matrixData.set(matrix);matrixData.set(n,16);col.toArray(matrixData,25)
   const flags=+colored|(m.userData.coin?2:0)|(m.userData.portrait?4:0)|(litWindow?8:0)|(material.userData.district?16:0)
   const fog=Math.min(.96,Math.max(0,(dist-8)/79))
   wasm.render(cached.vertices,v.length/9,cached.indices,ind.length,matrixData.byteOffset,flags,fog*fog,night)
   info.render.triangles+=ind.length/3
   return
  }
  if(verts.length<v.length+12){
   verts=new Float32Array(v.length+12);distance=new Float32Array(verts.length)
  }
  let clipped=false
  const p=verts,coin=m.userData.coin,portrait=m.userData.portrait
  let fog=Math.min(.96,Math.max(0,(dist-8)/79))
  fog=fog*fog
  const env=material.userData.district
  const red=env?col.r:1,green=env?col.g:1,blue=env?col.b:1
  const lightX=.77*n[0]+.58*n[1]-.24*n[2],lightY=.77*n[3]+.58*n[4]-.24*n[5],lightZ=.77*n[6]+.58*n[7]-.24*n[8]
  for(let i=0,j=0;i<v.length;i+=9,j+=6){
   const x=v[i],y=v[i+1],z=v[i+2],d=matrix[3]*x+matrix[7]*y+matrix[11]*z+matrix[15]
   distance[j]=d
   if(d<near)clipped=true
   const iz=1/Math.max(near,d)
   p[j]=w*.5*(1+(matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12])*iz)
   p[j+1]=h*.5*(1-(matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13])*iz)
   p[j+2]=iz
   if(litWindow){
    p[j+3]=v[i+6]*night;p[j+4]=v[i+7]*night;p[j+5]=v[i+8]*night
    continue
   }
   const a=v[i+3],b=v[i+4],c=v[i+5],ny=n[1]*a+n[4]*b+n[7]*c
   let sun=Math.max(0,a*lightX+b*lightY+c*lightZ),up=ny
   if(!colored){
    const nx=n[0]*a+n[3]*b+n[6]*c,nz=n[2]*a+n[5]*b+n[8]*c,s=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
    sun*=s;up*=s
   }
   const amb=portrait?.91+.04*up:.725+.164*up,lit=coin?.925:amb+(portrait?.16:.45)*sun
   const shine=coin?13:Math.max(0,sun-.48)*55
   const r=colored?v[i+6]:col.r*255,g=colored?v[i+7]:col.g*255,bv=colored?v[i+8]:col.b*255
   p[j+3]=Math.min(255,(r*lit+shine)*red*(1-fog)+(253-208*night)*fog)
   p[j+4]=Math.min(255,(g*(lit+(coin?-.048:.056-.098*sun))+shine*.84)*green*(1-fog)+(217-158*night)*fog)
   p[j+5]=Math.min(255,(bv*(lit+(coin?-.117:.17-.285*sun))+shine*.53+5)*blue*(1-fog)+(199-87*night)*fog)
  }
  for(let i=0;i<ind.length;i+=3){
   const a=ind[i]*6,b=ind[i+1]*6,c=ind[i+2]*6
   if(!clipped||Math.min(distance[a],distance[b],distance[c])>=near)triangle(a,b,c)
   else if(Math.max(distance[a],distance[b],distance[c])>=near)clipTriangle(a,b,c,v.length)
  }
  info.render.triangles+=ind.length/3
 }
 const cache=new WeakMap(),addresses=new WeakMap()
 function upload(src){
  if(!wasm||w*h>capacity)return 0
  if(addresses.has(src))return addresses.get(src)
  if(ptr+src.byteLength>buffer.byteLength)return 0
  const start=ptr
  new Uint32Array(buffer,start,src.length).set(src)
  addresses.set(src,start);ptr+=src.byteLength
  return start
 }
 function sample(tex){
  if(!cache.has(tex)){
   const c=tex.image
   cache.set(tex,new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer))
  }
  return cache.get(tex)
 }
 // Intersect a view ray with a vertical plane of constant X. Reciprocal
 // depth is constant down the whole column, even when the camera pitches.
 function sides(camera,walls){
  const pos=camera.position,angle=-camera.rotation.x,f=h*.5*camera.projectionMatrix.elements[5],co=Math.cos(angle),si=Math.sin(angle)
  for(const a of walls){
   const {x,top,height,near,len,u,slice,tex}=a,far=near+len
   if(far< -3||near>93)continue
   const src=sample(tex),tw=tex.image.width,th=tex.image.height
   if(near>78)continue
   const addr=upload(src)
   if(addr&&si>0){
    wasm.wall(addr,tw,th,x,top,height,near,len,u,slice,pos.x,pos.y,pos.z,f,co,si,night)
    continue
   }
   const maxD=(far+pos.z)*co+(pos.y-top+height)*si,minD=(near+pos.z)*co+(pos.y-top)*si
   const r=(x-pos.x)*f,from=w/2+r/maxD,to=w/2+r/Math.max(.01,minD)
   const lo=Math.max(0,Math.floor(Math.min(from,to))),hi=Math.min(w,Math.ceil(Math.max(from,to)))
   for(let i=lo;i<hi;i++){
    const iz=(i-w/2)/r
    if(iz<=0)continue
    const d=1/iz,dy=d*si/f
    const y0=h/2-f*((top-pos.y)*iz+si)/co
    const step=th*co*d/(f*height)
    const z0=d*co+dy*h/2-pos.z
    const start=Math.max(0,Math.ceil(y0),Math.ceil((z0-far)/dy))
    const end=Math.min(h,Math.ceil(y0+th/step),Math.ceil((z0-near)/dy))
    if(end<=start)continue
    let v=(start-y0)*step,z=z0-start*dy
    const fade=Math.min(.94,Math.max(0,(d-9)/85)),mix=256-244*fade|0
    const dx=tw*slice/len*(x<0?1:-1),u0=tw*u+(x<0?-near:-far)*dx
    for(let j=start,idx=j*w+i;j<end;j++,idx+=w,v+=step,z-=dy){
     if(depth[idx]>=iz)continue
     const px=src[(v|0)*tw+((u0+z*dx)|0)]
     pixels[idx]=0xff000000|(((px&0xff00ff)*mix+(256-mix)*0xb000ff)>>>8&0xff00ff)|(((px&0xff00)*mix+(256-mix)*0xdc00)>>8&0xff00)
     if(night){
      const v=pixels[idx]
      pixels[idx]=0xff000000|((v&255)*(1-.76*night))|((((v>>8)&255)*(1-.66*night))<<8)|((((v>>16)&255)*(1-.41*night))<<16)
     }
     depth[idx]=iz
    }
   }
  }
 }
 function road(camera,scene,shadows){
  const m=scene.userData.road
  const asphalt=sample(m)
  const pos=camera.position,angle=-camera.rotation.x,f=h*.5*camera.projectionMatrix.elements[5],co=Math.cos(angle),si=Math.sin(angle)
  const addr=upload(asphalt)
  if(addr&&shadows.length<=128){
   let k=0
   for(const a of shadows){
    shading[k++]=a.matrixWorld.elements[12];shading[k++]=a.matrixWorld.elements[14]
    shading[k++]=2/a.scale.y;shading[k++]=a.scale.x*.5;shading[k++]=a.userData.cast?58:149
   }
   wasm.ground(addr,pos.x,pos.y,pos.z,f,co,si,scene.userData.meters%16,shading.byteOffset,shadows.length)
   return
  }
  for(let j=Math.max(0,Math.floor(h*.5-f*si/co));j<h;j++){
   const q=(j-h*.5)/f,den=si+q*co
   if(den<=0)continue
   const d=pos.y/den,z=(co-q*si)*d-pos.z
   if(z>108)continue
   const step=d/f,off=pos.x-w*.5*step,base=(Math.floor((scene.userData.meters+z)*64)&1023)*512
   const lo=Math.max(0,Math.ceil((-4.09-off)/step)),hi=Math.min(w,Math.ceil((4.09-off)/step))
   const fog=Math.max(0,Math.min(1,(z-14)/73)),mix=256-145*fog|0
   for(let i=lo;i<hi;i++){
    const u=(off+step*i)*62.5+256
    const px=asphalt[base+(u|0)]
    pixels[j*w+i]=fog>0?(0xff000000|((((px&0xff00ff)*mix+(256-mix)*0xa600f2&0xff00ff00)>>>8)&0xff00ff)|((((px&0xff00)*mix+(256-mix)*0xcb00)>>8)&0xff00)):px
    depth[j*w+i]=1/d
   }
   for(let k=0;k<shadows.length;k++){
    const a=shadows[k],f1=(z+a.matrixWorld.elements[14])*2/a.scale.y,q1=1-f1*f1
    if(q1<=0)continue
    const x=a.matrixWorld.elements[12],r=a.scale.x*.5
    const l=Math.max(lo,Math.ceil((x-r-off)/step)),end=Math.min(hi,(x+r-off)/step)
    for(let i=l;i<end;i++){
     const u=(off+i*step-x)/r,t=q1-u*u
     if(t<=0)continue
     const idx=j*w+i,p=pixels[idx],light=256-(a.userData.cast?58:149)*t*t|0
     pixels[idx]=0xff000000|(((p&0xff00ff)*light>>>8)&0xff00ff)|(((p&0xff00)*light>>8)&0xff00)
    }
   }
  }
 }
 // Project contact shadows onto elevated roofs after the depth pass.
 function roofContact(camera,m){
  const a=m.matrixWorld.elements
  if(a[13]<2.63||m.userData.cast)return
  const pos=camera.position,theta=-camera.rotation.x,f=h*.5*camera.projectionMatrix.elements[5]
  const co=Math.cos(theta),si=Math.sin(theta),dy=pos.y-a[13]+.024
  const distance=pos.z-a[14],center=h*.5+f*(co*dy-si*distance)/(distance*co+dy*si)
  const span=Math.ceil(f*m.scale.y/Math.max(1,distance))
  for(let j=Math.max(0,Math.floor(center-span));j<Math.min(h,center+span);j++){
   const q=(j-h*.5)/f,d=dy/(si+q*co),z=(co-q*si)*d-distance
   const falloff=1-(2*z/m.scale.y)**2
   if(d<=0||falloff<=0)continue
   const x=w*.5+(a[12]-pos.x)*f/d,r=f*m.scale.x/(2*d)
   for(let i=Math.max(0,Math.ceil(x-r));i<Math.min(w,x+r);i++){
    const k=j*w+i,t=falloff-((i-x)/r)**2
    if(t<=0||Math.abs(d*depth[k]-1)>.007)continue
    const c=pixels[k],v=256-160*t*t|0
    pixels[k]=0xff000000|(((c&0xff00ff)*v>>>8)&0xff00ff)|(((c&0xff00)*v>>8)&0xff00)
   }
  }
 }
 // Project the translucent shell after the opaque depth pass. A soft
 // Fresnel rim keeps the runner readable inside the shield.
 const center=new T.Vector3(),edge=new T.Vector3()
 function shield(m,camera){
  center.setFromMatrixPosition(m.matrixWorld)
  edge.copy(center);edge.x+=m.scale.x
  center.project(camera);edge.project(camera)
  const x=(center.x+1)*w*.5,y=(1-center.y)*h*.5
  const rx=Math.abs(edge.x-center.x)*w*.5,ry=rx*m.scale.y/m.scale.x
  if(rx<1||ry<1)return
  ctx.save();ctx.globalAlpha=.15;ctx.translate(x,y);ctx.scale(rx,ry)
  const rim=ctx.createRadialGradient(0,0,.2,0,0,1)
  rim.addColorStop(0,'#6efaff0a');rim.addColorStop(.73,'#36ceff19')
  rim.addColorStop(.96,'#5aeaff51');rim.addColorStop(1,'#cbffffb3')
  ctx.fillStyle=rim;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='#deffffaf';ctx.lineWidth=.024
  ctx.beginPath();ctx.arc(0,0,.91,3.73,4.13);ctx.stroke()
  ctx.restore()
 }
 // Index streamed props at route load, before they enter a timed frame.
 function warm(roots){
  for(const root of roots)root.traverse(m=>{
   if(!m.isMesh||!m.geometry.attributes.normal)return
   if(m.userData.wall){upload(sample(m.material.map));return}
   if(m.material.map||m.material.transparent&&!m.material.userData.lit)return
   get(lowDetail.get(m.geometry)||m.geometry,m.material)
  })
 }
 return {domElement,software:true,info,warm,setPixelRatio(r){ratio=r},
 setSize(x,y){
  domElement.width=w=Math.round(x*ratio);domElement.height=h=Math.round(y*ratio)
  if(wasm&&w*h<=capacity){
   frame=new ImageData(new Uint8ClampedArray(buffer,base,w*h*4),w,h)
   pixels=new Uint32Array(buffer,base,w*h);depth=new Float32Array(buffer,base+capacity*4,w*h)
   wasm.setup(w,h,pixels.byteOffset,depth.byteOffset)
  }else{
   frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)
  }
 },
 render(scene,camera,foreground=false){
  night=scene.userData.weather?.night||0
  scene.updateMatrixWorld();camera.updateMatrixWorld()
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp)
  depth.fill(0);pixels.fill(0);info.render.triangles=0
  const shadows=[]
  let shell
  scene.traverseVisible(m=>{if(m.userData.shield)shell=m
   if(m.isMesh&&m.material.transparent&&m.material.map&&!m.userData.portrait)shadows.push(m)})
  if(scene.userData.road)road(camera,scene,shadows)
  if(scene.userData.walls)sides(camera,scene.userData.walls)
  const actors=[],fade=[],coins=[]
  scene.traverseVisible(m=>{if(m.isMesh){
   if(m.userData.coin&&m.material.transparent)coins.push(m)
   else if(m.userData.pursuer&&m.material.opacity<1)fade.push(m)
   else if(foreground&&m.userData.runner)actors.push(m)
   else draw(m)
  }})
  if(foreground){
   depth.fill(0)
   for(const m of actors)draw(m)
  }
  for(const m of shadows)roofContact(camera,m)
  ctx.putImageData(frame,0,0)
  function composite(meshes,alpha){
   pixels.fill(0)
   for(const m of meshes)draw(m)
   if(!overlay||overlay.width!==w||overlay.height!==h){
    overlay=document.createElement('canvas');overlay.width=w;overlay.height=h
   }
   overlay.getContext('2d').putImageData(frame,0,0)
   ctx.globalAlpha=alpha;ctx.drawImage(overlay,0,0);ctx.globalAlpha=1
  }
  if(fade.length)composite(fade,Math.max(.4,fade[0].material.opacity))
  if(coins.length)composite(coins,.18)
  if(shell)shield(shell,camera)
 }}
}
