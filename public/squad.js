const dictionary=Object.fromEntries(`age|Возраст|Age|Âge|Edad|Alter|Idade
days|дн.|days|j|días|Tage|dias
years|лет|years|ans|años|Jahre|anos
temper|Характер|Personality|Caractère|Carácter|Charakter|Personalidade
nice|Приятный|Pleasant|Agréable|Agradable|Angenehm|Agradável
pay|Зарплата|Salary|Salaire|Salario|Gehalt|Salário
week|нед.|wk|sem.|sem.|Wo.|sem.
rating63|Рейтинг|Rating|Note|Valoración|Bewertung|Avaliação
total|Сумма навыков|Total skills|Total des compétences|Habilidades totales|Gesamtfähigkeiten|Total de habilidades
fitness|Форма|Form|Forme|Forma|Form|Forma
stamina|Выносливость|Stamina|Endurance|Resistencia|Ausdauer|Resistência
keepers60|Вратари|Goalkeepers|Gardiens|Porteros|Torhüter|Guarda-redes
gk|Вратарь|Goalkeeping|Gardien|Portería|Torwart|Guarda-redes
def|Защита|Defence|Défense|Defensa|Abwehr|Defesa
mid|Полузащита|Midfield|Milieu|Mediocampo|Mittelfeld|Meio-campo
atk|Нападение|Attack|Attaque|Ataque|Angriff|Ataque
wing|Фланг|Wing|Aile|Banda|Flügel|Ala
pass|Пас|Passing|Passe|Pase|Passspiel|Passe
set|Стандарты|Set pieces|Coups de pied arrêtés|Balón parado|Standards|Bolas paradas
list|Выставить на трансфер|List for transfer|Mettre en vente|Poner en venta|Zum Verkauf anbieten|Colocar à venda
undo|Снять с трансфера|Unlist|Retirer de la vente|Retirar de la venta|Angebot entfernen|Retirar da venda
number|Сменить номер|Change number|Changer de numéro|Cambiar dorsal|Nummer ändern|Alterar número
taken|Номер занят|Number taken|Numéro pris|Dorsal ocupado|Nummer vergeben|Número ocupado
remove|Удалить из клуба|Release player|Libérer le joueur|Rescindir contrato|Spieler entlassen|Dispensar jogador
injuries|Травмы|Injuries|Blessures|Lesiones|Verletzungen|Lesões
knee|Ушиб колена|Bruised knee|Contusion au genou|Contusión de rodilla|Knieprellung|Contusão no joelho
ankle|Растяжение голеностопа|Ankle sprain|Entorse de la cheville|Esguince de tobillo|Knöchelverstauchung|Entorse no tornozelo
thigh|Надрыв мышцы бедра|Thigh tear|Déchirure de la cuisse|Desgarro de muslo|Muskelfaserriss|Rotura muscular na coxa
goals|Голы|Goals|Buts|Goles|Tore|Golos
assists|Голевые передачи|Assists|Passes décisives|Asistencias|Vorlagen|Assistências
open|Открыть карточку|View player|Voir le joueur|Ver jugador|Spieler ansehen|Ver jogador
back|К составу|Back to squad|Retour à l’effectif|Ver plantilla|Zum Kader|Voltar ao plantel
history|За всю карьеру|Career history|Carrière|Trayectoria|Karriere|Carreira
listed|На трансфере|Listed|En vente|En venta|Zum Verkauf|À venda
empty|В клубе нет игроков|No players in club|Aucun joueur|Sin jugadores|Keine Spieler|Sem jogadores
sample|Демоистория|Sample history|Historique de démo|Historial de ejemplo|Beispielverlauf|Histórico de exemplo`.split('\n').map(line=>{
  const [key,...words]=line.split('|')
  return [key,words]
}))
const tr=key=>dictionary[key][lang]
const locale=()=>document.documentElement.lang
const priceT=value=>'<t-cash>'+money(Number(value))+coinT+'</t-cash>'
const currencyText=value=>money(value)+' 🪙'
const money=value=>value.toLocaleString(locale(),{maximumFractionDigits:0})
function ageText(age){
  if(lang!==0)return age+' '+tr('years')
  return age+' '+(age%100>=11&&age%100<=14?'лет':age%10===1?'год':[2,3,4].includes(age%10)?'года':'лет')
}
function languagePicker(){
  return `<label class="languages">${icon(2)}<select aria-label="${t(23)}" onchange="changeLanguage34(this.value)">
    ${languages.map((l,i)=>`<option value="${i}" ${lang===i?'selected':''}>${l}</option>`).join('')}
  </select></label>`
}
const skillKeys=['gk','def','mid','atk','wing','pass','set']
const players=names.map((name,index)=>{
  const player=basePlayer(index+1)
  return {...player,name,num:player.id,specialty:specialtyFor(player.id,player.role)}
})
function roster(){
  return [...players.filter(p=>!data.office.incoming[p.id]),...Object.values(data.office.incoming).filter(p=>!data.office.missions.some(m=>m.chosen===p.id)&&!data.perks.purchases.some(b=>1000000+b.id===p.id)&&!(data.gifts||[]).some(g=>g.claimed&&g.id+35===p.id)).map(p=>({...p,specialty:p.specialty===undefined?specialtyFor(p.face,p.role):p.specialty})),...data.office.missions.filter(m=>m.chosen).map(m=>youthPlayer(m.chosen)),...data.perks.purchases.map(purchasedPlayer),...(data.gifts||[]).filter(g=>g.claimed).map(giftPlayer)].map(p=>{
    p=data.office.incoming[p.id]||p
    const skills=p.skills.map((v,i)=>v-(data.coach.loss[p.id+"-"+i]||0))
    const gained=data.perks.boosts.filter(upgrade=>upgrade.id===p.id)
    for(const upgrade of gained)skills[upgrade.skill]++
    return {...p,nationality:data.marketplace.nations?.[p.id],style255:data.club.styles?.[p.id],xp:data.coach.xp[p.id]??p.xp??0,publicId:data.marketplace.ids[p.id],gains:(p.gains||0)+gained.length,...data.coach.ages[p.id],fitness:Math.min(25,p.fitness+(data.coach.form[p.id]||0)),stamina:data.coach.stamina[p.id]??p.stamina,...data.squad?.find(r=>r.id===p.id),skills,total:skills.reduce((a,b)=>a+b,0)}
  }).filter(p=>!p.removed)
}
let detailId=location.hash==='#roster'?0:null
const salary=p=>playerSalary(p)
function market(){
  return roster().filter(p=>p.listed).map(p=>row(icon(3)+p.name,`<button onclick="showPlayer(${p.id})">${tr('listed')} ›</button>`)).join('')
}
function showPlayer(id){
  section=0
  page=11
  detailId=id
  const publicId=roster().find(p=>p.id===id)?.publicId
  route38(publicId?'player-id/'+publicId:'roster')
  logSeason34=0
  careerState354=null
  render()
  const center=document.querySelector('.center')
  if(center.getBoundingClientRect().top<0)center.scrollIntoView({block:'start'})
}
function transferLevel392(level,share=0){
  const tenths=level>=25?0:Math.min(9,Math.floor(share*10+1e-9))
  return (level+tenths/10).toLocaleString(locale(),{minimumFractionDigits:1,maximumFractionDigits:1})
}
function meter(key,value,share){
  value=Math.floor(value)
  const display=share==null?value:transferLevel392(value,share)
  const blocks=Array.from({length:25},(_,i)=>`<span class="${i<value?'lit':''}"></span>`).join('')
  return `<div class="meter"><div>${tr(key)}<b>${display}<sup> / 25</sup></b></div><span class="segments" aria-hidden="true">${blocks}</span></div>`
}
function nationBackdrop296(p){
 const code=p.nationality
 if(!Object.hasOwn(countries,code))return ''
 return `<span class="country296" aria-hidden="true" data-nation="${code}"><img alt="" src="/flags/${code}.svg"></span>`
}
function squadSlots342(team){
 const plan=trainingSelection(false,selectedPlan34(false),team)
 const slots=MatchEngine.layout(plan.formation,plan.zones)
 return new Map(plan.lineup.map((id,i)=>[id,slots[i]]))
}
function starMedal348(value,label='★'){
 const score=value?.toFixed(1)??'—'
 return `<span class="starMedal348" aria-label="${label} ${score}" title="${label} ${score}">★ ${score}</span>`
}
function star342(p,slot){
 return p.skills?+MatchEngine.preMatchStars(p,slot).toFixed(1):p.preStars
}
function clubInjuries429(at=gameNow293()){
 return MatchEngine.activeInjuries(data.coach.records,at,data.coach.live,data.office.incoming)
}
function squadInjuries429(){
 const injuries=clubInjuries429()
 for(const [id,until] of demoInjuries429())if(!injuries.has(id))injuries.set(id,until)
 return injuries
}
function recoveryLeft429(until){
 const minutes=Math.max(0,Math.ceil((until-gameNow293())/60000))
 const d=Math.floor(minutes/1440),h=Math.floor(minutes/60)%24,m=minutes%60
 return [d?d+' '+tr('days'):'',h?h+(lang===0?' ч':' h'):'',m?m+(lang===0?' мин':' min'):''].filter(Boolean).join(' · ')
}
function injuryLabel425(until,demo=false){
 if(!(until>gameNow293()))return ''
 return `<div class="recovery425"><b><i aria-hidden="true">✚</i>${tr('injury384')}${demo?' · '+tr('demoGame'):''}</b><span>${tr('return21')}<strong>${recoveryLeft429(until)}</strong></span></div>`
}
function cardStatus436(id){
 const result=[]
 for(const type of ['league','cup']){
   const ledger=data.coach.cards436?.[type],count=ledger?.counts?.[id]||0
   const reason=data.coach.bans?.[type]?.includes(id)?ledger?.reasons?.[id]||'red':null
   if(count||reason)result.push({type,count,reason})
 }
 return result
}
function competition436(type){
 return lang===0?(type==='league'?'Лига':'Кубок страны'):t(type==='league'?12:13)
}
function cardText436({type,reason,count}){
 const competition=competition436(type)
 if(!reason)return competition+' · '+tr('yellow27')+' '+count+'/4'
 if(lang===0)return type==='league'?'Пропускает следующий матч лиги':'Пропускает следующий матч кубка страны'
 return [null,'Misses the next match','Suspendu au prochain match','Se pierde el próximo partido','Gesperrt im nächsten Spiel','Suspenso no próximo jogo'][lang]+' · '+competition
}
function statusIcons437(injured,rows){
 if(!injured&&!rows?.length)return ''
 const cross=injured?`<em class="cross429" title="${tr('injury384')}" aria-label="${tr('injury384')}">✚</em>`:''
 return `<span class="icons437">${cross}${smallCard436(rows)}</span>`
}
function smallCard436(rows){
 if(!rows?.length)return ''
 const title=esc(rows.map(cardText436).join(' · '))
 return `<i class="mini436 ${rows.some(r=>r.reason)?'red27':'yellow27'}" title="${title}" aria-label="${title}"></i> `
}
function disciplineRows436(rows){
 return (rows||[]).map(row=>{
   const {type,count,reason}=row
   const n=reason==='four'?4:reason==='second'?2:reason?0:count
   const icons='<i class="yellow27"></i>'.repeat(n)+(reason?(n?' — ':'')+'<i class="red27"></i>':'')
   const label=reason?cardText436(row):tr('yellow27')+' · '+count+'/4'
   return `<div class="discipline436 ${reason?'ban436':'caution436'}">
    <div><span class="cards436" aria-hidden="true">${icons}</span><b>${competition436(type)}</b></div>
    <span>${label}</span></div>`
 }).join('')
}
function squadFace429(p){
 const mini=miniPlayer(p,'squad38')
 if(!p.injured)return mini
 const label=tr('injury384')+(p.injuryUntil?' · '+recoveryLeft429(p.injuryUntil):'')
 return mini.replace('class="face"',`class="face" title="${esc(label)}"`)
}
function playerCard(p,slot,transfer=false){
 const own=!p.visitorKit&&!transfer
 const discipline=own?cardStatus436(p.id):p.suspensions
 const official=own?clubInjuries429().get(p.id):p.injuryUntil
 const until=official||(own?demoInjuries429().get(p.id):null)
  const visiting=!!p.visitorKit
  const condition=meter('xp34',p.xp||0)+meter('fitness',p.fitness)+meter('stamina',p.stamina)
  return `<div class="profile38${visiting?' visiting316':''}">
    <header><div><h4>${esc(p.name)}${statusIcons437(until||p.injured,discipline)} ${medal257(p)}</h4><span>${position(p)} ${nation261(p,true)}</span></div>
      <div class="traits39">${starMedal348(star342(p,slot),tr('preStars342'))}${specialtyBadge(p)}<b title="${tr('total')}" aria-label="${tr('total')} ${p.total}">${p.total}</b></div>
    </header>
    <div class="photo">${nationBackdrop296(p)}${portrait(p.face||p.id,p.num,false,null,'roster',visiting?null:shirt45({name:p.bot?'BOT':teams[0]},p.role),p)}</div>
    <div class="skills">${skillKeys.map((k,i)=>visiting
      ?`<div class="meter" title="${esc(tr('restricted22'))}"><div>${tr(k)}<b aria-hidden="true">—</b></div><span class="hiddenSkill317" aria-hidden="true"></span></div>`
      :meter(k,p.skills[i],transfer?(p.trainingShare?.[i]??0):undefined)).join('')}</div>
    ${until?injuryLabel425(until,!official):''}
    ${disciplineRows436(discipline)}
    <div class="bio">
      <div class="facts39">${p.bot?"BOT":copyId34(p.publicId)}
        <div>${tr('age')}<b>${ageText(p.age)} · ${p.days} ${tr('days')}</b></div>
        <div>${tr('weeklyPay341')}<b>${priceT(visiting?p.pay:salary(p))}</b></div>
        <div>${tr('temper')}<b>${terms('temperaments')[p.temper]}</b></div>
      </div>
      <div class="condition39">${condition}</div>
    </div>
    ${visiting&&p.lot?`<button class="more" style="grid-column:1/-1" onclick="showLot22(${p.lot})">${tr('listed')} ›</button>`:''}
  </div>`
}
function changeShirt(id,num){
  const value=prompt(tr('number')+' (1–99)',num)
  if(value===null)return
  if(!/^[1-9][0-9]?$/.test(value))return alert(t(59))
  api('number',{id,num:Number(value)})
}
function releasePlayer(id){
  if(confirm(tr('remove')+' · '+roster().find(p=>p.id===id).name+'?'))api('release',{id})
}
function actions(p){
  const quota=data.marketplace?.listingLimits?.[p.id]
  return `<div class="actions playerTools286">
    <button onclick="list22(${p.id})">${icon(3)}${p.listed?tr('listed'):tr('offer')+(quota?' · '+quota.remaining+'/'+quota.games:'')}</button>
    <button onclick="changeShirt(${p.id},${p.num})">${icon(11)}${tr('number')}</button>
    ${styleButton255(p)}
    ${data.club.premium&&!data.club.bot&&p.publicId?`<button class="retire375" ${p.listed?'disabled':''} onclick="retire375(${p.publicId},this)">${icon(13)}${hallText359[lang][10]}</button>`:''}
    <button ${p.listed?'disabled':''} onclick="releasePlayer(${p.id})"><svg class="icon" viewBox="0 0 24 24"><path d="M3 6H21M9 6V3H15V6M5 6L7 21H17L19 6M10 10V17M14 10V17"/></svg>${tr('release')}</button>
  </div>`
}
dictionary.position74=['Позиция','Position','Poste','Posición','Position','Posição']
dictionary.sort74=['Сортировка','Sort by','Trier par','Ordenar por','Sortieren nach','Ordenar por']
let squadSort74='position74'
function rankedSquad74(team,key){
 const index=skillKeys.indexOf(key)
 const value=p=>index>=0?p.skills[index]:key==='xp34'?p.xp:p[key]
 return team.map(p=>({p,value:value(p)})).sort((a,b)=>b.value-a.value)
}
function squadView(visitors=null){
  const team=visitors?visitors.map(p=>({...p,id:p.publicId,listed:!!p.lot,visitorKit:data.office.visitor})):roster()
  if(!visitors){
    const injuries=squadInjuries429()
    for(const p of team){
      p.injuryUntil=injuries.get(p.id)
      p.injured=!!p.injuryUntil
      p.suspensions=cardStatus436(p.id)
    }
  }
  const open=visitors?'inspectVisitor170':'showPlayer'
  const sorts=['position74',...(visitors?[]:skillKeys),'xp34','fitness','stamina']
  if(!sorts.includes(squadSort74))squadSort74='position74'
  if(!team.length)return row(tr('empty'))
  const positions342=visitors?new Map():squadSlots342(team)
  const player=!visitors&&team.find(p=>p.id===detailId)
  const picker=visitors?'':`<label class="sort74">${tr('sort74')}<select onchange="squadSort74=this.value;render()">
   ${sorts.map(k=>`<option value="${k}" ${k===squadSort74?'selected':''}>${tr(k)}</option>`).join('')}
  </select></label>`
  if(!visitors&&!player&&squadSort74!=='position74'){
    const ranked=rankedSquad74(team,squadSort74)
    return picker+`<section class="teamList38 ranked74"><div><span>${tr('players')} <b>${team.length}</b></span><span>${tr(squadSort74)} ↓</span></div>
    ${ranked.map(({p,value})=>`<button onclick="${open}(${p.id})">
      <span><strong>${p.num}</strong>${squadFace429(p)}<span>${nation261(p)}${esc(p.name)}${statusIcons437(p.injured,p.suspensions)}<small>${position(p)} · ${ageText(p.age)} · <span class="star342">★ ${star342(p,positions342.get(p.id)).toFixed(1)}</span>${p.listed?' · '+tr('listed'):''}</small></span></span>
      <b>${Math.floor(value)}</b></button>`).join('')}</section>`
  }
  if(!player)return picker+['keepers60','def','mid','atk'].map((key,role)=>{
    const group=team.filter(p=>roleGroup(p)===role)
    return `<section class="teamList38 line60${visitors?' visitorList175':''}">
      <div><span>${tr(key)} <b>${group.length}</b></span><span>${tr('fitness')}</span><span>${tr('stamina')}</span>${visitors?'<span>'+tr('xp34')+'</span>':''}<span title="${tr('total')}">${tr('rating63')}</span></div>
      ${group.map(p=>`<button onclick="${open}(${p.id})">
        <span><strong>${p.num}</strong>${squadFace429(p)}<span>${nation261(p)}${esc(p.name)}${statusIcons437(p.injured,p.suspensions)}<small>${ageText(p.age)} · <span class="star342">★ ${star342(p,positions342.get(p.id)).toFixed(1)}</span>${p.listed?' · '+tr('listed'):''}</small></span></span>
        ${[p.fitness,p.stamina].map(v=>`<span>${Math.floor(v)}<i style="--v:${Math.floor(v)*4}%"></i></span>`).join('')}
        ${visitors?'<span>'+Math.floor(p.xp)+'</span>':''}<b title="${tr('total')}">${p.total}</b></button>`).join('')}
    </section>`
  }).join('')
  const ordered=squadSort74==='position74'?team:rankedSquad74(team,squadSort74).map(r=>r.p)
  const next=ordered[(ordered.indexOf(player)+1)%ordered.length]
  const controls=`<div class="playerNav">
    <button onclick="showPlayer(0)">← ${tr('back')}</button>
    <button onclick="showPlayer(${next.id})">${tr('nextPlayer')} →</button></div>`
  return controls+playerCard(player,positions342.get(player.id))+actions(player)+(data.club.premium?bands272(player):"")+career(player)
}
function squadSummary341(team){
 const own=team.some(p=>p.skills)
 const slots=own?squadSlots342(team):new Map()
 const stars=team.reduce((sum,p)=>sum+star342(p,slots.get(p.id)),0)
 const now=gameNow293()
 const official=own?clubInjuries429(now):new Map()
 const hurt=own?squadInjuries429():new Map()
 const injured=team.filter(p=>own?hurt.has(p.id):p.injured)
 const rating=team.reduce((sum,p)=>sum+p.total,0)
 const weekly=team.reduce((sum,p)=>sum+(p.skills?salary(p):p.pay),0)
 const nations=new Set(team.map(p=>p.nationality).filter(Boolean)).size
 return card(t(11),row(tr('total'),money(rating))+
  row(tr('preStars342'),stars.toFixed(1))+
  row(tr('injured342'),injured.length)+injured.map(p=>row(esc(p.name)+(own&&!official.has(p.id)?' · '+tr('demoGame'):''),'✚ '+(own?recoveryLeft429(hurt.get(p.id)):''))).join('')+
  row(tr('weeklyPay341'),priceT(weekly))+row(tr('nations341'),nations),11)
}
function injuryStamp429(hurt=squadInjuries429()){
 return JSON.stringify([data.coach.bans,data.coach.cards436])+'|'+[...hurt].map(([id,until])=>id+'-'+Math.ceil((until-gameNow293())/60000)).join(',')
}
function squadPanel(){
  const hurt=squadInjuries429()
  const team=roster()
  return squadSummary341(team)+`<article class="squadPanel" data-injuries429="${esc(injuryStamp429(hurt))}"><h2>${icon(8)}${tr('players')}<b>${team.length} / 30</b></h2>
  <div class="roster">${team.map(p=>`<button class="${p.id===detailId?'chosen':''}" onclick="showPlayer(${p.id})">
  <span>${p.num}</span><i class="thumb429">${portrait(p.face||p.id,p.num,true,null,"list",null,p)}</i><div>${esc(p.name)}${statusIcons437(hurt.has(p.id),cardStatus436(p.id))}<small>${position(p)}</small></div>
  ${p.listed?icon(3):''}<b title="${tr('total')}">${p.total}</b></button>`).join('')}</div></article><article class="sideRating27">${ratings22(mySheet())||row(tr('rating22'),t(11)+' < 11')}</article>${medical31()}`
}
const roleGroup=p=>p.role===4?2:p.role
const position=p=>tr(['gk','defender','midfielder','forward'][roleGroup(p)])
Object.assign(dictionary,{
  defender:['Защитник','Defender','Défenseur','Defensa','Verteidiger','Defesa'],
  midfielder:['Полузащитник','Midfielder','Milieu de terrain','Centrocampista','Mittelfeldspieler','Médio'],
  forward:['Нападающий','Forward','Attaquant','Delantero','Stürmer','Avançado'],
  stats:['Статистика','Statistics','Statistiques','Estadísticas','Statistik','Estatísticas'],
  official:['Официальные матчи','Competitive matches','Matchs officiels','Partidos oficiales','Pflichtspiele','Jogos oficiais'],
  preStars342:['Звёзды до матча','Pre-match stars','Étoiles avant match','Estrellas previas','Sterne vor Anpfiff','Estrelas pré-jogo'],
  injured342:['Травмированных','Injured','Blessés','Lesionados','Verletzt','Lesionados'],
  weeklyPay341:['Зарплата в неделю','Weekly salary','Salaire hebdomadaire','Salario semanal','Wochengehalt','Salário semanal'],
  nations341:['Национальностей','Nationalities','Nationalités','Nacionalidades','Nationalitäten','Nacionalidades'],
  payroll339:['Зарплаты за сезон','Season payroll','Salaires de la saison','Sueldos por temporada','Saisongehalt','Salários da temporada'],
  seasonCalc339:['Калькулятор сезона','Season calculator','Calculateur de saison','Calculadora de temporada','Saisonrechner','Calculadora de temporada'],
  playerEstimate329:['Предположительная стоимость игрока','Estimated player value','Valeur estimée du joueur','Valor estimado del jugador','Geschätzter Spielerwert','Valor estimado do jogador'],
  estimate328:['Оценка рынка','Market value','Valeur estimée','Valor de mercado','Marktwert','Valor de mercado'],
  compare:['Сравнение трансферов','Transfer comparison','Comparatif des transferts','Comparar traspasos','Transfervergleich','Comparar transferências'],
  current:['В этом сезоне','This season','Cette saison','Esta temporada','Diese Saison','Esta época'],
  avg:['Средняя цена','Average price','Prix moyen','Precio medio','Durchschnitt','Preço médio'],
  high:['Максимум','Highest','Maximum','Máximo','Höchstpreis','Máximo'],
  low:['Минимум','Lowest','Minimum','Mínimo','Tiefstpreis','Mínimo'],
  sold:['Продажи похожих игроков','Similar players sold','Ventes de joueurs similaires','Ventas de jugadores similares','Verkäufe ähnlicher Spieler','Vendas de jogadores semelhantes'],
  rating:['Оценка','Rating','Note','Nota','Note','Nota'],
  noSales325:['Похожих продаж пока нет','No comparable sales yet','Aucune vente comparable','Sin ventas comparables','Keine vergleichbaren Verkäufe','Sem vendas semelhantes'],
  retry325:['Повторить загрузку','Retry','Réessayer','Reintentar','Erneut laden','Tentar novamente'],
  basis:['До 10 последних продаж с тем же основным навыком. Возраст ±2 года. Разница по навыкам в среднем до 2 баллов, по каждому — до 4.','Last 10 sales with the same top skill. Age ±2 years. Skill gap up to 2 on average and 4 per skill.','10 dernières ventes avec la même compétence principale. Âge ±2 ans. Écart moyen de 2 maximum, 4 par compétence.','Últimas 10 ventas con la misma habilidad principal. Edad ±2 años. Diferencia máxima de 2 de media y 4 por habilidad.','Letzte 10 Verkäufe mit gleicher Hauptfähigkeit. Alter ±2 Jahre. Differenz im Schnitt bis 2, je Fähigkeit bis 4.','Últimas 10 vendas com a mesma habilidade principal. Idade ±2 anos. Diferença máxima de 2 em média e 4 por habilidade.']
})

