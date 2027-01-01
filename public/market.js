Object.assign(dictionary,Object.fromEntries(`changed22|Торги изменились. Проверьте сумму, срок и текущего лидера.|Auction changed. Check price, deadline and leader.|Enchère modifiée. Vérifiez le montant et le délai.|La subasta cambió. Comprueba precio y plazo.|Auktion geändert. Preis und Frist prüfen.|Leilão alterado. Verifique o valor e o prazo.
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
 const box=popup(tr('offer'),`<div class="lotHero22">${miniPlayer(p,'sell')}<b>${p.name}<small>${position(p)}</small></b></div>
 ${valuationRow328(p)}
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
function lotBody22(l){
 const p=l.player
 const own=l.seller===data.user
 const bid=own?'':
 l.leader===data.user?`<div class="leading22">✓ ${tr('lead22')}</div>`:
 `<form class="raise22" onsubmit="event.preventDefault();api('raise',{id:${l.id},amount:+this.elements.amount.value})"><label>${tr('minimum22')} ${l.leader?'+8%':''}${coinT}<input name="amount" type="number" min="${l.minimum}" max="1000000000000" value="${l.minimum}" required></label><button>${tr('offer18')}</button></form>`
 return `<div class="lotHead22"><button class="managerLink22" onclick="visitManager22('${esc(l.seller)}')">${tr('seller22')} · ${nick305(l.seller)} ›</button>${clock22(l.ends)}</div>
 ${playerCard({...p,specialty:p.specialty===undefined?specialtyFor(p.face,p.role):p.specialty})}
 ${valuationRow328(p)}
 ${row(tr(l.leader?'leader22':'opening22')+(l.leader?` · <button onclick="visitManager22('${l.leader}')">${badge(0)} Northbridge FC · ${nick305(l.leader)} ›</button>`:''),priceT(l.price))}${bid}<p class="notice22">${tr('rules22')}</p>`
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
 return nav+playerCard({...p,id:p.publicId,visitorKit:data.office.visitor})+visitorCareer352(p.career)

}

function visitorCareer352(games=[]){
 const columns={games:t(15),minutes:['Минуты','Minutes','Minutes','Minutos','Minuten','Minutos'][lang],goals:tr('goals'),assists:tr('assists'),saves:tr('keeperSaves'),yellow:'🟨',red:'🟥',injuries:tr('injuries'),stars:'★'}
 const competitions={league:t(12),cup:t(13),euro:tr('euro48')}
 function summary(label,rows){
  const sum=k=>rows.reduce((n,r)=>n+r[k],0)
  return `<section><strong>${label}</strong><dl>${Object.entries(columns).map(([k,title])=>{
   const value=k==='stars'?(sum('games')?(sum(k)/sum('games')).toFixed(1):'—'):sum(k)
   return `<div><dt>${title}</dt><dd>${value}</dd></div>`
  }).join('')}</dl></section>`
 }
 return `<div class="career career352"><h2>${icon(12)}${tr('history')}</h2>
 ${summary(tr('stats'),games)}
 ${summary(tr('current'),games.filter(g=>g.season===data.schedule.number))}
 ${games.map(g=>summary(t(30)+' '+g.season+' · '+esc(g.club)+' · '+competitions[g.competition],[g])).join('')}</div>`
}
