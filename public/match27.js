Object.assign(dictionary,Object.fromEntries(`main27|Главный судья|Referee|Arbitre principal|Árbitro principal|Schiedsrichter|Árbitro principal
assist27|Помощники арбитра|Assistant referees|Arbitres assistants|Asistentes|Assistenten|Assistentes
yellow27|Жёлтые карточки|Yellow cards|Cartons jaunes|Amarillas|Gelbe Karten|Cartões amarelos
red27|Красные карточки|Red cards|Cartons rouges|Rojas|Rote Karten|Cartões vermelhos
book27|Жёлтая карточка,Прямая красная карточка! Удаление,Вторая жёлтая! Игрок покидает поле|Yellow card,Straight red! Sent off,Second yellow! Sent off|Carton jaune,Carton rouge direct !,Deuxième jaune ! Expulsion|Tarjeta amarilla,¡Roja directa!,¡Segunda amarilla! Expulsión|Gelbe Karte,Direkte rote Karte!,Zweite Gelbe! Platzverweis|Cartão amarelo,Vermelho direto!,Segundo amarelo! Expulsão
trial27|Первый просмотр|First trial|Premier essai|Primera prueba|Probetraining|Primeira avaliação`.split('\n').map(line=>{const [k,...v]=line.split('|');return [k,v]})))
function cardLabel27(key){return `<span><i class="${key}"></i>${tr(key)}</span>`}
function event27(e,sides){
 const marks=e.type==='coachCard'?'<i class="yellow27"></i>'+(e.second?'<i class="red27"></i>':''):e.type==='card'?(e.yellow?'<i class="yellow27"></i>':'')+(e.dismissed?'<i class="red27"></i>':''):''
 return `<div class="event ${e.goal?'goal':''}"><b>${e.type==='end'?(e.added?'90+'+e.added:90):e.type==='stoppage'?90:e.addedMinute?'90+'+e.addedMinute:e.minute}′</b><div>${e.decision?.checked?'<strong class="tag32">VAR</strong> ':''}${marks}${e.type==='shot'?attack421(e,sides).svg:''}${call16(e,sides)}</div></div>`
}
function refKit27(skin){
 return `<g stroke="#142137" stroke-width="3"><path fill="#ecbb36" d="M-34 138L-93 154Q-115 160-121 200L-130 268H130L121 200Q115 160 93 154L34 138Z"/>
 <path fill="${skin}" d="M-28 105L-32 145 0 171 32 145 28 105Z"/>
 <path fill="#182539" d="M-34 135L0 166 34 135 46 145 21 169 0 173 -21 169 -46 145Z"/>
 <path fill="#ffe07e" d="M-82 178H-27V207H-82Z"/><path d="M-82 184H-27M0 168V204M-93 156L-42 143M93 156L42 143" stroke-width="6"/>
 <path fill="#f6f7f8" d="M29 178H70V197L50 212 29 197Z"/><path d="M37 186H62M41 194H59" stroke="#267a98"/><text x="0" y="246" text-anchor="middle" fill="#141e2e" stroke="none" font-family="Arial" font-weight="900" font-size="29">Referee</text></g>`
}
function starter27(){
 const ids=data.office.trial
 if(!ids.length)return ''
 return `<section class="starter27"><div class="tools"><b>${tr('trial27')}</b><small>${tr('choose19')}</small></div>
 <div class="young27">${ids.map(id=>{
   const p=youthPlayer(id)
   return `<div><button onclick="inspect27(${id})">${portrait(id,'',false,null,'starter')}<b>${p.name}</b><small>${position(p)} · ${ageText(p.age)}</small></button>
   <strong>Σ ${p.total}</strong>${skillKeys.map((key,i)=>meter(key,p.skills[i])).join('')}
   <button class="action18" onclick="signYouth(${id})">${tr('sign19')}</button></div>`
 }).join('')}</div>${declinePair295(0)}</section>`
}
function inspect27(id){
 openProfile38('youth',id)
}
