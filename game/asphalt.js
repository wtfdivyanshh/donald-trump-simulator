import * as T from 'three'
// A repeating 8.192 m by 16 m asphalt strip, with painted lane markers,
// patchy tree shade and the specular streaks left by tires.
export function asphalt(){
 const c=document.createElement('canvas');c.width=512;c.height=1024
 const g=c.getContext('2d'),a=g.createImageData(512,1024)
 let seed=1979
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const grain=Array.from({length:512},(_,x)=>rnd()*4+5*Math.sin(x*.32)+3*Math.cos(x*.17))
 for(let y=0;y<1024;y++)for(let x=0;x<512;x++){
  const i=4*(512*y+x),d=Math.abs(x-256),r=Math.abs((d+82)%165-82),edge=Math.max(0,d-196)*.59
  const noise=(rnd()+rnd()-1)*18+grain[x]+6*Math.sin(y*Math.PI/256+x*.02)
  const value=88+noise-edge-15*Math.exp(-(((r-44)/11)**2))+12*Math.cos(3.14*x/390-2.6)
  a.data[i]=value;a.data[i+1]=value+6;a.data[i+2]=value+21;a.data[i+3]=255
 }
 g.putImageData(a,0,0)
 for(const s of [-1,1]){
  g.fillStyle='#ffb721'
  for(const x of [233,244])g.fillRect(253+s*x,0,6,1024)
  g.fillStyle='#fff6dd'
  for(let y=0;y<1024;y+=256){
   g.fillStyle='#fff4e1';g.fillRect(252+s*82,y,8,126)
   for(const x of [82,215]){
    g.fillStyle='#262439';g.fillRect(252+s*x,y+178,8,10)
    g.fillStyle=x===82?'#fdfaff':'#ffcf50';g.fillRect(253+s*x,y+182,6,5)
   }
  }
  g.fillStyle='#292f40'
  g.fillRect(240+s*220,485,32,47)
  for(let j=0;j<6;j++){
   g.fillStyle='#777784';g.fillRect(241+s*220,487+j*8,30,2)
  }
 }
 for(let i=0;i<6000;i++){
  g.fillStyle=rnd()<.5?'#080d2240':'#ffd8a425';g.fillRect(rnd()*512,rnd()*1024,1+rnd()*3,1+rnd()*3)
 }
 g.save();g.translate(512,208);g.transform(1,-.47,0,1,0,0)
 g.fillStyle='#0b184444'
 for(const y of [-96,413]){
  g.fillRect(-230,y,274,6)
  g.beginPath();g.arc(-228,y,13,0,Math.PI*2);g.fill()
 }
 const shade=g.createRadialGradient(-45,276,10,-45,276,230)
 shade.addColorStop(0,'#11164168');shade.addColorStop(1,'#15255600')
 g.fillStyle=shade;g.fillRect(-280,40,310,470)
 g.fillStyle='#06174a2a'
 for(let i=0;i<250;i++){
  const t=rnd()*6.28,r=rnd()*205
  g.beginPath();g.ellipse(Math.sin(t)*r-50,276+Math.cos(t)*r,7+rnd()*19,3+rnd()*10,t,0,6.29);g.fill()
 }
 g.restore()
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,8);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
