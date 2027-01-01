Object.assign(dictionary,Object.fromEntries(`bid368|Сделать ставку|Place bid|Enchérir|Pujar|Bieten|Fazer lance
pending375|Торги завершены. Переход после официального матча.|Bidding closed. Transfer after the official match.|Enchères closes. Transfert après le match officiel.|Puja cerrada. Traspaso tras el partido oficial.|Auktion beendet. Wechsel nach dem Pflichtspiel.|Leilão encerrado. Transferência após o jogo oficial.
quota374|Осталось выставлений|Listings left|Mises en vente restantes|Ventas disponibles|Verbleibende Angebote|Anúncios restantes
rule374|Каждый матч за клуб после покупки даёт одно выставление. Достаточно одной минуты. Попытка расходуется и без продажи.|Each game since purchase with at least one minute played grants one listing, even if unsold.|Une minute jouée par match après achat donne une mise en vente, même sans vente.|Un minuto jugado por partido tras la compra permite un anuncio, aunque no se venda.|Ein Einsatz ab einer Minute nach dem Kauf erlaubt ein Angebot, auch ohne Verkauf.|Cada jogo de pelo menos um minuto após a compra dá um anúncio, mesmo sem venda.
keep374|Если ваша ставка победит, игрок останется в клубе, а резерв вернётся в бюджет.|If you win, the player stays and reserved funds are released.|Si vous gagnez, le joueur reste et les fonds sont libérés.|Si ganas, el jugador se queda y se libera el dinero.|Bei Sieg bleibt der Spieler und der Betrag wird freigegeben.|Se ganhar, o jogador fica e o valor é liberado.
wait374|Можно перебить ставку другого клуба|You can outbid another club|Vous pouvez surenchérir sur un autre club|Puedes superar a otro club|Sie können einen anderen Verein überbieten|Pode superar a oferta de outro clube
confirm368|Подтвердить ставку|Confirm bid|Confirmer l’enchère|Confirmar oferta|Gebot bestätigen|Confirmar lance
current364|Ставка|Bid|Offre|Puja|Gebot|Lance
noBids364|Нет ставок|No bids|Aucune offre|Sin pujas|Keine Gebote|Sem lances
changed22|Торги изменились. Проверьте сумму, срок и текущего лидера.|Auction changed. Check price, deadline and leader.|Enchère modifiée. Vérifiez le montant et le délai.|La subasta cambió. Comprueba precio y plazo.|Auktion geändert. Preis und Frist prüfen.|Leilão alterado. Verifique o valor e o prazo.
held22|В резерве под ставки|Reserved bids|Enchères réservées|Pujas reservadas|Reservierte Gebote|Lances reservados
opening22|Стартовая цена|Starting price|Prix de départ|Precio inicial|Startpreis|Preço inicial
leader22|Лидер торгов|Highest bidder|Meilleur enchérisseur|Mejor postor|Höchstbietender|Maior lance
minimum22|Минимальная ставка|Minimum bid|Enchère minimum|Puja mínima|Mindestgebot|Lance mínimo
rules22|Торги идут 72 часа. Новая лидирующая ставка в последние 3 минуты продлевает торги на 3 минуты. Без ставок игрок остаётся в клубе.|72 hours. Outbidding in the last 3 minutes adds 3 minutes. No bids means no sale.|72 h. Une surenchère dans les 3 dernières minutes ajoute 3 minutes. Sans offre, pas de vente.|72 h. Superar una oferta en los últimos 3 minutos añade 3 minutos. Sin pujas no hay venta.|72 Stunden. Überbieten in den letzten 3 Minuten verlängert um 3 Minuten. Ohne Gebote kein Verkauf.|72 h. Superar um lance nos 3 minutos finais adiciona 3 minutos. Sem lances não há venda.
restricted22|Навыки откроются, когда игрок выйдет на трансферный рынок|Skills visible when listed|Compétences visibles en vente|Habilidades visibles en venta|Fähigkeiten bei Verkauf sichtbar|Habilidades visíveis no mercado
rating22|Рейтинг состава|Squad rating|Note de l’effectif|Valoración del equipo|Kaderstärke|Avaliação do plantel
clock22|До конца торгов|Time remaining|Temps restant|Tiempo restante|Restzeit|Tempo restante
seller22|Продавец|Seller|Vendeur|Vendedor|Verkäufer|Vendedor
lead22|Ваша ставка лидирует|You are leading|Vous êtes en tête|Vas ganando|Sie führen|Você está na frente`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]})))
let visit22=''
if(location.hash.startsWith('#manager/')){
 try{visit22=decodeURIComponent(location.hash.slice(9))}catch{visit22=''}
}
let clockDelta22=0
function gameNow293(){return Date.now()+clockDelta22}
function ratings22(side,neutral,snapshot){
 if(side.lineup.some(id=>!id))return ''
 const {total,z}=snapshot||MatchEngine.rate(side)
 return `<div class="rating22"><header>${icon(12)}${snapshot?esc(side.name):tr('rating22')}<strong>${total.toFixed(1)}</strong></header><div>${[4,5,6,3,0,1,2].map(i=>{const n=z[i]
   const diff=neutral?n-neutral.z[i]:0
   return `<div class="zone22 ${Math.abs(diff)>=.05?(diff>0?'gain128':'loss128'):''}"><small>${terms('zoneLabels')[i]}</small><b>${n.toFixed(1)}</b>${Math.abs(diff)>=.05?`<em class="${diff>0?'increase':'decrease'}">${diff>0?'↑ +':'↓ '}${diff.toFixed(1)}</em>`:''}</div>`
 }).join('')}</div></div>`
}
function list22(id){
 const lot=data.marketplace.lots.find(l=>l.seller===data.user&&l.player.id===id)
 if(lot)return showLot22(lot.id)
 const p=roster().find(p=>p.id===id)
 const limit=data.marketplace.listingLimits?.[id]
 const quota=limit?`<p class="notice22">${tr('quota374')} · ${limit.remaining} / ${limit.games}<br>${tr('rule374')}</p>`:''
 if(limit?.remaining===0)return popup(tr('offer'),quota)
 const box=popup(tr('offer'),`<div class="lotHero22">${miniPlayer(p,'sell')}<b>${p.name}<small>${position(p)}</small></b></div>
 ${quota}${valuationRow328(p)}
 <p class="notice22">${lang?"Agent 5% · Previous club 3% · First club 5%":"Агенту 5%, предыдущему клубу 3%, первому клубу 5%. Доли одного клуба суммируются. Ваши доли и 3% при отсутствии предыдущего клуба остаются у вас."}</p>
 <form class="raise22"><label>${tr('opening22')} · min ${priceT(TransferValue328.minimum)}<input type="number" required min="${TransferValue328.minimum}" max="1000000000000" value="${TransferValue328.minimum}"></label><button>${tr('offer')}</button></form><p class="notice22">${tr('rules22')}</p>`)
 box.querySelector('form').onsubmit=e=>{e.preventDefault();if(!confirm(tr('final34')))return;api('list',{id,amount:+box.querySelector('input').value})}
}
function timer22(ends){
 const seconds=Math.max(0,Math.ceil((ends-Date.now()-clockDelta22)/1000))
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
}
function clock22(ends){
 return `<time title="${date18(ends,true)}" data-until="${ends}">${timer22(ends)}</time>`
}
function updateTimers22(){
 for(const el of document.querySelectorAll('[data-until]')){
   el.textContent=timer22(+el.dataset.until)
   const left=+el.dataset.until-Date.now()-clockDelta22
   el.classList.toggle('urgent22',left<180000)
   if(left<=0&&el.closest('dialog'))el.closest('dialog').close()
 }
}
setInterval(updateTimers22,500)
function auctionRow22(l,compact){
 const p=l.player
 return `<button class="rank18 lot22" onclick="showLot22(${l.id})">${miniPlayer(p,'lot'+l.id+(compact?'side':'main'))}<span>${nation261(p)}${p.name}<small>${compact?position(p):nick305(l.seller)+' · '+ageText(p.age)}</small></span>
 <b>${priceT(l.price)}${clock22(l.ends)}</b>${compact?'':icon(19)}</button>`
}
function showLot22(id){
 openProfile38('lot',id)
}
function lotClub364(owner){
 const club=data.marketplace.clubs?.[owner]||{title:owner}
 return `<button type="button" class="lotClub364" data-owner="${esc(owner)}" onclick="visitManager22(this.dataset.owner)">${badge(0,club)}<span>${esc(club.title)}</span></button>`
}
function lotParties364(l){
 const others=(l.bidders||[]).filter(n=>n!==l.leader)
 return `<div class="parties364"><div>${tr('seller22')} ${l.pendingMatch?'':clock22(l.ends)}</div>${lotClub364(l.seller)}
 <div>${l.leader?tr('leader22'):tr('noBids364')}</div>${l.leader?lotClub364(l.leader):''}
 ${others.length?`<details><summary>${tr('offer18')} · +${others.length}</summary>${others.map(lotClub364).join('')}</details>`:''}</div>`
}
function bidForm368(l){
 if(l.pendingMatch)return `<p class="notice22">${tr('pending375')}</p>`
 const own=l.seller===data.user
 const leading=l.leader===data.user
 const disabled=leading||(own&&!l.leader)?' disabled':''
 const note=leading?'✓ '+tr('lead22'):own?tr(l.leader?'keep374':'wait374'):''
 return `<form class="bid368" onsubmit="event.preventDefault();confirmBid368(this,${l.id})">
 <label>${tr('minimum22')} ${l.leader?'(+8%)':''} · ${priceT(l.minimum)}</label>
 <input name="amount" aria-label="${tr('offer18')}" type="number" inputmode="numeric" min="${l.minimum}" step="1" max="1000000000000" value="${l.minimum}" required${disabled}>
 <button type="submit"${disabled}>${tr('bid368')}</button>
 ${note?`<small>${note}</small>`:''}</form>`
}
function confirmBid368(form,id){
 const lot=data.marketplace.lots.find(l=>l.id===id)
 if(!lot||lot.minimum!==Number(form.elements.amount.min)||lot.ends<=gameNow293()){
   alert(tr('changed22'))
   render()
   return
 }
 const amount=form.elements.amount.valueAsNumber
 if(!form.reportValidity())return
 if(confirm(tr('confirm368')+'?\n'+lot.player.name+' · '+amount.toLocaleString(locale())+(lot.seller===data.user?'\n'+tr('keep374'):'')))api('raise',{id,amount})
}
function lotBody22(l){
 const p=l.player
 return `${marketTools377(l)}${lotParties364(l)}
 ${playerCard({...p,specialty:p.specialty===undefined?specialtyFor(p.face,p.role):p.specialty},undefined,true)}
 ${row(tr(l.leader?'current364':'opening22'),priceT(l.price))}${bidForm368(l)}<p class="notice22">${tr('rules22')}</p>`
}
let visitorTab170=10
function visitorMenu170(){
 return [10,0,11,15,13,12,16].map(id=>`<button class="option ${visitorTab170===id?'active':''}" onclick="switchVisitor170(${id})">${icon(id)}${id===10?t(63):t(id)}<em>›</em></button>`).join('')
}
function switchVisitor170(tab){
 const o=data.office.visitor
 visitorTab170=tab
 squadSort74='position74'
 stage34=null
 viewedLeague119=null
 if(tab===12){
  viewedLeague119={code:o.country,group:o.calendar.group||0}
  leagueYear=8
  leaguePage34=0
  data.leagueChat=[]
  api('visit')
 }
 render()
 window.scrollTo(0,0)
}
function visitorSeat170(id){
 const o=data.office.visitor,{group=0,seat=0}=o.calendar
 const slot=group*16+(id===0?seat:id===seat?0:id)
 return data.office.seats.find(s=>s.country===o.country&&s.slot===slot)
}
function visitorTeam170(id){
 return id===0?data.office.visitor.title:visitorSeat170(id)?.title||teams[id]
}
function visitingLeague170(){return page===81&&visitorTab170===12}
function visitManager22(name){
 visitorTab170=10
 viewedLeague119=null
 name=name.trim()
 if(!name)return
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 if(name===data.user)return go(10,10)
 visit22=name
 section=8;page=81
 history.replaceState(null,'','#manager/'+encodeURIComponent(name))
 api('visit')
 window.scrollTo(0,0)
}
function visitorPage22(){
 const v=data.marketplace.visitor
 if(!v)return row(t(52))
 const o=data.office.visitor
 if(!o)return row(t(52))
 const heading=`<article class="visitHead170"><button class="more" onclick="switchVisitor170(10)">← ${nick305(v.name)} · ${esc(o.title)}</button></article>`
 if(visitorTab170===12)return heading+leaguePage()
 if(visitorTab170===15)return heading+clubCalendar34(o)
 if(visitorTab170===13)return heading+cupPage(stage34,o)
 if(visitorTab170===16)return heading+card(esc(o.stadium||o.title+' Arena'),stadiumView142(o)+row(t(67),money(o.capacity))+row(tr('roof34'),o.roof?'✓':'—')+o.levels.map((n,i)=>row(tr('sector34')+' '+'ABCD'[i],tr('coachLvl')+' '+(n+1))).join(''),16)
 if(visitorTab170===11)return card(t(11)+' · '+esc(o.title)+' · '+v.players.length,
  `<button class="more" onclick="switchVisitor170(10)">← ${nick305(v.name)}</button>`+squadView(v.players),11)
 if(visitorTab170===0)return visitorClub34(v)+pressPage(v.name)
 return managerProfile132(v,o.title)
}
function gameBan335(){
 const manager=data.office.visitor.owner
 const dialog=document.createElement('dialog')
 dialog.className='complaint155'
 dialog.innerHTML=`<form><h2>Забанить навсегда?</h2><p>Менеджер <b>${esc(manager)}</b> потеряет доступ ко всей игре. Снять бан сможет владелец.</p>
 <textarea required minlength="3" maxlength="300" placeholder="Причина блокировки" aria-label="Причина блокировки"></textarea>
 <p role="alert"></p><div><button type="button">Отмена</button><button type="submit" style="color:white;background:#9b3030">Забанить навсегда</button></div></form>`
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const button=dialog.querySelector('[type=submit]')
  if(button.disabled)return
  button.disabled=true
  try{
   const reason=dialog.querySelector('textarea').value.trim()
   const result=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'permanentGameBan',manager,reason})}).then(r=>r.json())
   if(!result.ok)throw Error(result.denied||'Блокировка не выполнена')
   dialog.close()
   api('check')
  }catch(err){dialog.querySelector('[role=alert]').textContent=err.message;button.disabled=false}
 }
 dialog.showModal()
}
dictionary.previous316=['Предыдущий игрок','Previous player','Joueur précédent','Jugador anterior','Vorheriger Spieler','Jogador anterior']
function inspectVisitor170(id){
 if(data.marketplace.visitor?.players.some(p=>p.publicId===id))openProfile38('player-id',id)
}
function visitorRoster316(){
 visit22=data.marketplace.visitor.name
 section=8
 page=81
 route38('manager/'+encodeURIComponent(visit22))
 switchVisitor170(11)
}
function viewPrivate22(i){
 const p=data.marketplace.visitor.players[i]
 openProfile38('player-id',p.publicId)
}
function privateBody38(p){
 const team=[...data.marketplace.visitor.players].sort((a,b)=>roleGroup(a)-roleGroup(b))
 const index=team.findIndex(row=>row.publicId===p.publicId)
 const step=(delta,key,arrow)=>{
  if(team.length<2)return ''
  const id=team[(index+delta+team.length)%team.length].publicId
  return `<button title="${tr(key)}" aria-label="${tr(key)}" onclick="inspectVisitor170(${id})">${arrow}</button>`
 }
 const nav=`<div class="playerNav visitNav316">${step(-1,'previous316','←')}<button onclick="visitorRoster316()">${t(11)}</button><span>${index+1} / ${team.length}</span>${step(1,'nextPlayer','→')}</div>`
 return nav+playerCard({...p,id:p.publicId,visitorKit:data.office.visitor})+career(p,data.marketplace.visitor.name)

}

