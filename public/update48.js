dictionary.special48=[
 'Рывок на скорости!,Мощный прорыв!,Техничный обводит соперника!,Неожиданный манёвр!,Навес со стандарта и удар головой!',
 'Burst of pace!,Power run!,Clever dribble!,Unexpected turn!,Set piece and header!',
 'Accélération !,Passage en force !,Dribble !,Geste inattendu !,Centre et tête !',
 '¡Velocidad!,¡Potencia!,¡Regate!,¡Sorpresa!,¡Centro y remate de cabeza!',
 'Sprint!,Kraftvoller Lauf!,Dribbling!,Überraschung!,Flanke und Kopfball!',
 'Arranque!,Potência!,Drible!,Surpresa!,Cruzamento e cabeceio!'
]
dictionary.blunder48=['Неточный пас! Перехват у ворот.','Bad pass! Interception.','Passe ratée !','¡Pase fallido!','Fehlpass!','Passe errado!']
dictionary.euro48=['Триумф чемпионов','Triumph of Champions','Triomphe des champions','Triunfo de Campeones','Triumph der Champions','Triunfo dos Campeões']
function review48(game,e){
 const check=Justice.reviewTime(e)
 if(!check)return ''
 const time=gameNow293()-game.started-time32(game,e.minute)
 const start=['line','net'].includes(e.decision.kind)?4700:1750
 const end=check
 if(time<start||time>=end)return ''
 const crew=assignment31(game)
 const video={...crew,index:(crew.index+1)%Officials.size(crew.tier),originTier:null}
 const judge=(team,role,label,slot)=>{
   const {face,r}=officialPortrait44(team,role,slot)
   return `<div class="star41 official44">${face}<div class="name41"><small>${label}</small><strong>${esc(r.name)}</strong></div></div>`
 }
 return `<div class="moment45 review48" style="--shirt:#906534;--offset:-${time-start}ms">
 <div class="monitor48"><b>VAR</b><span>${clockLabel47(e.minute)}′</span></div>
 <div class="judges439">${judge(video,0,'VAR','video439')}${judge(crew,0,tr('main27'),'main439')}${judge(video,1,'AVAR','assistant439')}</div></div>`
}
function attack421(e,sides,resolved=true){
 if(e.type!=='shot')return ''
 const team=sides[e.side],players=team.players
 const spec=e.creative?(players[e.provider]||players[e.id])?.specialty:null
 const miss=resolved&&!GoalReplay.valid(e)
 let label,art
 if(e.setPiece===1){
  label=terms('dead26')[1]
  art='<path d="M5 24V6L19 10 5 15" fill="#ffbc48"/><path d="M2 21L5 24 24 20M11 23Q10 19 5 19"/>'
 }else if(e.setPiece===0||e.setPiece===2){
  label=terms('dead26')[e.setPiece]
  art=`<path d="M4 15V6H24V15"/><path stroke-width="1" opacity=".6" d="M5 10H23M9 7V14M14 7V14M19 7V14M4 15H24"/><circle cx="14" cy="${e.setPiece===2?18:23}" r="2.7" fill="#ffcb50" stroke="#101e33" stroke-width="1"/>`
 }else if(specialtyIcons[spec]){
  label=terms('specialties')[spec]
  art=`<path transform="translate(2 3)" stroke="#ffd474" d="${specialtyIcons[spec]}"/>`
 }else{
  label=terms('zoneLabels')[4+e.lane]
  const arrow=["M18 5H4M8 1L4 5 8 9","M12 11V1M7 6L12 1 17 6","M4 5H18M14 1L18 5 14 9"][e.lane]
  art=`<g transform="translate(13.5 17) scale(1.02) translate(-12 -16)"><circle cx="12" cy="16" r="10" fill="white" stroke-width="1"/>
   <path fill="#152640" stroke="none" d="M8 14L12 11 16 14 15 19H9ZM9 7H15L12 9ZM2 13L6 12 4 17ZM22 13L18 12 20 17ZM5 23L8 21 10 26ZM19 23L16 21 14 26Z"/></g>
   <path d="${arrow}" stroke="#0a2137" stroke-width="6"/>
   <path d="${arrow}" stroke="#57efdf" stroke-width="3"/>`
 }
 const title=esc(team.name+' · '+label+(resolved?' · '+(miss?tr('miss421'):tr('goals')):''))
 const cross=miss?'<circle cx="25" cy="4" r="5.5" fill="#ce3147" stroke-width="1"/><path d="M23 2L27 6M27 2L23 6"/>':''
 const svg=`<svg class="attack421" viewBox="0 -2 31 30" role="img" aria-label="${title}" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><title>${title}</title><circle cx="14" cy="15" r="12.5" fill="#112540" stroke="${resolved&&!miss?'#ffcf60':'#7596b5'}" stroke-width="1"/>${art}${cross}</svg>`
 return {svg,title}
}
dictionary.miss421=['Без гола','No goal','Pas de but','Sin gol','Kein Tor','Sem gol']
function goalTrack420(view,max,end){
 const lanes=[]
 const shots=view.log.filter(e=>e.minute<=max&&e.type==='shot')
 const marks=shots.map(e=>{
  const pct=100*e.minute/(max||1)
  let lane=lanes.findIndex(last=>pct-last>=15)
  if(lane<0)lane=lanes.length
  lanes[lane]=pct
  const minute=stamp48(e.minute,end)
  const {svg,title}=attack421(e,view.sides)
  const caption=minute+' · '+title+' · '+e.score.join(' : ')
  return `<button type="button" class="goal420" style="left:${pct}%;--lane:${lane}" data-minute="${e.minute}" onclick="jump420(this)" title="${caption}" aria-label="${caption}"><small>${minute}</small>${svg}</button>`
 }).join('')
 return `<span class="marks420" style="height:${lanes.length*44}px">${marks}</span>`
}
function jump420(button){
 const input=button.closest('.timeline48').querySelector('input')
 input.value=button.dataset.minute
 scrub48(input)
}
let replay48
function timeline48(game,view,minute,pending=false){
 const end=game.events.at(-1).minute
 const max=Math.max(0,minute-Number(pending))
 const historical=!!view.timeline
 if(!historical&&!game.sides[0].frames&&!Object.values(game.sides[0].players)[0]?.skills)return lineReport(view.sides,view)
 const picked=replay48?.game===game?replay48.picked:null
 replay48={game,view,picked}
 const at=Math.min(max,picked??max)
 return `<div class="timeline48"><div class="bar420">${icon(15)}<span class="track420">${goalTrack420(view,max,end)}<input type="range" min="0" max="${max}" value="${at}" aria-label="${tr('comparison7')}" oninput="scrub48(this)"></span><output>${stamp48(at,end)}</output></div><div class="frame420">${zoneFrame48(at)}</div></div>`
}
function stamp48(m,end){return (m===end&&m>90?'90+'+(m-90):m===end?m:clockLabel47(m))+'′'}
function scrub48(input){
 const m=+input.value,root=input.closest('.timeline48')
 replay48.picked=m===+input.max?null:m
 root.querySelector('output').textContent=stamp48(m,replay48.game.events.at(-1).minute)
 root.querySelector('.frame420').innerHTML=zoneFrame48(m)
}
function zoneFrame48(m){
 const {game,view}=replay48
 const log=view.log.filter(e=>e.minute<=m)
 const stats=view.timeline?view.timeline[m].map(z=>({z,total:z.reduce((a,b)=>a+b,0)})):MatchEngine.atMinute(game.sides,log,m).stats
 const c=matchCounts(log)
 const split=[...terms('laneNames'),tr('set')].map((label,i)=>`<span>${label}<b>${c.map(t=>t.lanes[i]||0).join(' : ')}</b></span>`).join('')
 return row(tr('goals'),(log.at(-1)?.score||[0,0]).join(' : '))+row(tr('chances7'),c.map(x=>x.shots).join(' : '))+ '<div class="split48">'+split+'</div>'+lineReport(view.sides,{stats})
}
function season48(n=data.schedule.number){return Math.max(1,n-7)}
function tiers48(country){return Math.max(8,...(data.office.seats||[]).filter(r=>r.country===country).map(r=>1+Math.floor(Math.log2(1+(r.slot>>4)))))}
function seat48(i){
 if(i>=16)return null
 const seats=data?.office?.seats||[]
 const own=seats.find(r=>r.owner===data.user)?.slot??0
 const slot=own-own%16+(i===own%16?0:i)
 return seats.find(r=>r.country===data.office.country&&r.slot===slot)
}
const botKick48=`<g stroke="#0b1424" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path d="M35 54L50 73 34 95H48M36 56L59 67 77 49 74 42M29 35L13 43 6 58M39 34L56 37 64 26" fill="none" stroke-width="14"/>
 <path d="M35 54L50 73 34 95H48M36 56L59 67 77 49 74 42M29 35L13 43 6 58M39 34L56 37 64 26" fill="none" stroke="#c2d9ed" stroke-width="9"/>
 <path fill="#718eaf" d="M19 31L38 27 49 53 29 61Z"/>
 <path fill="#71f7ff" d="M24 36L40 33 35 47Z"/>
 <g transform="rotate(-12 25 17)"><rect x="6" y="3" width="39" height="28" rx="10" fill="#edf8ff"/><rect x="14" y="11" width="30" height="14" rx="5" fill="#11263c"/><path stroke="#50f5ff" stroke-width="5" d="M25 17v2M37 17v2"/></g>
 <circle cx="90" cy="29" r="14" fill="#fff"/><path fill="#101725" d="M89 23L96 27 94 34 86 34 84 27Z"/><path d="M89 23V16M94 34L99 39M86 34L80 38"/>
 </g>`
