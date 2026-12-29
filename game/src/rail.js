import {windows as lightGrid} from './lighting.js'
import {box,group,tube,weld,star,shadow} from './models.js'
import {MathUtils} from 'three'
const deck=2.62,ramp=12,car=18,span=2.64
const night='#162039',steel='#a9bacb',cream='#fff5da',red='#df2439',sides=[-1,1]

// The front bumper is at +9. Share geometry for every car in the endless stream.
function coach(color,top,trim=0){
 const p=group(),g=group(p)
 box(g,night,0,.33,0,2.16,.55,17.75)
 box(g,color,0,1.43,0,2.43,2.18,17.89,.18)
 box(g,top,0,2.45,0,2.36,.34,17.79,.16)
 for(let j=-3;j<=3;j++)box(g,steel,j*.225,2.618,0,.034,.014,17.15)
 for(let z of [-8.6,0,8.6])box(g,night,0,2.615,z,2.02,.023,.074)
 for(const s of sides){
  box(g,cream,s*.987,2.611,0,.061,.024,17.36)
  box(g,cream,s*1.214,1.08,0,.024,.109,17.51)
  box(g,night,s*1.209,1.8,0,.026,.94,17.6)
  for(let k=-5;k<=5;k++){
   const z=k*1.53
   if(Math.abs(k)===4){
    box(g,steel,s*1.228,1.39,z,.036,1.96,1.29)
    for(let a of sides)box(g,night,s*1.252,1.81,z+a*.3,.026,.73,.45)
    box(g,night,s*1.25,1.36,z,.02,1.86,.04)
   }else{
    box(g,'#396381',s*1.232,1.8,z,.02,.73,1.33)
    box(g,'#87c4d9',s*1.247,2.035,z,.013,.162,1.33)
   }
  }
 }
 box(g,night,0,1.858,8.929,2.28,1.191,.132,.062)
 box(g,cream,0,1.083,8.946,2.17,.105,.032)
 box(g,night,0,.415,8.88,2.28,.252,.24)
 box(g,steel,0,.362,9.035,.47,.21,.119)
 box(g,'#ffbf37',0,2.29,9.009,.954,.12,.032)
 star(g,cream,0,.82,8.98,.186)
 for(const s of sides){
  box(g,'#37587c',s*.53,1.767,9.009,.937,.76,.03)
  box(g,'#8cc6dc',s*.53,2.048,9.027,.93,.184,.017)
  box(g,night,s*.54,1.517,9.028,.566,.037,.027).rotation.z=.16
  tube(g,night,s*.807,.81,8.941,.238,.238,.095,12).rotation.x=Math.PI/2
  tube(g,'#fff5ab',s*.807,.81,9,.17,.17,.062,12).rotation.x=Math.PI/2
  box(g,red,s*.871,2.29,9.01,.25,.097,.033)
 }
 if(trim){
  const stripe=['', '#ffbb19','#42fff2','#fff2b1'][trim]
  for(const s of sides){
   box(g,stripe,s*1.23,.91,0,.045,.17,17.64)
   if(trim===1)for(let i=0;i<4;i++)box(g,night,s*.71,.56+i*.12,9.065,.76,.063,.05)
   if(trim===2)for(let i=0;i<2;i++)box(g,stripe,s*.51,.61+i*.24,9.075,1.04,.1,.064).rotation.z=s*.36
   if(trim===3)for(let i=-2;i<=2;i++)star(g,cream,s*1.258,.63,i*3.35,.275).rotation.y=s*Math.PI/2
   if(trim===3)star(g,stripe,s*.65,2.3,9.08,.16)
  }
  box(g,stripe,0,2.49,8.984,2.12,.082,.14)
 }
 weld(g);shadow(p,3.5,22)
 const glow=lightGrid()
 for(const s of sides){
  glow.pane(.53*s,1.825,9.052,.84,.48,0,0xffde92)
  for(let j=-5;j<=5;j++)if(Math.abs(j)!==4)glow.pane(1.258*s,1.799,j*1.53,1.18,.63,s,j%3===0?0xa7eeff:0xffd589)
 }
 glow.mount(p);return p
}
function incline(){
 const p=group(),g=group(p,0,deck/2,-ramp/2),len=Math.hypot(deck,ramp)
 g.rotation.x=Math.atan2(deck,ramp)
 box(g,'#085a72',0,-.165,0,2.4,.33,len)
 for(let i=0;i<10;i++)box(g,'#279eab',0,.002,(-4.5+i)*len/10,2.14,.022,len/10-.061)
 for(const s of sides){
  box(g,'#ffbe26',s*1.105,.026,0,.107,.045,len)
  for(const z of [-3.85,0,3.85]){
   box(g,night,s*.39,.02,z+.12,.98,.029,.43).rotation.y=-s*.58
   box(g,cream,s*.39,.042,z,.98,.029,.29).rotation.y=-s*.58
  }
 }
 return weld(p)
}