Object.assign(dictionary,Object.fromEntries(`favorite377|В избранное|Add to favourites|Ajouter aux favoris|Añadir a favoritos|Merken|Adicionar aos favoritos
remove377|Убрать из избранного|Remove from favourites|Retirer des favoris|Quitar de favoritos|Entfernen|Remover dos favoritos
limit377|В избранном уже 30 игроков|Already tracking 30 players|Déjà 30 favoris|Ya tienes 30 favoritos|Bereits 30 Favoriten|Já tem 30 favoritos
forecast377|Прогноз с вашим штабом с даты перехода|Forecast with your staff from transfer day|Prévision avec votre staff dès le transfert|Previsión con tu personal desde el traspaso|Prognose mit deinem Stab ab Transfer|Previsão com a sua equipa desde a transferência
left377|Осталось|Remaining|Reste|Falta|Verbleibend|Falta
earned377|Накоплено|Completed|Acquis|Completado|Erreicht|Acumulado
missing377|Нет главного тренера. Для примера взят уровень 1 и лидерство 1.|No head coach. Showing level 1 and leadership 1.|Sans entraîneur. Simulation au niveau 1, leadership 1.|Sin entrenador. Ejemplo de nivel 1 y liderazgo 1.|Kein Trainer. Beispiel mit Stufe 1 und Führung 1.|Sem treinador. Exemplo de nível 1 e liderança 1.
minutes377|Минуты на тренируемой позиции|Minutes in trained position|Minutes au poste entraîné|Minutos en la posición entrenada|Minuten auf Trainingsposition|Minutos na posição treinada`.split('\n').map(line=>{const [key,...values]=line.split('|');return [key,values]})))

