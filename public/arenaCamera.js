// Model each completed sector independently. Existing roofs retain a level rim.
function stadiumGrowth150({levels,roof,capacity}){
 if(roof||!levels)return Array(4).fill((capacity-10000)/140000)
 return levels.map(n=>n<=5?n*8/140:(40+(n-5)*50/6)/140)
}
// A rectangular pitch transitions to a square perimeter over the first tier.
function standPoint154(radius,side,t){
 const x=radius,z=radius-19*Math.max(0,1-(radius-56)/14.5)
 const k=1-2*t
 return [[-x,z*k],[-x*k,-z],[x,-z*k],[x*k,z]][side]
}
if(typeof module!=='undefined')module.exports={standPoint154,stadiumGrowth150,orbit150}

// A small projected scene starts immediately and remains usable without WebGL.
function arenaPreview150(canvas,office){
 canvas.width=800
 canvas.height=472
 const ctx=canvas.getContext('2d')
 const {cos,sin,PI}=Math,levels=stadiumGrowth150(office),size=Math.min(...levels)
 const lots=[]
 for(let i=-8;i<=8;i++)for(let j=-7;j<=7;j++){
  if(Math.abs(i)<5&&Math.abs(j)<4)continue
  lots.push([i*(25+size*7),j*(25+size*9),6+(i*i+j*j)%12])
 }
 return (a,e,approach)=>{
  const scale=2.55/(approach*(1+.42*size))
  const depth=(x,z)=>x*sin(a)+z*cos(a)
  const point=(x,z,h=0)=>[400+scale*(x*cos(a)-z*sin(a)),245+scale*(depth(x,z)*sin(e)-h*cos(e))]
  function poly(color,...pts){
   ctx.beginPath()
   for(const p of pts)ctx.lineTo(...p)
   ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  ctx.fillStyle='#344d4a';ctx.fillRect(0,0,800,472)
  lots.sort((p,q)=>depth(p[0],p[1])-depth(q[0],q[1]))
  for(const [x,z,h] of lots){
   const roof=[point(x-7,z-7,h),point(x+7,z-7,h),point(x+7,z+7,h),point(x-7,z+7,h)]
   const floor=roof.map(([u,v])=>[u,v+h*scale*cos(e)])
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    poly(i%2?'#536476':'#374455',floor[i],floor[j],roof[j],roof[i])
   }
   poly(h<10?'#ac6750':'#8598a8',...roof)
  }
  ctx.save()
  ctx.translate(400,245);ctx.scale(scale,scale*sin(e));ctx.rotate(a)
  ctx.fillStyle='#65747b';ctx.fillRect(-108-size*32,-81-size*32,216+64*size,162+64*size)
  ctx.fillStyle='#115347';ctx.fillRect(-56,-37,112,74)
  for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#35974f':'#2c8548';ctx.fillRect(-52.5+i*8.75,-34,8.8,68)}
  ctx.strokeStyle='#fff';ctx.lineWidth=.55
  ctx.strokeRect(-52.5,-34,105,68);ctx.strokeRect(0,-34,52.5,68)
  ctx.beginPath();ctx.arc(0,0,9.15,0,2*PI);ctx.stroke()
  for(const s of [-1,1]){ctx.strokeRect(s*36,-20,s*16.5,40);ctx.strokeRect(s*47,-9,s*5.5,18)}
  ctx.restore()
  const parts=Array.from({length:80},(_,i)=>i)
  const xy=(i,r)=>standPoint154(r,Math.floor(i/20)%4,i%20/20)
  const dist=i=>depth(...xy(i+.5,72+32*size))
  parts.sort((i,j)=>dist(i)-dist(j))
  for(const i of parts){
   const level=levels[Math.floor(i/20)],r=74+32*level,h=11+21*level
   const p=(k,b,y)=>point(...xy(k,b),y)
   const band=(color,b,y,c,w)=>poly(color,p(i,b,y),p(i+1,b,y),p(i+1,c,w),p(i,c,w))
   band('#2262bd',56,1,r,h)
   band('#d3e4eb',r-2,h-1,r,h)
   if(i%2===0)poly('#829aad',p(i,56,1),p(i+.14,56,1),p(i+.14,r,h),p(i,r,h))
   if(depth(...xy(Math.floor(i/20)*20+10,r))>0){
    band(i%2?'#233e58':'#38516b',r,0,r,h)
    band('#9ad0ef',r,h-2,r,h-1)
    if(i%5===0)band('#ffcc66',r,3,r,4)
   }
   if(office.roof)band(i%2?'#a6bed3':'#dbe6ec',59,h+2,r,h+5)
  }
 }
}

function orbit150(root,canvas,previous,draw){
const pi=Math.PI,tau=2*pi,smooth=x=>.5-.5*Math.cos(pi*Math.min(1,Math.max(x,0)))
const duration=36, startAz=pi/6, startEl=28*pi/180
let {az=startAz,el=startEl,clock=0,manual=false}=previous||{}
let active=true,drag,prev=0,frame,visible=true
function show(a,e){
 az=a;el=e
 const approach=1-.13*smooth(1-Math.abs(2*clock/duration-1))
 draw(a,e,approach)
}
function movie(seconds){
 clock=Math.min(duration,seconds)
 if(clock===duration)return show(startAz,startEl)
 const x=clock/duration
 // Ease into and out of the orbit over the first and last tenth.
 const turns=(x<.1?5*x*x:x>.9?.9-5*(1-x)**2:x-.05)/.9
 show(startAz+tau*turns,startEl)
}
function run(v){
 active=v
 cancelAnimationFrame(frame)
 prev=performance.now()
 if(active&&visible&&!manual&&clock<duration)frame=requestAnimationFrame(tick)
}
function tick(t){
 if(!root.isConnected)return
 if(t-prev>=32){
  const dt=(t-prev)/1000
  movie(clock+dt)
  if(clock===duration)return
  prev=t
 }
 frame=requestAnimationFrame(tick)
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,az,el}
 run(false)
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!dx&&!dy&&!manual)return
 manual=true
 show(drag.az-dx*tau/canvas.clientWidth,Math.max(.35,Math.min(1.55,drag.el+dy*2/canvas.clientHeight)))
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(drag?.id!==e.pointerId)return
 drag=null
 run(true)
}
const observer=window.IntersectionObserver&&new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;run(active)})
observer?.observe(root)
function dispose(){
 observer?.disconnect()
 cancelAnimationFrame(frame)
 return {az,el,clock,manual}
}
show(az,el)
run(true)
return dispose
}