export function railway(scene,add,cue){
 const models=[coach('#be2435','#e6494a'),coach('#184e92','#628ab9'),coach('#168483','#5ac4c0'),coach('#f59112','#243348',1),coach('#5d37bd','#a685ff',2),coach('#1c2c48','#c43e52',3)],slope=incline()
 let trains=[],sections=[],id=0,lastHorn=-Infinity
 function reset(){
  for(const t of trains)scene.remove(t.root)
  sections=[];trains=[];id=0;lastHorn=-Infinity
 }
 function train(l,d,n,drive=0,access=false,color=0,from=l){
  const root=group(scene,l*span)
  if(access)root.add(slope.clone())
  const start=access?ramp:0
  for(let i=0;i<n;i++){
   const body=models[color].clone()
   body.position.z=-start-(i+.5)*car;root.add(body)
  }
  const t={l,from,d,drive,root,start,length:start+n*car}
  trains.push(t)
  return t
 }
 function section(d){
  // Overlapping roofs allow a lateral crossing instead of jumping the gap.
  const l=id===0?0:Math.floor(Math.random()*3)-1
  const neighbor=l===0?(Math.random()<.5?-1:1):0,other=-l-neighbor
  const gap=id%3===1?0:6
  const first=d+ramp+car,second=first+gap,end=second+car*2
  train(l,d,1,0,true,2)
  train(l,second,2,0,false,[0,1,3,4,5][id%5])
  train(neighbor,d+(id%2?6:12),3,0,id%2===1,1)
  train(other,d+13,2,.62,false,3+id%3)
  if(id%2===0)train(other,d+49,1,.46,false,1)
  const center=first+gap/2
  for(let a=d-10;a<end;a+=2.58){
   const base=deck*MathUtils.clamp((a-d)/ramp,0,1)
   const arc=gap?1.8*Math.max(0,1-((a-center)/10.2)**2):0
   add('coin',l,a,base+.96+arc)
  }
  for(let a=d+21;a<end-9;a+=3.2)add('coin',neighbor,a,deck+.96)
  sections.push({d,end,l,neighbor,center,gap});id++
  return end
 }
 let warning=''
 function reserve(l,d){
  for(const t of trains)if(t.l===l&&t.d<=d+20&&t.d+t.length/(1+t.drive)>=d-10){
   scene.remove(t.root);t.done=true
  }
  trains=trains.filter(t=>!t.done)
 }
 // Protect the exit lane by leaving space in the course. Never turn
 // off collision checks or remove a ramp supporting the runner.
 function runway(l,start,end){
  trains=trains.filter(t=>{
   if(t.start||t.l!==l&&t.from!==l||t.d<start||t.d>end)return true
   scene.remove(t.root);return false
  })
 }
 function advance(m,x,y,impact){
  warning=''
  sections=sections.filter(s=>m<s.end)
  let floor=0
  for(const t of trains){
   const z=(m-t.d)*(1+t.drive)
   if(t.from!==t.l){
    const gap=t.d-m
    const u=MathUtils.smoothstep(gap,5,36)
    t.root.position.x=span*(t.l+(t.from-t.l)*u)
    t.root.rotation.y=(t.from-t.l)*.083*Math.sin(Math.PI*u)
    if(gap>0&&gap<62){
     warning='TRAIN '+(t.from<t.l?'→ ':'← ')+['LEFT','CENTER','RIGHT'][t.l+1]
     if(!t.warned){t.warned=true;cue('horn');lastHorn=m;t.horn=true}
    }
   }
   t.root.position.z=z;t.root.visible=z> -100
   if(z>t.length+12){scene.remove(t.root);t.done=true;continue}
   if(t.drive){
    if(!t.horn&&z> -34){
     if(m-lastHorn>18){cue('horn');lastHorn=m}
     t.horn=true
    }
    if(!t.pass&&z>=0){
     if(Math.abs(t.l*span-x)>span/2||y>=deck-.19)cue('pass')
     t.pass=true
    }
   }
   if(z<0||z>t.length)continue
   // The first longitudinal crossing is a nose hit. Entering the lane
   // later alongside a car is a side contact, even on a moving consist.
   const contact=t.pastFront?'side':'front'
   t.pastFront=true
   if(Math.abs(t.root.position.x-x)>=span/2)continue
   const h=t.start?deck*Math.min(1,z/t.start):deck
   if(y>=h-(t.start&&z<t.start+1?.19:.055))floor=Math.max(floor,h)
   else{
    const result=impact('train',contact,t.l)
    if(result==='caught')break
    if(result!=='bounce'){scene.remove(t.root);t.done=true}
   }
  }
  trains=trains.filter(t=>!t.done)
  return floor
 }
 function lights(list,roofs){
  roofs.length=0
  for(const t of trains){
   const front=t.root.position.z-t.start
   if(front> -42&&front-t.length<8)roofs.push([t.root.position.x,front,front-t.length+t.start])
  }
  for(const t of trains)if(!t.start)for(const s of sides)list.push([t.root.position.x+s*.807+Math.sin(t.root.rotation.y)*9,.81,t.root.position.z,1.07])
 }
 function clearView(m){
  trains=trains.filter(t=>{
   const z=(m-t.d)*(1+t.drive)
   if(z>=-4&&z<t.length+4&&!t.start){scene.remove(t.root);return false}
   return true
  })
  warning=''
 }
 return {props:[...models,slope],train,section,advance,lights,reset,reserve,runway,clearView,get warning(){return warning},get latest(){return sections.at(-1)},get upcoming(){return sections[0]}}
}
