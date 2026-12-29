import {windows as lightGrid,district} from './lighting.js'
import * as T from 'three'
import {group,box,tube,weld,shadow,star} from './models.js'
const sides=[-1,1],iron='#2c3746',silver='#a6afbb',gold='#ffb627',white='#fff8d9'
function surface(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function trackBed(){
 const tex=surface(512,1024,g=>{
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  rect('#605966',0,0,512,1024)
  for(let i=0;i<32000;i++){
   rect(i%2?'#27212d38':'#ffeff235',Math.random()*512,Math.random()*1024,2+Math.random()*4,3)
  }
  for(let c of [91,256,421]){
   for(let y=0;y<1024;y+=64){
    rect('#33303b',c-70,y+15,140,27)
    rect('#967568',c-70,y+14,140,21)
    rect('#c09b81',c-70,y+14,140,3)
    for(let x of [c-46,c+46]){
     rect('#3e3c4c',x-14,y+13,28,22)
     rect('#b2ad9d',x-11,y+19,4,6);rect('#b2ad9d',x+7,y+19,4,6)
    }
   }
   for(let x of [c-46,c+46]){
    rect('#2c3041',x-7,0,17,1024);rect('#8e8d99',x-6,0,10,1024)
    rect('#cbc6c3',x-4,0,7,1024);rect('#fff4cd',x-4,0,2,1024)
   }
  }
  for(let x of [0,504]){
   rect('#1b2941',x,0,8,1024)
   for(let i=0;i<1024;i+=64)rect('#efb128',x,i,8,39)
  }
  const shade=g.createLinearGradient(0,0,160,1024)
  ;[0,.09,.18,.72,.75,.78,.86,.95,1].forEach((t,i)=>shade.addColorStop(t,i%2?'#1a213651':'#13203500'))
  rect(shade,0,0,512,1024)
 })
 tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,8);return tex
}
function windows(){
 return surface(768,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,200,h)
  ;['#5e9bb9','#b9d3dc','#f0ac74','#495a71','#23354b'].forEach((c,i)=>grad.addColorStop(i/4,c))
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=64){
   g.fillStyle=Math.random()<.1?'#ffc979aa':'rgba(21,45,74,'+Math.random()*.5+')';g.fillRect(x,y,32,64)
   g.fillStyle='#122237';g.fillRect(x,y,2,64);g.fillRect(x,y,32,9)
   g.fillStyle='#c3c9c5';g.fillRect(x+2,y,1,64);g.fillRect(x,y+9,32,1)
  }
 })
}
function sign(text,line,color){
 return surface(512,256,(g,w,h)=>{
  g.fillStyle=color;g.fillRect(0,0,w,h)
  g.strokeStyle='#ffedbd';g.lineWidth=5;g.strokeRect(11,11,w-22,h-22)
  g.fillStyle='#fff7ed';g.textAlign='center'
  g.font='100px Display';g.fillText(text,256,154,448)
  g.font='30px Body';g.fillStyle='#ffe1a0';g.fillText(line,256,209)
 })
}
// A single source of truth for perspective-mapped architecture on CPU and GPU.
function facade(parent,tex,x,z,y,len,height,u=0,slice=1){
 const g=new T.PlaneGeometry(len,height)
 const uv=g.attributes.uv
 for(let i=0;i<4;i++)uv.setX(i,u+slice*uv.getX(i))
 const wall=new T.Mesh(g,new T.MeshBasicMaterial({map:tex}))
 wall.rotation.y=x<0?Math.PI/2:-Math.PI/2
 wall.position.set(x,y,z);parent.add(wall)
 wall.userData={wall:true,len,height,u,slice}
}
function arch(p,z,r,y,depth,w,c){
 for(let i=0;i<16;i++){
  const a=(i+.5)*Math.PI/16
  box(p,c,r*Math.cos(a),r*Math.sin(a)+y,z,w,2*(r+w*.5)*Math.tan(Math.PI/32)+.012,depth).rotation.z=a
 }
}
function block(zone,i,brick,glass,ads){
 const lit=lightGrid()
 const root=group(),p=group(root)
 for(const s of sides){
  const blockSide=(i+(s>0?1:0))%4
  const X=s*6.45
  box(p,'#1f2532',s*4,-1.14,0,.17,2.24,32)
  box(p,'#303542',X,-3.61,0,4.8,.42,32)
  for(let x of [-.94,.94])box(p,silver,X+x,-3.32,0,.13,.17,32)
  for(let k=0;k<24;k++)box(p,'#796658',X,-3.47,k*4/3-15.4,3.44,.21,.23)
  box(p,iron,s*8.58,-2.53,0,.13,.11,32)
  box(p,'#9e8e7e',s*8.58,-2.07,0,.1,.09,32)
  for(let z=-15;z<16;z+=4)box(p,iron,s*8.58,-2.81,z,.123,1.6,.123)
  // Paired avenue pennants and brass finials mark the open-air sections.
  if(zone!==1){
   const x=s*5.98,z=10
   box(p,iron,x,1.6,z,.105,10,.105)
   tube(p,gold,x,6.7,z,.05,.17,.32,6)
   box(p,gold,x-.82*s,6.39,z,1.93,.08,.085)
   box(p,'#152f6d',x-.87*s,5.41,z,1.51,1.85,.055)
   star(p,white,x-.87*s,5.52,z+.033,.54)
   for(let k=0;k<7;k++){
    const h=1.63-.15*Math.abs(3-k)
    box(p,k%2?white:'#df2338',x-s*(.222+k*.216),4.49-h/2,z,.217,h,.06)
   }
  }
  if(zone===0||zone===3){
   box(p,'#494753',s*15,-7.54,0,14,.2,32)
   // A second row closes the view between the foreground blocks.
   facade(root,glass,s*23,0,10,32,38)
   for(let z=-14;z<16;z+=8){
    box(p,'#ffe2b8',s*10.86,-7.42,z,.11,.04,3.5)
    const x=s*(9.85+1.77*((z+14)/8%2))
    box(p,(z>0)===(s===1)?'#ffb717':'#8b9da5',x,-6.91,z,1.62,.91,3.95)
    box(p,'#1a2c41',x,-6.35,z,1.53,.67,2.25)
   }
   const height=zone===0?24+blockSide*2:48+blockSide*4
   const x=s*(14+blockSide*.8),L=i%2?30.5:26.8
   box(p,zone===0?'#704337':'#38516a',x+s*3.6,height*.5-7.7,0,7,height,L)
   facade(root,zone===0?brick:glass,x,0,height*.5-7.7,L,height,zone===0?blockSide*.25:0,zone===0?.25:1)
   for(let row=0;row<10&&row*2.9<height-8;row++){
    for(let j=0;j<11;j++){
     if((j*47+row*29+i*11+s+5)%13<5)lit.pane(x-s*.08,row*2.9,(j-5)*2.46,1.12,1.38,s,(row+j)%3?0xffda89:0x84dbff)
    }
   }
   box(p,'#423d42',x,height-7.65,0,.8,.55,L+.5)
   if(zone===0){
    for(let a of [-1,1])box(p,iron,x+1.85*s,height-6,a*1.5,.17,3,.17)
    tube(p,'#764637',x+1.85*s,height-2.7,0,2.3,2.3,4.6,12)
    tube(p,iron,x+1.85*s,height+.13,0,.1,2.6,1.25,12)
   }
   if(zone===3||i%2){
    box(p,iron,x-s*.42,3.7,1,.67,6.4,12.5)
    facade(root,ads[blockSide],x-s*.8,1,3.7,12,6)
   }
   for(let z of [-12,4]){
    box(p,iron,s*8.8,1.3,z,.16,9.76,.16)
    box(p,iron,s*7.97,6.13,z,1.83,.16,.21)
    box(p,white,s*7.4,6,z,.84,.12,.38)
    box(p,iron,s*8.75,2,z,.75,1.54,.46)
    for(let a of [-1,1])tube(p,a===s?(s>0?'#fb2a15':'#88f9c8'):'#142130',s*8.75,2+.33*a,z+.25,.215,.215,.073,10).rotation.x=Math.PI/2
   }
  }else if(zone===1){
   box(p,'#454252',s*9.78,-.8,0,.55,5.6,32)
   box(p,'#ae8459',s*9.39,1.7,0,.61,.28,32)
   box(p,white,s*8.57,5.47,0,.19,.2,32)
   for(let z=-12;z<16;z+=8){
    box(p,'#977963',s*9.3,-.8,z,.62,5.6,.72)
    box(p,'#ffb236',s*8.98,.31,z,.21,1.99,.28)
   }
   for(let z of [-8,8])facade(root,ads[(blockSide+(z>0?1:0))%4],s*9.42,z,-.19,6,3)
  }else{
   const high=i===0||i===3
   for(let k=0;k<8;k++){
    const t=i*32+k*4
    const y=3+17*Math.pow((t-64)/64,2)
    const next=3+17*Math.pow((t+4-64)/64,2)
    box(p,'#733229',s*8.91,(y+next)/2,14-k*4,.31,.34,Math.hypot(next-y,4)+.13).rotation.x=Math.atan((next-y)/4)
    box(p,iron,s*8.91,(y-3.2)/2,16-k*4,.107,y+3.2,.095)
   }
   if(high){
    const z=i===0?14:-14
    box(p,'#a04a32',s*9.25,7.5,z,2.09,26,2.62)
    box(p,'#663433',s*9.25,7.5,z+1.32,.8,26,.18)
    box(p,gold,s*9.25,21,z,.31,1.21,.31)
   }
  }
 }
 if(zone===1){
  arch(p,0,9.85,1.98,32,.78,'#393545')
  for(let z=-12;z<16;z+=8){
   arch(p,z,9.36,2,.74,.69,'#957c64')
   arch(p,z+.396,9.43,2,.087,.12,'#ffd492')
   box(p,'#342c31',0,10.85,z,.075,1.19,.075)
   for(let k=0;k<12;k++){
    const a=k*Math.PI/6
    box(p,'#ffd380',1.39*Math.sin(a),10.21,z+1.39*Math.cos(a),.764,.118,.146).rotation.y=a
   }
  }
 }else if(zone===2&&(i===0||i===3)){
  const z=i===0?14:-14
  for(let y of [10.6,17.8]){
   box(p,'#a2472e',0,y,z,18,1,2)
   for(let s of sides)box(p,'#933923',s*6.97,y-1.56,z,.89,5.2,1.5).rotation.z=s*.94
  }
 }else if(zone===3&&i%2===1){
  box(p,iron,0,11.7,4,34,3.2,4.5);box(p,'#88a9b4',0,11.7,6.26,32,2.44,.045)
  for(let x=-15;x<=15;x+=2)box(p,iron,x,11.7,6.32,.11,2.46,.1)
  box(p,'#f5c266',0,10.2,6.28,30,.097,.06)
 }
 weld(p);lit.mount(root);district(root);return root
}
function coach(){
 const p=group()
 box(p,'#b9c1c7',0,-1.46,0,3.72,3.27,15.63)
 box(p,'#394254',0,-.532,0,3.6,1.26,15.73)
 box(p,'#afb5be',0,.17,0,3.34,.28,15.6)
 box(p,'#be2520',0,-1.33,7.838,3.73,.129,.07)
 box(p,iron,0,-1.38,7.93,.54,2.61,.115)
 box(p,'#567288',0,-.62,8,.38,.911,.035)
 box(p,'#ffc555',0,-1.26,8,.32,.104,.036)
 for(let s of sides){
  box(p,'#284058',s*.936,-.48,7.886,1.16,.91,.08)
  box(p,'#71869a',s*.936,-.212,7.932,1.13,.312,.048)
  box(p,'#142136',s*1.32,-1.715,7.854,.74,.5,.068)
  box(p,white,s*1.32,-1.71,7.92,.43,.3,.14)
  box(p,'#ffed9c',s*1.47,-.03,7.9,.17,.12,.15)
  box(p,'#1b3254',s*1.868,-1.66,0,.033,.31,15.58)
  box(p,'#b82733',s*1.87,-2,0,.048,.14,15.58)
  for(let j=-7;j<=7;j+=2){
   box(p,'#26364a',s*1.876,-.65,j,.052,1.43,1.65)
   box(p,'#bc9571',s*1.909,-.45,j,.014,.73,1.49)
   box(p,white,s*1.912,-.154,j,.014,.081,1.49)
  }
  for(let j=1;j<=7;j++)box(p,'#66717d',s*.202*j,.317,0,.054,.036,15.5)
 }
 box(p,iron,0,.384,0,1.86,.16,3.6)
 for(let i=-7;i<=7;i++)box(p,silver,0,.463,i*.21,1.61,.036,.091)
 return weld(p)
}
export function freight(col){
 const root=group(),p=group(root);root.userData.freight=true
 box(p,col,0,1.34,0,2.29,2.6,4.1)
 for(let s of sides){
  for(let i=-4;i<=4;i++)box(p,col,1.126*s,1.34,i*.435,.155,2.41,.135)
  for(let y of [.159,2.53])box(p,iron,1.15*s,y,0,.139,.18,4.18)
  box(p,iron,s*1.124,1.34,2.08,.135,2.64,.16)
  box(p,'#eae1be',0,1.32,2.11,.21,2.33,.07).rotation.z=s*.776
  box(p,'#e01913',s*.77,.917,2.156,.43,.19,.09)
 }
 for(let y of [.14,2.53])box(p,iron,0,y,2.12,2.3,.19,.11)
 box(p,iron,0,1.33,2.18,.74,.74,.12).rotation.z=.785
 star(p,gold,0,1.32,2.25,.32)
 weld(p);shadow(root,3.31,5.65);return root
}
export function express(scene){
 const tex=trackBed()
 const road=new T.Mesh(new T.PlaneGeometry(8.192,128),new T.MeshLambertMaterial({map:tex}))
 road.rotation.x=-Math.PI/2;road.position.set(0,0,-55);road.receiveShadow=true;scene.add(road)
 const brick=surface(2048,1024,g=>g.drawImage(document.getElementById('brick'),0,0,2048,1024))
 const glass=windows(),ads=[sign('EMPIRE','MIDTOWN    •    NYC','#ae2118'),sign('UPTOWN','WEST SIDE    /    08','#103247'),sign('LOCAL','BROADWAY   EXPRESS','#185945'),sign('METRO','MANHATTAN   LINE','#224380')]
 const zones=[0,1,2,3].map(z=>Array.from({length:4},(_,i)=>block(z,i,brick,glass,ads)))
 const chunks=Array.from({length:5},()=>group(scene))
 const car=coach(),trains=sides.map(s=>Array.from({length:4},()=>{const p=car.clone();p.position.x=6.34*s;scene.add(p);return p}))
 const walls=[],lights=[]
 scene.userData={road:tex,walls,lights,roofs:[],rail:true,props:[...zones.flat(),car]}
 scene.fog=new T.FogExp2(0xffdcae,.0148)
 return meters=>{
  const base=Math.floor((meters+16)/32)
  scene.userData.meters=meters;tex.offset.y=meters/16%1-9/16
  walls.length=lights.length=0
  const offset=meters%1024
  const night=Math.min(1,Math.max(0,(offset-248)/10),Math.max(0,(510-offset)/11))
  scene.userData.night=night
  scene.fog.color.setHex(0xffdcaf).lerp(new T.Color(0x645062),night)
  chunks.forEach((chunk,i)=>{
   const n=base+i-1,z=meters-n*32,zone=Math.floor(Math.max(0,n)/8)%4
   if(chunk.userData.index!==n){
    chunk.clear();chunk.add(zones[zone][Math.abs(n)%4].clone())
    chunk.userData.index=n
   }
   chunk.position.z=z;chunk.visible=z<30
   if(!chunk.visible)return
   for(const m of chunk.children[0].children){
    if(!m.userData.wall)continue
    const {len,height,u,slice}=m.userData
    const {x,y}=m.position,d=-z-m.position.z
    walls.push({x,top:y+height/2,height,near:d-len/2,len,u,slice,tex:m.material.map})
   }
   if(zone===0||zone===3)for(const s of sides)for(const dz of [-12,4])lights.push([s*7.4,5.94,z+dz,2.4,'city'])
   if(zone===1)for(let t=-12;t<=12;t+=8)lights.push([0,10.17,z+t,2.55])
  })
  trains.forEach((train,k)=>{
   const front=(meters*(k?1.73:1.42)+(k?34:92))%184-98
   train.forEach((p,j)=>{
    p.position.z=front-7.96-j*15.99;p.visible=p.position.z<17&&p.position.z>-86
    if(j===0)for(const s of sides)lights.push([p.position.x+1.32*s,-1.71,front,1.58])
   })
  })
 }
}
