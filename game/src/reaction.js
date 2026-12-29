import {pcmBuffer} from './music.js'
// The build embeds mono PCM, so the catch works offline with no decoding race.
let line,source
export function stopReaction(){
 if(source){source.stop();source=null}
}
export function caught(ac){
 if(!ac)return
 stopReaction()
 line??=pcmBuffer(ac,'reaction')
 const clip=ac.createBufferSource()
 clip.buffer=line
 clip.connect(ac.destination)
 clip.onended=()=>{if(clip===source)source=null}
 source=clip
 clip.start(ac.currentTime+.128)
}
