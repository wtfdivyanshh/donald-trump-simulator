// The build embeds mono PCM, so the catch works offline with no decoding race.
let line,source
export function stopReaction(){
 if(source){source.stop();source=null}
}
export function caught(ac){
 if(!ac)return
 stopReaction()
 if(!line){
  const pcm=atob(document.getElementById('reaction').textContent.trim())
  line=ac.createBuffer(1,pcm.length/2,24000)
  const v=line.getChannelData(0)
  for(let i=0;i<v.length;i++){
   const n=pcm.charCodeAt(2*i)+256*pcm.charCodeAt(2*i+1)
   v[i]=(n>=32768?n-65536:n)/32768
  }
 }
 const clip=ac.createBufferSource()
 clip.buffer=line
 clip.connect(ac.destination)
 clip.onended=()=>{if(clip===source)source=null}
 source=clip
 clip.start(ac.currentTime+.128)
}
