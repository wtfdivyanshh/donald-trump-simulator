// Exercise the production collision routines with isolated real meshes. Each
// model is injected into both environments, without changing the route lists.
const fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']})
 try{
 const page=await b.newPage({offline:true,viewport:{width:640,height:360}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const src=fs.readFileSync('main.js','utf8').replaceAll('requestAnimationFrame(loop)','')
  .replace('while(mark<148)row()','mark=Infinity')
  .replace('function render(dt=0){','function render(dt=0){return;')+`
 window.auditContacts=()=>{
  mute=1;seenHints=true;choose(true);start();choose(false);start()
  const models=[]
  for(const [i,name] of ['Red','Blue','Teal','Orange','Purple','Midnight'].entries()){
   for(const move of ['static','moving','switch']){
    if(move==='switch'&&i<3)continue
    models.push({name:name+' train ('+move+')',top:2.62,train:i,move})
   }
  }
  for(const [key,name] of [['taxi','Blue'],['suv','Red']])models.push({key,name:name+' freight crate',crate:true,top:2.64})
  for(const [i,key] of ['taxi','suv','sport','van','rescue'].entries()){
   const name=['Taxi','SUV','Sports car','Delivery van','Ambulance'][i]
   const top=[2.11,1.89,1.6,2.9,2.64][i]
   models.push({key,top,name})
   if(i>1)models.push({key,top,name:name+' (switch)',move:'switch'})
  }
  let fps
  const report=[]
  function frame(){for(let i=0;i<120/fps;i++)update(1/120)}
  function setup(power){
   start()
   chase.schedule(690,()=>{})
   chase.advance(7,0,0,0,0,0,24,0,0)
   meters=power==='Base'?0:850
   if(power.includes('Rush')){rush=3.2;boost=1}
   if(power.includes('Board')){input('board');ride=1}
   if(power.includes('Shield')){stacks=40;shieldTime=20}
   speed=pace(meters)*(1+boost*.34+ride*.085)
   oldZone=Math.floor((meters+(rail?16:0))/(rail?256:288))
  }
  function put(model,d){
   const cross=model.move==='switch'
   if(model.train!==undefined)return line.train(0,d,1,cross?.44:model.move==='moving'?.52:0,false,model.train,cross?-1:0)
   const key=model.key
   templates[key]=(model.crate?tracks.rail:tracks.street).obstacles[key]
   const a=add(key==='taxi'?'taxi':'suv',0,d+(model.crate?2.25:2.16)/(cross?1.19:1),0,key)
   if(cross)a.from=-1
   return a
  }
  function verdict(){
   if(hit)return speed===0&&frontStop?'Catch':'Other catch'
   if(chase.danger){
    if(inv)return $('toast').textContent==='BOARD SAVED YOU'?'Board save':$('toast').textContent==='SHIELD USED'?'Shield save':'Missing save'
    return 'Close'
   }
   if(ground>1)return 'Roof'
   return 'Passed through'
  }
  for(const route of [true,false]){
   choose(route)
   for(fps of [30,60])for(const model of models)for(const power of ['Base','Top','Board','Rush','Shield','Rush + Board','Rush + Shield']){
    for(const face of ['Front','Side','Roof']){
     setup(power)
     const speedAtStart=speed
     const save=power.includes('Board')?'Board save':power.includes('Shield')?'Shield save':''
     const expected=face==='Roof'?'Roof':save||(face==='Front'?'Catch':'Close')
     if(face==='Side'){x=lanes;lane=1}
     if(face==='Roof'){height=lift=model.top+.01}
     put(model,meters+speed*(1/fps-.002))
     frame()
     if(face==='Side'){
      if(hit||chase.danger)throw Error('Adjacent lane triggered a hit')
      lane=0;for(let i=0;i<Math.ceil(fps*.07)&&!hit&&!chase.danger;i++)frame()
     }
     const actual=verdict()
     let pass=actual===expected
     if(actual==='Catch'){
      const stop=meters
      if(!jolt)pass=false
      for(let i=0;i<Math.ceil(fps*.28);i++)frame()
      pass&&=meters===stop&&!frontStop&&hit>=.22&&hit<=.31
     }
     if(actual==='Roof')pass&&=Math.abs(ground-model.top)<.001&&!!board===power.includes('Board')&&(stacks===40)===power.includes('Shield')
     if(actual==='Close')pass&&=chase.danger>5.94&&chase.danger<=6&&!inv&&lane===1
     if(save&&face!=='Roof')pass&&=speed<speedAtStart*.7&&jolt>.65&&chase.danger>5.9&&!board&&!stacks&&$('toast').classList.contains('saved')
     report.push([route?'Skyline Express':'Capitol Run',fps,model.name,power,Number(speedAtStart.toFixed(2)),face,expected,actual,pass?'PASS':'FAIL'])
    }
   }
   for(fps of [30,60]){
    const test=(ok,label)=>{if(!ok)throw Error(label+' '+route+' '+fps)}
    setup('Top');impact('jump')
    for(let i=0;i<fps;i++){add('coin',0,meters+.12,1);frame()}
    test(Math.abs(chase.danger-5)<.00001&&coins===fps,'coin danger')
    input('slide');add('slide',0,meters+.05);frame()
    test(Math.abs(chase.danger-(4.5-1/fps))<.00001,'half second clear')
    impact('jump');test(hit>0,'second small mistake')
    setup('Top');impact('slide');for(let j=0;j<6*fps;j++)frame()
    test(!chase.danger,'six seconds elapsed')
    impact('jump');test(!hit&&chase.danger===6,'fresh danger')
    setup('Rush');add('jump',0,meters+.1);add('slide',0,meters+.11);frame()
    test(!hit&&!chase.danger&&!items.length,'Rush smashes signs and barriers')
    setup('Rush');put(models[0],meters+130);add('suv',0,meters+178)
    for(let i=0;i<Math.ceil(fps*4.2);i++)frame()
    test(!hit&&!chase.danger&&!rush,'reserved Rush exit')
    setup('Top');launch();put(models[2],meters+40)
    for(let i=0;i<fps*7;i++)frame()
    test(!hit&&!flight&&inv>1.49,'flight and touchdown')
    put(models[1],meters+.1);frame();test(!hit&&!chase.danger,'landing protection')
    setup('Rush + Board');stacks=40;shieldTime=20;impact('train')
    test(!board&&stacks===40&&inv,'board first')
    impact('train');test(stacks===40,'one recovery window')
    for(let i=0;i<Math.ceil(fps*1.36);i++)frame()
    impact('train');test(!stacks&&!hit&&inv,'shield next')
   }
  }
  return report
 }`
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('../Trump-Simulator.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
 await page.setContent(html)
 const rows=await page.evaluate(()=>auditContacts())
 const fails=rows.filter(r=>r.at(-1)!=='PASS')
 if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,['Route,FPS,Obstacle,Condition,Approach m/s,Contact,Expected,Observed,Result',...rows.map(r=>r.join(','))].join('\n')+'\n')
 console.log(rows.length,'contacts, failures',fails.length,JSON.stringify(fails.slice(0,4)))
 assert.equal(fails.length,0);assert.equal(rows.length,2100)
 assert.deepEqual(errors,[])
 console.log('Crash matrix, recovery, danger, Rush exit and flight passed at both frame rates.')
 }finally{await b.close()}
})()
