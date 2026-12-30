// The same artwork is used for the picker and for the cloth carried over the home end.
function cloth281(id,color){
 const canvas=document.createElement('canvas')
 canvas.width=1260;canvas.height=140
 const c=canvas.getContext('2d')
 c.scale(2,2)
 c.fillStyle=id?color:'#252631';c.fillRect(0,0,630,70)
 c.fillStyle='#05112999';c.fillRect(0,0,630,70)
 c.translate(315,35)
 const gold='#ffd779',white='#fff9eb'
 function shape(d,fill){c.fillStyle=fill;c.fill(new Path2D(d))}
 if(!id){c.fillStyle='#aaa';c.fillRect(-22,-1,44,2);return canvas}
 const paths=['','M-39 -19L-16 -6L0 -27L16 -6L39 -19L29 14H-29ZM-28 17H28V23H-28Z',
 'M-60 -25L-8 -11L0 -20L12 -18L5 -13L8 -11L60 -25L44 -10L20 -5L44 -6L29 4L14 3L24 11L8 9L14 24L0 17L-14 24L-8 9L-24 11L-14 3L-29 4L-44 -6L-20 -5L-44 -10Z',
 'M-20 -25H20Q19 3 4 7V16L16 19V24H-16V19L-4 16V7Q-19 3 -20 -25M-21 -21H-32Q-32 -2 -14 1L-17 -4Q-26 -8 -27 -17H-21ZM21 -21H32Q32 -2 14 1L17 -4Q26 -8 27 -17H21Z',
 'M4 -28H26L3 -5H20L-20 29L-7 5H-24Z',
 'M-38 23V-20H-32V-14H-24V-20H-18V-5H-12V-26H-5V-19H5V-26H12V-5H18V-20H24V-14H32V-20H38V23H8V12Q0 -2 -8 12V23Z',
 'M0 -27L7 -9L27 -8L11 5L17 24L0 13L-17 24L-11 5L-27 -8L-7 -9Z','',
 'M-59 20L-27 -16L-19 -6L0 -28L21 -2L30 -12L60 20L30 4L23 10L0 -9L-10 5L-24 0Z']
 const symbol=id===7?'⚽':null
 for(let j=-2;j<=2;j++){
  c.save();c.translate(j*126,0)
  c.fillStyle='#080f20ab';c.fillRect(-60,-35,120,70)
  for(const side of [-1,1]){
   c.fillStyle=gold;c.fillRect(-60,side*31,120,1.6)
   c.save();c.translate(63*side,0);c.rotate(Math.PI/4);c.fillRect(-5,-5,10,10);c.restore()
  }
  if(j)c.scale(.74,.74)
  if(symbol){c.font='50px sans-serif';c.fillStyle=white;c.textAlign='center';c.fillText(symbol,0,17)}
  else shape(paths[id],j%2?white:gold)
  c.restore()
 }
 for(let x=-315;x<315;x++){
  const v=Math.sin(x*.25)+Math.cos(x*.09)
  c.fillStyle=v>0?'#fff':'#000';c.globalAlpha=Math.abs(v)*.085;c.fillRect(x,-35,1,70)
 }
 return canvas
}
function wave281(c,cloth,ms){
 const lift=Math.min(1,ms/900,(10000-ms)/900)
 c.save();c.beginPath();c.rect(0,0,630,68);c.clip()
 for(let x=0;x<630;x+=3){
  const y=70-67*lift+2*Math.sin(x*.056+ms*.004)+Math.sin(x*.14-ms*.006)
  c.drawImage(cloth,x*2,0,6,140,x,y,3,61)
  if(x%27===0){
   c.fillStyle='#e5ad80';c.fillRect(x,y+59,4,8)
   c.fillStyle='#281e1c';c.fillRect(x+4,y+61,7,7)
  }
 }
 c.restore()
}
function board281(game,log){
 let next=0,html=''
 const now=Date.now()-game.started
 for(const e of log){
  if(e.type!=='sub'&&e.type!=='injury')continue
  const players=game.sides[e.side].players
  const out=players[e.out]?.num,into=players[e.id]?.num
  if(out==null||into==null)continue
  const at=Math.max(next,time32(game,e.minute)+(e.type==='injury'?3200:0))
  next=at+3400
  if(now>=next)continue
  html+=`<div class="sub281" style="animation-delay:${at-now}ms">
  <svg viewBox="0 0 300 300" role="img" aria-label="Замена. Уходит №${out}, выходит №${into}">
  <defs><linearGradient id="ref281${e.side}_${e.id}"><stop stop-color="#e0a273"/><stop offset=".5" stop-color="#ffcf9f"/><stop offset="1" stop-color="#bd794f"/></linearGradient></defs>
  <g fill="url(#ref281${e.side}_${e.id})" stroke="#733f2b" stroke-width="2">
  ${[0,1].map(i=>`<g transform="${i?'translate(300 0) scale(-1 1)':''}"><path d="M123 222L91 229Q48 193 43 174L26 85L41 79L67 158L118 196Z"/><path fill="#121923" d="M30 112L51 106L55 118L32 124Z"/></g>`).join('')}
  <path d="M131 178L129 204H171L169 178Z"/>
  <path d="M117 148Q106 146 115 163L121 166Q150 220 179 166Q195 144 182 148V126Q150 98 117 126Z"/>
  </g>
  <path fill="#241c1c" d="M116 151Q101 89 165 108Q194 111 182 151L173 129Q151 136 125 127Z"/>
  <path fill="none" stroke="#432817" stroke-width="3" d="M126 145L142 147M158 147L174 145M141 175Q150 172 159 175M151 152L147 164H154"/>
  <circle cx="135" cy="152" r="3"/><circle cx="165" cy="152" r="3"/>
  <path fill="#f8d633" stroke="#251e12" stroke-width="3" d="M129 195L99 183L74 221L99 242L94 300H206L201 242L226 221L201 183L171 195L150 213Z"/>
  <path stroke="#161d27" stroke-width="9" fill="none" d="M129 195L150 213L171 195M80 211L103 228M220 211L197 228M166 237H192"/>
  <text x="150" y="269" font-size="18" text-anchor="middle" font-weight="900">Referee</text>
  <rect x="23" y="9" width="254" height="88" rx="16" fill="#080d14" stroke="#8c9499" stroke-width="4"/>
  <path d="M150 20V85" stroke="#404850"/>
  ${[out,into].map((n,i)=>`<g fill="${i?'#40ff83':'#ff474a'}"><path transform="translate(${47+i*125} 53) scale(1 ${i?-1:1})" d="M-3 -14H3V3H10L0 16L-10 3H-3Z"/><text x="${98+i*124}" y="75" font-family="monospace" font-size="60" font-weight="900" text-anchor="middle">${Number(n)}</text></g>`).join('')}
  ${[29,255].map(x=>`<rect x="${x}" y="76" width="17" height="24" rx="7" fill="#edb384"/><path d="M${x} 82h15m-15 6h15m-15 6h15" stroke="#975436"/>`).join('')}
  </svg></div>`
 }
 return html
}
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
 if(!game.key)return ''
 const fixture=game.fixture||game.key.replace(/-\d+$/,'')
 const end=game.events.at(-1)
 if(end?.type!=='end')return ''
 let side=-1
 if(/^cup-\d+-1$/.test(fixture)){
  const [a,b]=end.shootout?.score||end.score
  if(a!==b)side=a>b?0:1
 }else if(/^league-\d+-\d+$/.test(fixture)){
  const round=Number(fixture.split('-')[2])
  if(round<16||round>30||data.schedule.rounds[round-1]?.at!==game.started)return ''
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
  const game=currentDemo(),home=game.sides.find(s=>!s.awayKit)||game.sides[0]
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
