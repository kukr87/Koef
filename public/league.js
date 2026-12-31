Object.assign(dictionary,Object.fromEntries(`up|Повышение|Promotion|Promotion|Ascenso|Aufstieg|Promoção
down|Вылет|Relegation|Relégation|Descenso|Abstieg|Despromoção
lastRound|Предыдущий тур|Previous round|Journée précédente|Jornada anterior|Letzter Spieltag|Jornada anterior
nextRound|Следующий тур|Next round|Prochaine journée|Próxima jornada|Nächster Spieltag|Próxima jornada
leagueChat|Чат лиги|League chat|Chat de la ligue|Chat de liga|Ligachat|Chat da liga
scorers|Бомбардиры|Top scorers|Buteurs|Goleadores|Torjäger|Marcadores
teamRanks|Рейтинг команд|Team ratings|Notes des équipes|Valoración de equipos|Teamwertung|Avaliação das equipas
archives|История лиги|League history|Historique de la ligue|Historial de liga|Ligageschichte|Histórico da liga
returnLive|Текущий сезон|Current season|Saison en cours|Temporada actual|Aktuelle Saison|Época atual
rankFormula|Рейтинг за матч: 10 × очки + разница мячей|Rating per game: 10 × points + goal difference|Indice par match : 10 × points + différence de buts|Por partido: 10 × puntos + diferencia de goles|Pro Spiel: 10 × Punkte + Tordifferenz|Por jogo: 10 × pontos + diferença de golos
difference|РМ|GD|Diff.|DG|TD|DG
score|Мячи|Goals|Buts|Goles|Tore|Golos
place|Место в лиге|League position|Classement|Posición|Ligaplatz|Posição
complete|Завершён|Finished|Terminée|Finalizada|Beendet|Concluída`.split('\n').map(line=>{
  const [key,...words]=line.split('|')
  return [key,words]
})))

