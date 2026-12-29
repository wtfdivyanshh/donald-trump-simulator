const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 let browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 try{
 let p=await browser.newPage({viewport:{width:1024,height:640}})
 p.setDefaultTimeout(60000)
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e)})
 const js=require('esbuild').buildSync({stdin:{contents:fs.readFileSync('main.js','utf8')
 .replace('const d=mark','const d=mark;plans.push({d,path,action:r[path+1],r})')
 .replace('while(mark<148)','plans=[];while(mark<148)').replace('if(!gl||','if(!gl||'+(process.env.GPU?'false&&':'')).replace('requestAnimationFrame(loop)\n','\n')+`
let plans=[]
let seed=73817
Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
window.demo={
 weather(){return scene.userData.weather},
 status(){return {height,ground,magnet,board,reload,air,hit,lane}},
 pursuit(){return [chase.visible,chase.danger>0,getComputedStyle($('pursuit')).display!=='none']},
 step(m){let n=0;while(mode==='run'&&meters<m&&n++<15000)update(1/120);if(!hit)render(.016);return [mode,meters,coins,stacks,hit,lane,renderer.info.render.triangles,rush,speed,charge]},
 bot(m){let n=0;while(mode==='run'&&meters<m&&n++<60000){
 const section=line.upcoming
 const next=plans.find(a=>a.d>=meters-2.4)
 if(flight){input(lane<0?'right':lane>0?'left':null)}else if(section&&section.d-meters<12.5){
  lane=section.l
  const gap=section.center-meters
  if(section.gap&&gap>0&&gap<speed*.41&&!air)input('jump')
 }else if(next&&next.d-meters<16){
  lane=next.path
  if(next.d-meters<speed*.35&&next.d>meters&&duck===0&&air===0)input(next.action)
 }
 update(1/120)
 if(flight&&(chase.nearby||chase.warning))throw Error('Skyboard overlaps pursuit')
 if((chase.warning||chase.sprint)&&items.some(a=>a.type==='sky'))throw Error('Contested pickup')
 }return this.step(0)}
}`,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
 await p.setContent(html);await p.evaluate(()=>document.fonts.ready)
 async function snap(name){await p.screenshot({path:'/tmp/'+(process.env.GPU?'gpu':'')+name+'.jpg',quality:90})}
 async function step(m,bot=false){let s=await p.evaluate(([m,bot])=>demo[bot?'bot':'step'](m),[m,bot]);console.log(s);return s}
 async function districts(id){
  for(const [m,stage] of [[1100,'night'],[2010,'rain'],[3100,'dawn'],[5600,null]]){
   const status=await step(m,true)
   assert.equal(status[0],'run')
   assert(status[1]>=m)
   if(stage){
    assert.equal((await p.evaluate(()=>demo.weather()))[stage],1)
    await snap(id+stage)
   }
  }
 }
 async function verifyChase(visible,danger){
   assert.deepEqual(await p.evaluate(()=>demo.pursuit()),[visible,danger,danger])
 }
 await snap('desk');await p.click('#start');await step(.01);await snap('face');await verifyChase(true,false)
 await step(2.6);await snap('pose');await step(19);await snap('avenue')
 await step(30);await snap('before');await p.keyboard.press('ArrowUp');await step(34.99);await snap('jump')
 await step(55);assert((await p.evaluate(()=>demo.status())).magnet>7);await verifyChase(false,false);await snap('solo');await step(62);await p.keyboard.press('ArrowDown');let s=await step(67)
 assert.equal(s[0],'run');assert.equal(s[3],6);await snap('slide')
 await p.keyboard.press('p');assert.equal(await p.getAttribute('body','data-view'),'paused')
 await p.click('#again');await step(83);await p.keyboard.press('ArrowLeft')
 s=await step(103);assert.equal(s[0],'run');assert.equal(s[5],-1)
 await verifyChase(false,false);await snap('clearLane');await p.keyboard.press('ArrowRight');s=await step(108);assert.equal(s[5],0)
 await p.mouse.move(550,350);await p.mouse.down();await p.mouse.move(350,350);await p.mouse.up();s=await step(111);assert.equal(s[5],-1)
 await p.keyboard.press('ArrowRight')
 await p.setViewportSize({width:390,height:844})
 await p.waitForTimeout(120);await step(124,true);await snap('mobileRun')
 await p.keyboard.press('b');await step(144,true);await snap('boardRoof')
 let status=await p.evaluate(()=>demo.status());assert.equal(status.ground,2.62);assert(status.board>0)
 await step(157,true);await snap('boardJump');assert((await p.evaluate(()=>demo.status())).height>4)
 await step(186,true);await snap('boardLand');assert.equal((await p.evaluate(()=>demo.status())).ground,2.62)
 await step(220,true);await verifyChase(false,false);s=await step(340,true);assert.equal(s[0],'run');await snap('bridge')
 await p.setViewportSize({width:960,height:540})
 await p.waitForTimeout(100);await step(425,true);await snap('tunnel');s=await step(640,true);assert.equal(s[0],'run');await snap('park')
 await step(867,true);await snap('city');await districts('rail')
 await p.keyboard.press('p');await p.click('#back')
 await p.setViewportSize({width:390,height:844});await snap('mobhome')
 await p.click('#start');s=await step(45);assert.equal(s[0],'run')
 assert(await p.locator('#pursuit').evaluate(m=>m.classList.contains('close')));await snap('close');await verifyChase(true,true)
 s=await step(105);assert.equal(s[0],'end');await snap('end')
 await p.click('#again');s=await step(0);assert.equal(s[2],0);assert.equal(s[1],0)
 await step(27);await p.keyboard.press('ArrowUp');await step(61);await p.keyboard.press('ArrowDown')
 s=await step(76);assert.equal(s[9],2)
 await p.keyboard.press('ArrowRight');await step(91);await p.keyboard.press('ArrowUp')
 s=await step(107);assert(s[7]>2);assert(s[8]>26);await snap('rush')
 s=await step(218,true);assert.equal(s[7],0);assert.equal(s[0],'run')
 await p.keyboard.press('p');await p.click('#back');await p.click('#street');await p.click('#start');await step(20);await snap('street')
 await p.keyboard.press('ArrowLeft');await step(50);await p.keyboard.press('ArrowRight')
 await step(62);await verifyChase(false,false)
 let slow=await step(71);assert(slow[8]<20);await verifyChase(true,true)
 // An open lane earns no hurdle bonus. Check danger and the meter first,
 // then allow the full 0.94 s exit even on those randomized layouts.
 await step(274,true)
 assert.deepEqual((await p.evaluate(()=>demo.pursuit())).slice(1),[false,false])
 await step(315,true);await verifyChase(false,false)
 await districts('street');await p.keyboard.press('p');await p.click('#back');await p.click('#rail');await p.click('#start');await step(18);await snap('return');assert.equal(errors.length,0)
 await p.mouse.dblclick(195,637);assert.equal((await p.evaluate(()=>demo.status())).board,12)
 await p.keyboard.press('ArrowRight');await step(39);let save=await p.evaluate(()=>demo.status());assert(save.reload>0&&!save.board)
 await step(59);await verifyChase(true,true)
 await p.keyboard.press('p');await p.click('#back');await p.click('#start');await step(20);await p.keyboard.press('ArrowRight');await step(41);assert.equal((await p.evaluate(()=>demo.status())).hit>0,true);await step(105);await p.click('#again')
 await p.click('#board');assert.equal((await p.evaluate(()=>demo.status())).board,12);assert.equal(errors.length,0)
 console.log('All checks passed.')
 }finally{await browser.close()}
})()
