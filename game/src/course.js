import {windows as lightGrid,district} from './lighting.js'
import {asphalt} from './asphalt.js'
import * as T from 'three'
import {group,box,egg,tube,weld,shadow,star} from './models.js'
const white='#fff9e9',stone='#d5c6ad',slate='#465771',metal='#23334b',red='#ed1834',blue='#123b94',pi=Math.PI
function flag(p,x,z,s,h=5.3){
 const f=group(p,x,0,z)
 tube(f,metal,0,h/2,0,.042,.07,h,8);tube(f,metal,0,.35,0,.113,.174,.7,8);egg(f,'#ffcf44',0,h,0,.104,.138,.104,true)
 const cloth=group(f,0,h-.17,0)
 cloth.rotation.y=-s*.36
 for(let i=0;i<13;i++)for(let j=0;j<6;j++){
  const a=j*.343,d=.21*Math.sin(a*3),t=.21*Math.sin((a+.343)*3)
  box(cloth,i<7&&j<3?blue:i%2?white:red,s*(a+.1715),-.052-i*.09,(d+t)/2,Math.hypot(.343,t-d)+.026,.093,.019).rotation.y=-s*Math.atan2(t-d,.343)
 }
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
  const x=.08+j*.187+(i%2)*.055
  box(cloth,white,s*x,-.114-i*.19,.21*Math.sin(x*3)+.056,.072,.075,.018)
 }
}
function lamp(p,x,z){
 tube(p,metal,x,1.97,z,.056,.088,3.94,8)
 tube(p,metal,x,.4,z,.117,.224,.8,8)
 tube(p,metal,x,3.95,z,.195,.07,.24,8)
 egg(p,'#fff8ca',x,4.28,z,.24,.33,.24,true)
 tube(p,metal,x,4.62,z,.04,.281,.19,8)
 egg(p,metal,x,4.746,z,.076,.083,.076,true)
}
function tree(p,x,z,k,pink){
 const t=group(p,x,0,z);t.scale.setScalar(k)
 tube(t,'#7e482e',0,1.49,0,.156,.235,3,8)
 for(let s of [-1,1])tube(t,'#7e482e',s*.37,2.24,0,.075,.17,1.53,7).rotation.z=-s*.61
 for(let i=0;i<9;i++){
 const a=i*2.4,tint=(pink===2?['#ab421d','#ed7825','#ffbc33']:pink?['#bc5383','#ff91a8','#ffccbc']:['#166658','#44814a','#93b136'])[Math.floor(i/3)]
 egg(t,tint,Math.sin(a)*(i===8?0:1),3.36+i*.232,Math.cos(a),1.49,1.41,1.42,true).rotation.y=a
 }
}
function building(p,x,z,s,idx){
 const t=group(p,x,0,z),wall=['#e6c19b','#f6e5cf','#9a5140','#dd9469'][idx],height=[10.6,8.5,14,11][idx]
 box(t,wall,s*4,height/2,0,8,height,15.8)
 for(let j=0;j<3;j++)box(t,j===1?stone:white,s*3.8,height+j*.21,0,8.38+j*.28,.22,16.25)
 box(t,stone,s*4,height+.92,0,5,.97,13)
 for(let i=0;i<7;i++){
 const u=i*2.18-6.54
 for(let y=2;y<height-.55;y+=2.74){
  box(t,white,0,y,u,.2,2.01,1.24)
  box(t,'#213254',-s*.121,y,u,.08,1.76,.993)
  box(t,'#5d849b',-s*.176,y-.314,u,.04,.83,.992)
  box(t,white,-s*.21,y-.912,u,.35,.13,1.39)
 }
 if(idx<2){
 tube(t,white,-s*1.05,3.39,u,.218,.295,6.38,10)
 for(let y of [.5,6.39])box(t,stone,-s*1.05,y,u,.755,.27,.755)}
 }
 box(t,white,0,6.82,0,idx<2?3.38:.54,.614,16.11)
 box(t,stone,0,.22,0,3.26,.44,16)
 if(idx>1){
  for(let i=-1;i<=1;i++){
   for(let j=0;j<7;j++){
    const clr=j%2?white:idx===2?'#b32032':'#147164'
    box(t,clr,-s*.94,3.63,i*5+j*.6-1.8,2.14,.185,.6).rotation.z=s*.32
    box(t,clr,-s*1.94,3.14,i*5+j*.6-1.8,.09,.335,.6)
   }
   box(t,'#213354',0,1.63,i*5,.33,2.85,4.32)
  }
 }
}
// Slatted benches face the path between the park's planting beds.
function bench(p,s){
 const b=group(p,s*6.4,.11,-2)
 for(let i=0;i<4;i++){
  box(b,i%2?'#b66934':'#d58b48',(i-1.5)*.164,.49,0,.15,.072,2.46)
  if(i<3)box(b,'#b96934',s*(.32+i*.023),.72+i*.151,0,.064,.132,2.46).rotation.z=-s*.15
 }
 for(const z of [-.94,.94]){
  box(b,metal,0,.42,z,.78,.097,.084)
  for(const x of [-.249,.249])box(b,metal,x,.21,z,.075,.45,.084)
  box(b,metal,s*.357,.73,z,.068,.82,.075).rotation.z=-s*.15
  box(b,metal,0,.72,z,.68,.073,.075)
  box(b,metal,-s*.26,.587,z,.057,.287,.066)
 }
}
function side(mode,i){
 const p=group(),lit=lightGrid()
 for(let s of [-1,1]){
  box(p,'#d1c5ba',s*5.83,.049,0,3.63,.11,16)
  box(p,'#fffbec',s*4.11,.079,0,.215,.158,16)
  for(let k=-7;k<=7;k+=2)box(p,'#b9a799',s*5.84,.107,k,3.3,.008,.028)
  if(mode!==1){
   box(p,'#78b933',s*14,-.14,0,17,.31,16)
   if(!mode)building(p,s*(10.8+i%2),0,s,(i+(s===1?1:0))%4)
   else{
    bench(p,s)
    box(p,'#ddd1bc',s*12,.18,0,1.64,.43,16)
    for(let t=0;t<4;t++)tree(p,s*(13.7+t*1.41),t*4-7,1.31+t*.05,t%2===1)
   }
   for(let j=0;j<2;j++){
    const autumn=mode===0&&(i+j+(s===1?1:0))%3===0
    if(mode===2||(i+j*2+(s===-1?2:0))%4!==0)tree(p,s*(7.65+.35*j),j*8-6.58,.92+(i%3)*.07-j*.115,mode===2?1:autumn?2:0)
    box(p,'#c7a580',s*6.38,.32,j*8-6,1.89,.53,3.73)
    for(let k=0;k<5;k++)egg(p,k%2?'#34723d':'#548729',s*6.38,.765,j*8-7.49+.75*k,.912,.61,.76,true)
   }
   for(let k=0;k<8;k++)box(p,k%2?'#e9354d':white,s*4.122,.103,k*2-7,.228,.14,1.98)
  }else{
   box(p,stone,s*6.1,.47,0,.48,.91,16)
   box(p,white,s*6.1,.98,0,.66,.18,16)
   box(p,'#34aeda',s*48,-4,0,90,.2,16)
   if(i%3===0){
    box(p,'#bc3925',s*5.9,6,0,1.2,17,1.48)
    box(p,'#e64e30',s*5.9,13,0,1.34,.63,1.63)
    if(s===1)for(let y of [8,11.5]) box(p,'#e95037',0,y,0,11.8,1.01,1.25)
   }
   for(let k=-8;k<8;k+=2){
    const cable=q=>4.8+8.13*Math.pow((Math.abs((i%3)*16-q-24)-24)/24,2)
    const a=cable(k),b=cable(k+2)
    box(p,'#a44032',s*5.96,a/2,k,.086,a,.09)
    box(p,'#f04b28',s*5.96,(a+b)/2,k+1,.24,.24,Math.hypot(2,b-a)+.08).rotation.x=-Math.atan2(b-a,2)
   }
  }
  lamp(p,s*4.54,-3.98)
  if(mode===0){
   const height=[10.6,8.5,14,11][(i+(s===1?1:0))%4]
   for(let j=0;j<7;j++)for(let k=0;2+k*2.74<height-.55;k++){
    if((j*7+k*3+i+s+10)%5<3)lit.pane(s*(10.55+i%2),2+k*2.74,j*2.18-6.54,.88,1.51,s,k%3===1?0xffbb7a:0xffebc0)
   }
  }
  if(mode===0){
   const sign=group(p,s*4.78,0,.68)
   box(sign,'#172948',0,.56,0,.69,1.13,.68)
   box(sign,'#284984',0,.91,0,.76,.43,.76)
   tube(sign,'#244375',0,1.115,0,.378,.378,.772,12).rotation.z=pi/2
   box(sign,'#111829',0,1.14,.374,.51,.089,.051)
   box(sign,'#fffdee',0,.84,.397,.535,.087,.018)
   box(sign,'#e0242c',0,.76,.397,.535,.067,.018)
   for(let q=0;q<3;q++)box(sign,'#152443',(q-1)*.187,.086,0,.063,.18,.43)
  }
  flag(p,s*4.76,3.78,s,5.3+(i%2)*.55)
  for(let z of [-7,-1,6]){
    tube(p,metal,4.48*s,.499,z,.075,.11,.93,8)
    tube(p,'#ffd43a',4.48*s,.829,z,.084,.084,.102,8)
  }
 }
 weld(p)
 // Bake a warm sun-facing gradient and a soft blue contact shade into every block.
 const {position:v,color:c}=p.children[0].geometry.attributes
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
  const occ=1-.39*Math.exp(-Math.max(0,y)*1.7)*(.65+.35*Math.cos((z+6)*.785))
  const brightness=occ*(x<0?.86:1),warm=1+.12*Math.min(1,y/6)
  c.setXYZ(i,c.getX(i)*brightness*warm,c.getY(i)*brightness,c.getZ(i)*(.46+.54*brightness))
 }
 lit.mount(p);district(p);return p
}
export function course(scene,lite){
 scene.fog=new T.FogExp2(0xffdfcd,.0155)
 const tex=asphalt()
 const road=new T.Mesh(new T.PlaneGeometry(8.192,128),new T.MeshLambertMaterial({map:tex}))
 road.rotation.x=-Math.PI/2;road.position.set(0,0,-55);road.receiveShadow=true;scene.add(road)
 const lights=scene.userData.lights=[]
 scene.userData.road=tex
 const sets=[Array.from({length:4},(_,i)=>side(0,i)),Array.from({length:3},(_,i)=>side(1,i)),[side(2,0),side(2,1)]]
 scene.userData.props=sets.flat()
 const chunks=Array.from({length:lite?6:8},()=>group(scene))
 return meters=>{
  lights.length=0
  const segment=Math.floor((meters-0.01)/16)
  scene.userData.meters=meters;tex.offset.y=meters/16%1-9/16
  chunks.forEach((chunk,i)=>{
   const idx=segment+i-1
   if(chunk.userData.index!==idx){
    const zone=Math.max(0,Math.floor(idx/18))%3,options=sets[zone]
    chunk.clear();chunk.add(options[Math.abs(idx)%options.length].clone())
    chunk.userData.index=idx
   }
   chunk.position.z=meters-idx*16
   for(const s of [-1,1])lights.push([s*4.54,4.28,chunk.position.z-3.98,2.1,'city'])
   chunk.children[0].children[0].castShadow=chunk.position.z>-36
  })
 }
}
