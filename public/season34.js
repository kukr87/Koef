Object.assign(dictionary,Object.fromEntries(`xp34|Опыт|Experience|Expérience|Experiencia|Erfahrung|Experiência
limit34|В составе максимум 36 игроков с учётом лидирующих ставок|36-player limit including leading bids|36 joueurs maximum, enchères en tête comprises|Límite de 36 jugadores con pujas ganadoras|Maximal 36 Spieler inklusive Höchstgebote|Limite de 36 jogadores com lances vencedores
final34|Выставить игрока? Снять его с торгов до окончания аукциона нельзя.|List the player? You cannot cancel the auction.|Mettre en vente ? Enchère irrévocable.|¿Poner en venta? No se puede cancelar.|Anbieten? Die Auktion ist nicht stornierbar.|Colocar à venda? O leilão não pode ser cancelado.
refs34|Судьи|Officials|Arbitres|Árbitros|Schiedsrichter|Árbitros
beards34|Нет,Щетина,Борода|None,Stubble,Beard|Aucune,Barbe courte,Barbe|No,Barba corta,Barba|Keine,Stoppeln,Bart|Não,Barba curta,Barba
confusion34|Игроки путаются в построении. Все линии ослабли на|Formation confusion. All lines down|Désorganisation. Toutes les lignes perdent|Confusión. Todas las líneas pierden|Unordnung. Alle Linien verlieren|Desorganização. Todas as linhas perdem
counter34|Контратаки|Counters|Contres|Contras|Konter|Contra-ataques
copy34|Скопировать ID|Copy ID|Copier ID|Copiar ID|ID kopieren|Copiar ID
watch34|Добавить в Лайв|Add to Live|Ajouter au direct|Añadir a En vivo|Zu Live hinzufügen|Adicionar ao vivo
unwatch34|Убрать из Лайва|Remove from Live|Retirer du direct|Quitar de En vivo|Aus Live entfernen|Remover do vivo
locked34|Доступно после вылета из кубка|Available after cup elimination|Après élimination en coupe|Tras la eliminación de copa|Nach dem Pokalaus|Após eliminação na copa
pool34|Найти соперника|Find opponent|Chercher un adversaire|Buscar rival|Gegner suchen|Buscar adversário
any34|Любая страна|Any country|Tous pays|Cualquier país|Alle Länder|Qualquer país
saves34|Сейвы|Saves|Arrêts|Paradas|Paraden|Defesas
roof34|Крыша|Roof|Toit|Techo|Dach|Teto
accountant34|Финансист|Financial manager|Financier|Financiero|Finanzleiter|Financeiro
reserve34|Резерв|Reserve|Réserve|Reserva|Reserve|Reserva
admin34|Администрация|Administration|Administration|Administración|Verwaltung|Administração
managers34|Менеджеры|Managers|Managers|Mánagers|Manager|Gestores
reply34|Ответить|Reply|Répondre|Responder|Antworten|Responder
joined34|В игре с|Joined|Inscrit le|Desde|Dabei seit|Desde
redeem34|Активировать|Activate|Activer|Activar|Aktivieren|Ativar
sector34|Сектор|Section|Secteur|Sector|Block|Setor
more34|Следующая страница|Next page|Page suivante|Página siguiente|Nächste Seite|Página seguinte`.split('\n').map(line=>{const [k,...labels]=line.split('|');return [k,labels]})))
function changeLanguage34(value){
 lang=Number(value)
 localStorage.lang=lang
 render()
}
let selectedFixture34,leaguePage34=0,marketPage34=0
function nextKey34(cup){
 const games=cup?data.schedule.tuesdays.filter(g=>g.cup):data.schedule.rounds
 return games.find(g=>g.at>Date.now())?.fixture
}
function selectedPlan34(cup){
 const key=[79,80].includes(page)&&selectedFixture34?selectedFixture34:nextKey34(cup)
 return data.orders?.[key]
}
function copyId34(id){
 if(!id)return ''
 return `<button class="id34" title="${tr('copy34')}" onclick="event.stopPropagation();copy34(this,'${id}')">ID <b>${id}</b><svg class="icon" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V3H3V15H5"/></svg></button>`
}
async function copy34(el,value){
 try{await navigator.clipboard.writeText(value)}
 catch{
   const field=document.createElement('textarea')
   field.value=value
   el.parentElement.append(field);field.select()
   const ok=document.execCommand('copy');field.remove()
   if(!ok)return prompt(tr('copy34'),value)
 }
 el.classList.add('copied34')
 setTimeout(()=>el.classList.remove('copied34'),1500)
}
function trait34(p){
 if(!Number.isInteger(p.specialty))return ''
 return `<span class="trait34" title="${terms('specialties')[p.specialty]}"><svg class="icon" viewBox="0 0 24 24"><path d="${specialtyIcons[p.specialty]}"/></svg></span>`
}
function pager34(key,count,title){
 const index={leaguePage34,logSeason34,marketPage34}[key]
 return `<div class="pages34"><button ${index?'':'disabled'} onclick="${key}--;render()">←</button><b>${title}</b><button title="${tr('more34')}" ${index+1<count?'':'disabled'} onclick="${key}++;render()">→</button></div>`
}
function allGames34(){
 const {rounds,tuesdays,games,number}=data.schedule
 return [...rounds,...tuesdays.filter(g=>g.cup&&(!data.coach.eliminated[number]||data.coach.scores['cup'+g.cup])),...games.filter(g=>g.status).map(g=>({...g,fixture:'friendly-'+g.at}))].sort((a,b)=>a.at-b.at)
}
function time34(at){
 return new Date(at).toLocaleTimeString('en-GB',{timeZone:data.schedule.zone,hour:'2-digit',minute:'2-digit'})
}
function gameName34(g){
 if(g.round)return t(33)+' '+g.round+' · '+teams[g.opponent]
 if(g.cup)return t(13)+' · '+roundName(g.cup)
 return tr('friendly26')+' · '+esc(g.host===data.user?g.guest:g.host)
}
function clubCalendar34(){
 return card(tr('calendar26')+' · '+season48(),allGames34().map(g=>{
  const score=g.status?(g.host===data.user?g.score:g.score?.slice().reverse()):data.coach.scores[g.round?'league'+g.round:'cup'+g.cup]
  return row(matchId37(g.fixture+(g.round?'-0':''))+gameName34(g)+'<small>'+date26(g.at)+' · '+time34(g.at)+'</small>',score?score.join(' : '):g.at>Date.now()?planButton(!g.round,false,g.fixture):g.round&&g.round<=currentRound26()?oldScore26(g.round):'● LIVE')
  }).join(''),15)+friendlies26()+demoList38()
}
function pool34(){
 const queue=data.schedule.queue
 return queue?row(date26(queue.at),'<button class="action18" onclick="api(\'leavePool\')">×</button>'):`<form class="invite26" onsubmit="event.preventDefault();api('pool',{preference:this.preference.value})"><select name="preference"><option value="">${tr('any34')}</option>${Object.keys(countries).map(c=>option16(c,nationName(c),'')).join('')}</select><button>${tr('pool34')}</button></form>`
}
function trainingWeek34(skill){
 const {next,records}=data.coach
 const games=allGames34().filter(g=>g.at<next&&g.at>=next-7*dayMS)
 const team=roster(),plans=[]
 const rows=games.map(g=>{
   const record=records[g.fixture.replace(/^(league|cup)-(\d+)-(\d+)$/,'$2-$1$3')]
   const plan=g.record||record||data.orders[g.fixture]
   const list=plan?trainingMinutes([plan],skill):new Map()
   if(plan)plans.push(plan)
   return `<details class="week34" open><summary>${date26(g.at)} · ${gameName34(g)} <b>${list.size}</b></summary>${team.filter(p=>list.has(p.id)).map(p=>`<div class="trainee active">${miniPlayer(p,g.fixture)}<span>${trait34(p)}</span><div>${p.name}</div><b>${p.skills[skill]}/25</b><strong>${list.get(p.id)}′</strong></div>`).join('')|| (g.at>Date.now()?planButton(!g.round,false,g.fixture):'—')}</details>`
 }).join('')
 const totals=trainingMinutes(plans,skill)
 return row(tr('included'),totals.size)+rows
}
function leagueCalendar34(){
 const size=3,start=leaguePage34*size,total=data.schedule.rounds.length
 const end=Math.min(total,start+size)
 return card(tr('calendar26'),pager34('leaguePage34',Math.ceil(total/size),t(33)+' '+(start+1)+' – '+end)+'<div class="weeks34">'+Array.from({length:end-start},(_,i)=>roundPanel(start+i+1,true)).join('')+'</div>',15)
}
function teamRating34(id){
 const team=id?rivalSheet(id):mySheet()
 return team.lineup.every(Boolean)?MatchEngine.rate(team).total:0
}
function saves34(){
 const keepers=new Map()
 const sides=teams.map((_,i)=>i?rivalSheet(i):mySheet())
 for(const [r,games] of leagueData(leagueYear).rounds.entries())for(const g of games){
   if(g.a===null)continue
   const record=leagueYear===8&&(!g.home||!g.away)?data.coach.records[data.schedule.number+'-league'+(r+1)]:null
   const at=data.schedule.rounds[r].at-(8-leagueYear)*105*dayMS
   const sim=neutralGame34(g.home,g.away,at)
   for(const [side,club] of [g.home,g.away].entries()){
     const team=sides[club]
     const p=team.players[!club&&record?record.lineup[0]:team.lineup[0]]
     if(!p)continue
     const key=club+'-'+p.id
     const k=keepers.get(key)||{club,name:p.name,count:0}
     k.count+=!club&&record?record.saves||0:sim.saves[side]
     keepers.set(key,k)
   }
 }
 return card('🧤 '+tr('saves34'),[...keepers.values()].sort((a,b)=>b.count-a.count).slice(0,5).map((k,i)=>`<div class="scorer"><span>${i+1}</span><div>${k.name}<small>${badge(k.club)}${teams[k.club]}</small></div><b>${k.count}</b></div>`).join(''),null)
}
function watched34(){
 const list=JSON.parse(localStorage['watch34:'+data.user]||'{}')
 const dates=[...data.schedule.rounds,...data.schedule.tuesdays]
 for(const [key,g] of Object.entries(list)){
   const date=dates.find(d=>d.fixture===g.fixture)
   if(!date||date.at+7200000<=Date.now()+clockDelta22)delete list[key]
   else g.at=date.at
 }
 return list
}
function watch34(date,a,b,i){
 const key=date.fixture+'-'+i
 const team=x=>typeof x==='number'?{name:teams[x],id:x}:{name:x.name,id:x.id??128+x.seed}
 const item={key,at:date.at,cup:!!date.cup,fixture:date.fixture,pair:[team(a),team(b)]}
 const on=!!watched34()[key]
 return playIcon20(item,on)
}
function toggle34(button){
 const item=JSON.parse(button.dataset.item),list=watched34()
 if(list[item.key])delete list[item.key]
 else list[item.key]=item
 localStorage['watch34:'+data.user]=JSON.stringify(list)
 render()
}
function liveList34(){
 const now=Date.now()+clockDelta22
 const items=watched34()
 const draw34=cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false)
 for(const g of allGames34().filter(g=>g.at+7200000>now)){
   const key=g.fixture+'-0'
   if(g.round&&!items[key]){
     const {home,away}=leagueData(8).rounds[g.round-1][0]
     items[key]={key,fixture:g.fixture,at:g.at,pair:[home,away].map(id=>({id,name:teams[id]}))}
   }
   if(g.cup){
     const rounds=draw34
     const game=rounds.find(r=>r.length===g.cup)?.find(m=>m.a?.mine||m.b?.mine)
     if(game&&game.a&&game.b&&!game.a.pending&&!game.b.pending){
       const k=g.fixture+'-'+game.key.split('-')[1]
       items[k]={key:k,fixture:g.fixture,cup:true,at:g.at,pair:[game.a,game.b].map(c=>({name:c.name,id:c.id??128+c.seed}))}
     }
   }
 }
 return Object.values(items).filter(g=>g.at+7200000>now).sort((a,b)=>a.at-b.at)
}
// Friendlies arrive in minute snapshots. Advance the goal sequence locally
// between snapshots, including when no main fixture is being watched.
function friendlyPitch66(game){
 const e=game.events.at(-1)
 const overlay=GoalReplay.eligible(e)||e?.type==='injury'?GoalReplay.overlay(game,e)||highlight45(game,game.events):''
 return sharedPitch(game.sides,game.stats,'friendly',stands51(game,game.sides),overlay)+substitutions75(game.sides,game.events)
}
function refreshFriendly66(){
 const root=document.getElementById('friendlyPitch66')
 if(!root)return
 const game=data.schedule.games.find(g=>g.live)?.live
 const e=game?.events.at(-1)
 if(!GoalReplay.eligible(e))return
 const elapsed=Date.now()-game.started-time32(game,e.minute)-revealDelay45(game,e)
 const phase=elapsed<0?'text':elapsed<GoalReplay.duration?'replay':e.goal&&elapsed<GoalReplay.duration+3200?'scorer':'done'
 if(root.dataset.phase!==phase){
   root.dataset.phase=phase
   root.innerHTML=friendlyPitch66(game)
 }
}
function livePanel34(){
 const friend=data.schedule.games.find(g=>g.live)?.live
 const upcoming=data.schedule.games.filter(g=>g.status===1&&g.at>Date.now()).map(g=>row(matchId37('friendly-'+g.at)+tr('friendly26')+' · '+esc(g.host===data.user?g.guest:g.host),date26(g.at)+' · '+time34(g.at))).join('')
 const friendly=friend?card(tr('friendly26')+' · '+clockLabel47(friend.minute)+'′','<stadium-sound></stadium-sound>'+row(matchId37("friendly-"+data.schedule.games.find(g=>g.live).at)+friend.sides.map(t=>esc(t.name)).join(' – '),friend.score.join(' : '))+'<div id="friendlyPitch66">'+friendlyPitch66(friend)+'</div>'+friend.events.slice().reverse().map(e=>event27(e,friend.sides)).join(''),7):''
 return friendly+card(t(7),upcoming+liveList34().map((g,i)=>row(matchId37(g.key)+g.pair.map(c=>esc(c.name)).join(' – '),g.at>Date.now()+clockDelta22?date26(g.at)+' · 14:00':`<button class="action18" onclick="watchNow34(${i})">● LIVE</button>`)).join(''),7)
}
function watchNow34(i){
 const g=liveList34()[i]
 if(!g||g.at>Date.now()+clockDelta22||g.pair.some(c=>c.id===0)&&!data.coach.live)return
 launchDemo(-1,g)
}
function referrals34(){
 return row(t(24),data.refs)+`<section><input readonly onclick="this.select()" value="${location.origin}/?ref=${encodeURIComponent(data.user)}"><button class="copy" onclick="copy34(this,this.previousElementSibling.value)">⧉</button></section>`+[14,30].map((days,i)=>row((i+1)*10+' · Premium '+days+' '+tr('days'),`<button class="action18" ${data.refs<(i+1)*10||data.redeemed.includes(days)?'disabled':''} onclick="api('redeem',{days:${days}})">${data.redeemed.includes(days)?'✓':tr('redeem34')}</button>`)).join('')
}
function managers34(){
 return managerTop59(data.office.country)
}
function premiumAside34(){
 return card('Premium',row(tr('support'),data.club.premium?'✓':'—')+`<button class="more" onclick="go(10,24)">${t(24)} · ${data.refs} →</button>`,1)
}
function visitorTable34(o){
 return leagueData(8,o.calendar,o.scores).table
}
function visitorClub34(v){
 const o=data.office.visitor
 if(!o)return ''
 return `<div class="clubGrid"><div class="clubIdentity">${badge(0,o)}<strong>Northbridge FC</strong><small>${nationFlag(o.country)} ${nationName(o.country)} · ${division(o.division)}</small></div><div>${row(tr('joined34'),date18(o.joined))}${row(esc(o.stadium||'Northbridge Arena'),money(o.capacity))}${row(esc(o.fans||'Northbridge'),money(o.count))}${row(tr('worldRank'),'#128')}${row(tr('countryRank'),'#'+(visitorTable34(o).findIndex(c=>!c.id)+1))}</div></div>`+pressPage(v.name)
}
function visitorAside34(){
 const v=data.marketplace.visitor,o=data.office.visitor
 if(!v||!o)return ''
 const friend=data.friends.some(f=>f.name===v.name)||data.social.sent.includes(v.name)
 const at=data.schedule.dates[0]
 return card(esc(v.name),`<button class="more" ${friend?'disabled':''} onclick="api('friend',{target:'${v.name}'})">${friend?'✓':'＋'} ${t(50)}</button><button class="more" onclick="recipient='${v.name}';go(9)">${labels[9][lang]} →</button><button class="more" ${at?'':'disabled'} onclick="api('invite26',{at:${at},guest:'${v.name}'})">${tr('friendly26')} →</button>`,8)+card(tr('clubHistory'),seasons.map(seasonRow).join(''),15)+card(t(34),standings(6,visitorTable34(o)),12)+card(tr('deals'),o.trades.map(r=>row(esc(r.playerName),money(r.price))).join('')||row(t(52)),3)+card(tr('awards'),honoursPage(),13)+card(tr('uniform'),kits(o.colors||[o.kit||'#113675','#113675','#f6f9ff','#135fee'],false,o.patterns||[0,0]),11)
}
