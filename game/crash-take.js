// Injected only by the recorder. Stage deterministic arrangements of normal
// objects. The live game controls every collision, save, timer and score.
let ticks=0,seed=7942,origin=0,segment=-1,runStart=0
const events={}
function requireEvent(ok,key){if(!ok)throw Error('Unexpected '+key+' at tick '+ticks)}
function note(key){
 if(!events[key]){events[key]=ticks/60;console.log(key,ticks/60,meters)}
}
function prepare(which){
 if(mode==='run')pause()
 if(mode==='paused'||mode==='end')$('back').click()
 segment=which;runStart=ticks;seenHints=true
 $('sound').click();$(which===0||which===2?'rail':'street').click();$('start').click()
 for(const a of items)scene.remove(a.m)
 items=[];line.reset();pattern=0;
 // Simulate the approach so the first take reaches the 38 m/s speed cap.
 const approach=[936,104,308,397][which]
 // Retire procedural rows for this shot. These fixtures never ship in the game.
 mark=Infinity
 while(meters<approach)update(1/120)
 clearToast();messages.length=0
 origin=meters
 const row=(type,d,l=0,skin=type)=>add(type,l,origin+d,0,skin)
 if(which===0){
  line.train(0,origin+84,1,.44,false,0)
  line.train(-1,origin+49,1,0,true,2)
  line.train(1,origin+127,1,.41,false,4)
 }else if(which===1){
  row('jump',23);row('slide',54);row('jump',84)
  row('suv',120,0,'rescue');row('taxi',71,-1);row('suv',93,1,'sport')
 }else if(which===2){
  line.train(0,origin+64,1,0,false,3)
  line.train(1,origin+38,1,.44,false,4)
  line.train(-1,origin+120,1,0,true,2)
 }else{
  row('jump',37);row('slide',83)
  row('taxi',54,-1);row('suv',101,1,'van')
 }
 // A short coin trail leaves the shield uncharged for an unambiguous hit.
 for(let d=3;d<=(which===2?130:which===1?108:74);d+=5)add('coin',0,origin+d,1.08)
 $('pause').click();$('sound').click();$('again').click()
 last=ticks*1000/60
}
window.go=()=>{
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 prepare(0)
 const canvas=renderer.domElement
 requireEvent(canvas.width===1920&&canvas.height===1080&&innerWidth===1920&&innerHeight===1080,'native dimensions')
 return ac instanceof OfflineAudioContext
}
window.frame=()=>{
 for(let j=0;j<2;j++){
  window.soundTime=ticks/60
  if(ticks===330)prepare(1)
  if(ticks===750)prepare(2)
  if(ticks===1050)prepare(3)
  if(mode==='run'&&!hit){
   if(segment===1){
    for(const a of items)if((a.type==='jump'||a.type==='slide')&&a.d-meters>0&&a.d-meters<speed*.35&&!duck&&!air)input(a.type)
    if(rush)note('rush')
   }
   if(segment===2&&ticks-runStart===24)input('board')
  }
  const previousSpeed=speed
  loop(++ticks*1000/60);window.ticksShown=ticks
  for(const f of window.menuFrames.splice(0))f(ticks*1000/60)
  if(segment===0&&hit&&!events.top){requireEvent(previousSpeed===38&&hitType==='train'&&speed===0,'top speed train');note('top')}
  if(segment===1&&hit&&!events.rushHit){requireEvent(rush>0&&hitType==='rescue','Rush crash');note('rushHit')}
  if(segment===2){
   requireEvent(!hit,'board capture')
   if(reload&&chase.danger&&$('toast').textContent==='BOARD SAVED YOU')note('save')
  }
  if(segment===3){
   if(chase.danger&&!hit&&$('toast').textContent==='OBAMA IS CLOSE!')note('trip')
   if(hit&&hitType==='slide')note('second')
   if(mode==='end')note('results')
  }
 }
 for(const anim of document.getAnimations()){
  anim.pause()
  anim.currentTime=anim.effect.target===$('toast')?anim.effect.getTiming().duration-toastClock*1000:ticks*1000/60
 }
 return [ticks,meters,coins,flight,mode,chase.sprint]
}