let leagueYear=8
function rankMark(i){
  return `<span class="rankMark ${i<2?'promoted':i>=12?'relegated':''}">${i+1}</span>`
}
function standings(n=6,table=leagueData(8).table){
  return `<div class="line head"><span>#</span>${t(35)}<span>${t(36)}</span><span>${t(37)}</span></div>`+
    table.map((c,i)=>[c,i]).filter(([c,i])=>i<n||!c.id).map(([c,i])=>`<div class="line ${c.id?'':'mine'}">${rankMark(i)}<div>${badge(c.id)}${team127(c.id)}</div><span>${c.played}</span><b>${c.pts}</b></div>`).join('')
}
function managerFacts(){
 const place=leagueData(8).table.findIndex(c=>c.id===0)+1
 const circle=n=>`<span class="count29">${n}</span>`
 const r=currentRound26(),schedule=data.schedule
 const matches=schedule.dates.map(at=>({at,open:true}))
 if(r)matches.push({key:schedule.rounds[r-1].fixture+"-0",at:schedule.rounds[r-1].at,op:schedule.rounds[r-1].opponent,score:oldScore26(r)})
 if(r<30)matches.push({key:schedule.rounds[r].fixture+"-0",at:schedule.rounds[r].at,op:nextOpponent26()})
 for(const g of schedule.games.filter(g=>g.status===1)){
   const home=g.host===data.user
   matches.push({key:"friendly-"+g.at,at:g.at,name:home?g.guest:g.host,score:g.score?.length?(home?g.score:g.score.slice().reverse()).join(' : '):null})
 }
 if(r>=12){
   const seeds=nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0}))
   cupRounds29(seeds,false).forEach((round,i)=>{
     const g=round.find(g=>g.a?.mine||g.b?.mine)
     if(!g)return
     const other=g.a.mine?g.b:g.a
     if(!other||other.pending)return
     matches.push({key:schedule.tuesdays[6+i].fixture,at:schedule.tuesdays[6+i].at,op:other.id,name:other.name,score:g.score?(g.a.mine?g.score:g.score.slice().reverse()).join(' : '):null})
   })
 }
 matches.sort((a,b)=>a.at-b.at)
 function tile(g,label){
   if(!g)return ''
   if(g.open)return friendlySlot79(g.at)
   return `<div class="managerNext" data-match="${data.schedule.matchIds[g.key]}"><small>${label} · ${new Date(g.at).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit',timeZone:data.schedule.zone})}</small><strong>${g.op!=null?badge(g.op):icon(0)}<span>${esc(g.name||team127(g.op))}</span><time>${g.score||time34(g.at)}</time></strong></div>`
 }
 return row(icon(20)+t(43),priceT(data.perks.balance))+row(icon(12)+tr('place'),circle(place))+row(icon(11)+t(11),circle(roster().length))+
   tile(matches.findLast(g=>g.score),tr('last29'))+tile(matches.find(g=>!g.score&&g.at+7200000>gameNow293()),t(32))
}
function leagueTable(year){
  const archived=year!==8
  const name=archived?division(seasons.find(s=>s[0]===year)[1]):division(data.office.sponsor.division)
  return `<article class="leagueTable">${archived?`<h2>${flag} ${name}<small>${t(30)} ${season48(year)} · ${tr('complete')}</small></h2>`:leagueArrows(data.office.country,homeGroup119())}
  <div class="standings36"><table><thead><tr><th>#</th><th>${t(35)}</th><th>${t(36)}</th><th>${t(40)}</th><th>${t(41)}</th><th>${t(42)}</th><th>${tr('score')}</th><th>${tr('difference')}</th><th>${t(37)}</th></tr></thead>
  <tbody>${leagueData(year).table.map((c,i)=>`<tr class="${c.id===0?'ours':''}"><td>${rankMark(i)}</td><td><div class="teamLink48" ${c.id&&!seat48(c.id)?'data-bot57':`onclick="openSeat48(${c.id})"`}>${badge(c.id)}${team127(c.id)}${archived?'':statusSlot122(c.id)}</div></td><td>${c.played}</td><td>${c.won}</td><td>${c.drawn}</td><td>${c.lost}</td><td>${c.for}:${c.against}</td><td>${c.diff>0?'+':''}${c.diff}</td><td>${c.pts}</td></tr>`).join('')}</tbody></table></div>
  <div class="leagueKey"><span>${tr('up')}</span><span>${tr('down')}</span>
</div></article>`
}
function leagueSchedule170(){
 return visitingLeague170()?data.office.visitor.calendar:data.schedule
}
function roundPanel(r,calendar=false){
  if(r<1||r>30)return ''
  const cal=leagueSchedule170(),past=r<=currentRound26(cal),date=cal.rounds[r-1]
  return `<div class="round"><h2>${calendar?t(33):past?tr('lastRound'):tr('nextRound')}<b>${r}</b>${past||viewedLeague119?'':allTV48(r)}</h2><div class="matchDate">${date26(date.at,cal.zone)} · ${time34(date.at,cal.zone)}</div>
    ${leagueSeason120().rounds[r-1].map((g,i)=>{
     if(viewedLeague119)return `<div class="fixture37"><div class="fixture"><div class="pair38"><span>${team127(g.home,true)}${groupBadge120(g.home)}</span><b>${past?g.a+' : '+g.b:'–'}</b><span>${groupBadge120(g.away)}${team127(g.away,true)}</span></div>${icon(15)}</div></div>`
     const mine=!g.home||!g.away
     const orders=calendar&&!past&&mine&&date.at>gameNow293()?planButton(false,true,date.fixture):''
     const score=past?g.a+' : '+g.b:'–'
     const id=data.schedule.matchIds[date.fixture+'-'+i]
     const home=team127(g.home)+badge(g.home),away=badge(g.away)+team127(g.away)
     const pair=`<button class="pair38" onclick="openMatch38(${id})"><span>${home}</span><b>${score}</b><span>${away}</span></button>`
     return `<div class="fixture37"><div class="fixture ${mine?'ours':''}" data-match="${id}">${pair}${past?icon(15):watch34(date,g.home,g.away,i)}</div>${orders}</div>`
    }).join('')}</div>`
}
function chatStream(){
  return data.leagueChat.map(p=>`<div class="chatPost">${byline(p,"chat")}<p>${esc(p.msg)}</p></div>`).join('')||row(t(52))
}
let viewedLeague119=null
function homeGroup119(){
 return (data.office.seats.find(r=>r.owner===data.user)?.slot??0)>>4
}
function switchLeague119(code,group){
 if(!worldGroups59(code)[group])return
 go(0,12,{code,group})
}
function leaguePage(){
 return (viewedLeague119?groupTable120():leagueTable(leagueYear))+(leagueYear===8?`<article class="rounds">${roundPanel(currentRound26(leagueSchedule170()))}${roundPanel(currentRound26(leagueSchedule170())+1)}</article>`+news235()+leagueCalendar34():'')+
  `<article class="leagueChat"><h2>${icon(5)}${tr('leagueChat')}</h2>
    <form onsubmit="submitData(event,'post')"><input type="hidden" name="target" value="#league">${input('msg',47)}<button>${t(49)}</button></form><div class="chatStream">${chatStream()}</div></article>`
}
function leagueHistory63(){
  const saved=viewedLeague119?groupInfo120().archive:data.office.leagueArchive||[]
  const options=[leagueSchedule170().number,...saved.map(r=>r.season)].map(n=>`<option value="${n}">${t(30)} ${season48(n)} · ${n===leagueSchedule170().number?tr('current'):tr('complete')}</option>`).join('')
  return card(tr('archives'),`<div class="archives"><select aria-label="${tr('archives')}" onchange="selectSeason(this)">${options}</select></div><div class="history63">${viewedLeague119?history120():standings(16)}</div>`,15)
}
function selectSeason(select){
  if(viewedLeague119){
    select.closest('article').querySelector('.history63').innerHTML=history120(groupInfo120().archive.find(r=>r.season===+select.value)?.table)
    return
  }
  const saved=data.office.leagueArchive?.find(r=>r.season===Number(select.value))
  select.closest('article').querySelector('.history63').innerHTML=standings(16,saved?.table)
}
function leagueGoals45(club,season,before=Infinity){
 const team=rivalSheet(club),tally={}
 for(const [i,games] of season.rounds.entries()){
   const g=games.find(g=>[g.home,g.away].includes(club))
   if(!g||g.a===null||data.schedule.rounds[i].at>=before)continue
   const side=Number(g.away===club)
   const goals=neutralGame34(g.home,g.away,data.schedule.rounds[i].at,data.schedule.group).goals.filter(([s])=>s===side).map(([,id])=>id)
   for(let j=0;j<(side?g.b:g.a);j++){
     const id=team.players[goals[j]]?goals[j]:team.lineup[10-j%3]
     tally[id]=(tally[id]||0)+1
   }
 }
 return {team,tally}
}
function scorers(year){
  const first=['Mason','Louis','Ben','Noah','Sam','Adam','Leo','Kai','Elias','Dan','Marco','Jack','Luis','Aaron','Owen','Theo']
  const last=['Frost','Silva','Ward','Bennett','Rossi','Doyle','Young','Cooper','Reed','García','Costa','Hughes','Scott','Brown','Palmer','Cook']
  const season=leagueData(year)
  season.top??=season.table.flatMap(c=>{
    if(c.id===0&&year===8)return roster().map(p=>({club:0,name:p.name,goals:fixtures(p,8).filter(g=>g.season===data.schedule.number&&!g.cup).reduce((n,g)=>n+g.scored,0)}))
    if(c.id&&year===8){
      const {team,tally}=leagueGoals45(c.id,season)
      return Object.entries(tally).map(([id,goals])=>({club:c.id,name:team.players[id].name,goals}))
    }
    const rng=randomFor(c.id*53+year)
    const goals=[0,0,0,0,0]
    for(let i=0;i<c.for;i++)goals[Math.floor((rng(100)/100)**1.7*5)]++
    return goals.map((g,i)=>({club:c.id,name:first[(c.id+i*5)%16]+' '+last[(c.id*3+i*2)%16],goals:g}))
  }).sort((a,b)=>b.goals-a.goals).slice(0,5)
  return season.top.map((p,i)=>`<div class="scorer"><span>${i+1}</span><div>${p.name}<small>${badge(p.club)}${team127(p.club)}</small></div><b>${p.goals}</b></div>`).join('')
}
function leagueAside(){
  if(viewedLeague119)return groupAside120()
  const sorted=leagueData(leagueYear).table.map(c=>({...c,rating:teamRating34(c.id)})).sort((a,b)=>b.rating-a.rating)
  return card(tr('scorers'),scorers(leagueYear),14)+saves34()+
    card(tr('teamRanks'),sorted.map((c,i)=>`<div class="teamRating"><span>${i+1}</span>${badge(c.id)}${team127(c.id)}<b>${c.rating.toLocaleString(locale(),{minimumFractionDigits:1,maximumFractionDigits:1})}</b></div>`).join(''),12)+
    roundStars107()+counts235()+leagueHistory63()
}

