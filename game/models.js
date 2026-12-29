import {boards,suits,locker} from './wardrobe.js'
import {lowDetail} from './detail.js'
import {portrait} from './head.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI
const geom=new Map(), mats=new Map()
function geometry(key,make){if(!geom.has(key))geom.set(key,make());return geom.get(key)}
function mesh(p,g,c,x,y,z){
 if(typeof c==='string'&&!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:12,specular:0x121212}))
 const o=new T.Mesh(g,mats.get(c)||c);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o
}
export function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g}
export function box(p,c,x,y,z,w,h,d,r=0){
 const g=r?geometry([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):geometry('box',()=>new T.BoxGeometry())
 const o=mesh(p,g,c,x,y,z);if(!r)o.scale.set(w,h,d);return o
}
export function egg(p,c,x,y,z,w,h,d,rough=false){
 const o=mesh(p,rough?geometry('leaf',()=>new T.DodecahedronGeometry(1,0)):geometry('sphere',()=>new T.SphereGeometry(1,16,12)),c,x,y,z);o.scale.set(w,h,d);return o
}
export function tube(p,c,x,y,z,a,b,h,n=16){
 const s=Math.max(a,b),f=a/s,k=b/s
 const o=mesh(p,geometry('tube'+[f,k,n],()=>new T.CylinderGeometry(f,k,1,n)),c,x,y,z);o.scale.set(s,h,s);return o
}
export function star(p,c,x,y,z,r){
 const g=geometry('star',()=>{const s=new T.Shape();for(let i=0;i<10;i++){let t=i*pi/5,f=i%2?.47:1;s[i?'lineTo':'moveTo'](f*Math.sin(t),f*Math.cos(t))}s.closePath();return new T.ExtrudeGeometry(s,{depth:.065,bevelThickness:.035,bevelSize:.03,bevelSegments:1})})
 const o=mesh(p,g,c,x,y,z);o.scale.setScalar(r);return o
}
const flat=new T.MeshPhongMaterial({vertexColors:true,shininess:9,specular:0x0b0b0b})
// Reuse a low-poly version of rigid props on fill-rate limited phones.
// The full mesh stays available for WebGL and large software canvases.
function simple(g){
 if(g instanceof RoundedBoxGeometry){
  if(!g.boundingBox)g.computeBoundingBox()
  const {x:width,y:height,z:depth}=g.boundingBox.getSize(new T.Vector3())
  return geometry('lowbox'+[width,height,depth],()=>new T.BoxGeometry(width,height,depth))
 }
 if(g.type==='DodecahedronGeometry')return geometry('lowLeaf',()=>new T.IcosahedronGeometry(1))
 if(g.type==='SphereGeometry')return geometry('lowSphere',()=>new T.SphereGeometry(1,6,4))
 if(g.type==='CylinderGeometry'&&g.parameters.radialSegments>6){
  const {radiusTop:a,radiusBottom:b}=g.parameters
  return geometry('lowTube'+[a,b],()=>new T.CylinderGeometry(a,b,1,6))
 }
 if(g.type==='ExtrudeGeometry')return geometry('lowStar',()=>new T.ShapeGeometry(g.parameters.shapes))
 return g
}
export function weld(p){
 // Bake rigid multi-part props into a single draw call, keeping local coordinates.
 p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),parts=[],lite=[]
 p.traverse(o=>{if(!o.isMesh)return
 function bake(source){
 const g=source.index?source.toNonIndexed():source.clone()
 g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
 const rgb=new Float32Array(3*g.attributes.position.count),color=o.material.color
 for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
 g.setAttribute('color',new T.BufferAttribute(rgb,3));g.deleteAttribute('uv');return g
 }
 const primary=bake(o.geometry),small=simple(o.geometry)
 // In the phone mesh, retain the broad faces of thin panels. Their narrow
 // edges are subpixel at gameplay distances. Keep the full mesh untouched.
 if(o.geometry===geom.get('box')){
  const {x,y,z}=o.scale,thin=Math.min(x,y,z)
  if(thin<.12){
   const axis=thin===x?0:thin===y?1:2
   primary.userData.panel=axis
  }
 }
 parts.push(primary)
 if(o.geometry.type!=='TorusGeometry')lite.push(small===o.geometry?primary:bake(small))
 })
 const g=mergeGeometries(parts)
 if(lite.length&&g.attributes.position.count>900){
  const simplified=lite.some((a,i)=>a!==parts[i])?mergeGeometries(lite):g
  const panels=[]
  let start=0
  for(const part of lite){
   const axis=part.userData.panel
   if(axis!==undefined)panels.push(start,axis)
   start+=part.attributes.position.count
  }
  if(panels.length)lowDetail.set(g,{attributes:simplified.attributes,panels})
  else if(simplified!==g)lowDetail.set(g,simplified)
 }
 p.clear();mesh(p,g,flat,0,0,0);return p
}
let shade
export function shadow(p,w,d,x=0,z=0){
 if(!shade){
 const cv=document.createElement('canvas');cv.width=cv.height=64;let ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'#07112ad9');grad.addColorStop(.5,'#07112a80');grad.addColorStop(1,'#07112a00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:.81})}
 const m=mesh(p,geometry('plane',()=>new T.PlaneGeometry(1,1)),shade,x,.024,z);m.rotation.x=-pi/2;m.scale.set(w,d,1);m.castShadow=m.receiveShadow=false;return m
}
const navy='#223655',dark='#131c2f',white='#fffdfa',gold='#ffbc11',red='#ec1934',black='#11182d',brown='#edac7b'
function skateboard(root,design=locker.board){
 const [,paint,accent]=boards[design]
 const p=group(root)
 box(p,'#1c335a',0,0,0,.58,.126,1.73,.064)
 for(const s of [-1,1]){
  box(p,accent,s*.29,-.014,0,.046,.063,1.7)
  box(p,paint,0,.064,s*.943,.578,.13,.403,.06).rotation.x=-s*.32
  box(p,white,0,.121,s*.884,.574,.044,.097).rotation.x=-s*.32
  tube(p,'#8ea4b2',0,-.087,s*.607,.044,.044,.69).rotation.z=pi/2
  for(const a of [-1,1]){
   tube(p,'#0c1632',a*.298,-.102,s*.607,.122,.122,.122).rotation.z=pi/2
   tube(p,accent,a*.364,-.102,s*.607,.078,.078,.018).rotation.z=pi/2
  }
 }
 if(design){
  box(p,paint,0,.072,0,.56,.022,1.69)
  for(let i=-2;i<=2;i++)box(p,accent,0,.092,i*.315,.52,.02,.074).rotation.y=design%2?.37:-.37
  for(const s of [-1,1])box(p,paint,s*.275,-.02,0,.062,.132,1.73)
 }
 star(p,white,0,.113,.673,.116).rotation.x=-pi/2
 return weld(p)
}
export function runner(scene,rival=false,menu=false){
 const navy=rival?'#303339':suits[locker.suit][1],dark=rival?'#1e2027':suits[locker.suit][2]
 const brown=rival?'#a75b33':'#edac7b',red=rival?'#2752a0':'#ec1934'
 const jacketBlue=rival?'#464852':locker.suit?dark:'#324d73'

 const root=group(scene),pivot=group(root),body=group(pivot),jacket=group(body)
 // Profile rings give the jacket a tailored waist and curved shoulders.
 function profile(parent,col,points,n=16){
  const geo=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n)
  return mesh(parent,geo,col,0,0,0)
 }
 profile(jacket,navy,[[.01,-.168],[.368,-.165],[.38,-.11],[.369,.026],[.354,.15],[.351,.25],[.369,.43],[.407,.58],[.394,.642],[.323,.697],[.161,.745],[.01,.72]],28).scale.z=.849
 // Center seam, folds, vents and rolled lapels.
 for(let i=0;i<6;i++){
   const z=[.313,.32,.309,.303,.301,.306,.317]
   box(jacket,'#131e32',0,-.106+i*.093,(z[i]+z[i+1])/2,.005,.097,.006).rotation.x=Math.atan((z[i+1]-z[i])/.093)
 }
 for(let s of [-1,1]){
  egg(jacket,navy,s*.244,.56,0,.192,.151,.233)
  box(jacket,'#101830',s*.176,-.074,.279,.009,.172,.013).rotation.z=-s*.05
  // Lapel base
  box(jacket,'#253857',s*.13,.493,-.288,.122,.458,.054,.012).rotation.z=-s*.43
  box(jacket,'#2d4160',s*.172,.602,-.286,.128,.17,.053,.01).rotation.z=s*.34
  box(jacket,'#121a31',s*.226,.072,-.239,.151,.023,.017).rotation.y=-s*.6
  egg(jacket,'#25344f',s*.136,.179,.274,.107,.012,.008).rotation.set(0,s*.33,s*.17)
  egg(jacket,'#172238',s*.184,.41,.253,.092,.014,.012).rotation.set(0,s*.42,s*.42)
 }
 tube(jacket,white,0,.737,0,.154,.176,.094)
 tube(jacket,brown,0,.805,0,.132,.142,.164)
 // Fitted shirt placket and lapels follow the surface of the suit.
 function cloth(points,color,z){
  const path=new T.Shape(points.map(([x,y])=>new T.Vector2(-x,y)))
  const geo=new T.ShapeGeometry(path).rotateY(Math.PI)
  const v=geo.attributes.position
  for(let i=0;i<v.count;i++){
    const y=v.getY(i),x=v.getX(i)
    v.setY(i,y+Math.max(0,y-.59)*.51);v.setZ(i,v.getZ(i)+Math.max(0,y-.672)*.64+Math.abs(x)**2*.62)
  }
  geo.computeVertexNormals()
  mesh(jacket,geo,color,0,0,z)
 }
 cloth([[-.169,.729],[.169,.729],[.093,.448],[0,.281],[-.093,.448]],white,-.369)
 for(let s of [-1,1]){
   cloth([[.018,.25],[.118,.364],[.264,.562],[.202,.579],[.266,.628],[.16,.718]].map(([x,y])=>[s*x,y]),jacketBlue,-.388)
   cloth([[.008,.712],[.146,.736],[.095,.565]].map(([x,y])=>[s*x,y]),'#dae4ed',-.39)
 }
 cloth([[0,.17],[.055,.233],[.026,.64],[-.026,.64],[-.055,.233]],rival?'#204693':'#d5101c',-.397)
 cloth([[-.052,.678],[0,.7],[.052,.678],[.031,.609],[-.031,.609]],red,-.408)
 egg(jacket,'#efbc53',-.207,.555,-.375,.023,.024,.016)
 egg(jacket,'#101621',0,.095,-.321,.023,.024,.013)
 if(rival){
  for(let i=0;i<4;i++)box(jacket,'#d9e0eb',0,.304+i*.079,-.401,.078,.009,.004).rotation.z=.48
  jacket.scale.set(.88,1.06,.81)
  root.scale.set(.95,1.045,1)
 }
 weld(jacket)
 // The foreground pass keeps the two rigs depth-tested against each other.
 const head=group(body,0,1.012,-.063)
 head.scale.setScalar(rival?.555:.534)
 if(rival){
  head.position.y+=.06
  for(const s of [-1,1]){
   egg(head,'#a25c36',s*.318,-.05,-.002,.093,.145,.06).rotation.z=-s*.22
   egg(head,'#78381f',s*.328,-.043,-.049,.062,.101,.026)
  }
 }
 portrait(head,rival,menu)
 const limbs=[]
 for(let s of [-1,1]){
  const arm=group(body,s*(rival?.35:.395),rival?.609:.579,0),lower=group(arm,0,-.373,0)
  egg(arm,navy,0,-.146,0,.127,.287,.143)
  tube(lower,navy,0,-.107,0,.127,.104,.36)
  for(let j=0;j<3;j++)egg(lower,gold,s*.111,-.232+j*.049,0,.016,.016,.016,true)
  tube(lower,white,0,-.285,0,.105,.1,.07)
  egg(lower,brown,0,-.409,0,.099,.12,.101)
  egg(lower,rival?brown:'#edab76',-s*.083,-.391,-.045,.043,.067,.052)
  for(let i=0;i<4;i++)egg(lower,rival?brown:'#e5a277',-s*.04,-.408-.025*i,-.06,.052,.026,.062,true)
  weld(lower)
  const hip=group(pivot,s*.153,0,0),knee=group(hip,0,-.478,0)
  profile(hip,dark,[[.027,-.562],[.116,-.509],[.13,-.411],[.17,-.085],[.135,.034],[.01,.071]],12).scale.z=1.06
  profile(knee,rival?'#2a2c35':locker.suit?dark:'#1a263c',[[.015,-.432],[.108,-.409],[.114,-.319],[.132,-.138],[.128,-.021],[.09,.063],[.02,.08]],12)
  tube(knee,dark,0,-.368,0,.114,.116,.061)
  const shoe=group()
  box(shoe,rival?'#15151b':'#48231b',0,-.439,-.065,.244,.196,.436,.08)
  box(shoe,'#573021',0,-.538,-.066,.245,.035,.441,.016)
  box(shoe,'#121929',0,-.561,-.066,.243,.038,.44,.016)
  for(let i=0;i<5;i++)box(shoe,'#51474b',0,-.582,-.106-i*.033,.18,.009,.014)
  box(shoe,'#1d1721',0,-.588,.062,.23,.036,.16,.02)
  if(menu){
   weld(knee);weld(shoe)
   shoe.children[0].position.y=.439
   shoe.position.y=-.439
   knee.add(shoe)
  }else{knee.add(shoe);weld(knee)}
  if(rival){arm.scale.x=.88;hip.scale.x=.88}
  limbs.push({s,arm,lower,hip,knee,shoe})
 }
 const bubble=egg(root,new T.MeshBasicMaterial({color:0x67eaff,opacity:.035,transparent:true,depthWrite:false}),0,1.13,0,.8625,1.035,.8625)
 bubble.castShadow=false;bubble.userData.shield=true
 const ring=mesh(root,new T.TorusGeometry(.5925,.01,6,48),new T.MeshBasicMaterial({color:0x74faff,transparent:true,opacity:.18,depthWrite:false}),0,.8,0);ring.rotation.x=pi/2;ring.castShadow=false
 const shade=shadow(root,1.72,1.27)
 const cast=Array.from({length:4},(_,i)=>shadow(root,.79+i*.104,.89,-.148*(i+1),.087*(i+1)))
 for(const m of cast)m.userData.cast=true
 const board=rival?null:skateboard(root),fins=board&&wings(board)
 if(!menu)root.traverse(m=>{
  if(m.isMesh&&!m.material.transparent){m.userData.runner=true;m.layers.set(1)}
 })
 // Menu-only rig. The slightly delayed forearms follow the shoulder accents.
 function dance(t){
  const beat=t*Math.PI*2*1.94, sway=Math.sin(beat/2),turn=Math.sin(beat/4)
  const bounce=.5-.5*Math.cos(beat+.32)
  const shift=.087*sway,hips=1.037-.063*bounce
  board.visible=bubble.visible=ring.visible=false
  for(const m of cast)m.visible=false
  shade.visible=false
  root.rotation.y=Math.PI+.27*turn
  pivot.position.set(shift,hips,0)
  body.rotation.set(-.062+.042*Math.cos(beat),-.156*Math.sin(beat/2-.45),-.086*sway)
  head.scale.setScalar(.754)
  head.position.y=1.096
  head.rotation.set(.052+.064*Math.sin(beat-.4),-.088*turn+.11*Math.sin(beat/2-.8),.04*sway)
  for(const {s,arm,lower,hip,knee,shoe} of limbs){
   const pulse=s*Math.sin(beat/2-.18)
   const lift=.5+.5*Math.sin(beat-.63)
   const high=.5+.5*Math.cos(beat/4)
   arm.rotation.set(.40+.555*pulse+.18*lift,-s*.08,s*(.40+.102*sway*s+.095*high))
   lower.rotation.set(1.61-.21*pulse+.51*lift+.20*high,s*(.18-.13*pulse),-s*.08)
   // Solve the two leg segments for a planted stance and a small heel lift.
   const dx=s*.126-shift,ankle=.167+.048*bounce*Math.max(0,-s*sway)
   const dy=hips-ankle,reach=Math.min(.916,Math.hypot(dx,dy))
   const bend=Math.acos((reach*reach-.478**2-.439**2)/(2*.478*.439))
   const thigh=Math.atan2(.439*Math.sin(bend),.478+.439*Math.cos(bend))
   hip.rotation.set(thigh,0,Math.atan2(dx,dy),'ZXY')
   knee.rotation.x=-bend
   shoe.rotation.set(bend-thigh-(ankle-.167)*3.6,-s*.13,-Math.atan2(dx,dy),'XZY')
  }
 }
 // Settle out of the run and turn the pair toward the camera for the tag.
 function settle(side,t,clock){
  const mix=(a,b)=>a+(b-a)*t
  pivot.position.y=mix(pivot.position.y,1.04+(rival?0:.035*Math.sin(clock*14)))
  pivot.position.z*=1-t;pivot.rotation.z*=1-t;pivot.rotation.y*=1-t
  body.rotation.set(mix(body.rotation.x,-.04),body.rotation.y*(1-t),mix(body.rotation.z,side*(rival?0:.07)))
  root.rotation.y=mix(root.rotation.y,side*(Math.PI+(rival?-.128:.128)))
  head.rotation.y=mix(head.rotation.y,side*(rival?.08:-.24)*Math.sin(4*clock))
  head.rotation.x=mix(head.rotation.x,.045+.076*Math.cos(clock*9))
  if(rival)head.position.set(0,mix(1.072,1.063),mix(-.063,0))
  for(const {s,arm,lower,hip,knee} of limbs){
   arm.rotation.set(mix(arm.rotation.x,.21),0,mix(arm.rotation.z,s*(rival?.16:.75+.14*Math.sin(clock*13))))
   lower.rotation.set(mix(lower.rotation.x,rival?.43:1.18),0,0)
   hip.rotation.x=mix(hip.rotation.x,.24+s*.18)
   knee.rotation.x=mix(knee.rotation.x,-.44)
  }
 }
 // Solve the elbow in body coordinates. The palm stops at the jacket seam.
 function tag(target,side,t){
  const {arm,lower}=limbs.find(l=>l.s===side)
  const shoulder=body.worldToLocal(target.localToWorld(new T.Vector3(-side*.365,.655,-.065)))
  const dir=shoulder.sub(arm.position),distance=Math.max(.05,Math.min(.777,dir.length()))
  dir.normalize()
  const along=(distance*distance+.373**2-.409**2)/(2*distance)
  const elbow=new T.Vector3(0,-1,.35)
  elbow.addScaledVector(dir,-elbow.dot(dir)).normalize().multiplyScalar(Math.sqrt(Math.max(0,.373**2-along**2))).addScaledVector(dir,along)
  const down=new T.Vector3(0,-1,0),wrist=dir.multiplyScalar(distance).sub(elbow).normalize()
  const upper=new T.Quaternion().setFromUnitVectors(down,elbow.normalize())
  arm.quaternion.slerp(upper,t)
  wrist.applyQuaternion(upper.invert())
  lower.quaternion.slerp(new T.Quaternion().setFromUnitVectors(down,wrist),t)
 }
 return {root,body,head,dance,settle,tag,pose(phase,jump,slide,lean,armor,hit,reach=0,riding=false,flight=0,flying=false){
  if(rival)head.position.set(0,1.072,-.063)
  const step=Math.sin(phase),bob=.08*step*step
  pivot.position.set(0,1.02+bob+jump-slide*(.652+bob),-slide*.24)
  body.rotation.x=-.223-.104*jump+slide*1.32;body.rotation.y=step*.216*(1-slide)
  body.rotation.z=-.045*step-.21*slide
  pivot.rotation.z=-lean*.19+hit*1.45;pivot.rotation.y=-lean*.27
  head.rotation.x=.13-.07*Math.cos(phase*2)-slide*1.1;head.rotation.y=-step*.08
  if(rival)body.rotation.x-=.095*(1-slide)+.1*reach
  const air=Math.min(1,jump*2.6)
  for(const {s,arm,lower,hip,knee} of limbs){
    hip.rotation.z=arm.rotation.y=0
    const f=step*s
    arm.rotation.x=(1-slide)*((1-air)*(-f*.94-.32)+air*(-s*.81-.41))-slide*(s>0?2.29:1.15)
    arm.rotation.z=s*(.155+air*.83+slide*(s>0?.12:1.58))
    lower.rotation.x=(1-slide)*(1.48+f*.195-air*.93)+slide*.17
    if(rival&&s===-1){
     arm.rotation.x+=(1.62-arm.rotation.x)*reach
     arm.rotation.z+=.35*reach
     lower.rotation.x+=(.12-lower.rotation.x)*reach
    }
    hip.rotation.x=slide*1.7+(1-slide)*((1-air)*(.438+f*1.02)+air*(.66+s*.85))
    knee.rotation.x=-(1-slide)*((1-air)*(.847+.795*s*Math.cos(phase))+air*1.21)-.11
  }
  if(board){
   board.visible=riding;fins.visible=flying
   if(riding){
    const flip=T.MathUtils.smoothstep(1-flight,.12,.78)
    const tilt=Math.sin(pi*flip)
    board.position.set(0,.234+jump-.13*tilt,0)
    board.rotation.set(.19*tilt,-lean*.36,2*pi*flip-.145*lean)
    pivot.position.y+=.235+.135*tilt
    if(slide<.2){
     pivot.position.y=1.255+jump-.042*step+.113*tilt
     pivot.rotation.y=1.23-lean*.29
     body.rotation.y=-.73+lean*.15
     body.rotation.x=-.205-.184*tilt
     head.rotation.y=-.47
     for(const {s,arm,lower,hip,knee} of limbs){
      arm.rotation.set(-s*.56-.07,s*.18,s*(.71+.17*step+.45*tilt))
      lower.rotation.x=.36
      hip.rotation.set(.36+.18*tilt,0,s*.22)
      knee.rotation.x=-.72-.29*tilt
     }
    }
   }
  }
  bubble.visible=ring.visible=armor;ring.position.y=pivot.position.y+.042
  bubble.position.y=1.2+jump-slide*.54+(riding?.23:0)
  bubble.scale.y=.75*(1.37-.51*slide)
  for(let i=0;i<cast.length;i++){
   cast[i].position.x=(-.148*(i+1)-jump*.66)*(1-slide*.66)
   cast[i].visible=jump<.4&&i<5-slide*3
  }
  shade.scale.set(1.72-jump*.36,1.33-jump*.23,1)
 }}
}
export function token(){
 const p=group(),coin=group(p)
 tube(coin,'#f79804',0,0,0,.36,.36,.105,16).rotation.x=pi/2
 for(let s of [-1,1]){
  tube(coin,'#ffca0c',0,0,s*.056,.319,.319,.032,16).rotation.x=pi/2
  mesh(coin,new T.TorusGeometry(.329,.028,4,16),'#ffe457',0,0,s*.064)
  star(coin,'#fff28a',0,0,s*.092,.253).rotation.y=s===1?0:pi
 }
 weld(coin);coin.children[0].material=new T.MeshPhongMaterial({vertexColors:true,emissive:0x813900,specular:0xffce5b,shininess:30})
 coin.children[0].userData.coin=true;coin.children[0].castShadow=false;return p
}
export function hurdle(high){
 const p=group(),g=group(p),h=high?1.93:.68
 for(let s of [-1,1]){
  box(g,black,s*1.03,h*.5,0,.117,h,.16)
  box(g,black,s*1.03,.088,0,.35,.175,.68)
  box(g,'#ffc328',s*1.03,h+.36,0,.19,.2,.2,.04)
 }
 box(g,black,0,h,0,2.45,.72,.25,.056)
 box(g,high?'#124faf':'#fafafa',0,h,.14,2.34,.58,.047)
 for(let i=-3;i<=3;i++){
  if(high){
   if(i%2===0){
    for(let s of [-1,1])box(g,white,i*.304+s*.08,h-.058,.17,.085,.275,.022).rotation.z=-s*.79
    box(g,white,i*.304,h+.048,.17,.093,.287,.022)
   }
  }else box(g,'#f9322a',i*.316,h,.17,.166,.592,.035).rotation.z=-.38
 }
 if(!high)box(g,'#ff6321',0,.23,0,2.14,.12,.11)
 weld(g);shadow(p,3,1.4);return p
}
export function car(c,variant){
 const p=group(),g=group(p)
 box(g,c,0,.697,0,2.11,.83,4.15,.18)
 box(g,c,0,1.354,-.17,1.97,1.03,3.04,.28)
 box(g,'#142944',0,1.393,-.115,2,.66,3.08,.213)
 box(g,'#345072',0,1.565,1.423,1.72,.132,.018)
 for(let j=0;j<6;j++)box(g,'#40516a',0,1.2+.062*j,1.433,1.767,.008,.012)
 box(g,'#c51a24',0,1.711,1.442,.48,.061,.052)
 box(g,'#101f32',0,.362,2.021,1.82,.12,.137)
 box(g,'#dde4ed',0,.93,2.079,1.12,.042,.017)
 box(g,'#191d28',0,.873,2.089,.216,.124,.025,.013)
 star(g,'#ffce58',0,.874,2.114,.052)
 box(g,c,0,1.79,-.17,1.94,.2,2.89,.09)
 box(g,'#8797ab',0,.443,2.04,2.1,.22,.175,.055)
 box(g,white,0,.66,2.084,.52,.209,.04)
 box(g,'#153676',0,.724,2.106,.51,.065,.03)
 for(let s of [-1,1]){
  box(g,'#f61224',s*.77,.918,2.04,.456,.221,.125,.05)
  box(g,'#ff8570',s*.77,.957,2.104,.346,.067,.018)
  box(g,c,s*1.054,1.24,-1.43,.26,.156,.218,.056)
  box(g,c,s*.985,1.4,-.39,.053,.678,.14)
  box(g,'#1b2230',s*1.061,1.01,.1,.023,.087,3.57)
  box(g,'#ebc2a2',s*1.062,1.064,.1,.023,.024,3.57)
  for(let j=0;j<2;j++)box(g,'#c2d1df',s*1.057,1.133,j*1.41-.656,.04,.041,.25)
  tube(g,black,s*.738,.273,2.048,.098,.098,.194).rotation.x=pi/2
  for(let t of [-1,1]){
   tube(g,'#14192c',s*.956,.406,t*1.327,.415,.415,.315,16).rotation.z=pi/2
   tube(g,'#b0c0cf',s*1.12,.406,t*1.327,.226,.226,.035,12).rotation.z=pi/2
  }
 }
 if(variant==='sport'){
  // Twin racing stripes, trunk spoiler and a low fastback silhouette.
  for(const side of [-1,1]){
   box(g,'#101629',side*.63,1.35,1.82,.075,.53,.16)
   box(g,'#fff2cf',side*.18,1.9,-.16,.19,.04,2.68)
   box(g,'#fff2cf',side*.18,.93,2.11,.19,.3,.018)
  }
  box(g,'#171d36',0,1.62,1.81,2.27,.1,.47,.04)
  g.scale.y=.83
 }else if(variant==='van'||variant==='rescue'){
  const rescue=variant==='rescue',accent=rescue?'#ec2940':'#145288'
  box(g,c,0,1.61,.42,2.13,1.73,3.34,.12)
  for(const side of [-1,1]){
   box(g,'#122b47',side*.47,1.78,2.101,.83,.74,.034,.015)
   box(g,accent,side*1.074,1.19,.45,.033,.32,3.23)
   box(g,'#ffd896',side*.84,2.3,2.073,.24,.083,.054)
   box(g,'#fffce8',side*.37,2.04,2.124,.56,.036,.018)
  }
  box(g,accent,0,1.207,2.12,2.04,.22,.051)
  if(rescue){
   for(const side of [-1,1])box(g,side===1?'#248dff':'#fd1849',side*.41,2.55,.28,.77,.17,.5,.06)
   for(let j=0;j<3;j++)box(g,'#68c4fa',0,1.78,2.159,.187,.84,.02).rotation.z=j*Math.PI/3
  }else{
   star(g,'#ffdd41',0,1.79,2.16,.285)
   box(g,'#162941',0,2.5,.22,1.84,.1,2.53)
   for(let j=-1;j<=1;j++)box(g,'#f38c35',j*.558,2.71,.35,.52,.39,1.4,.04)
  }
 }else if(c==='#ffc002'){
  box(g,'#ffcb13',0,1.994,0,.79,.24,.42,.06)
  for(let i=0;i<15;i++)box(g,black,(i-7)*.089,1.003+.067*(i%2),2.082,.089,.067,.016)
 }
 else {box(g,black,0,1.925,0,1.32,.096,.38);for(let s of [-1,1])box(g,s>0?'#037dff':'#ff1635',s*.35,2.035,0,.625,.185,.32,.06)}
 weld(g);shadow(p,3.75,6.15);return p
}

