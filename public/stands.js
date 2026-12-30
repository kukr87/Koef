// Absolute times keep celebrations in sync across scoreboard refreshes.
const cheerDuration51=4000
function cheerTimes51(game,reversed=false,banner=""){
 const end=game.end??fullTime47(game)
 const time=m=>game.end?MatchEngine.scheduledFraction(m,end)*7200000:time32(game,m)
 const cues=banner?[15,55].map(m=>({at:game.started+time(m),banner,duration:5000})):[]
 for(const m of [20,40,60,80])cues.push({at:game.started+time(m),side:0})
 for(const m of [30,60,85]){
  const at=game.started+time(m)
  cues.push({at,side:1},{at,kind:'ovation'})
 }
 let homeGoals=0
 for(const event of game.events){
  if(event.type!=='shot')continue
  const team=reversed?1-event.side:event.side
  const at=game.started+time(event.minute)
  const reveal=at+revealDelay45(game,event)
  const scored=GoalReplay.valid(event)
  const reaction=scored?reveal+GoalReplay.duration:reveal
  cues.push({kind:'build',at,duration:reveal-at,team})
  if(scored){
   cues.push({kind:'goal',at:reaction,team,sector:team?3:homeGoals++%3})
  }else{
   cues.push({kind:'miss',at:reaction,duration:3000,team})
  }
 }
 return cues.sort((a,b)=>a.at-b.at)
}
function activeCheers51(cues,now){
 return cues.filter(e=>e.at<=now&&now<e.at+(e.duration??cheerDuration51))
}
function reaction51(active,side){
 const goal=active.findLast(e=>e.kind==='goal')
 if(goal)return goal.team===side?goal:null
 return active.findLast(e=>e.team===side)||active.findLast(e=>e.kind==='ovation')
}
function stands51(game,sides){
 // The viewer's team can be listed first even when playing away.
 const reversed=sides[0].awayKit===true
 const host=sides[reversed?1:0]
 const seat=data.office.seats?.find(s=>host.owner?s.owner===host.owner:s.title===host.name)
 const banner=seat?.banner??(host.name===data.club.title||host.name===teams[0]?data.office.decor?.banner:'')
 const cues=cheerTimes51(game,reversed,banner)
 const tifo=game.venue?.decor?.tifo??(host.name===teams[0]||host.name===data.club.title?data.office.decor?.tifo:seat?.tifo)
 if(tifo)cues.unshift({at:game.started+(game.key?entranceMs41:0),tifo,duration:10000})
 const times=esc(JSON.stringify(cues))
 const clubs=(reversed?[sides[1],sides[0]]:sides).map((s,sector)=>{
   const color=shirt45({...s,awayKit:sector===1},1).color
   return {color,letter:Array.from(s.name)[0]||'T'}
 })
 return `<stadium-stand aria-hidden="true" data-times="${times}" data-clubs="${esc(JSON.stringify(clubs))}"></stadium-stand>`
}
if(typeof module!=='undefined')module.exports={cheerTimes51,cheerDuration51,activeCheers51,reaction51,stadiumMix69}
else {
 const W=840,H=80,sectorWidth=W/4,awayStart=3*sectorWidth
 const sideAt=x=>Number(x>=awayStart)
 const surface=(w,h)=>{
  const c=document.createElement('canvas')
  c.width=w*2;c.height=h*2
  const ctx=c.getContext('2d')
  ctx.scale(2,2)
  return ctx
 }
 function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function line(c,x,y,x2,y2,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
 }
 function glow(c,x,y,r,center,edge){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,center);g.addColorStop(.45,edge);g.addColorStop(1,'transparent')
  dot(c,x,y,r,g)
 }
 // Static crowd painted once per kit combination, including aisles and railings.
 const sections=new Map()
 function seats(clubs){
  const key=JSON.stringify([clubs])
  if(sections.has(key))return sections.get(key)
  const c=surface(W,H),rand=randomFor(873)
  c.fillStyle='#0c1421';c.fillRect(0,0,W,H)
  c.lineCap='round'
  const skin=['#d39470','#945940','#ffcc98','#bb7855','#633a30']
  for(let row=0;row<5;row++){
   const y=6+row*15
   for(let x=0;x<W;x+=12){
    const X=x+rand(5)+(row%2)*5,Y=y+rand(6)-3
    if(Math.abs(X-awayStart)<12||Math.abs(X-210)<8||Math.abs(X-420)<8)continue
    const kit=clubs[sideAt(X)].color
    const shade=rand(7)
    const face=skin[rand(5)],hair=['#19151b','#35251e','#71402c','#1c1923','#d6aa67'][rand(5)]
    const r=3.5+rand(3)*.35
    dot(c,X,Y+11,8,'#070d18')
    line(c,X-4,Y+10,X+4,Y+10,7,kit)
    line(c,X,Y+9,X,Y+16,10,kit)
    if(shade<3)line(c,X,Y+9,X,Y+16,9,shade===0?"#ffffff20":"#0713242b")
    if(rand(4)===0){
     for(const d of [-1,1]){
      line(c,X+5*d,Y+9,X+8*d,Y-4,2.8,face)
      line(c,X+4*d,Y+9,X+7*d,Y+4,4,kit)
      dot(c,X+8*d,Y-4,1.8,face)
     }
     if(rand(3)===0){
      line(c,X-9,Y-5,X+9,Y-5,3.6,kit)
      line(c,X-8,Y-5,X+8,Y-5,1,'#fff')
     }
    }
    dot(c,X,Y+2,r+.6,'#181420')
    dot(c,X,Y+1,r,face)
    dot(c,X,Y-1,r-.6,hair)
    line(c,X-3,Y+1,X+3,Y+1,2,face)
    if(rand(4)===0)line(c,X-4,Y-2,X+4,Y-2,2.8,kit)
    if(rand(3)===0)line(c,X-4,Y+6,X+4,Y+6,2,'#eee7d7')
   }
   c.fillStyle='rgba(5,9,21,'+(.28-row*.037)+')'
   c.fillRect(0,0,W,H)
  }
  for(const x of [210,420,630]){
   const w=x===awayStart?25:15
   for(let y=0;y<H;y+=6)line(c,x-w/2,y,x+w/2,y,3,'#4b5360')
   line(c,x,0,x,H,2,'#949798')
  }
  const rail=68
  c.fillStyle='#0d1119';c.fillRect(0,rail,W,12)
  for(let i=0;i<8;i++){
   const x=i*105,kit=clubs[sideAt(x)].color
   c.fillStyle=i%2===0?kit:'#202735';c.fillRect(x+1,rail+1,103,10)
   c.fillStyle=i%2===0?kitInk(kit):'#ecd58b'
   c.font='900 italic 9px Arial';c.textAlign='center'
   c.fillText('T R I U M P H',x+52,rail+9)
   for(let j=0;j<3;j++)for(const a of [6,86])c.fillRect(x+a+j*4,rail+3,2,5)
  }
  line(c,0,rail,W,rail,1,'#d7dfed88')
  const shadow=c.createLinearGradient(0,0,0,H)
  shadow.addColorStop(0,'#060915a8');shadow.addColorStop(1,'#06091500')
  c.fillStyle=shadow;c.fillRect(0,0,W,H)
  if(sections.size>=8)sections.delete(sections.keys().next().value)
  sections.set(key,c.canvas)
  return c.canvas
 }
 function fabric(club,side){
  const c=surface(64,40)
  c.fillStyle=club.color;c.fillRect(0,0,64,40)
  c.fillStyle=kitInk(club.color)
  c.fillRect(0,3,64,2);c.fillRect(0,35,64,2)
  c.textAlign='center';c.font='900 italic 25px Arial'
  if(side){c.translate(64,0);c.scale(-1,1)}
  c.fillText(club.letter.toUpperCase(),32,29)
  return c.canvas
 }
 // The same front-row supporters stay in their seats between cheers.
 function supporter(c,club,x,d,variant,lift,t,motion,flag,hem){
  const skin=['#e6a16e','#b26c49','#ffbf8f','#d68c5b'][variant%4]
  const ink='#101322',kit=club.color,trim=kitInk(kit)
  const swing=t*(4.8+.18*Math.cos(variant))+variant
  const sway=motion*lift*Math.sin(swing)
  const lean=hem?0:3*sway,head=hem?58-15*lift:58-21*lift+Math.abs(sway)
  c.save();c.translate(x,head);c.scale(d,1);c.lineCap='round'
  // Hips stay at the seat while the upper body leans with the pole.
  line(c,0,24,0,32,12,ink)
  line(c,0,22,lean,13,14,ink)
  line(c,0,22,lean,13,12,kit)
  c.translate(lean,0)
  line(c,-6,11,6,11,5,kit)
  line(c,0,4,0,9,5,skin)
  line(c,-5,8,1,10,2.3,trim)
  line(c,1,10,5,8,2.3,trim)
  line(c,-4,10,-3,18,2,trim)
  c.save();c.scale(.76,.94)
  dot(c,0,0,6.4,ink)
  dot(c,0,.6,5.6,skin)
  dot(c,0,-3,4.6,kit)
  line(c,-5.3,-2,5.3,-2,2.3,kit)
  line(c,-4,-3,4,-3,.8,trim)
  for(const sign of [-1,1])dot(c,sign*2.2,.3,.8,ink)
  line(c,-1,3,1,3,1+lift,ink)
  c.restore()
  function arm(sign,hx,hy){
   const sx=sign*6,sy=11
   const ex=(sx+hx)/2+sign*4,ey=(sy+hy)/2+4
   line(c,sx,sy,ex,ey,5,ink)
   line(c,sx,sy,ex,ey,4,kit)
   line(c,ex,ey,hx,hy,4,ink)
   line(c,ex,ey,hx,hy,2.8,skin)
   dot(c,hx,hy,2.5,ink);dot(c,hx,hy,2,skin)
  }
  if(hem){
   for(const sign of [-1,1])arm(sign,sign*10,hem(x+d*sign*10)-head)
   c.restore()
   return
  }
  const raise=Math.max(0,(lift-.25)/.75)
  if(flag){
   const tilt=.60*sway+.10,gx=10+2*sway,gy=22-7*raise
   if(raise){
    c.save();c.globalAlpha=raise
    wave(c,flag,gx,gy,t,swing,tilt,.68,variant,motion)
    c.restore()
   }
   arm(-1,gx,gy)
   arm(1,gx+9*Math.sin(tilt),gy-9*Math.cos(tilt))
  }else{
   const gx=11+4*raise+2*sway,gy=20-22*raise
   arm(-1,-10,20-22*raise)
   if(raise){
    c.save();c.globalAlpha=raise
    line(c,gx-1,gy+4,gx+3,gy-10,4,'#ee512a')
    // Draw the smoke in stadium coordinates so it drifts into the stand.
    c.save();c.scale(d,1);c.translate(-x-d*lean,-head)
    flare(c,x+d*(lean+gx+3),head+gy-10,t,variant,motion)
    c.restore();c.restore()
   }
   arm(1,gx,gy)
  }
  c.restore()
 }
 function wave(c,cloth,x,y,t,swing,tilt,size,phase,motion){
  c.save();c.translate(x,y);c.scale(size,size)
  c.rotate(tilt)
  line(c,0,4,0,-64,3,'#15161d')
  line(c,0,4,0,-64,1.6,'#eee4c7')
  // The fabric trails the pole, keeping the free end above the railing.
  c.translate(0,-62)
  c.rotate(-tilt*.78)
  // Each vertical strip follows the preceding one with a delay from the pole.
  for(let i=0;i<64;i++){
   const u=i/64,angle=10*u-11*t+phase
   const offset=u*motion*(Math.sin(angle)*9+Math.sin(4*t+phase)*5)
   const w=1-.21*motion*Math.cos(swing-u*.8)
   const xx=i*w,yy=offset-7*motion*u*Math.cos(swing-u*.8)
   c.drawImage(cloth,i*2,0,2,80,xx,yy,w+.45,40)
   c.fillStyle=Math.cos(angle)<0?'#06122c':'#fff'
   c.globalAlpha=.26*Math.abs(Math.cos(angle))
   c.fillRect(xx,yy,w+.25,40)
   c.globalAlpha=1
  }
  c.restore()
 }
 function flare(c,x,y,t,phase,motion){
  const pulse=1+motion*(.09*Math.sin(37*t+phase)+.05*Math.sin(63*t))
  c.save()
  // Each puff follows its own path from the flare and expands as it rises.
  const wind=x>W-sectorWidth?-1:1
  for(let i=0;i<12;i++){
   const age=t*(.76+.05*Math.sin(i))+i/12
   const u=age%1,seed=i*7.3+Math.floor(age)*1.7+phase
   const dx=wind*u*(44+17*Math.sin(seed))+9*u*Math.sin(seed+u*7)
   const dy=u*(31+6*Math.cos(seed))
   const radius=5+u*(17+5*Math.sin(seed))
   c.globalAlpha=.88*Math.sin(Math.PI*u)**.6
   glow(c,x+dx,y-6-dy,radius,u<.24?'#ffbd88':'#eff3f9','#bec5d4c0')
  }
  c.globalAlpha=1
  c.globalCompositeOperation='lighter'
  glow(c,x,y,36*pulse,'#ff5712','#f3200677')
  for(let i=0;i<16;i++){
   const u=(t*1.9+i*.37)%1
   dot(c,x+Math.sin(i*61)*u*19,y-u*(16+i),1.5*(1-u),'#ffbc50')
  }
  for(let i=0;i<11;i++)dot(c,x+Math.sin(i+phase+t*23)*i*.32,y-i*1.48*pulse,6-i*.49,i<6?'#fff6a6':'#ff710d')
  c.restore()
 }
 // Stagger the front rows so a wave of arms follows the goal.
 function crowd69(c,club,start,cue,now,motion){
  const elapsed=(now-cue.at)/1000,duration=(cue.duration??cheerDuration51)/1000
  const goal=cue.kind==='goal',clap=cue.kind==='ovation',miss=cue.kind==='miss'
  const kit=club.color,trim=kitInk(kit)
  c.save()
  c.beginPath();c.rect(start+11,0,sectorWidth-22,68);c.clip()
  c.lineCap='round'
  for(let row=0;row<3;row++){
   for(let j=0;j<12;j++){
    const n=j+row*12,phase=(n*37)%13
    const t=elapsed-(j+phase)*.012
    if(t<=0)continue
    const ramp=Math.min(1,t*5,(duration-elapsed)*3)
    const jump=motion*Math.abs(Math.sin(t*5+phase*.19))
    const lift=goal?14+9*jump:clap?10+4*jump:miss?10-9*Math.min(1,t):15*elapsed/duration
    const x=start+15+j*16+(row%2)*6,y=42+row*16-ramp*lift
    const skin=['#cc865b','#f8bf86','#895138','#eab28e'][phase%4]
    c.save();c.globalAlpha=ramp
    line(c,x,y+7,x,y+17,10,kit)
    for(const d of [-1,1]){
     const spread=clap?1.2+7*Math.abs(Math.sin(t*10+row*.4)):miss?5:8+2*jump
     const top=miss?-1:clap?-10:goal?-10-3*jump:4-11*elapsed/duration
     line(c,x+d*7,y+4,x+d*spread,y+top,2.6,skin)
     line(c,x+d*4,y+9,x+d*7,y+4,4.4,kit)
     dot(c,x+d*spread,y+top,1.8,skin)
    }
    dot(c,x,y+1,4.5,'#121421')
    dot(c,x,y+1,3.9,skin)
    line(c,x-3,y-1,x+3,y-1,3.3,phase%3?'#291f23':kit)
    if(goal&&phase%5===0){
     line(c,x-10,y-11,x+10,y-11,4,kit)
     line(c,x-10,y-11,x+10,y-11,1.2,trim)
    }
    c.restore()
   }
  }
  if(clap){
   const x=start+146,y=64-9*Math.min(1,elapsed*4,(duration-elapsed)*3)
   dot(c,x,y,13,'#172132');dot(c,x,y,11,kit);dot(c,x,y,9,'#f7e9d0')
   for(const d of [-1,1]){
    const beat=motion*Math.max(0,d*Math.sin(elapsed*10))
    line(c,x+d*15,y-7,x+d*4,y-19*beat,2,'#ae763e')
    dot(c,x+d*4,y-19*beat,2.6,'#fff')
   }
  }
  c.restore()
 }
 // Both pairs of hands follow the same lower edge as the cloth.
 function bannerFans(c,club,cloth,cue,now,motion){
  const t=cue?(now-cue.at)/1000:0
  const p=Math.max(0,Math.min(1,t/.9,(5-t)/.85))
  const lift=p*p*(3-2*p)
  const hem=x=>70-34*lift+lift*(4*Math.sin(Math.PI*x/630)+motion*1.25*Math.sin(x*.041+t*3))
  c.save();c.beginPath();c.rect(0,0,630,68);c.clip()
  for(const d of [1,-1])supporter(c,club,315-297*d,d,d===1?2:3,lift,t,motion,null,hem)
  if(lift){
   cloth.clearRect(0,0,630,27)
   fabric183(cloth,cue.banner,club.color)
   const height=2+21*lift
   for(let x=0;x<630;x+=2){
    const phase=x*.095-t*4*motion
    const h=height+lift*.7*Math.cos(phase),y=hem(x)-h
    c.drawImage(cloth.canvas,x*2,0,4,54,x,y,2,h)
    c.fillStyle='rgba(0,0,0,'+(.12+.12*Math.sin(phase))+')'
    c.fillRect(x,y,2,h)
   }
   for(const x of [8,28,602,622]){
    dot(c,x,hem(x),2.6,'#101322')
    dot(c,x,hem(x),2,x<315?'#ffbf8f':'#d68c5b')
   }
  }
  c.restore()
 }
 customElements.define('stadium-stand',class extends HTMLElement{
  connectedCallback(){
   const clubs=JSON.parse(this.dataset.clubs)
   const times=JSON.parse(this.dataset.times)
   const base=seats(clubs),flags=clubs.map(fabric)
   const cloth=surface(630,27)
   const show=times.find(e=>e.tifo)
   const tifo=show&&cloth281(show.tifo,clubs[0].color)
   const c=surface(W,H)
   this.replaceChildren(c.canvas)
   const draw=()=>{
    if(!this.isConnected)return
    const now=Date.now(),motion=1
    const active=activeCheers51(times,now)
    c.drawImage(base,0,0,W,H)
    c.save();c.beginPath();c.rect(0,0,W,68);c.clip()
    for(let sector=0;sector<4;sector++){
     const start=sector*sectorWidth,side=sideAt(start),d=side?-1:1
     const reaction=reaction51(active,side)
     if(reaction)crowd69(c,clubs[side],start,reaction,now,motion)
     for(const flag of [true,false]){
      const goal=active.findLast(e=>e.kind==='goal')
      const cue=goal?(flag?reaction:goal.sector===sector?goal:null):flag?active.findLast(e=>e.side===side):null
      const t=cue?(now-cue.at)/1000:0
      const rise=Math.max(0,Math.min(1,(t-(flag?sector*.07:0))*2.3,(4-t)*2.4))
      const lift=rise*rise*(3-2*rise),seconds=t
      if(flag) supporter(c,clubs[side],start+(side?115:95),d,sector,lift,seconds,motion,flags[side])
      else supporter(c,clubs[side],start+(side?173:37),-d,sector+1,lift,seconds,motion,null)
     }
    }
    c.restore()
    if(times.some(e=>e.banner))bannerFans(c,clubs[0],cloth,active.find(e=>e.banner),now,motion)
    if(tifo&&active.includes(show))wave281(c,tifo,now-show.at)
    if(!active.length){
     const next=times.find(e=>e.at>now)
     if(next)this.timer=setTimeout(draw,next.at-now)
     return
    }
    this.frame=requestAnimationFrame(draw)
   }
   draw()
  }
  disconnectedCallback(){clearTimeout(this.timer);cancelAnimationFrame(this.frame)}
 })
}
// Optional recorded stadium effects. The same absolute timeline survives
// page refreshes and switching the live view between pitch and ratings.
function stadiumMix69(cues,now){
 const mix=[]
 for(const cue of cues){
  if(!cue.kind)continue
  const goal=cue.kind==='goal'
  const start=cue.at-(goal?GoalReplay.duration:0)
  const length=goal?7000:(cue.duration??cheerDuration51)
  const offset=now-start
  if(offset<0||offset>=length)continue
  const progress=offset/length
  const volume=cue.kind==='build'?.14+.76*progress:Math.min(1,(length-offset)/320)
  // Align the crescendo with the result, even during short demo attacks.
  const rate=cue.kind==='build'?Math.max(.75,Math.min(2,6000/length)):1
  const position=cue.kind==='build'?Math.max(0,6000-(length-offset)*rate):offset
  mix.push({kind:cue.kind,start,offset,volume,rate,position})
 }
 return mix
}
if(typeof module==='undefined'){
 const recordings=new Map(),playing=new Map(),cache=new WeakMap()
 let enabled=false,requested=false,blocked=false
 function enableSound(){
  if(enabled||!recordings.size)return
  enabled=true
  blocked=false
  // Unlock each recording within the gesture, before the match timer fires.
  for(const track of recordings.values()){
   track.play().catch(()=>{})
   track.pause()
  }
  syncButtons()
  update()
 }
 document.addEventListener('click',event=>{
  if(page===22&&!event.target.closest('stadium-sound')&&!blocked&&localStorage.getItem('stadiumMuted')!=='1')enableSound()
 })
 function syncButtons(){
  for(const button of document.querySelectorAll('.sound69')){
   button.hidden=!recordings.size
   button.textContent=enabled?'🔊':'🔇'
   button.setAttribute('aria-pressed',String(enabled))
  }
 }
 function stop(kind){
  recordings.get(kind).pause()
  playing.delete(kind)
 }
 function update(){
  if(!enabled)return
  const main=!document.hidden&&data.user&&page===22&&currentDemo()
  const game=main&&!finished47(main)?main:!document.hidden&&data.user&&page===22&&data.schedule.games.find(g=>g.live)?.live
  if(game&&!cache.has(game))cache.set(game,cheerTimes51(game))
  const sounds=game?stadiumMix69(cache.get(game),Date.now()):[]
  for(const kind of playing.keys())if(!sounds.some(s=>s.kind===kind))stop(kind)
  for(const {kind,start,position,rate,volume} of sounds){
   const track=recordings.get(kind)
   if(!track)continue
   track.volume=volume
   if(playing.get(kind)===start)continue
   playing.set(kind,start)
   track.playbackRate=rate
   track.currentTime=position/1000
   track.play().catch(error=>{
    if(playing.get(kind)!==start||error.name==='AbortError')return
    if(error.name==='NotAllowedError'){
     blocked=true
     enabled=false
     for(const key of playing.keys())stop(key)
     syncButtons()
    }else{
     stop(kind)
     recordings.delete(kind)
     syncButtons()
    }
   })
  }
 }
 customElements.define('stadium-sound',class extends HTMLElement{
  connectedCallback(){
   const button=document.createElement('button')
   button.className='sound69'
   button.type='button'
   button.setAttribute('aria-label',['Звук трибун','Crowd sound','Ambiance du stade','Sonido de la grada','Stadionton','Som da torcida'][lang])
   button.onclick=()=>{
    localStorage.setItem('stadiumMuted',enabled?'1':'0')
    if(!enabled)return enableSound()
    enabled=false
    for(const kind of playing.keys())stop(kind)
    syncButtons()
   }
   this.replaceChildren(button)
   syncButtons()
   if(requested)return
   requested=true
   fetch('/stadium-sounds.json').then(r=>r.json()).then(files=>{
    for(const [kind,url] of Object.entries(files)){
     const track=new Audio(url)
     track.preload='auto'
     recordings.set(kind,track)
    }
    if(navigator.userActivation?.hasBeenActive&&page===22&&localStorage.getItem('stadiumMuted')!=='1')enableSound()
    syncButtons()
   }).catch(()=>{requested=false})
  }
 })
 setInterval(update,100)
 document.addEventListener('visibilitychange',update)
}
