import * as T from 'three'
import {lowDetail} from './detail.js'
// Sculpt horizontal cross sections from crown to chin. Each half gets its
// own orthographic projection and a shared silhouette along the ear line.
export function portrait(parent,rival=false,menu=false){
 const img=document.getElementById(rival?'obama':'portrait'),c=document.createElement('canvas')
 c.width=1774;c.height=887
 const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height)
 const data=g.getImageData(0,0,c.width,c.height).data
 const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 const color=new T.Color()
 // y, projected width/2, front depth, back depth, z shift
 const rings=rival?[[23,0,0,0,0],[39,115,126,128,0],[75,176,187,198,0],[116,218,234,238,0],[158,249,268,272,0],[211,269,293,307,0],[260,277,295,327,0],[330,274,308,333,0],[389,262,289,336,0],[450,255,306,334,0],[522,249,310,320,-5],[605,224,296,289,-8],[687,196,287,235,-19],[753,155,267,189,-48],[810,106,202,126,-82],[840,71,153,87,-107],[864,0,0,0,-121]]:[[23,0,0,0,-45],[39,128,162,157,-46],[75,245,258,217,-43],[116,302,344,248,-38],[151,315,391,274,-29],[194,321,383,305,-19],[238,319,324,322,-11],[265,319,313,330,-5],[332,324,326,341,0],[376,329,322,344,0],[420,336,302,341,0],[475,329,303,324,2],[521,316,317,309,1],[607,290,304,284,-8],[680,251,303,246,-28],[750,210,279,197,-57],[803,166,224,138,-91],[842,103,144,87,-111],[864,0,0,0,-138]]
 for(let side of [-1,1]){
  const front=side<0,n=front?(menu?152:64):34,m=front?(menu?170:70):32
  const pos=[],uv=[],indices=[],colors=[]
  for(let j=0;j<=m;j++){
   const y=23+841*j/m
   let k=1;while(k<rings.length-1&&rings[k][0]<y)k++
   const a=rings[k-1],b=rings[k],t=(y-a[0])/(b[0]-a[0])
   const val=i=>a[i]+t*(b[i]-a[i])
   for(let i=0;i<=n;i++){
    const angle=Math.PI*(i/n-.5),x=Math.sin(angle)*val(1),l=Math.cos(angle)
    const bump=(dx,dy,sx,sy)=>Math.exp(-(((x-dx)/sx)**2+((y-dy)/sy)**2))
    let z=val(4)+side*val(front?2:3)*Math.pow(l,front?.68:.91)
    if(front)z+=l*(32*bump(Math.sign(x)*115,419,85,36)-59*bump(0,464,37,111)-75*bump(0,537,52,44)-27*bump(0,756,111,74)-22*bump(Math.sign(x)*163,508,70,60)-26*bump(0,652,113,43))
    const u=rival?(front?446+x*.967:1330+x*.951):(front?465+x*.956:1320+x*.968)
    const v=rival?(front?y:y*.958+7):Math.max(42,y)
    pos.push(x/860,(444-y)/860,z/860)
    uv.push(u/1774,1-v/887)
    const id=(Math.round(v)*1774+Math.round(u))*4
    color.setRGB(data[id]/255,data[id+1]/255,data[id+2]/255,T.SRGBColorSpace).toArray(colors,colors.length)
    if(i<n&&j<m){
     const a=j*(n+1)+i,b=a+n+1
     if(front)indices.push(a,a+1,b,b,a+1,b+1)
     else indices.push(a,b,a+1,b,b+1,a+1)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  if(!front&&!menu){
   // The back of the head covers only a few dozen pixels on small canvases.
   const coarse=[],stride=2*(n+1)
   for(let j=0;j<m;j+=2)for(let i=0;i<n;i+=2){
    const a=j*(n+1)+i,b=a+stride
    coarse.push(a,b,a+2,b,b+2,a+2)
   }
   const back=new T.BufferGeometry()
   back.attributes=geo.attributes;back.setIndex(coarse)
   lowDetail.set(geo,back)
  }
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({map}))
  o.userData.portrait=true;o.userData.front=front;o.castShadow=true;parent.add(o)
 }
}
