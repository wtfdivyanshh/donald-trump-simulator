// Short procedural Foley, no soundtrack or network requests.
let air
export function noise(ac,start,end,length,volume){
 if(!ac)return
 if(!air){
  air=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  const data=air.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),t=ac.currentTime
 src.buffer=air;filter.type='lowpass';filter.Q.value=.55
 filter.frequency.setValueAtTime(start,t);filter.frequency.exponentialRampToValueAtTime(end,t+length)
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+Math.min(.034,length*.08))
 gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 src.connect(filter).connect(gain).connect(ac.destination);src.start(t);src.stop(t+length)
}

// Original one-shot effects. The attack, pitch bend and trailing noise
// share the audio clock, independent of the game's frame rate.
function sweep(ac,delay,duration,volume,wave,points,attack=.006){
 const o=ac.createOscillator(),env=ac.createGain(),t=ac.currentTime+delay
 o.type=wave
 o.frequency.setValueAtTime(points[0],t)
 for(let i=1;i<points.length;i++){
  o.frequency.exponentialRampToValueAtTime(points[i],t+duration*i/(points.length-1))
 }
 env.gain.setValueAtTime(0,t)
 env.gain.linearRampToValueAtTime(volume,t+attack)
 env.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(env).connect(ac.destination);o.start(t);o.stop(t+duration)
}

export function actionSound(ac,event,object){
 if(!ac)return
 switch(event){
 case 'coin':{
  const f=1160+object*57
  sweep(ac,0,.146,.072,'sine',[f,f*1.48,f*1.46],.002)
  sweep(ac,.01,.16,.022,'sine',[f*2.29,f*2.5])
  break
 }
 case 'horn':
  for(const f of [243,307,368]){
   sweep(ac,0,.72,.046,'sawtooth',[f*.97,f,f,f*.91],.089)
   sweep(ac,0,.71,.055,'sine',[f*2,f*2.005,f*1.97,f*1.72],.073)
  }
  break
 case 'pass':
  noise(ac,3200,98,.96,.32)
  sweep(ac,0,.81,.126,'triangle',[145,90,57],.042)
  for(let i=0;i<6;i++)sweep(ac,i*.102,.102,.067,'triangle',[355,132,44])
  break
 case 'metal':
  noise(ac,2130,610,.096,.144)
  sweep(ac,0,.109,.072,'triangle',[215,82,62])
  sweep(ac,.005,.13,.019,'sine',[889,797])
  break
 case 'board':
  noise(ac,240,3460,.64,.27)
  sweep(ac,0,.139,.129,'triangle',[375,79,52])
  sweep(ac,.03,.56,.102,'sine',[143,982,1260,898],.061)
  break
 case 'roll':
  noise(ac,1650,319,.42,.105)
  sweep(ac,0,.135,.042,'triangle',[117,81,65])
  break
 case 'break':
  noise(ac,6600,336,.51,.39)
  for(let i=0;i<5;i++)sweep(ac,i*.038,.235,.127/(i+1),'triangle',[581+i*255,127+i*91,85])
  break
 case 'jump':
  noise(ac,650,5100,.32,.17)
  sweep(ac,0,.112,.107,'sine',[220,105,68])
  sweep(ac,.008,.36,.114,'triangle',[185,335,670,820,630],.039)
  sweep(ac,.034,.27,.046,'sine',[420,1010,1640],.044)
  break
 case 'land':
  noise(ac,2500,160,.19,.27)
  sweep(ac,0,.14,.16,'sine',[169,68,47])
  sweep(ac,.041,.108,.052,'triangle',[260,83])
  break
 case 'slide':
  noise(ac,4100,170,.65,.21)
  sweep(ac,0,.27,.082,'triangle',[319,123,61])
  sweep(ac,.045,.31,.035,'sine',[860,286,170],.032)
  break
 case 'impact':
 case 'catch':
 case 'shield':{
  // A blunt thump, short scrape and a material-specific rattle.
  const hard=event==='catch'
  noise(ac,5900,128,hard?.49:.33,.42)
  sweep(ac,0,.29,.255,'sine',[213,79,49,35])
  sweep(ac,.008,.16,.131,'triangle',[487,158,91])
  const resonance=object==='jump'?740:object==='slide'?1180:390
  for(let i=0;i<3;i++){
   const f=resonance*(1+.63*i)
   sweep(ac,.012+i*.032,.163+i*.043,.061/(i+1),'sine',[f,f*.93,f*.73])
  }
  if(event==='shield'){
   sweep(ac,.025,.43,.093,'sine',[2100,990,375,260])
   sweep(ac,.047,.23,.043,'triangle',[2900,1600,1260])
  }else{
   sweep(ac,.065,hard?.6:.35,.113,'triangle',hard?[355,214,90,32]:[194,267,141,87],.033)
   sweep(ac,.139,.175,.071,'sine',[158,70,52])
  }
  break
 }
 case 'escape':
  noise(ac,450,3300,.27,.11)
  sweep(ac,0,.235,.062,'sine',[290,670,1150],.023)
  break
 }
}
