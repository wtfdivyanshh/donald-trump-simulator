// Crossfade a full day over four kilometres. No textures or downloads at runtime.
const clamp=x=>Math.max(0,Math.min(1,x))
function ramp(x,a,b){
 const t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
}
export function weather(m){
 const d=m%4000
 const night=ramp(d,620,1020)-ramp(d,2590,3100)
 const rain=ramp(d,1570,1930)-ramp(d,2550,2980)
 const dawn=ramp(d,2580,3100)-ramp(d,3600,4000)
 return {night,rain,dawn}
}
export function atmosphere(){
 const stars=document.createElement('canvas')
 stars.width=1400;stars.height=600
 const s=stars.getContext('2d')
 for(let i=1;i<=340;i++){
  const x=(i*.61803399%1)*1400,y=(Math.sin(i*317)*.5+.5)*520
  s.fillStyle='rgba(214,239,255,'+(.25+i%7*.115)+')'
  s.beginPath();s.arc(x,y,i%9===0?1.9:1.05,0,Math.PI*2);s.fill()
 }
 const moon=s.createRadialGradient(880,241,17,880,241,103)
 moon.addColorStop(0,'#b6edff90');moon.addColorStop(1,'#85ccff00')
 s.fillStyle=moon;s.fillRect(770,130,220,220)
 s.beginPath();s.arc(880,241,26,0,Math.PI*2);s.fillStyle='#fff7cf';s.fill()
 s.globalCompositeOperation='destination-out';s.beginPath();s.arc(892,230,25,0,Math.PI*2);s.fill()
 const sky=document.getElementById('sky'),field=document.getElementById('starscape')
 field.style.backgroundImage='url('+stars.toDataURL()+')'
 let prev=''
 function set(m){
  const state=weather(m),{night,rain,dawn}=state
  const key=[night,rain,dawn].map(n=>Math.round(n*80)).join('/')
  if(key!==prev){
   prev=key
   const filter='brightness('+(1-night*.59+dawn*.13)+') saturate('+(1-.6*rain-.22*dawn)+') hue-rotate('+(night*184+dawn*18)+'deg)'
   sky.style.filter=filter;document.getElementById('river').style.filter=filter
   field.style.opacity=night*(1-rain)
   document.getElementById('tint').style.background='linear-gradient(#061248'+hex(night*.79)+',#405d90'+hex(night*.42)+' 35%,transparent 64%),linear-gradient(#8cddff'+hex(dawn*.85)+',#fff2bf'+hex(dawn*.45)+' 30%,transparent 55%)'
  }
  return state
 }
 return set
}
function hex(v){return Math.round(255*v).toString(16).padStart(2,'0')}
export function finishWeather(g,w,h,time,state,reduced){
 const {night,rain,dawn}=state
 g.save()
 if(night){
  const grad=g.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#061438b8');grad.addColorStop(.42,'#0b19464a');grad.addColorStop(.69,'#14255827');grad.addColorStop(1,'#0d1e4d66')
  g.globalAlpha=night;g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 if(dawn){g.globalAlpha=dawn*.09;g.fillStyle='#ffebbf';g.fillRect(0,0,w,h)}
 if(rain){
  g.globalAlpha=.12*rain;g.fillStyle='#809ab7';g.fillRect(0,0,w,h)
  g.strokeStyle='#d5f4ff'
  for(let layer=0;layer<3;layer++){
   g.beginPath()
   const t=time*(reduced?.4:1)*(.91+layer*.32)
   for(let i=0;i<(reduced?18:70);i++){
    const x=((i*.618+layer*.31+1-t*.09%1)%1)*w
    const y=((i*.237+t+layer*.58)%1)*h
    const length=h*(.012+.006*layer)
    g.moveTo(x,y);g.lineTo(x-length*.27,y+length)
   }
   g.globalAlpha=(.23+.095*layer)*rain;g.lineWidth=.8+layer*.36;g.stroke()
  }
  g.globalAlpha=.5*rain;g.lineWidth=1
  for(let i=0;i<18;i++){
   const a=(time*4+i*.64)%1
   g.beginPath();g.ellipse(w*(.1+(i*.71%1)*.8),h*(.68+.3*(i*.317%1)),w*.014*a,h*.0016*a,0,0,Math.PI*2);g.stroke()
  }
 }
 g.restore()
}