function roundStars107(){
 const s=data.schedule,rank=s.rankings
 if(leagueYear!==8||!rank?.round)return ''
 const r=rank.round,seat=s.seat||0
 const original=id=>id===0?seat:id===seat?0:id
 const totals=[]
 for(const {home,away,canonical} of pairings48(r-1,seat)){
  let values=rank.stars[canonical]
  if(!values&&(!home||!away)&&rank.own)values=home?rank.own.slice().reverse():rank.own
  if(!values)values=neutralGame34(original(home),original(away),s.rounds[r-1].at,s.group).stars
  totals.push({id:home,total:values[0]},{id:away,total:values[1]})
 }
 return starsCard120(r,totals,badge)
}
function starsCard120(r,totals,mark){
 const title=['Звёзды команд тура','Team stars','Étoiles des équipes','Estrellas por equipo','Teamsterne','Estrelas das equipas'][lang]
 return card(title+' · №'+r,totals.sort((a,b)=>b.total-a.total||a.id-b.id).map(({id,total},i)=>
  `<div class="teamRating stars107"><span>${i+1}</span>${mark(id)}${team127(id,!!viewedLeague119)}<b>★ ${total.toFixed(1)}</b></div>`).join(''),null)
}

function groupInfo120(){
 const v=data.office.groupView
 return v&&v.code===viewedLeague119.code&&v.group===viewedLeague119.group?v:{games:{},ratings:{},archive:[]}
}
function leagueSeason120(){
 if(!viewedLeague119)return leagueData(8)
 const shared=Object.fromEntries(Object.entries(groupInfo120().games).map(([key,g])=>[key,g.score]))
 return leagueData(8,{...leagueSchedule170(),seat:0,group:viewedLeague119.group,shared},{})
}
function groupSeat120(id){
 const {code,group}=viewedLeague119
 return data.office.seats.find(s=>s.country===code&&s.slot===group*16+id)
}
function groupBadge120(id){
 const club=groupSeat120(id)
 return club?badge(id,club):botMark48()
}
function groupTable120(){
 const {code,group}=viewedLeague119
 const rows=leagueSeason120().table.map((c,i)=>{
  const owner=groupSeat120(c.id)?.owner
  const link=owner?`data-owner="${esc(owner)}" onclick="visitManager22(this.dataset.owner)"`:'data-bot57'
  return `<tr class="${visitingLeague170()&&owner===data.office.visitor.owner?'ours':''}"><td>${rankMark(i)}</td><td><div class="teamLink48" ${link}>${groupBadge120(c.id)}${team127(c.id,true)}${statusSlot122(c.id)}</div></td><td>${c.played}</td><td>${c.won}</td><td>${c.drawn}</td><td>${c.lost}</td><td>${c.for}:${c.against}</td><td>${c.diff>0?'+':''}${c.diff}</td><td>${c.pts}</td></tr>`
 }).join('')
 return `<article class="leagueTable">${leagueArrows(code,group)}<div class="standings36"><table><thead><tr>${['#',t(35),t(36),t(40),t(41),t(42),tr('score'),tr('difference'),t(37)].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div><div class="leagueKey"><span>${tr('up')}</span><span>${tr('down')}</span></div></article>`
}
function history120(table=leagueSeason120().table){
 return `<div class="line head"><span>#</span>${t(35)}<span>${t(36)}</span><span>${t(37)}</span></div>`+table.map((c,i)=>`<div class="line">${rankMark(i)}<div>${groupBadge120(c.id)}${team127(c.id,true)}</div><span>${c.played}</span><b>${c.pts}</b></div>`).join('')
}
function groupAside120(){
 const {games,ratings}=groupInfo120(),season=leagueSeason120(),round=currentRound26(leagueSchedule170())
 const sides=teams.map((_,i)=>rivalSheet(i,viewedLeague119.code))
 const leaders={goal:new Map(),save:new Map()},stars=[]
 for(const [r,pairs] of season.rounds.entries())for(const {home,away,a} of pairs){
  if(a===null)continue
  const result=games[r+'-'+home]||neutralGame34(home,away,leagueSchedule170().rounds[r].at,viewedLeague119.group)
  for(const [side,id,type,name] of result.leaders||[]){
   const club=side?away:home,key=club+'-'+id
   const player=leaders[type].get(key)||{club,name:name||sides[club].players[id]?.name||'#'+id,count:0}
   player.count++
   leaders[type].set(key,player)
  }
  if(r+1===round&&result.stars)stars.push({id:home,total:result.stars[0]},{id:away,total:result.stars[1]})
 }
 const top=kind=>[...leaders[kind].values()].sort((a,b)=>b.count-a.count).slice(0,5).map((p,i)=>`<div class="scorer"><span>${i+1}</span><div>${esc(p.name)}<small>${groupBadge120(p.club)}${team127(p.club,true)}</small></div><b>${p.count}</b></div>`).join('')||row(t(52))
 const sorted=sides.map((s,id)=>({id,rating:ratings[id]??MatchEngine.rate(s).total})).sort((a,b)=>b.rating-a.rating)
 return card(tr('scorers'),top('goal'),14)+card('🧤 '+tr('saves34'),top('save'))+
 card(tr('teamRanks'),sorted.map(({id,rating},i)=>`<div class="teamRating"><span>${i+1}</span>${groupBadge120(id)}${team127(id,true)}<b>${rating.toLocaleString(locale(),{minimumFractionDigits:1,maximumFractionDigits:1})}</b></div>`).join(''),12)+
 (stars.length?starsCard120(round,stars,groupBadge120):'')+counts235()+leagueHistory63()
}