function botMark48(){return `<svg class="crest" viewBox="-2 0 109 104" aria-label="BOT">${botKick48}</svg>`}
let metalSerial48=0
function robot48(mini,kit,coachLook=null){
 const id='alloy'+(++metalSerial48),metal='url(#'+id+')'
 const half=[-1,1].map(d=>`<g transform="scale(${d} 1)">
  <rect x="42" y="57" width="14" height="39" rx="5" fill="${metal}"/>
  <path d="M49 64V88" stroke="#132839" stroke-width="6"/><path d="M49 67V80" stroke="#54eafa"/>
  <path fill="#678098" d="M12 20L32 25 44 41 46 63 27 60Z"/>
  <path fill="#f7fcff" stroke="none" d="M17 25L31 30 40 44 41 55 35 45Z"/>
  <path fill="#49617a" d="M44 84L45 103 22 127 14 108 26 94Z"/>
  <path fill="#dfeaf3" d="M42 90L35 104 22 114 20 104Z"/>
  <circle cx="36" cy="96" r="3" fill="#253b50"/>
  <path stroke="#38869d" stroke-width="7" d="M9 74L33 69"/><path stroke="#87ffff" stroke-width="4" d="M9 74L33 69"/>
  <path stroke="#fff" d="M16 73L27 71"/>
 </g>`).join('')
 return `<svg class="portrait" viewBox="${mini?'-85 0 170 170':coachLook?'-130 0 260 272':'-134 0 268 348'}">
 <defs><linearGradient id="${id}"><stop stop-color="#334357"/><stop offset=".18" stop-color="#8298aa"/><stop offset=".36" stop-color="#fff"/><stop offset=".53" stop-color="#ccdeef"/><stop offset=".8" stop-color="#647b94"/><stop offset="1" stop-color="#24344c"/></linearGradient></defs>
 ${coachLook?managerKit(coachLook,metal):kit?.field228?rosterKit216(kit,kit.num,metal):entranceKit41({color:'#314567',club:1,...kit,bot:true},metal)}
 <g stroke="#101b2a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
 <path fill="${metal}" d="M-46 54Q-44 15 0 15T46 54V97L20 128 12 134H-12L-20 128 -46 97Z"/>
 <path fill="#34495f" d="M-16 19L-10 46 0 53 10 46 16 19Q0 14-16 19"/>
 <path stroke="#67ebff" d="M0 26V41"/>
 <path fill="#071320" d="M-44 55L0 62 44 55V83L14 95 0 86 -14 95 -44 83Z"/>
 <path fill="#223a51" stroke="none" d="M-40 59L29 65 0 72Z"/>
 <path fill="${metal}" d="M0 77L12 98 23 107 16 129 0 135 -16 129 -23 107 -12 98Z"/>
 <path fill="#182a3e" d="M-15 107H15L10 120H-10Z"/>
 <path stroke="#899fad" d="M-9 111H9M-7 116H7"/>
 ${half}</g></svg>`
}
let round295=0,offset295=0
function europe48(){
 const c=data.office.champions
 if(!c)return card(t(89),'…',13)
 const mine=c.clubs.findIndex(p=>p.owner===data.user)
 const club=id=>{
  const p=c.clubs[id],seat=data.office.seats.find(s=>s.owner===p.owner)
  return `<span class="name295" title="${esc(nationName(p.country)+' · '+p.owner)}">${crest284(seat,p.title)} ${esc(p.title)}</span>`
 }
 const games=c.games
 const count=games.filter(g=>!g.stage&&(g.home===0||g.away===0)).length
 const summary=card(t(89),`<div class="intro295"><b>Сезон ${season48(c.number)} · Клубов ${c.clubs.length}</b>
 <p>В следующем сезоне сыграют чемпионы премьер-лиг и обладатели национальных кубков всех стран. Дубль даёт одну путёвку.</p>
 ${c.winner!=null?`<strong>🏆 Победитель · ${esc(c.clubs[c.winner].title)}</strong>`:c.cut?`<strong>${count?'Матчей на клуб в общей таблице · '+count+' &nbsp; / &nbsp; Плей-офф · '+c.cut:'Прямой финал'}</strong>`:'<strong>Для розыгрыша нужны хотя бы два победителя прошлого сезона.</strong>'}
 ${mine>=0?'<p>Ваш клуб квалифицировался · '+c.clubs[mine].titles.map(k=>k==='league'?'Premier League':'Кубок страны').join(' и ')+'</p>':''}</div>`,13)
 if(!c.clubs.length)return summary
 const start=Math.min(offset295,Math.floor((c.clubs.length-1)/20)*20)
 const rows=c.table.slice(start,start+20).map((r,i)=>{
  const p=c.clubs[r.id],pos=start+i+1
  return `<div class="line295 ${pos<=c.cut?'pass295':''} ${mine===r.id?'mine295':''}"><b>${pos}</b><span>${club(r.id)}<small>${nationFlag(p.country)} ${p.titles.map(k=>k==='league'?'Лига':'Кубок').join(' + ')}</small></span><span>${p.rating}</span><span>${r.games}</span><span>${r.wins}</span><span>${r.gf}–${r.ga}</span><b>${r.points}</b></div>`
 }).join('')
 const standings=card('Общая таблица',`<div class="table295"><div class="line295"><b>№</b><b>Клуб</b><b>Рейтинг</b><b>И</b><b>В</b><b>Мячи</b><b>О</b></div>${rows}</div>
 ${c.table.length>20?`<div class="pages34"><button onclick="offset295=${start-20};render()" ${start?'':'disabled'}>←</button>${start+1}–${Math.min(c.table.length,start+20)} из ${c.table.length}<button onclick="offset295=${start+20};render()" ${start+20>=c.table.length?'disabled':''}>→</button></div>`:''}
 <div class="intro295">Рейтинг — сумма оценок 11 сильнейших на момент отбора. За победу дают 3 очка, за ничью — 1. При равенстве сравниваются разница мячей, забитые голы, победы и посев. В плей-офф один матч, при ничьей — пенальти.</div>`,12)
 if(!games.length)return summary+standings
 const selected=games.find(g=>g.round===round295)||games.find(g=>!g.score)||games.at(-1)
 const stage=g=>g.stage===2?'Финал':g.stage?'1/'+g.stage/2+' финала':'Тур '+g.round
 const match=g=>{
  const score=g.score?g.score.join(' : ')+(g.penalties?' (пен. '+g.penalties.join(' : ')+')':'')+(g.forfeit?' тех.':''):g.at<=data.marketplace.now?'В игре':'–'
  return `<div class="pair295">${club(g.home)}<b>${score}</b>${club(g.away)}${planButton(false,true,g.fixture)}</div>`
 }
 const own=games.filter(g=>!g.score&&(g.home===mine||g.away===mine)).slice(0,3)
 const next=own.length?card('Матчи клуба',own.map(g=>row(stage(g),date26(g.at)+' · '+time34(g.at))+match(g)).join(''),15):''
 const menu=games.filter((g,i)=>g.round!==games[i-1]?.round).map(g=>option16(g.round,stage(g),selected.round)).join('')
 return summary+next+standings+card('Календарь',`<div class="tools"><select aria-label="Стадия" onchange="round295=+this.value;render()">${menu}</select><b>${date26(selected.at)} · ${time34(selected.at)}</b></div>`+games.filter(g=>g.round===selected.round).map(match).join(''),15)
}
function allTV48(r){
 const list=watched34(),prefix=data.schedule.rounds[r-1].fixture+'-'
 const on=Array.from({length:8},(_,i)=>list[prefix+i]).every(Boolean)
 return playIcon20({},on).replace('toggle34(this)','watchRound48('+r+')').replace('</button>',' ×8</button>').replace('watch20','watch20 all48')
}
function watchRound48(r){
 const list=watched34(),date=data.schedule.rounds[r-1]
 const items=leagueData(8).rounds[r-1].map(({home,away},i)=>({key:date.fixture+'-'+i,at:date.at,fixture:date.fixture,pair:[home,away].map(id=>({name:teams[id],id}))}))
 const remove=items.every(g=>list[g.key])
 for(const item of items)if(remove)delete list[item.key];else list[item.key]=item
 localStorage['watch34:'+data.user]=JSON.stringify(list)
 render()
}
function ratings48(view){
 return view.sides.map((s,i)=>ratings22(s,null,view.stats[i])).join('')
}
function fixtureTools48(ref){
 if(!ref.kickoff||ref.kickoff<=Date.now()+clockDelta22||!['league','cup'].includes(ref.kind))return ''
 const key=Object.keys(data.schedule.matchIds).find(k=>data.schedule.matchIds[k]===ref.id&&k.split('-').length===4)
 if(!key)return ''
 const fixture=key.slice(0,key.lastIndexOf('-')),cup=ref.kind==='cup'
 const date=(cup?data.schedule.tuesdays:data.schedule.rounds).find(d=>d.fixture===fixture)
 if(!date||!ref.home||!ref.away)return ''
 const pair=[ref.home,ref.away].map(name=>({name,id:teams.includes(name)?teams.indexOf(name):129+nationalSeeds().findIndex(c=>c.name===name)}))
 return (pair.some(c=>!c.id)?planButton(cup,false,fixture):'')+watch34(date,...pair,key.split('-').at(-1))
}
function watchBar48(){
 const watched=watched34(),list=liveList34().filter(g=>watched[g.key]||g.at<=Date.now()+clockDelta22)
 if(!list.length)return ''
 return '<div class="watchbar48">'+list.map(g=>{
   const active=g.at<=Date.now()+clockDelta22
   const id=data.schedule.matchIds[g.key]
   return `<button onclick="${active?"watchNow34(liveList34().findIndex(g=>g.key==='"+g.key+"'))":g.friend?"go(8)":"openMatch38("+id+")"}"><small>${active?'● LIVE':date26(g.at)+' · '+time34(g.at)}</small>${g.pair.map(c=>'<span>'+fixtureBadge20(c)+esc(c.name)+'</span>').join('')}<b data-watch48="${esc(g.key)}"></b></button>`
 }).join('')+'</div>'
}
const tickerCache48=new Map()
function ticker48(){
 const buttons=document.querySelectorAll('[data-watch48]')
 if(!buttons.length)return
 const games=liveList34()
 for(const b of buttons){
  const g=games.find(g=>g.key===b.dataset.watch48)
  if(!g||g.at>Date.now()+clockDelta22)continue
  const own=g.pair.some(c=>!c.id),live=own?data.coach.live:data.schedule.streams?.[g.key]
  if((own||g.friend)&&!live)continue
  if(!tickerCache48.has(g.key)||live&&!tickerCache48.get(g.key).published){
   const sides=live?.sides||g.pair.map(c=>rivalSheet(c.id))
   if(!live)MatchEngine.setWeather(sides,g.at,MatchEngine.weatherAt(g.at,g.pair[0].id))
   const crew=live?.crew||Officials.assignment('GB',1,8,g.at>>>0)
   tickerCache48.set(g.key,{started:g.at,key:g.key,published:!!live,events:live?.events||MatchEngine.simulate(sides,g.at+7200000+(g.cup?0:data.schedule.group||0),crew)})
  }
  const game=tickerCache48.get(g.key),minute=minute16(game)
  const score=game.events.filter(e=>e.minute<=minute).at(pending20(game,minute)?-2:-1)?.score
  if(score)b.textContent=clockLabel47(minute)+'′ · '+(own&&g.pair[1].id===0?score.slice().reverse():score).join(' : ')
 }
}
setInterval(ticker48,1500)
function openSeat48(i){
 if(!i)return go(0)
 const seat=seat48(i)
 if(seat)return visitManager22(seat.owner)
}
dictionary.bot57=[
 'Этот клуб никому не принадлежит. Им управляет робот, который всегда играет по схеме 4-4-2.',
 'This club has no owner. A bot always plays 4-4-2.',
 'Ce club est sans propriétaire. Un robot joue toujours en 4-4-2.',
 'Este club no tiene dueño. Un robot juega siempre con un 4-4-2.',
 'Dieser Verein hat keinen Besitzer. Ein Bot spielt immer im 4-4-2.',
 'Este clube não tem dono. Um robô joga sempre em 4-4-2.'
]
const botTarget57='[data-bot57], .teamRating:has(>svg[aria-label="BOT"]), .line>div:has(>svg[aria-label="BOT"]), .scorer small:has(>svg[aria-label="BOT"]), .tie>div:has(>svg[aria-label="BOT"]), .liveScore16>div:has(>svg[aria-label="BOT"])'
let botTip57,botTimer57
function hideBot57(){
 clearTimeout(botTimer57)
 botTip57?.remove()
}
function showBot57(target){
 hideBot57()
 const tip=botTip57=document.createElement('div')
 tip.className='botTip57'
 tip.setAttribute('role','tooltip')
 tip.textContent=tr('bot57')
 document.body.append(tip)
 const r=target.getBoundingClientRect()
 tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left+(r.width-tip.offsetWidth)/2))+'px'
 tip.style.top=(r.top>tip.offsetHeight+12?r.top-tip.offsetHeight-7:r.bottom+7)+'px'
}
document.addEventListener('pointerover',e=>{
 const target=e.target.closest(botTarget57)
 if(target&&e.pointerType==='mouse'&&!target.contains(e.relatedTarget))showBot57(target)
})
document.addEventListener('pointerout',e=>{
 const target=e.target.closest(botTarget57)
 if(target&&e.pointerType==='mouse'&&!target.contains(e.relatedTarget))hideBot57()
})
document.addEventListener('click',e=>{
 const target=e.target.closest(botTarget57)
 if(!target)return hideBot57()
 e.preventDefault()
 e.stopPropagation()
 showBot57(target)
 botTimer57=setTimeout(hideBot57,4500)
},true)
window.addEventListener('scroll',hideBot57,true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideBot57()})
