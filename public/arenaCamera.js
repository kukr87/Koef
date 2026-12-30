// Model each completed sector independently. Existing roofs retain a level rim.
function stadiumGrowth150({levels,roof,capacity}){
 if(roof||!levels)return Array(4).fill((capacity-10000)/140000)
 return levels.map(n=>n<=5?n*8/140:(40+(n-5)*50/6)/140)
}
// A rectangular pitch transitions to a square perimeter over the first tier.
function canopy281(kind,inner,base,outer,height){
 const steps=kind===1?8:kind===2?4:1
 const ridge=Math.min(6,(outer-inner)*.22)
 return Array.from({length:steps+1},(_,i)=>{
  const t=i/steps
  const lift=kind===1?Math.sin(Math.PI*t):kind===2?i%2:0
  return [inner+(outer-inner)*t,base+(height-base)*t+ridge*lift]
 })
}
function roofEdge225(size){return 59+.18*(16+32*size)}
function standPoint154(radius,side,t){
 const x=radius,z=radius-19*Math.max(0,1-(radius-56)/14.5)
 const k=1-2*t
 return [[-x,z*k],[-x*k,-z],[x,-z*k],[x*k,z]][side]
}
if(typeof module!=='undefined')module.exports={standPoint154,stadiumGrowth150,orbit150}

function seatLetters224(office,sector,rows){
 if(office.crowd!=null)return
 const colors=[null,[0xffd350],[0xffffff,0xff4539],[0xffffff]][office.decor?.seats]
 let mask
 if((sector===1||sector===3)&&colors&&office.title){
  const pad=document.createElement('canvas');pad.width=190;pad.height=rows
  const pen=pad.getContext('2d')
  pen.scale(1.65,1);pen.font='900 '+Math.floor(rows*1.13)+'px Arial';pen.textAlign='center';pen.textBaseline='middle'
  if(office.roof){pen.translate(0,rows*.39);pen.scale(1,.58)}
  pen.fillText(office.title.toUpperCase(),95/1.65,rows*.54,(office.roof?126:172)/1.65)
  mask=pen.getImageData(0,0,190,rows).data
 }
 if(mask)return (col,j)=>mask[((rows-1-j)*190+col)*4+3]>85?colors[Math.floor(col*colors.length/190)]:null
}

// A small projected scene starts immediately and remains usable without WebGL.
function arenaPreview150(canvas,office){
 canvas.width=800
 canvas.height=472
 const ctx=canvas.getContext('2d')
 const {cos,sin,PI}=Math,levels=stadiumGrowth150(office),size=Math.min(...levels)
 const letters=levels.map((_,i)=>seatLetters224(office,i,14))
 const crowd=office.crowd==null?null:standFill246(office).map((ratio,sector)=>stands239(14,ratio,sector,office.matchSeed||0))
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
   if(crowd){
    const section=crowd[Math.floor(i/20)]
    const now=performance.now()/1000
    for(let j=0;j<14;j++)for(let k=0;k<9;k++){
     if(!section[j*190+Math.floor(i%20*9.5)+k])continue
     const [x,y]=p(i+k/9,56+(r-2-56)*j/14,1+(h-2)*j/14)
     ctx.fillStyle=office.color||'#135fee'
     ctx.fillRect(x,y-3,3,4)
     ctx.fillStyle='#deaa84'
     ctx.fillRect(x+1,y-4,1,1)
     if(i%4===1&&k===4&&j===6){
      const wave=4*sin(now*3+i)
      ctx.fillStyle='#ddd';ctx.fillRect(x,y-17,1,15)
      ctx.fillStyle=office.color||'#135fee';ctx.fillRect(x,y-17,12+wave,8)
      ctx.fillStyle='#fff';ctx.fillRect(x,y-14,12+wave,2)
     }
     if(i%10===3&&k===3&&j===4){
      ctx.fillStyle='#ff5121';ctx.fillRect(x,y-9,4,6+sin(now*9))
      ctx.fillStyle='#fff4a0';ctx.fillRect(x+1,y-8,2,4)
     }
    }
   }
   const letter=letters[Math.floor(i/20)]
   if(letter)for(let col=Math.ceil(i%20*9.5);col<(i%20+1)*9.5;col++)for(let j=0;j<14;j++){
    const c=letter(col,j)
    if(c==null)continue
    const u=i-i%20+col/9.5
    const seat=(v,n)=>p(v,56+(r-2-56)*n/14,1+(h-2)*n/14)
    poly('#'+c.toString(16).padStart(6,'0'),seat(u,j),seat(u+.11,j),seat(u+.11,j+1),seat(u,j+1))
   }
   if(office.roof){
    const profile=canopy281(office.decor?.canopy,roofEdge225(size),h+2,r,h+5)
    for(let j=1;j<profile.length;j++)band((i+j)%2?'#dbe6ec':'#a6bed3',...profile[j-1],...profile[j])
    if(office.decor?.evening)band(office.decor.lights===2?'#ffce73':'#eaffff',roofEdge225(size),h+2,roofEdge225(size),h+.7)
   }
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

// Each stand represents a scaled sample of its seats. Fill adjacent pairs first.
function stands239(rows,ratio,sector,kickoff=0){
 const count=rows*190, seats=new Uint8Array(count)
 const target=Math.round(count*ratio)
 if(!target)return seats
 if(target===count)return seats.fill(1)
 const random=randomFor(Math.floor(kickoff/1000)+sector*100003)
 const pairs=Array.from({length:count/2},(_,i)=>2*i)
 for(let i=0;i<target;i+=2){
  const pos=random(pairs.length),seat=pairs[pos]
  pairs[pos]=pairs.at(-1)
  pairs.pop()
  seats[seat]=1
  if(i+1<target)seats[seat+1]=1
 }
 return seats
}

// Sectors B and D run along the touchlines. A and C are behind the goals.
function standFill246({crowd=0,capacity,sectorSeats,levels}){
 // Older replays have construction levels but no sector totals.
 const seats=sectorSeats||levels?.map((n,i)=>2500+n*(i%2?2500:1500)+500*((n>=11)+(n>=17)))||[1,1,1,1]
 const sides=seats[1]+seats[3],ends=seats[0]+seats[2]
 const spectators=crowd*(sides+ends)/capacity
 const side=Math.min(1,Math.max(0,spectators/sides))
 const end=Math.min(1,Math.max(0,(spectators-sides)/ends))
 return [end,side,end,side]
}
