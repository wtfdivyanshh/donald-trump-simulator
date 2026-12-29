export const boards=[
 ['Liberty','#ed2141','#36ecff',0,'★'],['Solar','#f98218','#ffdf37',500,'☀'],['Comet','#8b54fb','#ff83d9',1200,'✦'],['Glacier','#13b9ec','#cfffff',2500,'❄'],['Venom','#119675','#adff3f',5000,'ϟ']
]
export const suits=[['Navy','#223655','#131c2f',0],['Merlot','#8c223c','#48132a',800],['Ivory','#f9e5c7','#c5a783',2000],['Pacific','#116f79','#0f374f',4000]]
// Stable IDs preserve partial progress and ownership across updates.
// The final flag resets a single-run challenge at the next start.
export const missions=[
 [
  ['Collect 50 coins','coin',50,50],
  ['Ride a skateboard','board',1,40],
  ['Jump 3 barriers','jump',3,50],
  ['Pick up a magnet','magnet',1,40],
  ['Run 500 m','distance',500,50],
  ['Slide under 3 gates','slide',3,50],
  ['Charge a shield','shield',1,50],
  ['Trigger Star Rush','rush',1,50]
 ],[
  ['Clear 4 obstacles','clear',4,75],
  ['Escape Obama 3 times','escape',3,100],
  ['Collect 200 coins in one run','coin',200,100,true],
  ['Use the Skyboard twice','sky',2,100],
  ['Ride 3 skateboards','board',3,75],
  ['Run 1,000 m in one run','distance',1000,100,true],
  ['Collect 60 airborne coins','aircoin',60,100],
  ['Pick up 5 magnets','magnet',5,75]
 ],[
  ['Run 3,000 m in one run','distance',3000,200,true],
  ['Clear 15 obstacles in one run','clear',15,150,true],
  ['Run 2,000 m without a crash','clean',2000,200,true],
  ['Escape 4 times in one run','escape',4,175,true],
  ['Collect 700 coins in one run','coin',700,150,true],
  ['Trigger 5 rushes in one run','rush',5,175,true],
  ['Jump 12 barriers in one run','jump',12,150,true],
  ['Slide 10 times in one run','slide',10,150,true],
  ['Run 500 m','distance',500,50] // legacy slot only
 ]
]
const key='ts-run-locker-v1'
function load(){
 const fresh={bank:0,board:0,suit:0,owned:['board0','suit0'],progress:[0,0,0],slots:[0,0,0]}
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&Array.isArray(data.owned)&&Number.isSafeInteger(data.bank)&&boards[data.board]&&suits[data.suit]){
   const slots=data.slots||[0,0,8]
   if(Array.isArray(data.bags)&&data.bags.length===3&&data.bags.every(b=>
    Array.isArray(b)&&new Set(b).size===b.length&&b.every(n=>Number.isInteger(n)&&n>=0&&n<8)))
    fresh.bags=data.bags
   fresh.bank=data.bank;fresh.board=data.board;fresh.suit=data.suit;fresh.owned=data.owned
   for(let i=0;i<3;i++){
    if(missions[i][slots[i]])fresh.slots[i]=slots[i]
    fresh.progress[i]=Math.max(0,Math.min(missions[i][fresh.slots[i]][2],Number(data.progress?.[i])||0))
   }
  }
 }catch{}
 return fresh
}
export const locker=load()
export const outfit=()=>locker.board+':'+locker.suit
const $=id=>document.getElementById(id)
const active=i=>missions[i][locker.slots[i]]
export const runStats={earned:0,completed:0}
function save(){
 try{localStorage.setItem(key,JSON.stringify(locker))}catch{}
 $('balance').textContent=locker.bank
}
export function earn(event,count,toast){
 if(!count)return
 let gain=event==='coin'?count:0,changed=false
 for(let i=0;i<3;i++){
  const [,kind,goal,reward]=active(i),n=locker.progress[i]
  if(n>=goal)continue
  if(kind==='clean'&&event==='crash'){locker.progress[i]=0;changed=true;continue}
  if(kind!==event&&!(kind==='clean'&&event==='distance'))continue
  locker.progress[i]=Math.min(goal,n+count);changed=true
  if(locker.progress[i]===goal){
   gain+=reward;runStats.completed++
   toast('MISSION COMPLETE +'+reward)
  }
 }
 if(gain){locker.bank+=gain;runStats.earned+=gain}
 if(changed||gain)save()
}
// A shuffled bag per tier uses each mission once before another round.
function drawGoal(i){
 const current=locker.slots[i]
 const bags=locker.bags??=[[],[],[]]
 let bag=bags[i]
 if(!Array.isArray(bag)||!bag.length){
  bag=bags[i]=missions[i].slice(0,8).map((_,j)=>j).filter(j=>j!==current)
  for(let j=bag.length-1;j>0;j--){
   const k=Math.floor(Math.random()*(j+1))
   ;[bag[j],bag[k]]=[bag[k],bag[j]]
  }
 }
 return bag.pop()
}
export function nextSet(){
 runStats.earned=runStats.completed=0
 for(let i=0;i<3;i++){
  const [,,goal,,single]=active(i)
  if(locker.progress[i]>=goal){
   locker.slots[i]=drawGoal(i)
   locker.progress[i]=0
  }else if(single)locker.progress[i]=0
 }
 save()
}
export function missionPanel(id){
 $(id).innerHTML=locker.progress.map((n,i)=>{
  const [title,,goal,bonus]=active(i)
  return `<div class="task tier${i}"><i>${['Easy','Medium','Hard'][i]}</i><span>${title}</span><small>${n}/${goal}</small><b>${n===goal?'✓':'+'+bonus}</b><progress value="${n}" max="${goal}"></progress></div>`
 }).join('')
}
function icon([name,color,trim,price,emblem],type){
 if(type==='board')return `<svg viewBox="0 0 104 58" aria-hidden="true">
 <g transform="rotate(-16 52 29)" stroke="#04132a" stroke-width="3">
 <circle cx="25" cy="42" r="7" fill="${trim}"/><circle cx="77" cy="42" r="7" fill="${trim}"/>
 <rect x="5" y="13" width="94" height="27" rx="13" fill="${color}"/>
 <path d="M24 14L16 38M32 14L24 39M80 14L72 39M88 14L80 39" stroke="${trim}" stroke-width="5"/>
 <path d="M17 17H85" stroke="#ffffff8c" stroke-width="2"/>
 <text x="52" y="35" fill="white" text-anchor="middle" stroke="none" font-size="24">${emblem}</text></g></svg>`
 return `<svg viewBox="0 0 104 58" aria-hidden="true">
 <path d="M39 5L20 12L12 48L26 51L32 29V54H72V29L78 51L92 48L84 12L65 5" fill="${color}" stroke="#071633" stroke-width="2"/>
 <path fill="${trim}" d="M38 4L29 12L37 17L33 20L52 46L71 20L67 17L75 12L66 4Z"/>
 <path fill="#fff" d="M40 4H64L52 39Z"/><path fill="#ee253b" d="M48 5H56L54 13L56 26L52 39L48 26L50 13Z"/>
 <circle cx="72" cy="14" r="2.5" fill="#ffe34b"/></svg>`
}
export function initShop(onOpen,onClose,sound){
 const dialog=$('store')
 function paint(){
  $('funds').textContent=locker.bank
  missionPanel('tasks')
  for(const [type,list] of [['board',boards],['suit',suits]]){
   const row=$(type+'s');row.replaceChildren()
   list.forEach((item,i)=>{
    const btn=document.createElement('button'),owned=locker.owned.includes(type+i),active=i===locker[type]
    btn.id=type+i;btn.setAttribute('aria-pressed',active)
    btn.innerHTML=icon(item,type)+'<span>'+item[0]+'</span><b>'+(active?'Equipped':owned?'Equip':'★ '+item[3].toLocaleString('en-US'))+'</b>'
    btn.setAttribute('aria-label',item[0]+' '+type+' '+(active?'equipped':owned?'equip':'buy for '+item[3]+' coins'))
    btn.onclick=()=>{
     if(!owned){
      if(locker.bank<item[3]){$('receipt').textContent='Collect '+(item[3]-locker.bank)+' more coins for '+item[0]+'.';return}
      locker.bank-=item[3];locker.owned.push(type+i)
     }
     locker[type]=i;save();sound();paint()
     $('receipt').textContent=item[0]+' equipped'
     $(type+i).focus({preventScroll:true})
    }
    row.append(btn)
   })
  }
 }
 $('balance').textContent=locker.bank
 $('shop').onclick=()=>{
  onOpen();paint();$('receipt').textContent='Earn coins by playing. Rewards are automatic.'
  dialog.showModal();dialog.scrollTop=0
 }
 $('leave').onclick=()=>dialog.close()
 dialog.addEventListener('close',onClose)
}