// Enamel horseshoe with bright metal tips, baked once for each renderer.
export function magnetModel(){
 const p=group(),body=group(p)
 for(let i=0;i<12;i++){
  const a=(i+.5)*pi/12
  box(body,'#e91133',.43*Math.cos(a),-.07-.43*Math.sin(a),0,.32,.16,.32).rotation.z=-a
 }
 for(const s of [-1,1]){
  box(body,'#fa1936',s*.43,.11,0,.318,.39,.32)
  box(body,'#f9ffff',s*.43,.46,0,.324,.32,.333,.028)
  box(body,'#83efff',s*.43,.34,0,.338,.066,.343)
  box(body,'#ff8762',s*.49,.12,.162,.052,.31,.012)
 }
 star(body,'#ffdf63',0,-.49,.172,.152)
 body.rotation.z=-.41
 return weld(p)
}

// Articulated luminous fins fold out when the Skyboard takes off.
export function wings(parent){
 const g=group(parent)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const len=1.05-i*.22
   box(g,['#ffd532','#fff4ae','#5df5ff'][i],s*(.27+len/2),.05*i,i*.22-.25,len,.082,.225,.038).rotation.y=-s*.32
  }
  tube(g,'#c8fcff',s*.36,0,.49,.109,.086,.42).rotation.x=pi/2
 }
 return weld(g)
}
export function skyPickup(){
 const p=group(),b=skateboard(p,0)
 b.rotation.x=1.27;b.rotation.z=.35
 b.scale.setScalar(.76)
 const w=wings(p);w.rotation.x=1.34;w.scale.setScalar(.8)
 star(p,gold,0,.14,.42,.34)
 return p
}
export function newObstacle(high){
 const g=group(),p=group(g)
 if(high){
  for(const s of [-1,1]){
   box(p,'#143655',s*1.08,1.2,0,.14,2.4,.33)
   for(let j=0;j<3;j++)box(p,'#ffd23d',s*1.08,.3+j*.36,.18,.14,.14,.03)
  }
  box(p,'#17243a',0,2.04,0,2.46,.99,.61,.09)
  box(p,'#037ade',0,2.04,.32,2.25,.84,.05)
  for(let i=-1;i<=1;i++)for(const s of [-1,1])for(const y of [2,2.28])
   box(p,'#f1ffff',i*.67+s*.117,y,.36,.33,.093,.04).rotation.z=s*.76
 }else{
  for(const s of [-1,1]){
   tube(p,'#34384e',s*.99,.48,0,.115,.16,.96,8)
   egg(p,'#ffca13',s*.99,1,0,.144,.144,.144,true)
  }
  for(let i=0;i<3;i++)box(p,'#ff3522',0,.3+.26*i,0,2,.13,.17)
  box(p,'#4f1423',0,.56,.12,.76,.8,.08).rotation.z=.785
  for(const s of [-1,1])box(p,'#ffef76',s*.13,.62,.2,.45,.115,.05).rotation.z=-s*.78
 }
 weld(p);shadow(g,3,1.22);return g
}
