function leagueWinner281(rounds,round){
 const points=Array(16).fill(0),diff=points.slice(),goals=points.slice()
 for(const games of rounds.slice(0,round)){
  for(const {home,away,a,b} of games){
   if(a==null||b==null)return -1
   points[home]+=a>b?3:a===b?1:0
   points[away]+=b>a?3:a===b?1:0
   diff[home]+=a-b;diff[away]+=b-a;goals[home]+=a;goals[away]+=b
  }
 }
 const [first,second]=points.map((_,i)=>i).sort((a,b)=>points[b]-points[a]||diff[b]-diff[a]||goals[b]-goals[a]||a-b)
 return round===rounds.length||points[first]>points[second]+3*(rounds.length-round)?first:-1
}
function title281(game){
 if(!game.key&&!game.fixture)return ''
 const fixture=game.fixture||game.key.replace(/-\d+$/,'')
 const end=game.events.at(-1)
 if(end?.type!=='end')return ''
 let side=-1
 if(/^cup-\d+-1$/.test(fixture)){
  const [a,b]=end.shootout?.score||end.score
  if(a!==b)side=a>b?0:1
 }else if(/^league-\d+-\d+$/.test(fixture)){
  const round=Number(fixture.split('-')[2])
  if(round<16||round>30||data.schedule.rounds[round-1]?.at!==(game.originalStart??game.started))return ''
  const rounds=leagueData(8).rounds.slice()
  const ids=game.sides.map(s=>teams.indexOf(s.name))
  if(ids.includes(-1)||leagueWinner281(rounds,round-1)!==-1)return ''
  rounds[round-1]=rounds[round-1].map(m=>ids.includes(m.home)&&ids.includes(m.away)?
    {...m,a:end.score[ids.indexOf(m.home)],b:end.score[ids.indexOf(m.away)]}:m)
  side=ids.indexOf(leagueWinner281(rounds,round))
 }
 const name=game.sides[side]?.name
 return name===teams[0]?data.club.title||name:name||''
}
function finalDuration281(game){
 return afterWhistle47(game)>=13000&&afterWhistle47(game)<19500&&title281(game)?19500:13000
}
function celebration281(game,view,minute,elapsed){
 const cup=(game.fixture||game.key).startsWith('cup-')
 const words='Смотрим салют в честь '+(cup?'победы в кубке':'чемпионства')+'! Поздравляем «'+title281(game)+'» с этим достижением!'
 return `<article id="demo16" data-minute="${minute}" data-intro="10" data-pending="false:0">${liveScore16(view,minute)}<title-show></title-show>${speech20(game,view,false,{elapsed,words})}${matchPicker20()}</article>`
}
function fireworks281(c,t,kind=0,clubColor='#135fee'){
 c.clearRect(0,0,800,472)
 c.globalCompositeOperation='lighter'
 function glow(x,y,r,color,alpha){
  c.globalAlpha=alpha
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const colors=[['#ffd17b','#7ec6ff','#ff556c','#fff2c9','#71ffd1'],
 ['#ffb732','#ffe597','#ffdc72','#fff3c7','#ffb745'],
 ['#b8eaff','#45adff','#e6ffff','#639fff','#8eeeff'],
 [clubColor,'#fff2ca',clubColor,'#ffffff',clubColor]][kind]
 for(let j=0;j<15;j++){
  const age=t-(.58+j*.31),x=90+j*233%620,y=64+j*71%104,color=colors[j%5]
  if(age<-.58||age>1.55)continue
  if(age<0){
   const u=1+age/.58,v=y+(285-y)*(1-u)**1.5
   glow(x,v,13,'#ffcc73',1)
   c.fillStyle='#ffdd91'
   for(let i=0;i<20;i++){c.globalAlpha=1-i/20;c.fillRect(x+Math.sin(i)*1.3,v+i*2,2,3)}
   continue
  }
  glow(x,y,75,color,.32*Math.exp(-age*4))
  glow(x,y,30,'#fffbed',Math.exp(-age*12))
  c.strokeStyle=color
  for(let k=0;k<112;k++){
   const a=k*2.399+j,life=kind===1?1.55:.86+(k*13%68)/100
   const radius=kind===2?(k%2?112:68):kind===3?65+51*Math.abs(Math.cos(a*5)):48+(k*73%81)
   const r=radius*(1+.2*Math.sin(j))
   if(age>life)continue
   c.globalAlpha=Math.min(1,2*(1-age/life))*(.8+.2*Math.sin(k+age*30))
   c.lineWidth=k%4?1.3:2.2;c.beginPath()
   for(const dt of [kind===1?-.21:-.09,0]){
    const u=Math.max(0,age+dt),d=r*(1-Math.exp(-2.3*u))
    c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d+(kind===1?91:kind===2?17:46)*u*u)
   }
   c.stroke()
  }
 }
}
customElements.define('title-show',class extends HTMLElement{
 async connectedCallback(){
  const game=screenGame440(),home=game.sides.find(s=>!s.awayKit)||game.sides[0]
  const venue=game.venue||(home.name===teams[0]?data.office:{levels:[0,0,0,0],capacity:game.capacity})
  const office={...venue,decor:{...venue.decor,evening:1},crowd:game.crowd,color:venue.color||home.homeColor,matchSeed:game.started}
  const bg=document.createElement('canvas'),fx=document.createElement('canvas')
  bg.width=fx.width=800;bg.height=fx.height=472
  this.append(bg,fx)
  const winner=title281(game)
  const champion=winner===(data.club.title||teams[0])?data.club:data.office.seats?.find(c=>c.title===winner)
  const kind=champion===data.club?data.office.decor?.salute:champion?.salute
  const color=champion?.colors?.[0]||champion?.kit||game.sides.find(s=>s.name===winner)?.homeColor
  const frame=()=>{
   if(!this.isConnected)return
   const elapsed=afterWhistle47(game)-13000
   fireworks281(fx.getContext('2d'),elapsed/1000,kind||0,color||'#135fee')
   if(elapsed<6500)requestAnimationFrame(frame)
  }
  frame()
  let model
  try{
   const mod=await import('./stadium3d.js?v=281')
   if(!this.isConnected)return
   model=mod.mount(this,office)
   model.draw(.49,.32,1.04)
   bg.getContext('2d').drawImage(model.canvas,0,0,800,472)
  }catch{arenaPreview150(bg,office)(.49,.32,1.04)}
  finally{model?.dispose()}
 }
})
customElements.define('salute-sample',class extends HTMLElement{
 connectedCallback(){
  const c=document.createElement('canvas')
  c.width=800;c.height=472
  this.replaceChildren(c)
  fireworks281(c.getContext('2d'),2.45,+this.dataset.kind,kitColor(0))
 }
})
function previewSalute283(form){
 const kind=Number(form.elements.salute.value)
 const dlg=popup('Чемпионский салют', '<div class="sky283"><canvas width="800" height="472"></canvas></div>')
 dlg.classList.add('salute283')
 const c=dlg.querySelector('canvas').getContext('2d'),start=performance.now()
 function frame(now){
  if(!dlg.open)return
  fireworks281(c,(now-start)/1000,kind,kitColor(0))
  if(now-start<6500)requestAnimationFrame(frame)
  else dlg.close()
 }
 requestAnimationFrame(frame)
}
