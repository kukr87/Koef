function tourClub96(owner){
 const seat=data.office.seats.find(s=>s.owner===owner)
 const name=seat?.title||(seat?teams[seat.slot%16]:'Northbridge FC')
 return `<span class="club96"><strong>${esc(name)}</strong><small>@${nick305(owner)}${seat?.clubId?' · ID '+seat.clubId:''}</small></span>`
}
const labels92={
 single:['Один круг','Single round robin'],double:['Два круга','Double round robin'],groups:['Группы по 4 + плей-офф','Groups of four + playoffs'],
 scheduled:['Начало','Kickoff'],
 first:['Первый тур','First round'],days:['Интервал','Interval'],time:['Начало','Kickoff'],
 duration:['Матч длится 20 реальных минут.','Matches last 20 real minutes.','Un match dure 20 minutes réelles.','Cada partido dura 20 minutos reales.','Ein Spiel dauert 20 Minuten in Echtzeit.','Cada partida dura 20 minutos reais.'],
 guide:['Старт с 14:00 до 23:00 по времени организатора. Если до начала остаётся час или меньше, первый тур переносится на ближайшую доступную дату. За час до каждого матча приём указаний закрывается и движок скрыто рассчитывает результат. Травм нет. Красная карточка — пропуск следующей игры этого турнира.','Host time. Late registration moves kickoff forward. Orders lock and the result is calculated privately one hour before kickoff. No injuries. A red card means a one-match ban in this tournament only.'],
 invite:['Пригласить по ID клуба','Invite by club ID'],pending:['Ожидает ответа','Pending'],declined:['Отказ','Declined'],joined:['Участвует','Joined'],full:['Набор закрыт','Full'],
 players:['Игроки · статистика турнира','Players · tournament statistics'],until:['Указания до','Orders by'],closed:['Состав закрыт','Lineup locked'],shots:['Удары','Shots'],goal:['Гол','Goal'],shot:['Момент','Chance'],coach:['Тренер','Coach'],group:['Группа','Group'],pen:['пен.','pens'],ban:['Пропускает матч','Suspended'],technical:['Технический результат','Forfeit'],accept:['Принять участие','Join tournament'],next:['После заполнения всех мест календарь появится автоматически.','The schedule is generated when all places are filled.']
}
const text92=k=>labels92[k][lang===0?0:1]
const tourFixture92=key=>data.tour?.list.flatMap(c=>c.games||[]).find(g=>g.fixture===key)
function dates92(c){
 return new Date(c.wall).toISOString().slice(0,16).replace('T',' · ')+' · '+esc(c.zone)
}
function tourMail92(){
 return (data.tour?.mail||[]).map(c=>`<div class="invite92"><strong>🏆 ${esc(c.title)} · ${tourClub96(c.host)}</strong>
 <p>${c.size} · ${text92(c.format)} · ${dates92(c)} · ${interval95(c.days)}</p>
 ${c.state==='pending'?`<button class="action18" onclick="api('answerTournament',{id:${c.id},accept:true})">${text92('accept')}</button> <button class="action18" onclick="api('answerTournament',{id:${c.id},accept:false})">${tr('decline19')}</button>`:c.state==='joined'?`<button class="action18" onclick="go(1,72)">${t(72)} →</button>`:text92(c.state)}</div>`).join('')
}
function interval95(n){
 if(!n)return lang?'Every 3 hours':'Каждые 3 часа'
 return lang?(n===1?'Daily':'Every '+n+' days'):['','Каждый день','Каждые 2 дня','Каждые 3 дня','','','','Каждые 7 дней'][n]
}
function preview95(form){
 const {date,time,days,format}=form.elements
 const out=form.querySelector('output')
 out.textContent=''
 if(!time.validity.valid||!date.validity.valid)return
 const [kind,count]=format.value.split('-'),size=+count
 const rounds=kind==='groups'?(size===8?5:6):(size-1+size%2)*(kind==='double'?2:1)
 let wall=Date.parse(date.value+'T'+time.value+':00Z')
 if(!Number.isFinite(wall)||wall<Date.now()+clockDelta22-172800000)return
 if(!+days.value){
  while(localInstant(wall,data.schedule.zone)<=Date.now()+clockDelta22+3600000)wall+=dayMS
  const schedule=new Map()
  for(let i=1;i<=rounds;i++){
   const stamp=new Date(tournamentWall95(wall,0,i)).toISOString()
   const day=stamp.slice(0,10)
   if(!schedule.has(day))schedule.set(day,[])
   schedule.get(day).push(stamp.slice(11,16))
  }
  out.textContent=Array.from(schedule,([day,hours])=>day.split('-').reverse().join('.')+'   '+hours.join('  →  ')).join('\n')
 }else{
  const end=new Date(tournamentWall95(wall,+days.value,rounds)).toISOString()
  out.textContent=(lang?'Last round':'Последний тур')+' · '+end.slice(0,10)+' · '+end.slice(11,16)
 }
}
function creation92(){
 const zone=data.schedule.zone
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
 const formats=['single','double','groups'].map(f=>`<optgroup label="${text92(f)}">${(f==='groups'?[8,16]:[3,4,6,8]).map(n=>`<option value="${f}-${n}">${n} · ${text92(f)}</option>`).join('')}</optgroup>`).join('')
 return `<form class="create92" oninput="preview95(this)" onsubmit="create92(event)">
 <input name="title" required maxlength="40" placeholder="${tr('cupName')}"><select name="format">${formats}</select>
 <label>${text92('first')}<input name="date" type="date" required min="${now}" value="${now}"></label>
 <label>${text92('time')} · ${esc(zone)}<input name="time" type="time" required min="14:00" max="23:00" value="19:00"></label>
 <label>${text92('days')}<select name="days" onchange="if(this.value==='0')this.form.elements.time.value='14:00';preview95(this.form)">${[1,0,2,3,7].map(n=>option16(n,interval95(n),1)).join('')}</select></label>
 <button>${tr('create')}</button><output aria-live="polite"></output></form>`
}
function create92(e){
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(e.target))
 const [format,size]=fields.format.split('-')
 api('newTournament',{...fields,format,size:+size,days:+fields.days})
}
function stats92(c){
 const players=new Map()
 for(const g of c.games)for(const e of g.log||[]){
  if(e.type==='coachCard')continue
  const club=e.side?g.away:g.home,key=club+':'+e.id
  if(!players.has(key))players.set(key,{club,name:e.name,goals:0,shots:0,yellow:0,red:0})
  const p=players.get(key)
  if(e.type==='shot')p.shots++
  if(e.goal)p.goals++
  if(e.yellow)p.yellow++
  if(e.red)p.red++
 }
 if(!players.size)return ''
 return `<details ontoggle="toggle92(this)" id="stats92-${c.id}" ${open92.has("stats92-"+c.id)?"open":""}><summary>${text92('players')}</summary><table><thead><tr><th>${tr('clubs89')}</th><th>${text92('shots')}</th><th>⚽</th><th>🟨</th><th>🟥</th></tr></thead><tbody>${[...players.values()].sort((a,b)=>b.goals-a.goals||b.shots-a.shots).map(p=>`<tr><td>${esc(p.name)} · ${tourClub96(p.club)}</td><td>${p.shots}</td><td>${p.goals}</td><td>${p.yellow}</td><td>${p.red}</td></tr>`).join('')}</tbody></table></details>`
}
const open92=new Set()
function toggle92(el){
 if(!el.isConnected)return
 if(el.open)open92.add(el.id)
 else open92.delete(el.id)
}
// Only a server snapshot taken at or after kickoff can show play.
function started99(g){
 return g.at<=data.marketplace.now
}
function kickoff99(g){
 return time34(g.at)+' · '+esc(data.schedule.zone)
}
function tourPins117(){
 return new Set(JSON.parse(localStorage['tourPins:'+data.user]||'[]'))
}
function toggleTour117(id){
 const pins=tourPins117()
 if(pins.has(id))pins.delete(id)
 else pins.add(id)
 localStorage['tourPins:'+data.user]=JSON.stringify([...pins])
 render()
}
function pinButton117(g){
 const on=tourPins117().has(g.id)
 return `<button class="pin117" aria-pressed="${on}" onclick="toggleTour117(${g.id})">${antenna158()} ${tr(on?'unwatch34':'watch34')}</button>`
}
function game92(g){
 const pin=g.done?'':pinButton117(g)
 if(!started99(g)){
  const {home,away,at,fixture,deadline,locked,banned,pool}=g
  g={home,away,at,fixture,deadline,locked,banned,pool}
 }
 const mine=g.home===data.user||g.away===data.user
 const live=g.minute!=null
 const score=g.score?.join(' : ')||'–'
 const log=(g.log||[]).map(e=>`<div class="event92">${e.minute}′ · ${tourClub96(e.side?g.away:g.home)} · ${e.type==='shot'?e.goal?'⚽ '+text92('goal'):text92('shot'):e.red?'🟥':'🟨'} · ${e.type==='coachCard'?text92('coach'):esc(e.name)}</div>`).join('')
 const ban=(g.banned||[]).map(id=>roster().find(p=>p.id===id)?.name||'#'+id)
 const plan=data.orders[g.fixture]
 const invalid=plan&&g.banned?.some(id=>[...plan.lineup,...plan.bench].includes(id))
 const controls=!mine||g.done||live||!g.locked&&!Object.hasOwn(data.schedule.orderable||{},g.fixture)?'':g.locked?text92('closed'):`${text92('until')} ${date26(g.deadline)} · ${time34(g.deadline)} ${planButton(false,true,g.fixture,invalid)}`
 return `<div class="game92 ${mine?'mine92':''}">
 <div class="pair92"><span>${tourClub96(g.home)}</span><b>${score}</b><span>${tourClub96(g.away)}</span></div>
 <div class="meta92">${g.pool>=0?'':g.penalties?text92('pen')+' '+g.penalties.join(' : '):''}${g.forfeit?text92('technical'):''}
 ${live?'<strong>● LIVE '+g.minute+'′</strong>':''}${controls}${pin}${!started99(g)&&g.locked?'<strong>'+text92('scheduled')+' · '+kickoff99(g)+'</strong>':''}</div>
 ${ban.length?'<small>🟥 '+text92('ban')+' · '+esc(ban.join(', '))+'</small>':''}
 ${live?log:log?`<details id="log92-${g.id}" ontoggle="toggle92(this)" ${open92.has('log92-'+g.id)?'open':''}><summary>${tr('match37')} · ${log.length}</summary>${log}</details>`:''}</div>`
}
function tournament92(c){
 const title=`<h2>🏆 ${esc(c.title)} · ${c.names.length}/${c.size}</h2><p>${text92(c.format)} · ${dates92(c)} · ${interval95(c.days)}</p>`
 if(!c.started)return title+`<div class="members96">${c.names.map(tourClub96).join('')}</div>`+`<p>${text92('next')}</p>`+(c.host===data.user?`<form onsubmit="event.preventDefault();api('inviteTournament',{id:${c.id},club:+this.club.value})"><input name="club" type="number" min="1" required placeholder="ID"><button>${text92('invite')}</button></form>`+c.invites.filter(i=>i.state!=='joined').map(i=>row(tourClub96(i.owner),text92(i.state))).join(''):'')
 const tables=c.tables.map((group,i)=>`<table><thead><tr><th>${c.tables.length>1?text92('group')+' '+String.fromCharCode(65+i):tr('clubs89')}</th><th>${t(36)}</th><th>${t(40)}</th><th>${t(41)}</th><th>${t(42)}</th><th>${tr('score')}</th><th>${t(37)}</th></tr></thead>
 <tbody>${group.map((p,j)=>`<tr class="${c.tables.length>1&&j<2?'qualified92':''}"><td>${j+1}. ${tourClub96(p.name)}</td><td>${p.p}</td><td>${p.w}</td><td>${p.d}</td><td>${p.l}</td><td>${p.f}:${p.a}</td><td>${p.pts}</td></tr>`).join('')}</tbody></table>`).join('')
 let last=''
 const schedule=c.games.map(g=>{
  const label=g.pool<0?roundName(c.games.filter(m=>m.round===g.round).length):t(33)+' '+g.round+(c.tables.length>1?' · '+text92('group')+' '+String.fromCharCode(65+g.pool):'')
  const head=last===label?'':`<h4>${label} · ${date26(g.at)} · ${kickoff99(g)}</h4>`
  last=label
  return head+game92(g)+(g.minute!=null&&started99(g)?`<button class="more" onclick="go(7,22);document.getElementById('tourLive${g.id}')?.scrollIntoView({block:'center'})">● ${t(7)} →</button>`:'')
 }).join('')
 return title+(c.winner?row('🏆',tourClub96(c.winner)):'')+tables+stats92(c)+schedule
}
function tournaments(){
 if(!data.tour?.list)return row('…')
 const list=data.tour.list
 return `<div class="tour92"><p><strong>${text92('duration')}</strong> ${text92('guide')}</p>${data.club.premium?creation92():'<button class="more" onclick="go(1)">Premium →</button>'}
 ${list.map(c=>`<section>${tournament92(c)}</section>`).join('')}${legacyCups92()}</div>`
}
function tourAside92(){
 const list=data.tour?.list||[]
 const next=list.flatMap(c=>(c.games||[]).filter(g=>!g.done&&[g.home,g.away].includes(data.user)).map(g=>({...g,title:c.title}))).sort((a,b)=>a.at-b.at)
 return card(t(72),row(tr('clubs89'),copyId34(data.marketplace.clubId))+row(t(72),list.length)+row('🏆',list.filter(c=>c.winner===data.user).length),13)+
 card(t(32),next.slice(0,4).map(g=>row(esc(g.title)+'<br>'+tourClub96(g.home===data.user?g.away:g.home),started99(g)&&g.minute!=null?'LIVE '+g.minute+'′':date26(g.at)+'<small>'+kickoff99(g)+'</small>')).join('')||row('—'),15)
}

function liveTournaments107(){
 const list=data.tour?.list||[]
 const matches=list.flatMap(c=>(c.games||[]).filter(g=>!g.done).map(g=>({c,g}))).sort((a,b)=>a.g.at-b.g.at)
 if(!matches.length)return ''
 const live=matches.filter(({g})=>g.minute!=null&&started99(g))
 const pins=tourPins117()
 const pending=matches.filter(({g})=>g.minute==null)
 const next=[...pending.filter(({g})=>pins.has(g.id)),...pending.filter(({g})=>!pins.has(g.id)&&[g.home,g.away].includes(data.user)).slice(0,4)]
 if(!live.length&&!next.length)return ''
 return card(t(72),'<div class="tour92">'+live.map(({c,g})=>`<h4 id="tourLive${g.id}">${esc(c.title)} · ${t(33)} ${g.round}</h4>${game92(g)}`).join('')+
 next.map(({c,g})=>row(esc(c.title)+'<br>'+tourClub96(g.home)+' – '+tourClub96(g.away),date26(g.at)+'<br>'+time34(g.at)+(pins.has(g.id)?'<br>'+pinButton117(g):''))).join('')+
 `<button class="more" onclick="go(1,72)">${t(72)} →</button></div>`,13)
}
