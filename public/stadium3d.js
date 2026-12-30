
import * as T from './three160.js'
export function mount(root,office){
const {roof}=office,style=office.decor||{}
const growth=stadiumGrowth150(office)
const size=Math.min(...growth)
const scene=new T.Scene,cam=new T.PerspectiveCamera(33,800/472,.5,1200),canvas=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:office.crowd==null,alpha:true})
office.crowd==null?renderer.setSize(960,566,false):renderer.setSize(960,566,false)
const light=new T.DirectionalLight(0xfff0d7,2.65);light.position.set(-170,300,145);scene.add(light,new T.HemisphereLight(0xfffaff,0x8498b7,1.97))
// The city is static, so all frames of the orbit share a single shadow map.
renderer.shadowMap.enabled=office.crowd==null
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
light.castShadow=true
Object.assign(light.shadow.camera,{left:-215,right:215,bottom:-215,top:215,near:1,far:760})
light.shadow.camera.updateProjectionMatrix()
light.shadow.mapSize.set(1536,1536)
light.shadow.normalBias=.24
if(style.evening){
 light.color.setHex(0x768cef);light.intensity=.78
 scene.children.find(o=>o.isHemisphereLight).intensity=.74
 scene.background=new T.Color(0x172348)
 scene.fog=new T.FogExp2(0x15224a,.0011)
}
const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin
function mesh(g,m){const o=new T.Mesh(g,m);scene.add(o);return o}
function band(a,y,c,h,color,unlit,side,from=0,to=1){
 const p=[],idx=[0,1,2,2,1,3]
 for(const t of [from,to]){
  const [x,z]=standPoint154(a,side,t),[u,v]=standPoint154(c,side,t)
  p.push(x,y,z,u,h,v)
 }
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
 return mesh(g,new (unlit?T.MeshBasicMaterial:T.MeshLambertMaterial)({color,side:T.DoubleSide}))
}
const batches=[[],[],[],[],[],[]],tmp=new T.Object3D
function block(x,y,z,w,h,d,col,rot=0,lit=0){
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,rot,0);tmp.updateMatrix();batches[lit].push([tmp.matrix.clone(),col])
}
const mat=(c)=>new T.MeshBasicMaterial({color:c})
const extra=32*size
// Keep a pedestrian apron around even the widest stand.
const X=109+extra,Z=109+extra
if(!style.evening){
 scene.background=new T.Color(0xc9dff2)
 scene.fog=new T.Fog(0xc9dff2,420+extra*4,780+extra*5)
}
let seed=142
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function slab(x,z,w,d,c,y=-.6){block(x,y-.1,z,w,.2,d,c)}
slab(0,0,1800,1800,0x597641,-1.2)
slab(0,0,2*X,2*Z,0xb6b0a7,-.85)
for(let i=-3;i<=3;i++){
 slab(i*26,0,.24,Z*2,0xe0d7c6,-.77)
 slab(0,i*22,2*X,.24,0xe0d7c6,-.77)
}
function tree(x,z,h=5+random()*4){
 block(x,h*.25-1,z,.65,h*.5,.65,0x594337)
 block(x,h*.7-1,z,h*.37,h*.48,h*.37,[0x7ba43a,0x497e31,0x93af45,0x36662c][Math.floor(random()*4)],0,2)
 block(x+.8,-.39,z-.7,h*.4,.06,h*.34,0x24473a,0,2)
}
function road(offset,vertical){
 const part=(x,z,w,d,c,y)=>vertical?slab(z,x,d,w,c,y):slab(x,z,w,d,c,y)
 part(0,offset,900,14,0x75848a,-.53)
 part(0,offset,900,10,0x41444c,-.47)
 for(let x=-360;x<=360;x+=8)part(x,offset,3.5,.19,0xc8c5ab,-.32)
 for(let x=-305;x<300;x+=29){
  const lane=offset+(random()>.5?2.5:-2.5)
  const [a,b]=vertical?[lane,x]:[x,lane]
  block(a,.24,b,vertical?2:4.4,1.1,vertical?4.4:2,[0xcfd8df,0x2e5475,0xb85039,0xe0ab4d][Math.floor(random()*4)])
  block(a,1,b,vertical?1.7:2.5,.65,vertical?2.5:1.7,0x435568)
 }
}
for(const sign of [-1,1]){
 for(const n of [0,74,148]){
  road(sign*(X+n),true)
  road(sign*(Z+n),false)
 }
 for(let i=-X+12;i<X-9;i+=8)if(Math.abs(i)>12)tree(i,sign*(Z-10),5+random()*2)
 for(let i=-Z+15;i<Z-12;i+=9)if(Math.abs(i)>10)tree(sign*(X-10),i)
 for(const side of [-1,1]){
  const x=sign*(X-22),z=side*(Z-22)
  slab(x,z,27,21,0x37684d)
  for(let n=0;n<10;n++){
   const tx=x+random()*24-12,tz=z+random()*17-8
   if(Math.max(Math.abs(tx),Math.abs(tz))>80+extra)tree(tx,tz)
  }
  for(let n=-3;n<=3;n++)slab(sign*(X-10)+n,side*Z,.5,8,0xd2d1bc,-.28)
 }
}
function building(x,z,w,d,h,kind){
 const shop=kind==='shop',house=kind==='home',glass=kind==='office'
 const accent=shop?[0xb14133,0xd69437,0x14847d][Math.floor(random()*3)]:0x245588
 slab(x+2,z-1,w+4,d+3,0x243a38,-.51)
 block(x,h/2-.5,z,w,h,d,glass?0x204863:house?0xf3ce94:0xafb7bb)
 for(const sign of [-1,1]){
  for(let y=1.7;y<h-1;y+=3.5){
   if(house){
    for(const i of [-1,0,1])block(x+i*w*.3,y,z+sign*d/2,1.6,1.8,.22,random()>.6?0xffcf81:0x314451)
   }else{
    block(x,y,z+sign*d/2,w-.8,2,.25,shop?0x194060:0x5084a4)
    block(x+sign*w/2,y,z,.25,2,d-.8,0x437693)
   }
  }
  if(shop)for(let k=0;k<10;k++)block(x-w/2+(k+.5)*w/10,3.25,z+sign*(d/2+1),w/10,.7,2.5,k%2?accent:0xf1dfbd)
 }
 if(house){
  block(x,h-.4,z,w+1,.55,d+1,0x4a3934)
  block(x,h+1,z,w*.79,3.5,d*.79,random()>.45?0xcd5934:0x414f61,Math.PI/4,3)
  block(x+3,h+1,z,1.1,3,1.1,0x785647)
 }else{
  block(x,h-.5,z,w+1,.8,d+1,glass?0x72a1be:accent)
  block(x,h,z,w-.6,.5,d-.6,0x87949e)
  block(x-2,h+.7,z,w*.3,1.5,d*.48,0x556674)
  if(glass)for(let i=-2;i<=2;i++)block(x+i*w/5,h/2,z,.48,h,d+.6,0x90acb9)
 }
}
// Glass business centre, shops and housing along the avenues.
for(const side of [-1,1]){
 for(let i=-4;i<=4;i++){
  const x=i*22,z=side*(Z+20)
  building(x,z,17,16,6,'shop')
  tree(x+10,z+side*6)
  building(x,z+side*29,14,13,7+3*(i&1),'home')
  tree(x-7,z+side*16)
 }
 for(let i=-3;i<=3;i++){
  const z=i*21
  if(side===1&&Math.abs(i)<=2)continue
  building(side*(X+21),z,17,15,7,'shop')
  tree(side*(X+10),z+8)
 }
}
for(const z of [-40,-12,16,44])building(-X-49,z,21,21,z===-12?34:20,'office')
// Low-rise corner plots and a simplified skyline beyond the second avenue.
for(const sx of [-1,1])for(const sz of [-1,1]){
 for(const dx of [20,49])for(const dz of [20,48]){
  const x=sx*(X+dx),z=sz*(Z+dz)
  building(x,z,14,13,6+random()*5,'home')
  tree(x+9,z+6)
  tree(x-8,z-8)
 }
}
// Neighbourhoods follow the avenues as the stadium grows.
for(const sx of [-1,1])for(const sz of [-1,1]){
 for(let i=0;i<11;i++)for(let j=0;j<11;j++){
  const x=sx*(i<4?12+i*24:X+94+(i-4)*29)
  const z=sz*(j<4?12+j*24:Z+94+(j-4)*29)
  if(i<4&&j<4||(i===6&&j<7)||(j===6&&i<7))continue
  const h=10+random()*Math.min(46,Math.hypot(x,z)/7)
  if((i+j)%3===1&&i<7&&j<7)building(x,z,16,15,10,'home')
  else{
   const glass=random()>.36
   block(x,h/2-1,z,16,h,16,glass?0x314961:0xc2b599)
   block(x,h-1,z,17,1,17,0xdbe0df)
   block(x,h,z,6,2,5,0x84919b)
   for(let y=2;y<h-2;y+=3.8){
    const warm=style.evening&&random()>.7
    block(x,y,z,16.3,2.1,16.3,warm?0xffcd83:glass?0x597897:0x455665,0,warm?1:0)
   }
   for(let k=-6;k<=6;k+=4){
    block(x+k,h/2-1,z,.35,h,16.6,0xbcc5cb)
    block(x,h/2-1,z+k,16.6,h,.35,0xbcc5cb)
   }
  }
  tree(x+10,z+9,8+random()*7)
  tree(x-10,z-9,7+random()*7)
 }
 // Wooded blocks between the outer avenues.
 for(const side of [0,1])for(let n=0;n<68;n++){
  const depth=X+87+random()*48,along=random()*91
  tree(sx*(side?depth:along),sz*(side?along:depth),7+random()*8)
 }
 for(let i=0;i<330;i++){
  const x=random()*530,z=random()*530
  if(Math.max(x,z)>X+150)tree(x*sx,z*sz,8+random()*14)
 }
}
for(const sign of [-1,1]){
 for(let i=0;i<28;i++){
  const z=sign*(61+random()*26)
  tree(-X-36-random()*23,z,6+random()*6)
  tree(X+36+random()*23,z,6+random()*6)
 }
}
// Players' base: practice pitch, clubhouse, fenced perimeter and training goals.
const baseX=X+37
slab(baseX,0,56,105,0x407c56)
building(baseX,-37,44,16,9,'base')
building(baseX+13,45,19,9,5,'base')
for(let i=-3;i<=3;i++)tree(baseX-26,i*14)
for(const sign of [-1,1]){
 block(baseX+sign*22,1,6,.22,2.6,63,0xacc4c8)
 block(baseX,1,6+sign*31,6,2.1,.9,0xd6e1ec)
 for(let i=-2;i<=2;i++)block(baseX+sign*23,2,6+12*i,.36,5,.36,0xe7e0c3)
}
const occupancy235=standFill246(office)
// Pick actual occupied seats nearest each supporter group.
const displays=new Map(),motions=[]
function groupSeat(sector,col,row,rows,x,y,z,r){
 const group=Math.floor(col/24),key=sector*8+group
 const score=Math.abs(col%24-12)+2*Math.abs(row-rows*(group%2?.55:.29))
 if(!displays.has(key)||score<displays.get(key).score)displays.set(key,{score,x,y,z,r,group})
}
let glowTexture
function standDisplay({x,y,z,r,group},key){
 const phase=key*2.39
 if(group===2||group===5){
  if(!glowTexture){
   const pad=document.createElement('canvas');pad.width=pad.height=64
   const ctx=pad.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
   for(const [at,color] of [[0,'#fff'],[.08,'#fff5ad'],[.2,'#ff5213'],[.47,'#ff180088'],[1,'#ff000000']])g.addColorStop(at,color)
   ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
   glowTexture=new T.CanvasTexture(pad)
  }
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowTexture,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(glow)
  motions.push(t=>{
   const size=10+1.2*sin(t*12+phase)+sin(t*7+phase)
   glow.scale.set(size,size*1.17,1)
   glow.position.set(x+.48*cos(t*2+phase),y+2.25+.2*sin(t*3+phase),z)
  })
  return
 }
 const pole=new T.Group()
 pole.position.set(x,y+1,z);pole.rotation.y=r;scene.add(pole)
 const shaft=new T.Mesh(new T.CylinderGeometry(.055,.07,5.5,5),mat(0xd1d5dc))
 shaft.position.y=2.75;pole.add(shaft)
 const geo=new T.PlaneGeometry(5,3,10,6),v=geo.attributes.position
 const colors=[]
 for(let i=0;i<v.count;i++){
  const c=new T.Color(i<11||i>=66||(group%2&&i>=33&&i<44)?kitInk(fanColor235):fanColor235)
  colors.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const cloth=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 cloth.position.set(2.5,4,0);pole.add(cloth)
 motions.push(t=>{
  pole.rotation.z=.31*sin(t*2.7+phase)
  for(let i=0;i<v.count;i++){
   const u=i%11/10
   v.setZ(i,u*.85*sin(8*u-5*t+phase+Math.floor(i/11)*.16))
   v.setY(i,1.5-Math.floor(i/11)*.5+u*(.26*cos(7*u-t*5+phase)-.28))
  }
  v.needsUpdate=true;geo.computeVertexNormals()
 })
}
const fanColor235=office.color||'#135fee'
const jerseys=[.54,.74,.89,1,1.13].map(k=>new T.Color(fanColor235).multiplyScalar(k))
const fans=randomFor(Math.floor((office.matchSeed||0)/1000)+748)
function supporter(x,y,z,width,step,r){
 const kit=jerseys[fans(jerseys.length)]
 const tone=[0xe8aa78,0x995637,0xf0bc93,0xa56a49,0xf9ca9d][fans(5)]
 const hair=[0x281d1a,0x513329,0xbf8751,0x181720,kit][fans(5)]
 const pose=fans(16),h=(.9+fans(32)/100)*step,w=Math.min(width*.94,.73*step)
 const dx=cos(r)*w,dz=-sin(r)*w,shift=(fans(21)-10)/100
 x+=dx*shift;z+=dz*shift
 // Tapered shirt, head and hair share geometry across the entire stadium.
 block(x,y+h*.57,z,w,h,.53*step,kit,r,4)
 block(x,y+h+.23*step,z,.225*step,.26*step,.23*step,tone,r,5)
 block(x,y+h+.37*step,z,.245*step,.165*step,.25*step,hair,r,5)
 if(pose>5)return
 for(const sign of [-1,1]){
  if(pose>2&&sign!==(pose===3?-1:1))continue
  tmp.position.set(x+sign*dx*.55,y+h+.23*step,z+sign*dz*.55)
  tmp.scale.set(.13*step,.69*step,.14*step)
  tmp.rotation.set(0,r,-sign*.35,'YXZ')
  tmp.updateMatrix()
  batches[0].push([tmp.matrix.clone(),tone])
 }
 if(pose===0){
  block(x,y+h+.62*step,z,w*1.65,.24*step,.1*step,kit,r)
  block(x,y+h+.68*step,z,w*1.68,.06*step,.11*step,0xffefc7,r)
 }
}
growth.forEach((fraction,sector)=>{
 const strip=(a,y,b,h,color,bright=false)=>band(a,y,b,h,color,bright,sector)
 strip(56,0,56,1.4,0x152139)
 strip(56,1.4,56.5,1.4,0xc6daeb)
 const r=sector%2?0:pi/2
 const rows=14+Math.round(32*fraction),step=(14+32*fraction)/rows
 const radius=70.5+32*fraction,top=10.55+20.8*fraction
 const lettering=seatLetters224(office,sector,rows)
 const occupiedSeats=stands239(rows,occupancy235[sector],sector,office.matchSeed)
 for(let j=0;j<rows;j++){
  const a=56.5+j*step,y=1.45+j*step*.65
  strip(a,y,a+step,y,0x354861)
  strip(a+step,y,a+step,y+.65*step,0x22334a)
  for(let i=0;i<10;i++)for(let k=0;k<19;k++){
   const [x,z]=standPoint154(a+.5*step,sector,(i+(k+.5)/19)/10)
   const width=Math.abs(standPoint154(a,sector,0)[sector%2?0:1])/95
   const col=i*19+k
   const occupied=occupiedSeats[j*190+col]
   if(occupied){
    supporter(x,y,z,width,step,r)
    groupSeat(sector,col,j,rows,x,y,z,r)
    continue
   }
   const letter=lettering?.(col,j)
   const c=letter??(lettering?0x102d66:k===0?0xa3acbb:j%14>=10&&j%14<=11?0xd2edff:[0x123979,0x1f478b,0x224f9a,0x225199][(k*13+i*7+j)%4])
   block(x,y+.31*step,z,width*.86,.58*step,(sector%2&&j<14?1.95:.85)*step,c,r,letter!=null?1:0)
  }
 }
 for(const t of [0,1]){
  const g=new T.BufferGeometry()
  const p=(a,y)=>{const [x,z]=standPoint154(a,sector,t);return [x,y,z]}
  g.setAttribute('position',new T.Float32BufferAttribute([...p(56,0),...p(56,1.45),...p(radius,top),...p(radius+3,top),...p(radius+3,0)],3))
  g.setIndex([0,1,2,0,2,3,0,3,4])
  mesh(g,new T.MeshBasicMaterial({color:0x364961,side:T.DoubleSide}))
 }
 strip(radius,0,radius+2.5,top,0x102236)
 const floors=2+Math.floor(fraction*4),dy=top/floors
 for(let i=0;i<40;i++){
  const [x,z]=standPoint154(radius+3,sector,(i+.5)/40)
  const wall=(offset,y,w,h,d,col,bright=0)=>block(x+(sector%2?0:Math.sign(x)*(offset-3)),y,z+(sector%2?Math.sign(z)*(offset-3):0),w*(radius+3)/73,h,d,col,r,bright)
  for(let j=0;j<floors;j++){
   wall(2.55,dy*(j+.5),2.56,dy-.75,.5, i%10===0?0x122236:0x213246)
   wall(2.9,dy*j+.3,3.65,.55,.72,0xaec6d9)
   if(i%2&&j)wall(3,dy*(j+.62),1.85,.65,.6,0xaeeaff,1)
  }
  wall(3,top/2,.34,top,1.4,0xd3d9db)
  if(i%10===0){wall(3.5,2,4,4,2,0x061324);wall(3.5,4.15,4.8,.4,2.5,0xffc862,1)}
 }
 strip(radius-.2,top,radius+4.3,top+1,0xe9e6d9)
 strip(radius+4.3,top+1,radius+4.3,top,0xd7d8d5)
 strip(radius+4.32,top,radius+4.32,top-.4,0x83dfff,true)
})
// Home entrance on the south facade, beyond the last finished row.
const front=76+32*growth[3]
if(!style.gate){
 block(0,5,front,23,1,7,0xf2bc43)
 for(let i=-10;i<=10;i+=4)block(i,2.4,front+2,.65,5,.65,0xe1aa3d)
}
for(const sign of [-1,1]){
 for(const i of [25,56]){
  block(sign*i,1.25,front,6,3,4,0x192030)
  block(sign*i,3,front,6.6,.6,4.6,0xf6bd45)
 }
 for(let j=0;j<6;j++){
  const x=sign*(X-58+j*6)
  block(x,.25,Z-8,.34,2.1,.34,0x394252)
  block(x,1.44,Z-8,.43,.4,.43,0xffdb7a,0,1)
 }
}
if(style.gate||style.statues){
 block(0,.15,front+4,42,.35,11,0x59687c)
 const trim=style.gate===1?0xffbe50:0x62dbff
 if(style.gate){
  block(0,4,front,26,8,4,0x0b1629)
  for(let x=-12;x<=12;x+=4){
   block(x,4,front+2,1.3,8,2,0x9eaabe)
   block(x,4,front+3,.44,8,.2,trim,0,1)
  }
  block(0,8,front,29,1,7,trim,0,1)
  if(style.gate===1){
   const arch=mesh(new T.TorusGeometry(12,.7,8,36,pi),mat(trim))
   arch.scale.y=.45;arch.position.set(0,8,front+3)
  }else for(let i=0;i<3;i++)block(0,9+i,front,24-i*5,.45,5,trim,0,1)
 }
 if(style.statues)for(const d of [-1,1]){
  const metal=new T.MeshPhongMaterial({color:style.statues===1?0xe69d47:0xe6f4ff,shininess:70})
  const point=([x,y,z])=>new T.Vector3((17+1.6*x)*d,2+y*1.6,front+5+z*1.6)
  function sphere(p,r){mesh(new T.SphereGeometry(r,12,10),metal).position.copy(point(p))}
  function limb(a,b,r,s=r){
   const p=point(a),q=point(b),v=q.clone().sub(p)
   const part=mesh(new T.CylinderGeometry(s,r,v.length(),10),metal)
   part.position.lerpVectors(p,q,.5)
   part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  block(d*17,1,front+5,6,2,6,0x172135)
  block(d*17,2,front+5,6,.22,6,0xffcf79,0,1)
  sphere([0,5.9,0],.82);limb([0,2.9,0],[0,5.3,0],.85,1.14)
  for(const k of [-1,1]){
   const knee=[k*.72,1.6,k>0?.6:0],foot=[k*1.1,.2,k>0?.9:-.3]
   limb([k*.31,3,0],knee,.55,.39);limb(knee,foot,.39,.27);sphere(foot,.4)
   const elbow=[k*1.44,5+k,0]
   limb([k*.54,5,0],elbow,.38);limb(elbow,[k*1.9,5+k*2,.4],.33,.24)
  }
  sphere([1.66,.57,1.35],.9)
 }
}
const lamp=style.lights===2?0xffce73:style.lights===1?0x98edff:0xfffafa
if(roof){
 const inner=roofEdge225(size),base=13.5+20.8*size
 growth.forEach((fraction,sector)=>{
  const outer=75+32*fraction,height=base+1+(outer-inner)/16
  const profile=canopy281(style.canopy,inner,base,outer,height)
  for(let i=0;i<20;i++){
   for(let j=1;j<profile.length;j++){
    const [a,b]=profile[j-1],[c,d]=profile[j]
    band(a,b,c,d,i%2?0xb9cce1:0xdde8ef,false,sector,i/20,(i+1)/20)
    band(a,b+.25,c,d+.25,0x536c85,false,sector,i/20,i/20+.003)
   }
   const support=height-10-20.8*fraction
   const [x,z]=standPoint154(outer-2,sector,i/20)
   block(x,height-support/2,z,.86,support,1,0xdbe8ef)
  }
  band(outer,height,outer,height-1.6,0x859bb3,false,sector)
  band(inner,base,inner,base-1.2,0x97c9ed,false,sector)
  for(let i=0;i<12;i++){
   const t=(i+.5)/12
   const span=style.lights===1?.037:.024
   band(inner,base-1.2,inner-.6,base-2.1,style.evening?lamp:0xcad3db,true,sector,t-span,t+span)
  }
  if(style.evening){
   const [x,z]=standPoint154(inner-1,sector,.5)
   const beam=new T.SpotLight(lamp,5200,110,1.04,.75,2)
   beam.position.set(x,base-2,z)
   beam.target.position.set(x*.38,0,z*.38)
   scene.add(beam,beam.target)
  }
 })
}
const paint=document.createElement('canvas');paint.width=2048;paint.height=1350
const ctx=paint.getContext('2d');ctx.scale(2048/112,1350/74);ctx.translate(56,37)
ctx.fillStyle='#45772e';ctx.fillRect(-56,-37,112,74)
if(style.lawn===2){
 ctx.save();ctx.beginPath();ctx.rect(-52.5,-34,105,68);ctx.clip()
 for(let i=12;i>0;i--){ctx.fillStyle=i%2?'#80ac42':'#518a32';ctx.beginPath();ctx.arc(0,0,i*5.5,0,tau);ctx.fill()}
 ctx.restore()
}else if(style.lawn===1){
 for(let i=0;i<12;i++)for(let j=0;j<8;j++){
  ctx.fillStyle=(i+j)%2?'#80ac42':'#518a32';ctx.fillRect(-52.5+i*8.75,-34+j*8.5,8.76,8.51)
 }
}else for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#78a93e':'#589036';ctx.fillRect(-52.5+i*8.75,-34,8.76,68)}
ctx.strokeStyle='#efffea';ctx.lineWidth=.32;ctx.strokeRect(-52.5,-34,105,68)
function arc(x,z,r,a=0,b=tau){ctx.beginPath();ctx.arc(x,z,r,a,b);ctx.stroke()}
arc(0,0,9.15);arc(0,0,.3);ctx.fillStyle='white';ctx.fillRect(-.16,-34,.32,68)
for(let sign of [1,-1]){
 ctx.save();ctx.scale(sign,1);ctx.strokeRect(36,-20.16,16.5,40.32);ctx.strokeRect(47,-9.16,5.5,18.32);arc(41.5,0,.24);arc(41.5,0,9.15,2.22,4.06);ctx.restore()
 for(let z of [-3.66,3.66])block(52.5*sign,1.24,z,.22,2.48,.22,0xffffff)
 block(52.5*sign,2.5,0,.22,.22,7.55,0xffffff)
 for(let i=-8;i<=8;i++){block(54.7*sign,1.2,i*.45,.05,2.4,.05,0xffffff);block(53.6*sign,2.4,i*.45,2.2,.05,.05,0xffffff)}
 for(let i=0;i<6;i++)block(54.7*sign,i*.45,0,.05,.05,7.4,0xffffff)
}
ctx.fillStyle='#fff9b017'
for(let n=0;n<38000;n++)ctx.fillRect(random()*105-52.5,random()*68-34,.045,.18)
const tex=new T.CanvasTexture(paint);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
const grass=mesh(new T.PlaneGeometry(112,74),roof&&style.evening?new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0x888888}):new T.MeshBasicMaterial({map:tex}));grass.rotation.x=-pi/2;grass.position.y=.11
if(!roof)for(const x of [-1,1])for(const z of [-1,1]){
 const X=(77+extra)*x,Z=(77+extra)*z,H=26+20*size,r=Math.atan2(x,z)
 for(let k of [-1,1])block(X+k*.65,H/2,Z,.44,H,.5,0x9baebf)
 for(let j=0;j<H/2.7;j++)block(X,2+j*2.7,Z,1.45,.15,.22,0x97a9b8)

 if(style.evening){
  const glow=new T.PointLight(lamp,1250,55)
  glow.position.set(X*.92,H-3,Z*.92);scene.add(glow)
 }
 if(style.lights){
  const w=style.lights===1?18:8,h=style.lights===1?4:10
  block(X,H,Z,w,h,1.4,0x122741,r)
  for(let j=1;j<h;j+=2)block(X,H+j-h/2,Z,w-1,1,1.6,lamp,r,1)
  continue
 }
 block(X,H,Z,9,4,.75,0x485970,r)
 for(let j=-3;j<=3;j++)for(let h=-1;h<=1;h++)block(X+j*cos(r),H+h,Z-j*sin(r),.8,.78,1,0xf0ffff,r,1)
}
displays.forEach(standDisplay)
const practice=mesh(new T.PlaneGeometry(66,43),grass.material)
practice.rotation.order='YXZ'
practice.rotation.set(-pi/2,pi/2,0)
practice.position.set(baseX,-.34,6)
batches.forEach((arr,j)=>{
 if(!arr.length)return
 const geometry=j===4?new T.CylinderGeometry(.52,.39,1,6):j===5?new T.IcosahedronGeometry(1,0):j===2?new T.DodecahedronGeometry(1):j===3?new T.ConeGeometry(1,1,4):new T.BoxGeometry()
 const m=new T.InstancedMesh(geometry,j===1?mat(0xffffff):new T.MeshLambertMaterial(),arr.length)
 arr.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c))})
 m.castShadow=m.receiveShadow=j!==1
 scene.add(m)
})
const labels=[...root.querySelectorAll('i')],smooth=x=>.5-.5*cos(pi*Math.min(1,Math.max(x,0)))
function draw(a,e,approach){
 const seconds=performance.now()/1000
 motions.forEach(update=>update(seconds))
 const R=approach*(368-50*cos(e)**2+37*sin(a)**2)*(1+.4*size)
 cam.position.set(R*cos(e)*sin(a),R*sin(e),R*cos(e)*cos(a));cam.lookAt(0,13+size*12,0);renderer.render(scene,cam)
 labels.forEach((l,i)=>{const u=pi+i*pi/2,v=new T.Vector3((69+32*growth[i])*cos(u),roof?18+22*size:13+21*growth[i],(69+32*growth[i])*sin(u)).project(cam);l.style.left=(50+50*v.x)+'%';l.style.top=(50-50*v.y)+'%';l.style.opacity=smooth((e-.47)/.42)})
}
function dispose(){
 scene.traverse(obj=>{
  obj.geometry?.dispose()
  obj.material?.dispose()
  if(obj.isInstancedMesh)obj.dispose()
 })
 glowTexture?.dispose()
 light.shadow.dispose()
 tex.dispose()
 renderer.dispose()
 renderer.forceContextLoss()
}
return {canvas,draw,dispose}
}
