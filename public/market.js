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
function ratings22(side,neutral,snapshot){
 if(side.lineup.some(id=>!id))return ''
 const {total,z}=snapshot||MatchEngine.rate(side)
 return `<div class="rating22"><header>${icon(12)}${snapshot?esc(side.name):tr('rating22')}<strong>${total.toFixed(1)}</strong></header><div>${[4,5,6,3,0,1,2].map(i=>{const n=z[i]
   const diff=neutral?n-neutral.z[i]:0
   return `<div class="zone22"><small>${terms('zoneLabels')[i]}</small><b>${n.toFixed(1)}</b>${Math.abs(diff)>=.05?`<em class="${diff>0?'increase':'decrease'}">${diff>0?'+':''}${diff.toFixed(1)}</em>`:''}</div>`
 }).join('')}</div></div>`
}
function list22(id){
 const lot=data.marketplace.lots.find(l=>l.seller===data.user&&l.player.id===id)
 if(lot)return showLot22(lot.id)
 const p=roster().find(p=>p.id===id)
 const box=popup(tr('offer'),`<div class="lotHero22">${miniPlayer(p,'sell')}<b>${p.name}<small>${position(p)}</small></b></div>
 <form class="raise22"><label>${tr('opening22')} · min 40 000<input type="number" required min="40000" max="1000000000000" value="40000"></label><button>${tr('offer')}</button></form><p class="notice22">${tr('rules22')}</p>`)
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
 return `<button class="rank18 lot22" onclick="showLot22(${l.id})">${miniPlayer(p,'lot'+l.id+(compact?'side':'main'))}<span>${p.name}<small>${compact?position(p):esc(l.seller)+' · '+ageText(p.age)+' · Σ '+p.total}</small></span>
 <b>${money(l.price)}${clock22(l.ends)}</b>${compact?'':icon(19)}</button>`
}
function showLot22(id){
 openProfile38('lot',id)
}
function lotBody22(l){
 const p=l.player
 const own=l.seller===data.user
 const bid=own?'':
 l.leader===data.user?`<div class="leading22">✓ ${tr('lead22')}</div>`:
 `<form class="raise22" onsubmit="event.preventDefault();api('raise',{id:${l.id},amount:+this.elements.amount.value})"><label>${tr('minimum22')} ${l.leader?'+8%':''}<input name="amount" type="number" min="${l.minimum}" max="1000000000000" value="${l.minimum}" required></label><button>${tr('offer18')}</button></form>`
 return `<div class="lotHead22"><button class="managerLink22" onclick="visitManager22('${esc(l.seller)}')">${tr('seller22')} · ${esc(l.seller)} ›</button>${clock22(l.ends)}</div>
 ${playerCard({...p,specialty:p.specialty===undefined?specialtyFor(p.face,p.role):p.specialty},true)}
 ${row(tr(l.leader?'leader22':'opening22')+(l.leader?` · <button onclick="visitManager22('${l.leader}')">${badge(0)} Northbridge FC · ${esc(l.leader)} ›</button>`:''),money(l.price))}${bid}<p class="notice22">${tr('rules22')}</p>`
}
function visitManager22(name){
 name=name.trim()
 if(!name)return
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 if(name===data.user)return go(0,11)
 visit22=name
 section=8;page=81
 history.replaceState(null,'','#manager/'+encodeURIComponent(name))
 api('visit')
 window.scrollTo(0,0)
}
function visitorPage22(){
 const v=data.marketplace.visitor
 if(!v)return row(t(52))
 const seat=data.office.seats.find(s=>s.owner===v.name)
 const clubName=seat?teams[seat.slot%16]:'Northbridge FC'
 const matches=data.office.visitor?.matches||[]
 const calendar=matches.map(g=>`<div class="row">
   <a class="open38" href="#match/${g.id}" data-match="${g.id}">${g.kind==='cup'?'🏆':g.kind==='league'?'🥇':'⚽'} ${date26(g.kickoff)} · ${time34(g.kickoff)}<br>${esc(g.home||'–')} ${g.result||'–'} ${esc(g.away||'–')}</a>${copyId34(g.id)}</div>`).join('')
 return visitorClub34({...v,clubName})+`<div class="lotHero22">${face18(1,v.look||looks18[0],'visit')}<b>${esc(v.name)}<small>${esc(clubName)} · ${t(11)} · ${v.players.length}</small></b><button onclick="go(8)">← ${t(8)}</button></div>
 ${calendar?'<details class="fixtures97"><summary class="row">'+t(15)+' · '+matches.length+' ▾</summary>'+calendar+'</details>':''}`+
 v.players.map((p,i)=>`<div style="display:flex;align-items:center"><button class="rank18 visitor22" style="flex:1" onclick="viewPrivate22(${i})">${miniPlayer(p,'foreign'+i)}<span>${esc(p.name)}<small>${ageText(p.age)} · ${position(p)}</small></span></button>${p.lot?'<button onclick="showLot22('+p.lot+')">'+icon(3)+'</button>':''}${copyId34(p.publicId)}</div>`).join('')
}
function viewPrivate22(i){
 const p=data.marketplace.visitor.players[i]
 openProfile38('player-id',p.publicId)
}
function privateBody38(p){
 return copyId34(p.publicId)+`<div class="private22">${portrait(p.face,p.num,false,null,'visit'+p.publicId,null,p)}<div>${row(tr('age'),ageText(p.age))}${row(tr('xp34'),Math.floor(p.xp)+'/25')}${row(tr('fitness'),p.fitness+'/25')}${row(tr('stamina'),p.stamina+'/25')}</div></div><p class="notice22">${tr('restricted22')}</p>`
}
