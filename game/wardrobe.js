export const boards=[
 ['Liberty','#ed2141','#36ecff',0,'★'],['Solar','#f98218','#ffdf37',60,'☀'],['Comet','#8b54fb','#ff83d9',100,'✦'],['Glacier','#13b9ec','#cfffff',140,'❄'],['Venom','#119675','#adff3f',180,'ϟ']
]
export const suits=[['Navy','#223655','#131c2f',0],['Merlot','#8c223c','#48132a',80],['Ivory','#f9e5c7','#c5a783',125],['Pacific','#116f79','#0f374f',170]]
const missions=[['Collect 50 coins',50,25],['Clear 4 obstacles',4,40],['Run 500 meters',500,50]]
const key='ts-run-locker-v1'
function load(){
 const fresh={bank:0,board:0,suit:0,owned:['board0','suit0'],progress:[0,0,0]}
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&Array.isArray(data.progress)&&data.progress.length===3&&Array.isArray(data.owned)&&Number.isSafeInteger(data.bank)&&boards[data.board]&&suits[data.suit])return data
 }catch{}
 return fresh
}
export const locker=load()
export const outfit=()=>locker.board+':'+locker.suit
const $=id=>document.getElementById(id)
function save(){
 try{localStorage.setItem(key,JSON.stringify(locker))}catch{}
 $('balance').textContent=locker.bank
}
export function earn(i,count,toast){
 if(!count)return
 if(i===0)locker.bank+=count
 const [title,goal,bonus]=missions[i],before=locker.progress[i]
 if(i!==0&&before===goal)return
 locker.progress[i]=Math.min(goal,before+count)
 if(before<goal&&locker.progress[i]===goal){
  locker.bank+=bonus
  toast(['COINS','OBSTACLES','DISTANCE'][i]+'  +'+bonus)
 }
 save()
}
export function nextSet(){
 if(locker.progress.every((p,i)=>p===missions[i][1])){locker.progress.fill(0);save()}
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
  $('tasks').innerHTML=missions.map(([title,goal,bonus],i)=>{
   const n=locker.progress[i]
   return `<div class="task"><span>${title}</span><progress value="${n}" max="${goal}"></progress><small>${n}/${goal}</small><b>${n===goal?'✓':'+'+bonus}</b></div>`
  }).join('')
  for(const [type,list] of [['board',boards],['suit',suits]]){
   const row=$(type+'s');row.replaceChildren()
   list.forEach((item,i)=>{
    const btn=document.createElement('button'),owned=locker.owned.includes(type+i),active=i===locker[type]
    btn.id=type+i;btn.setAttribute('aria-pressed',active)
    btn.innerHTML=icon(item,type)+'<span>'+item[0]+'</span><b>'+(active?'Equipped':owned?'Equip':'★ '+item[3])+'</b>'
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
