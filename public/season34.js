Object.assign(dictionary,Object.fromEntries(`xp34|Опыт|Experience|Expérience|Experiencia|Erfahrung|Experiência
limit34|В составе максимум 30 игроков с учётом лидирующих ставок|30-player limit including leading bids|30 joueurs maximum, enchères en tête comprises|Límite de 30 jugadores con pujas ganadoras|Maximal 30 Spieler inklusive Höchstgebote|Limite de 30 jogadores com lances vencedores
final34|Выставить игрока? Снять его с торгов до окончания аукциона нельзя.|List the player? You cannot cancel the auction.|Mettre en vente ? Enchère irrévocable.|¿Poner en venta? No se puede cancelar.|Anbieten? Die Auktion ist nicht stornierbar.|Colocar à venda? O leilão não pode ser cancelado.
refs34|Судьи|Officials|Arbitres|Árbitros|Schiedsrichter|Árbitros
beards34|Нет,Щетина,Борода|None,Stubble,Beard|Aucune,Barbe courte,Barbe|No,Barba corta,Barba|Keine,Stoppeln,Bart|Não,Barba curta,Barba
confusion34|Игроки путаются в построении. Все линии ослабли на|Formation confusion. All lines down|Désorganisation. Toutes les lignes perdent|Confusión. Todas las líneas pierden|Unordnung. Alle Linien verlieren|Desorganização. Todas as linhas perdem
counter34|Контратаки|Counters|Contres|Contras|Konter|Contra-ataques
copy34|Скопировать ID|Copy ID|Copier ID|Copiar ID|ID kopieren|Copiar ID
watch34|Добавить в Лайв|Add to Live|Ajouter au direct|Añadir a En vivo|Zu Live hinzufügen|Adicionar ao vivo
unwatch34|Убрать из Лайва|Remove from Live|Retirer du direct|Quitar de En vivo|Aus Live entfernen|Remover do vivo
waiting79|В очереди|In queue|En attente|En cola|In Warteschlange|Na fila
add79|Добавить в друзья|Add friend|Ajouter en ami|Añadir amigo|Als Freund hinzufügen|Adicionar amigo
write79|Написать|Write message|Écrire|Escribir|Nachricht schreiben|Escrever
busy79|Нет общих свободных дат|No shared dates available|Aucune date commune|Sin fechas comunes|Keine gemeinsamen Termine|Sem datas comuns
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
let selectedFixture34,leaguePage34=null,marketPage34=0
function nextKey34(cup){
 const games=cup?data.schedule.tuesdays.filter(g=>g.cup):data.schedule.rounds
 return games.find(g=>g.at>gameNow293())?.fixture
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
function time34(at,zone=data.schedule.zone){
 return new Date(at).toLocaleTimeString('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'})
}
function gameName34(g){
 if(g.round)return t(33)+' '+g.round+' · '+team127(g.opponent)
 if(g.cup)return t(13)+' · '+roundName(g.cup)
 return tr('friendly26')+' · '+nick305(g.host===data.user?g.guest:g.host)
}
Object.assign(dictionary,{
 score91:['Счёт','Score','Score','Marcador','Ergebnis','Placar'],
 home91:['Хозяева','Home','Domicile','Local','Heim','Casa'],
 away91:['Гости','Away','Extérieur','Visitante','Gast','Fora'],
})
function clubCalendar34(visitor=null){
 const s=visitor?.calendar||data.schedule,scores=visitor?.scores||data.coach.scores
 const team=visitor?visitorTeam170:team127
 const rounds=leagueData(8,s,scores).rounds
 const draw=cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false,s,scores)
 const path=draw[0].findIndex(g=>g.a.mine||g.b.mine)
 const entries=visitor?[...s.rounds,...s.tuesdays.filter(g=>g.cup&&draw.find(r=>r.length===g.cup)?.some(m=>m.a?.mine||m.b?.mine)),...s.games.map(g=>({...g,fixture:'friendly-'+g.at}))]:[...allGames34(),...s.dates.map(at=>({at,open:true})),...s.games.filter(g=>!g.status).map(g=>({...g,invite:true}))]
 if(!visitor)for(const demo of demoArchive())if(demo.publicId)entries.push({at:demo.started,demo})
 const cards=[]
 const rows=entries.sort((a,b)=>a.at-b.at).map(g=>{
   const date=new Date(g.at).toLocaleDateString(locale(),{timeZone:s.zone,day:'2-digit',month:'2-digit',year:'2-digit'})
   let rival,host,watch="",ready=true
   let home,away,score,penalties,id=s.matchIds?.[g.fixture],mark='🤝',title=tr('friendly26'),action=''
   if(g.round){
     const m=rounds[g.round-1][0]
     home=team(m.home);away=team(m.away)
     host=m.home===0
     rival=seat48(host?m.away:m.home)
     if(!visitor&&g.at>data.marketplace.now)watch=watch34(g,m.home,m.away,0)
     if(m.a!=null)score=[m.a,m.b]
     id=s.matchIds?.[g.fixture+'-0']
     mark='🥇';title=t(12)+' · '+t(33)+' '+g.round
   }else if(g.cup){
     const i=draw.findIndex(r=>r.length===g.cup)
     const m=draw[i][Math.floor(path/2**i)]
     const slot=Math.floor(path/2**i)
     id=s.matchIds?.[g.fixture+'-'+slot]||id
     host=!!m.a?.mine
     const other=host?m.b:m.a
     ready=!!(m.a&&m.b&&!m.a.pending&&!m.b.pending&&(m.a.mine||m.b.mine))
     rival=other?.id!=null&&other.id<16?seat48(other.id):null
     if(!visitor&&ready&&g.at>data.marketplace.now)watch=watch34(g,m.a,m.b,slot)
     const name=c=>c?.pending?tr('winnerOf')+' №'+c.source:(visitor?(c?.id!=null?team(c.id):c?.name):cupName127(c))||tr('waiting')
     home=name(m.a);away=name(m.b);score=m.score;penalties=m.penalties
     mark='🏆';title=t(13)+' · '+roundName(g.cup)
   }else if(g.demo){
     host=true
     const d=g.demo
     ;[home,away]=d.sides.map(side=>side.name)
     score=d.events.at(-1).score;id=d.publicId;mark='⚽';title=tr('pastDemos')
   }else if(g.open){
     const queued=s.queues.some(q=>q.at===g.at)
     action=`<button class="action18" onclick="choose79(${g.at})">${tr(queued?'waiting79':'pool34')} ›</button>`
   }else{
     home=g.host;away=g.guest;score=g.score||g.live?.score
     if(!visitor){
      host=g.host===data.user
      rival=data.office.seats.find(c=>c.owner===(host?g.guest:g.host))
      home=host?team127(0):rival?.title||home
      away=host?rival?.title||away:team127(0)
      if(!g.invite&&g.at>data.marketplace.now)watch=playIcon20({key:g.fixture,at:g.at,friendly:true},!!watched34()[g.fixture])
     }
     if(g.invite)action=home===data.user?`<button class="reply26" onclick="api('cancel26',{id:${g.id}})">${tr('cancel19')}</button>`:replies79(g)
   }
   const live=!score&&g.at<=data.marketplace.now&&!g.open&&!g.invite
   const pair=g.open?'':`<span class="home91">${esc(home)}</span><b class="score91">${score?score.join(' : ')+(penalties?'<small>пен. '+penalties.join(':')+'</small>':''):live?'LIVE':'–'}</b><span>${esc(away)}</span>`
   if(!visitor){
    if((live||g.live)&&ready&&g.at+7200000>data.marketplace.now)watch='<button class="watch20 active34" onclick="go(7,22)" title="Лайв">'+antenna158()+'</button>'
    cards.push({g,host,rival,watch,ready,action,home,away,mark,title,id,score,penalties,live})
   }
   return `<div class="game91" ${id?'data-match="'+id+'"':''}>
   <span class="kind91" title="${esc(title)}" aria-label="${esc(title)}">${mark}</span>
   <div class="date91">${date}<small>${time34(g.at,s.zone)}</small></div>
   ${g.open?'<span class="slot91">'+title+'</span>':pair}
   <div class="controls91">${watch}${visitor?(id?icon(15):''):action||(id?matchId37(g.fixture+(g.round?'-0':''))||icon(15):'')}</div></div>`
 }).join('')
 if(!visitor&&!list284)return month284(cards,s)
 return `<article class="calendar91"><h2>${visitor?'':switch284()}${icon(15)}${tr('calendar26')} · ${season48(s.number)}</h2>
 <div class="labels91"><span>${tr('home91')}</span><span>${tr('score91')}</span><span>${tr('away91')}</span></div>
 <div class="games91">${rows}</div>
 </article>`
}
function incoming79(d){
 return (d.schedule?.games||[]).filter(g=>!g.status&&g.guest===d.user&&g.at>gameNow293())
}
function notices79(d){
 return JSON.stringify([d.schedule?.games.map(g=>[g.id,g.host,g.guest,g.at,g.status]),d.schedule?.queues,d.schedule?.dates,d.office?.visitor?.friendlyDates,d.social?.sent,d.social?.invitations,d.friends?.map(f=>f.name)])
}
function replies79(g){
 return ['accept26','cancel26'].map((a,i)=>`<button class="action18" onclick="api('${a}',{id:${g.id}})">${tr(i?'decline19':'accept19')}</button>`).join('')
}
function friendlySlot79(at){
 const waiting=data.schedule.queues.some(q=>q.at===at)
 return row(tr('friendly26')+'<small>'+date26(at)+' · '+time34(at)+'</small>',`<button class="action18" onclick="choose79(${at})">${tr(waiting?'waiting79':'pool34')} ›</button>`)
}
function choose79(at){
 const queue=data.schedule.queues.find(q=>q.at===at)
 const pool=queue?row(tr('waiting79')+' · '+(queue.preference?nationName(queue.preference):tr('any34')),`<button class="action18" onclick="this.closest('dialog').close();api('leavePool',{at:${at}})">${tr('cancel19')}</button>`):
 `<form class="invite26" onsubmit="event.preventDefault();this.closest('dialog').close();api('pool',{at:${at},preference:this.preference.value})"><select name="preference"><option value="">${tr('any34')}</option>${Object.keys(countries).map(c=>option16(c,nationName(c),'')).join('')}</select><button>${tr('pool34')}</button></form>`
 popup(tr('friendly26')+' · '+date26(at)+' · '+time34(at),pool+`<form class="invite26" onsubmit="event.preventDefault();this.closest('dialog').close();api('invite26',{guest:this.guest.value.trim(),at:${at}})"><input name="guest" required maxlength="16" placeholder="${t(48)}"><button>${tr('invite26')}</button></form>`)
}
function boot159(){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5q4 5 7 0l5 6q8 1 7 5l-2 1H3Q1 13 3 5ZM5 18v2m4-2v2m7-2v2m3-2v2M10 10l2-2m0 4 2-2"/></svg>'
}
function actions79(name,dates,gameBan){
 const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
 const group=icon('<circle cx="8" cy="7" r="3.5"/><path d="M2 20v-2a6 5 0 0 1 12 0v2ZM18 6v7m-3.5-3.5h7"/>')
 const mail=icon('<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 7 9-7M3 18l6-6m6 0 6 6"/>')
 const hammer=icon('<g transform="rotate(35 9 8)"><rect x="5" y="2" width="8" height="12" rx="1"/><path d="M5 5h8M5 11h8M13 7h10v2H13"/></g><path d="M2 22h12M4 22v-3h8v3M2 15l1 1m11-1-1 1"/>')
 const ban=gameBan==='allowed'?`<button type="button" style="color:#ff9688" onclick="gameBan335()">${hammer}Забанить навсегда</button>`:gameBan==='blocked'?row('Доступ в игру','Заблокирован навсегда'):''
 const boot=boot159()
 const linked=data.friends.some(f=>f.name===name),sent=data.social.sent.includes(name)
 const friend=linked?'':data.social.invitations.includes(name)?['accept','decline'].map(a=>`<button onclick="api('${a}',{target:'${name}'})">${group}${tr(a+'19')}</button>`).join(''):
 `<button ${sent?'disabled':''} onclick="api('friend',{target:'${name}'})">${group}${sent?tr('sent19'):tr('add79')}</button>`
 const pending=data.schedule.games.filter(g=>!g.status&&(g.host===name||g.guest===name))
 const free=dates.filter(at=>!pending.some(g=>Math.abs(g.at-at)<dayMS))
 return `<div class="manager79">${friend}<button onclick="openMail126('${name}')">${mail}${tr('write79')}</button>
 ${pending.map(g=>row(date26(g.at),g.host===name?replies79(g):tr('sent19'))).join('')}
 ${free.length?'<select>'+free.map(at=>option16(at,date26(at)+' · '+time34(at),free[0])).join('')+'</select>':''}
 <button ${free.length?'':'disabled'} onclick="api('invite26',{at:+this.previousElementSibling.value,guest:'${name}'})">${boot}${tr('friendly26')}</button>
 ${free.length?'':'<small>'+tr(data.coach.eliminated[data.schedule.number]?'busy79' :'locked34')+'</small>'}
 ${ban}</div>`
}
function trainingSchedule365(skill){
 const {next,records}=data.coach
 const weeks=new Map()
 // Keep both league days together even when only one order is available.
 const rounds=data.schedule.rounds
   .filter(g=>data.schedule.restart||data.schedule.number!==8||g.round>=13)
   .map(g=>({...g,week:nextSession(g.at,data.schedule.zone)}))
   .filter(g=>g.week>=next)
 const visible=new Set(rounds.slice(0,1).map(g=>g.week))
 for(const g of rounds){
   if(data.orders[g.fixture])visible.add(g.week)
 }
 for(const g of rounds){
   if(!visible.has(g.week))continue
   // The same Sunday boundary as the weekly report, including local DST.
   const week=g.week
   const record=records[g.fixture.replace(/^league-(\d+)-(\d+)$/,'$1-league$2')]||g.record
   const plan=record||data.orders[g.fixture]
   if(!weeks.has(week))weeks.set(week,{week,games:[],loads:new Map(),totals:new Map()})
   const {games,loads,totals}=weeks.get(week)
   const trained=record?.training?.skill??(g.at<data.coach.planStart?data.coach.skill:skill)
   const minutes=plan?trainingMinutes([plan],trained):new Map()
   const played=plan?.minutes||(plan?Object.fromEntries(trainingMinutes([plan],6,true)):{})
   const credits=record?.training?.credits
   for(const [id,n] of minutes){
     if(credits&&!Object.hasOwn(credits,id)){minutes.delete(id);continue}
     const prior=loads.get(id)||0
     loads.set(id,prior+n)
     const amount=credits?.[id]??leagueCredit(prior,n)
     minutes.set(id,amount)
     const total=totals.get(id)||{actual:0,planned:0}
     total[record?'actual':'planned']+=amount
     totals.set(id,total)
   }
   games.push({g,plan,record,trained,minutes,played})
 }
 return [...weeks.values()]
}
function trainingWeek34(skill){
 const weeks=trainingSchedule365(skill)
 const team=roster(),byId=new Map(team.map(p=>[p.id,p]))
 const label=['Тренировка (на поле)','Training (played)','Entraînement (jeu)','Entrenamiento (juego)','Training (Einsatz)','Treino (jogo)'][lang]
 const actual=['Факт','Actual','Réel','Real','Ist','Real'][lang]
 const planned=['План','Plan','Prévu','Plan','Plan','Plano'][lang]
 const gameRows=({g,plan,record,trained,minutes,played})=>{
   const date=new Date(g.at).toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long',timeZone:data.schedule.zone})
   const heading=date[0].toLocaleUpperCase(locale())+date.slice(1)+' · '+gameName34(g)
   if(!plan)return `<details class="week34" open><summary>${heading}</summary>${row(['Нет указаний','No orders','Sans consignes','Sin instrucciones','Keine Anweisungen','Sem instruções'][lang],planButton(false,false,g.fixture))}</details>`
   const slots=slotsFor(plan.formation,plan.zones)
   const field=[3,2,1,0].map(line=>`<div>${slots.map((s,i)=>{
     if(s.line!==line)return ''
     const p=byId.get(plan.lineup[i])
     if(!p)return '<span>—</span>'
     const n=minutes.get(p.id)||0
     return `<span class="${n?'receives':'rests'}" title="${esc(p.name)}"><b>${p.num||p.id}</b>${esc(p.name.split(' ').at(-1))} · ${n}′</span>`
   }).join('')}</div>`).join('')
   const players=team.filter(p=>minutes.has(p.id)).map(p=>`<div class="trainee active">${miniPlayer(p,g.fixture)}<span>${trait34(p)}</span><div>${esc(p.name)}</div><b>${p.skills[trained]}/25</b><strong>${minutePair133(minutes.get(p.id),played[p.id])}</strong></div>`).join('')
   return `<details class="week34" open><summary>${heading}<b>${record?actual:planned}</b></summary>
   <div class="tools">${tr(skillKeys[trained])} · ${label}${record?'':planButton(false,false,g.fixture)}</div>
   <div class="practiceField">${field}</div>${players||row(tr('included'),0)}</details>`
 }
 if(!weeks.length)return row(tr('included'),0)
 return weeks.map(({week,games,totals})=>{
   const summary=team.filter(p=>totals.has(p.id)).map(p=>{
     const {actual:a,planned:b}=totals.get(p.id)
     return row(esc(p.name),`<span class="minutes365">${a}′ + ${b}′ = <span class="increase">${a+b}′</span></span>`)
   }).join('')
   return `<div class="tools"><b>${tr('reports')} · ${date26(week)}</b>${tr('included')} · ${totals.size}</div>
   ${summary?`<details class="week34" open><summary>${actual} + ${planned} · ${tr('weekPlan')}</summary>${summary}</details>`:''}
   ${games.map(gameRows).join('')}`
 }).join('')
}
function leagueCalendar34(){return leagueGrid284()}
function teamRating34(id){
 const team=id?rivalSheet(id):mySheet()
 return team.lineup.every(Boolean)?MatchEngine.rate(team).total:0
}
function watched34(){
 const list=JSON.parse(localStorage['watch34:'+data.user]||'{}')
 const dates=[...data.schedule.rounds,...data.schedule.tuesdays]
 for(const [key,g] of Object.entries(list)){
   if(g.friendly){
    if(!data.schedule.games.some(m=>m.status&&m.at===g.at)||g.at+7200000<=Date.now()+clockDelta22)delete list[key]
    continue
   }
   if(g.friend){
    if(g.at+7200000<=Date.now()+clockDelta22||!data.friends.some(f=>f.name===g.friend))delete list[key]
    continue
   }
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
 for(const k in items)if(items[k].friendly)delete items[k]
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
 const elapsed=gameNow293()-game.started-time32(game,e.minute)-revealDelay45(game,e)
 const phase=elapsed<0?'text':elapsed<GoalReplay.duration?'replay':e.goal&&elapsed<GoalReplay.duration+3200?'scorer':'done'
 if(root.dataset.phase!==phase){
   root.dataset.phase=phase
   root.innerHTML=friendlyPitch66(game)
 }
}
function livePanel34(){
 const friend=data.schedule.games.find(g=>g.live)?.live
 const pins=watched34()
 const upcoming=data.schedule.games.filter(g=>g.status===1&&g.at>gameNow293()).sort((a,b)=>Number(!!pins['friendly-'+b.at])-Number(!!pins['friendly-'+a.at])).map(g=>row(playIcon20({key:'friendly-'+g.at,at:g.at,friendly:true},!!pins['friendly-'+g.at])+matchId37('friendly-'+g.at)+tr('friendly26')+' · '+esc(data.office.seats.find(c=>c.owner===(g.host===data.user?g.guest:g.host))?.title||(g.host===data.user?g.guest:g.host))+' · '+nick305(g.host===data.user?g.guest:g.host),date26(g.at)+' · '+time34(g.at))).join('')
 const friendly=friend?card(tr('friendly26')+' · '+clockLabel47(friend.minute)+'′','<stadium-sound></stadium-sound>'+row(matchId37("friendly-"+data.schedule.games.find(g=>g.live).at)+friend.sides.map(t=>esc(t.name)).join(' – '),friend.score.join(' : '))+'<div id="friendlyPitch66">'+friendlyPitch66(friend)+'</div>'+friend.events.slice().reverse().map(e=>event27(e,friend.sides)).join(''),7):''
 return friendly+card(t(7),upcoming+liveList34().map((g,i)=>row((g.friend?'':matchId37(g.key))+g.pair.map(c=>esc(c.name)).join(' – '),g.at>Date.now()+clockDelta22?date26(g.at)+' · '+time34(g.at):`<button class="action18" onclick="watchNow34(${i})">● LIVE</button>`)).join(''),7)
}
function watchNow34(i){
 const g=liveList34()[i]
 if(!g||g.at>Date.now()+clockDelta22||g.pair.some(c=>c.id===0)&&!data.coach.live)return
 if(g.friend&&!data.schedule.streams?.[g.key]){
  api('check')
  return alert(['Ожидаем начало трансляции','Awaiting broadcast','En attente du direct','Esperando la transmisión','Warten auf Übertragung','Aguardando transmissão'][lang])
 }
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
function clubRanks170(owner,details=false){
 const {seats,world}=data.office
 const scores=new Map(world.rows.map(r=>[r.country+':'+r.slot,r]))
 const ranked=[]
 for(const seat of seats){
  const {slot,country,owner}=seat,group=slot>>4
  let result=scores.get(country+':'+slot)
  // The opening season starts with twelve simulated rounds before the first live fixture.
  if(!result&&data.schedule.number===8&&!data.schedule.restart){
   const start=leagueData(8,{...data.schedule,seat:0,group,shared:{}},{}).table.find(r=>r.id===slot%16)
   result={won:start.won,drawn:start.drawn,gf:start.for,ga:start.against}
  }
  if(result)ranked.push({...result,slot,country,owner,tier:Math.floor(Math.log2(group+1)),points:result.won*3+result.drawn})
 }
 ranked.sort((a,b)=>a.tier-b.tier||b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.slot-b.slot||a.country.localeCompare(b.country))
 const index=ranked.findIndex(r=>r.owner===owner)
 if(details){
  const local=ranked.filter(r=>r.country===(ranked[index]?.country??data.office.country))
  return [[local.findIndex(r=>r.owner===owner)+1,local.length],[index+1,ranked.length]]
 }
 if(index<0)return ['—','—']
 return ['#'+(index+1),'#'+ranked.slice(0,index+1).filter(r=>r.country===ranked[index].country).length]
}
function visitorClub34(v){
 const o=data.office.visitor
 const [world,country]=clubRanks170(v.name)
 return clubPage(v)+`<article>${row(nationFlag(o.country)+' '+nationName(o.country),division(o.division))}${row(tr('worldRank'),world)}${row(tr('countryRank'),country)}</article>`
}
function visitorAside34(){
 const v=data.marketplace.visitor,o=data.office.visitor
 if(!v||!o)return ''
 const seasons=visitorSeasons34(o)
 const history=row(tr('joined34'),date18(o.joined))+seasons.map(s=>row(t(30)+' '+season48(s.season)+' · '+division(s.tier),'№ '+s.place)).join('')
 const transfers=o.trades.slice().reverse().map(r=>row((r.seller===v.name?'↗ ':'↙ ')+esc(r.playerName)+'<small>'+date18(r.ends)+' · '+nick305(r.seller)+' → '+nick305(r.leader)+'</small>',priceT(r.price))).join('')
 return (visitorTab170===11?squadSummary341(v.players):'')+card(nick305(v.name),actions79(v.name,o.friendlyDates,o.gameBan),8)+([0,10].includes(visitorTab170)?orders112(o):'')+card(tr('clubHistory'),history,15)+
 ([0,10].includes(visitorTab170)?'':card(tr('uniform'),`<div class="uniform">${kits(o.colors||[o.kit||'#113675','#113675','#f6f9ff','#135fee'],false,o.patterns||[0,0],o)}</div>`,11))+
 (visitorTab170===0?'':visitorAwards34(o,seasons))+card(tr('deals'),transfers||row(t(52)),3)
}

function visitorSeasons34(o){
 const place=visitorTable34(o).findIndex(c=>c.id===0)+1
 return [{season:o.calendar.number,tier:o.division,place},...o.archive]
}
function visitorAwards34(o,seasons=visitorSeasons34(o)){
 const prizes=seasons.filter(s=>s.place===1&&(s.season!==o.calendar.number||o.calendar.rounds.at(-1).at+7200000<=data.marketplace.now)).map(s=>[s.season,s.tier])
 for(const year of o.cupWins)prizes.push([year,0])
 prizes.sort((a,b)=>b[0]-a[0])
 const shelf=prizes.length?`<div class="awards visitorAwards170">${prizes.map((a,i)=>trophy(a,i)).join('')}</div>`:row(t(52))
 return card(tr('awards'),shelf,13)
}