function statusSlot122(id){
 return `<span class="clubStatus122" data-status-club="${id}"></span>`
}
let cupCache122
function cupTeams122(){
 const own=!viewedLeague119
 // Only the named teams in the national draw can represent bot clubs.
 if(!own&&viewedLeague119.group!==0)return new Set()
 const scores=own?data.coach.scores:{}
 const rounds=leagueSchedule170().tuesdays.filter(g=>g.cup&&g.at+7200000<=gameNow293()).length
 if(rounds===8)return new Set()
 const key=JSON.stringify([own,leagueSchedule170().start,leagueSchedule170().zone,rounds,scores])
 if(cupCache122?.key===key)return cupCache122.ids
 const seeds=nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:own&&c.id===0}))
 const draw=cupRounds29(seeds,false,leagueSchedule170(),scores)
 const ids=new Set(draw[rounds].flatMap(m=>[m.a?.id,m.b?.id]).filter(Number.isInteger))
 cupCache122={key,ids}
 return ids
}
function refreshLeagueStatus122(){
 const slots=document.querySelectorAll('.leagueTable [data-status-club]')
 if(!slots.length)return
 const online=new Set(data.office.world.online),participants=cupTeams122()
 const cup=['Участвует в Кубке страны','In the national cup','En Coupe nationale','En la copa nacional','Im Landespokal','Na copa nacional'][lang]
 const active=['Менеджер онлайн','Manager online','Manager en ligne','Mánager en línea','Manager online','Treinador online'][lang]
 for(const slot of slots){
  const id=Number(slot.dataset.statusClub)
  const own=!viewedLeague119&&id===0
  const seat=viewedLeague119?groupSeat120(id):own?data.office.seats.find(s=>s.owner===data.user):seat48(id)
  const inCup=seat?seat.inCup:participants.has(id)&&(!own||!data.coach.eliminated?.[data.schedule.number])
  const live=own?!data.club.bot:seat&&online.has(seat.owner)
  const state=[lang,!!inCup,!!live].join('/')
  if(slot.dataset.state===state)continue
  slot.dataset.state=state
  slot.innerHTML=(live?`<i class="online122" role="img" aria-label="${active}" title="${active}"></i>`:'')+
   (inCup?`<svg role="img" aria-label="${cup}" viewBox="0 0 24 24"><title>${cup}</title><path d="M6 3H2v3q0 6 6 6m10-9h4v3q0 6-6 6" fill="none" stroke="#edb341" stroke-width="2"/><path fill="#ffca52" d="M5 2h14l-1 7q-1 5-5 6v3l4 2v2H7v-2l4-2v-3q-4-1-5-6z"/><path fill="#fff3b6" d="M7 3h3l1 10Q8 12 7 3"/></svg>`:'')
 }
}