// Simulation used by the league scorers table.
function fixtures(p,firstSeason=8){
  const games=Object.entries(data.coach.records).filter(([k,g])=>g.score&&g.minutes?.[p.id]&&+k.split('-')[0]>=firstSeason).sort((a,b)=>b[1].at-a[1].at).map(([key,g])=>({
    fixture:key.replace(/^(\d+)-(league|cup)(\d+)$/,(_,s,c,r)=>c+'-'+s+'-'+r+(c==='league'?'-0':'')),club:0,season:+key.split('-')[0],opponent:g.opponent,score:g.score.join(' : '),scored:g.goals.filter(id=>id===p.id).length,assisted:g.assists.filter(id=>id===p.id).length,stars:g.stars[p.id]||0,cup:!!g.index
  }))
  if(data.schedule.restart)return games
  for(let season=8;season>=Math.max(firstSeason,8-(p.age-16));season--){
    const club=season===8?0:season>=6?6:8
    const rng=randomFor(103*season+club)
    const performance=randomFor(1729*p.id+season)
    for(let i=0;i<(season===8?12:22);i++){
      const game=season===8&&i<12?leagueData(8).rounds[11-i][0]:null
      const opponent=game?(game.home||game.away):(club+1+i%11)%12
      const recent=season===8&&i<results.length
      const score=game?(game.home===0?[game.a,game.b]:[game.b,game.a]).join(' : '):rng(5)+' : '+rng(4)
      const goals=Number(score[0])
      let scored=0,assisted=0
      if(recent){
        scored=Number([10,9,10,0,10][i]===p.id)
        assisted=Number([7,10,6,0,8][i]===p.id)
      }else{
        const pool=players.filter(q=>q.role!==0&&q.age-8+season>=16)
        const attack=pool.flatMap(q=>Array(q.role===3?4:1).fill(q))
        for(let j=0;j<goals;j++){
          const scorer=attack[rng(attack.length)]
          const helper=pool[rng(pool.length)]
          if(scorer.id===p.id)scored++
          if(helper.id===p.id&&scorer!==helper)assisted++
        }
      }
      const stars=Math.min(10,5+performance(4)+scored*2+assisted)
      games.push({fixture:game?"league-8-"+(12-i)+"-0":"career-"+season+"-"+i,season,club,opponent,score,scored,assisted,stars,cup:season===8?i>=12:i%6===2})
    }
  }
  return games
}
function valuationRow328(p){
 return row(tr('playerEstimate329'),priceT(TransferValue328.estimate(p)))
}
// All player views share the same career panel, keyed by permanent player ID.
let careerState354=null,logSeason34=0
function career(p,owner=data.user){
 const uid=p.publicId||0
 if(!careerState354||careerState354.uid!==uid||careerState354.owner!==owner){
  const state=careerState354={uid,owner,tab:0}
  logSeason34=0
  if(uid)queueMicrotask(()=>loadCareer354(state))
  else state.items=[]
 }
 const value=p.estimatedValue??(p.skills?TransferValue328.estimate(p):null)
 return `<div class="career"><h2 class="value355">${tr('playerEstimate329')}<strong>${value==null?'—':priceT(value)}</strong></h2>
 <div id="career354">${careerPanel354(careerState354)}</div></div>`
}
function selectCareer354(tab){
 const {uid,owner}=careerState354
 const state=careerState354={uid,owner,tab}
 logSeason34=0
 if(!uid)state.items=[]
 document.getElementById('career354').innerHTML=careerPanel354(state)
 if(uid)loadCareer354(state)
}
async function loadCareer354(state){
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'publicCareer',uid:state.uid,tab:state.tab})})
  const {items}=await res.json()
  if(!res.ok||!Array.isArray(items))throw Error()
  state.items=items
 }catch{state.error=true}
 const el=document.getElementById('career354')
 if(el&&careerState354===state)el.innerHTML=careerPanel354(state)
}
function careerPanel354({tab,items,error,owner}){
 const tabs=[[0,tr('stats')],[1,t(15)],[2,t(3)],[4,tr('injuries')]]
 const buttons=tabs.map(([id,title])=>`<button class="${tab===id?'current':''}" onclick="selectCareer354(${id})">${title}</button>`).join('')
 let body
 if(error)body=`<button class="more" onclick="selectCareer354(${tab})">${tr('retry325')}</button>`
 else if(!items)body=row('…')
 else if(!tab)body=careerStats354(items,owner)
 else if(!items.length)body=row(t(52))
 else if(tab===2)body=items.map(g=>row(esc(g.seller)+' → '+esc(g.buyer)+'<small>'+date18(g.at)+'</small>',priceT(g.fee))).join('')
 else body=careerGames354(items,tab)
 return `<div class="tabs">${buttons}</div>${body}`
}
function careerStats354(items,owner){
 const team=items.filter(g=>g.owner===owner)
 const name=owner===data.user?esc(data.club.title||teams[0]):owner?owner127(owner):''
 const groups=[[['Всего','Total','Total','Total','Gesamt','Total'][lang],items],[name||t(0),team],[tr('current'),items.filter(g=>g.season===data.schedule.number)]]
 const columns=[t(15),tr('goals'),tr('assists'),tr('rating')]
 const rows=groups.map(([label,list])=>{
  const sum=k=>list.reduce((n,g)=>n+g[k],0)
  const avg=sum('games')?(sum('stars')/sum('games')).toLocaleString(locale(),{maximumFractionDigits:1}):'—'
  return `<tr><th>${label}</th><td>${sum('games')}</td><td>${sum('goals')}</td><td>${sum('assists')}</td><td>${avg} ★</td></tr>`
 }).join('')
 return `<div class="statistics"><table><thead><tr><th></th>${columns.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`
}
function careerGames354(items,tab){
 const years=[...new Set(items.map(g=>g.season))].sort((a,b)=>b-a)
 const season=years[logSeason34]||years[0]
 const competitions={league:t(12),cup:t(13),euro:tr('euro48')}
 return pager34('logSeason34',years.length,t(30)+' '+season48(season))+items.filter(g=>g.season===season).map(g=>{
  const info=date18(g.at)+' · '+competitions[g.kind]+' · '+g.minutes+'′'
  const opponent=g.opponent||competitions[g.kind]
  if(tab===4)return row(esc(g.club)+' — '+esc(opponent)+'<small>'+info+'</small>',g.recoveryHours?hours21(g.recoveryHours):tr('injuries')+' × '+g.injuries)
  return `<div class="game34" title="${esc(info)}" data-match="${g.match||''}"><span>${esc(g.club)}</span><b>${g.score?.join(' : ')||'—'}</b><span>${esc(opponent)}</span><small>${'⚽'.repeat(g.goals)}${'👟'.repeat(g.assists)} ${Number(g.stars).toFixed(1)} ★</small></div>`
 }).join('')
}

