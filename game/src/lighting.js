import * as T from 'three'

// Shared materials allow every streamed block to crossfade at once.
const city=new T.MeshPhongMaterial({vertexColors:true,shininess:9})
const panes=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
panes.userData.lit=true
const wallMaterials=new Set()
const cool=new T.Color(0x536499),purple=new T.Color(0x735883),fog=new T.Color(0x253760)
export function district(root){
 root.traverse(m=>{
  if(!m.isMesh)return
  if(m.userData.wall)wallMaterials.add(m.material)
  else if(m.material.vertexColors&&!m.material.userData.lit)m.material=city
 })
}
city.userData.district=true
export function illuminate(scene,state,rail){
 const n=state.night
 city.color.setHex(0xffffff).lerp(rail?cool:purple,n)
 for(const material of wallMaterials)material.color.copy(city.color)
 panes.opacity=n;panes.visible=n>.01
 if(!rail)scene.fog.color.setHex(0xffdfcd)
 scene.fog.color.lerp(fog,n*.95)
}
// Each facade or car gets one batch of tiny depth-tested window quads.
export function windows(){
 const positions=[],colors=[]
 function pane(x,y,z,w,h,side=0,hex=0xffdf8b){
  const c=new T.Color(hex)
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   positions.push(x+(side?0:a*w/2),y+b*h/2,z+side*a*w/2)
   colors.push(c.r,c.g,c.b)
  }
 }
 function mount(root){
  if(!positions.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const m=new T.Mesh(g,panes);m.renderOrder=1;root.add(m)
 }
 return {pane,mount}
}
