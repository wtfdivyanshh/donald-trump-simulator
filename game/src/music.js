// A single audio-clock loop. Pause preserves the playback head even if
// the browser keeps its AudioContext running in the background.
let buffer,voice,offset=0
export function pcmBuffer(ac,id){
 const pcm=atob(document.getElementById(id).textContent.trim())
 const result=ac.createBuffer(1,pcm.length/2,24000)
 const data=result.getChannelData(0)
 for(let i=0;i<data.length;i++){
  const n=pcm.charCodeAt(2*i)+256*pcm.charCodeAt(2*i+1)
  data[i]=(n>=32768?n-65536:n)/32768
 }
 return result
}
export function playTheme(ac){
 if(!ac||voice)return
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 buffer??=pcmBuffer(ac,'theme')
 const src=ac.createBufferSource(),fade=ac.createGain(),duck=ac.createGain()
 src.buffer=buffer
 src.loop=true
 src.connect(duck).connect(fade).connect(ac.destination)
 const start=ac.currentTime
 fade.gain.setValueAtTime(0,start)
 fade.gain.linearRampToValueAtTime(.65,start+.08)
 src.start(start,offset)
 voice={ac,src,fade,duck,start}
}
export function themeTime(fallback){
 return voice?offset+voice.ac.currentTime-voice.start:fallback
}
export function duckTheme(){
 if(!voice)return
 const {ac,duck}=voice,t=ac.currentTime
 duck.gain.cancelScheduledValues(t)
 duck.gain.setValueAtTime(1,t)
 duck.gain.linearRampToValueAtTime(.43,t+.035)
 duck.gain.setTargetAtTime(1,t+.18,.12)
}
export function stopTheme(paused=false){
 if(voice){
  const {ac,src,fade,start}=voice,t=ac.currentTime
  offset=(offset+t-start)%buffer.duration
  fade.gain.cancelScheduledValues(t)
  fade.gain.setValueAtTime(.65*Math.min(1,(t-start)/.08),t)
  fade.gain.linearRampToValueAtTime(0,t+.055)
  src.stop(t+.055)
  voice=null
 }
 if(!paused)offset=0
}

const layers={},buffers={}
let ending
export function finishMusic(ac,enabled){
 if(!enabled||!ac||ending)return
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=buffers.finale??=pcmBuffer(ac,'finale')
 gain.gain.value=.61
 src.connect(gain).connect(ac.destination)
 src.start(ac.currentTime)
 ending=src
}
export function stopEnding(){
 if(ending){ending.stop();ending=null}
}
export function layer(ac,name,enabled,quiet=false){
 const old=layers[name]
 if(!ac)return
 if(old&&enabled&&old.quiet!==quiet){
  old.quiet=quiet;old.gain.gain.setTargetAtTime(quiet?.17:.54,ac.currentTime,.12)
 }
 if(!!old===!!enabled)return
 const t=ac.currentTime
 if(old){
  old.gain.gain.cancelScheduledValues(t)
  old.gain.gain.setTargetAtTime(0,t,.034)
  old.src.stop(t+.17)
  delete layers[name];return
 }
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=buffers[name]??=pcmBuffer(ac,name)
 src.loop=true
 src.connect(gain).connect(ac.destination)
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(name==='band'?(quiet?.17:.54):.57,t+(quiet?.48:.16))
 src.start(t,name==='band'?0:themeTime(0)%src.buffer.duration)
 layers[name]={src,gain,quiet}
}
