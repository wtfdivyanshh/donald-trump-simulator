// Short procedural Foley mixed with the embedded soundtrack.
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

// A short body hit excites three damped steel resonances. All tones decay
// before the catch line. A wooden snap distinguishes a board save.
function trainImpact(ac,event){
 const gain=event==='shield'?.73:event==='break'?.82:1
 noise(ac,2100,190,.16,.23*gain)
 sweep(ac,0,.245,.205*gain,'sine',[134,79,65,58],.003)
 for(const [hz,level,tail] of [[177,.089,.26],[409,.051,.21],[683,.026,.13]]){
  sweep(ac,.003,tail,level*gain,'sine',[hz,hz*.995],.002)
 }
 sweep(ac,.038,.135,.068*gain,'sine',[97,69,62],.004)
 if(event==='break')sweep(ac,.061,.095,.059,'triangle',[497,279,222],.002)
 if(event==='shield')noise(ac,3400,620,.23,.092)
}

export function actionSound(ac,event,object){
 if(!ac)return
 if(object==='train'&&['impact','shield','catch','break'].includes(event))return trainImpact(ac,event)
 switch(event){
 case 'coin':{
  const f=1160+object*57
  sweep(ac,0,.146,.054,'sine',[f,f*1.48,f*1.46],.002)
  sweep(ac,.01,.16,.022,'sine',[f*2.29,f*2.5])
  break
 }
 case 'horn':
  // A distant, rounded warning without bright sawtooth harmonics.
  for(const hz of [196,246]){
   sweep(ac,0,.67,.049,'sine',[hz*.985,hz,hz,hz*.96],.077)
   sweep(ac,0,.59,.019,'sine',[hz*2,hz*2,hz*1.94],.063)
  }
  break
 case 'pass':
  noise(ac,1780,128,.87,.20)
  sweep(ac,0,.71,.082,'sine',[102,81,59],.049)
  for(const delay of [0,.06,.28,.34])sweep(ac,delay,.133,.038,'sine',[136,90,79])
  break
 case 'metal':
  noise(ac,2130,610,.096,.144)
  sweep(ac,0,.109,.072,'triangle',[215,82,62])
  sweep(ac,.005,.13,.019,'sine',[889,797])
  break
 case 'magnet':
  noise(ac,380,4050,.41,.135)
  sweep(ac,0,.34,.099,'sine',[265,485,1310,1050],.044)
  sweep(ac,.095,.32,.043,'triangle',[550,1620,1290],.024)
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