const specialtyIcons=[
  'M13 2L4 14h7l-1 8 10-13h-8Z',
  'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
  'M3 17Q7 3 17 7l4 6M3 17l16 3M5 11l6 3m-4-6 6 3',
  'M5 5h3l8 14h5m-3-3 3 3-3 3M5 19h3L16 5h5m-3-3 3 3-3 3',
  'M7 3a4 4 0 1 0 .1 0M3 21q0-9 9-9l6-4M14 18l6-6m-4 0h4v4',
]
Object.assign(dictionary,{
  specialty:['Специализация','Specialty','Spécialité','Especialidad','Spezialität','Especialidade'],
  specialties:[
    'Быстрый,Мощный,Техничный,Непредсказуемый,Игра головой',
    'Quick,Powerful,Technical,Unpredictable,Heading',
    'Rapide,Puissant,Technique,Imprévisible,Jeu de tête',
    'Veloz,Potente,Técnico,Imprevisible,Cabeceador',
    'Schnell,Kraftvoll,Techniker,Unberechenbar,Kopfballstark',
    'Veloz,Potente,Técnico,Imprevisível,Cabeceador'
  ]
})
function specialtyBadge(p){
  if(!Number.isInteger(p.specialty)||!specialtyIcons[p.specialty])return '<span></span>'
  return `<strong class="specialty" title="${tr('specialty')}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${specialtyIcons[p.specialty]}"/></svg>${terms('specialties')[p.specialty]}</strong>`
}

function nation261(p,full=false){
 const code=p.nationality
 if(!Object.hasOwn(countries,code))return ''
 return '<span class="nation261" title="'+esc(nationName(code))+'">'+nationFlag(code)+(full?' '+esc(nationName(code)):'')+'</span> '
}