function marketTools377(l){
 const saved=data.perks.watched.includes(l.id)
 const label=tr(saved?'remove377':'favorite377')
 const star=`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 15 8.5 22 9.5 17 14.5 18 22 12 18.4 6 22 7 14.5 2 9.5 9 8.5Z"/></svg>`
 return `<div class="rating364 tools377">
 ${starMedal348(star342(l.player),tr('preStars342'))}
 <button type="button" onclick="forecast377(${l.id})" aria-label="${tr('calc26')}" title="${tr('calc26')}">${icon(14)} ${t(14)}</button>
 ${l.seller===data.user?'':`<button type="button" aria-pressed="${saved}" aria-label="${label}" title="${label} · Premium" ${!data.club.premium||l.pendingMatch&&!saved?'disabled':''} onclick="api('watch',{id:${l.id},enabled:${!saved}})">${star} ${data.perks.watched.length}/30</button>`}
 </div>`
}
function forecast377(id){
 const lot=data.marketplace.lots.find(l=>l.id===id)
 if(!lot)return
 const p=lot.player,head=data.office.contracts.find(c=>c.job===5)
 const assistant=activeGrade(2),trainer=head?.level||1,leader=head?.leader||1
 const day=n=>new Date(Date.UTC(2026,0,n)).toLocaleDateString(locale(),{weekday:'short',timeZone:'UTC'})
 const minutes=(key,n)=>`<label>${day(n)} · min<input type="number" name="${key}" min="0" max="90" value="90"></label>`
 const startSkill=p.skills[p.role]<25?p.role:Math.max(0,p.skills.findIndex(s=>s<25))
 const dialog=popup(tr('calc26'),`<form class="forecast377" onsubmit="return false">
 <header><strong>${esc(p.name)}</strong><span>${ageText(p.age)} · ${p.days} ${tr('days')}</span></header>
 <small>${tr('forecast377')} · ${date26(Math.max(lot.ends,gameNow293()),data.coach.zone)}</small>
 <div class="staff377"><span>${tr('coachTitle')} <b>${trainer}/5</b></span><span>${tr('leader')} <b>${leader}/10</b></span><span>${terms('jobs18')[2]} <b>${assistant}/5</b></span></div>
 ${head?'':`<small>${tr('missing377')}</small>`}
 <select name="skill" aria-label="${t(14)}">${skillKeys.map((k,i)=>option16(i,tr(k)+' · '+p.skills[i],startSkill)).join('')}</select>
 <small>${tr('minutes377')}</small>
 <div class="load377">${minutes('minutes',6)}${minutes('saturday',10)}<label>${tr('intensity')} %<input name="intensity" type="number" min="0" max="100" value="${data.coach.intensity}"></label></div>
 <output></output></form>`)
 const form=dialog.querySelector('form'),out=form.querySelector('output')
 function calculate(){
   if(!form.checkValidity()){out.textContent='—';return}
   const {skill,minutes,saturday,intensity}=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,+v]))
   const level=p.skills[skill],progress=p.trainingShare?.[skill]||0
   if(level>=25){out.textContent=tr(skillKeys[skill])+' · 25 / 25 MAX';return}
   const zone=data.coach.zone,now=Math.max(lot.ends,gameNow293())
   const age=ageAt(p,data.marketplace.now,now)
   if(age.age>35){out.textContent=tr(skillKeys[skill])+' · '+level+' / 25 · '+tr('maintain24');return}
   const [gain]=projectGrowth({...age,level,coachDecline:staffForecast382(head),target:level+1,minutes,saturday,intensity,trainer,leader,assistant,zone,now,next:nextSession(now,zone),tick:now,progress})
   const percent=v=>(v*100).toLocaleString(locale(),{maximumFractionDigits:2})+'%'
   const result=gain?`<strong>${Math.ceil((gain.at-now)/dayMS)} ${tr('days')}</strong> · ${tr("sessions26")} ${gain.sessions} · ${date26(gain.at,zone)}`:!intensity||!minutes&&!saturday?'—':tr('limit26')
   out.innerHTML=`<header><b>${tr(skillKeys[skill])}</b><strong>${transferLevel392(level,progress)} → ${level+1}</strong></header>
   <progress max="1" value="${progress}"></progress>
   <header><small>${tr('earned377')} · ${percent(progress)}</small><small>${tr('left377')} · ${percent(1-progress)}</small></header>
   <div>${result}</div>`
 }
 form.oninput=calculate
 calculate()
}
