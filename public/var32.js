Object.assign(dictionary,Object.fromEntries(`panel32|Судейский комитет|Referees committee|Commission des arbitres|Comité arbitral|Schiedsrichterausschuss|Comissão de arbitragem
ins32|Инспектор матча|Match inspector|Observateur du match|Inspector del partido|Spielbeobachter|Observador do jogo
report32|Разбор решений|Decision review|Analyse des décisions|Revisión de decisiones|Entscheidungsanalyse|Análise das decisões
history32|Назначения|Appointments|Désignations|Designaciones|Ansetzungen|Nomeações
bans32|Отстранения|Suspensions|Suspensions|Suspensiones|Sperren|Suspensões
moves32|Переходы между лигами|Division changes|Changements de division|Cambios de división|Ligawechsel|Mudanças de divisão
change32|Решение изменено|Decision changed|Décision modifiée|Decisión modificada|Entscheidung geändert|Decisão alterada
stay32|Решение в силе|Decision stands|Décision confirmée|Se mantiene la decisión|Entscheidung bestätigt|Decisão mantida
screen32|Судья показывает жест видеопросмотра и идёт к монитору у бровки.|The referee signals a review and heads to the pitchside monitor.|L’arbitre demande la vidéo et va à l’écran.|El árbitro señala la revisión y va al monitor.|Der Schiedsrichter geht zum Monitor.|O árbitro sinaliza a revisão e vai ao monitor.
box32|Падение в штрафной!|A player goes down in the box!|Chute dans la surface !|¡Caída en el área!|Ein Spieler fällt im Strafraum!|Queda na área!
tackle32|Подкат в борьбе за мяч.|A sliding challenge.|Un tacle disputé.|Entrada al balón.|Ein Zweikampf am Boden.|Um carrinho na disputa da bola.
net32|Мяч в сетке!|The ball is in the net!|Le ballon est au fond !|¡Balón en la red!|Der Ball ist im Netz!|A bola está na rede!
netCheck32|VAR проверяет, не было ли нарушения при розыгрыше стандарта.|VAR checks for an offence at the set piece.|La VAR vérifie le coup de pied arrêté.|El VAR revisa la jugada a balón parado.|Der VAR prüft die Standardsituation.|O VAR verifica a bola parada.
line32|VAR сверяет положение нападающего в момент передачи.|VAR checks the attacker’s position at the moment of the pass.|La VAR vérifie la position au départ du ballon.|El VAR revisa la posición en el momento del pase.|Der VAR prüft die Position bei der Ballabgabe.|O VAR verifica a posição no momento do passe.
check32|VAR проверяет контакт в штрафной.|VAR checks the contact in the box.|La VAR vérifie le contact dans la surface.|El VAR revisa el contacto en el área.|Der VAR prüft den Kontakt im Strafraum.|O VAR analisa o contacto na área.
force32|VAR проверяет возможную прямую красную. Смотрят, куда пришёлся удар.|VAR checks for serious foul play and the point of contact.|La VAR vérifie un possible rouge direct.|El VAR revisa una posible roja directa.|Der VAR prüft einen möglichen Platzverweis.|O VAR verifica um possível vermelho direto.
play32|Игра продолжается|Play on|Jouez|Sigan|Weiterspielen|Segue o jogo
foul32|Штрафной без карточки|Free kick, no card|Coup franc sans carton|Falta sin tarjeta|Freistoß ohne Karte|Livre sem cartão
goal32|Гол засчитан|Goal awarded|But accordé|Gol concedido|Tor zählt|Golo validado
offside32|Вне игры. Гол не засчитан|Offside. No goal|Hors-jeu. But refusé|Fuera de juego. Gol anulado|Abseits. Kein Tor|Fora de jogo. Golo anulado
penalty32|Пенальти|Penalty|Penalty|Penalti|Elfmeter|Penálti
dive32|Симуляция. Жёлтая карточка|Simulation. Yellow card|Simulation. Carton jaune|Simulación. Amarilla|Schwalbe. Gelb|Simulação. Amarelo
yellow32|Жёлтая карточка|Yellow card|Carton jaune|Tarjeta amarilla|Gelbe Karte|Cartão amarelo
red32|Прямая красная карточка|Straight red card|Carton rouge direct|Roja directa|Direkte Rote Karte|Vermelho direto
flag32|У помощника поднят флаг.|The assistant’s flag is up.|Le drapeau est levé.|El asistente levanta la bandera.|Die Fahne ist oben.|O assistente levanta a bandeira.
centre32|Арбитр указывает на центр поля.|The referee points to the centre circle.|L’arbitre montre le rond central.|El árbitro señala el centro.|Der Schiedsrichter zeigt zum Mittelpunkt.|O árbitro aponta para o centro.
truth32|Верное решение|Correct decision|Décision correcte|Decisión correcta|Richtige Entscheidung|Decisão correta
method32|Оценка начинается с 10. Инспектор сравнивает первое решение с эпизодом, даже если VAR исправил ошибку. Рейтинг учитывает четыре стартовые оценки по 8. Демо учитываются только в этом браузере.|Grades start at 10. The inspector checks the original decision even after VAR intervention. Rankings include four initial grades of 8. Demos are local.|Note initiale 10. La décision initiale compte même après la VAR. Classement avec quatre notes de 8. Démos locales.|Nota inicial 10. Se evalúa la decisión inicial incluso con VAR. Cuatro notas iniciales de 8 para el ranking. Demos locales.|Startnote 10. Die erste Entscheidung zählt auch nach VAR. Vier Startnoten von 8 für die Rangliste. Lokale Demos.|Nota inicial 10. Conta a decisão inicial mesmo após VAR. Quatro notas iniciais de 8 no ranking. Demos locais.`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]})))
function narrative32(e,sides){
 const d=e.decision,t=sides[e.side],actor=t.players[e.id].name
 const subject=t.name+' · '+actor+'. '
 const check=Justice.reviewTime(e)
 const final=tr(d.final+'32')+'.'+(e.second?' '+terms('book27')[2]+'.':'')
 if(!check){
   if(e.type==='shot'){
     const [intro,result]=shotText24(e,t)
     return [[0,intro],[2450,e.offside?tr('flag32')+' '+final:result]]
   }
   return [[0,subject+tr(d.kind==='box'?'box32':'tackle32')+' '+final]]
 }
 const line=d.kind==='line'||d.kind==='net',box=d.kind==='box'
 const start=line?tr('net32')+' '+tr(d.initial==='goal'?'centre32':'flag32'):
  (box?t.name+'. ':subject)+tr(box?'box32':'tackle32')+' '+tr(d.initial+'32')+'.'
 const parts=line?[[0,shotText24(e,t)[0]],[2450,start],[3900,tr(d.kind==='net'?'netCheck32':'line32')]]:[[0,start],[1750,tr(box?'check32':'force32')]]
 if(d.monitor)parts.push([3650,tr('screen32')])
 let outcome=tr(d.changed?'change32':'stay32')+'. '+final
 if(lang===0){
   if(line)outcome=d.final==='goal'?(d.changed?'Флаг поднят ошибочно! В момент передачи офсайда не было. Гол засчитан!':'Проверка завершена. Вне игры не было. Гол засчитан!'):(d.changed?'VAR обнаружил офсайд в момент паса. Арбитр отменяет гол!':'Видеоповтор подтвердил офсайд. Гол не засчитан.')
   if(d.kind==='net')outcome='Нарушения нет. Судья показывает на центр поля. Гол засчитан!'
   if(box){
     if(d.final==='penalty')outcome='Защитник зацепил ногу соперника в штрафной. '+(d.changed?'Арбитр меняет решение. Пенальти!':'Пенальти подтверждён!')
     if(d.final==='play')outcome=d.changed?'На повторе видно, что защитник чисто сыграл в мяч. Пенальти отменён! Игра возобновится спорным мячом.':'VAR не вмешивается. Арбитр не назначает пенальти.'
     if(d.final==='dive')outcome=(d.changed?'Судья отменяет пенальти. ':'')+'Контакта не было. '+actor+' пытался обмануть арбитра. '+final
   }
   if(d.kind==='tackle')outcome=d.final==='red'?'Шипами в голень! Подкат угрожал здоровью соперника. '+(d.changed?'Судья отменяет жёлтую и показывает прямую красную!':'Прямая красная остаётся в силе.'):'Судья отменяет прямую красную. Подкат был безрассудным, но без чрезмерной силы. '+final
 }
 if(line&&e.goal)outcome+=' '+GoalReplay.words(e,lang)[1]+' '+e.score.join(' : ')
 const kick=box&&e.type==='shot'
 parts.push([kick?check-2400:check,outcome])
 if(kick)parts.push([check-1000,actor+(GoalReplay.eligible(e)?' — '+GoalReplay.words(e,lang)[0]:'')+'…'],[check,shotText24(e,t)[1]])
 return parts
}
function phase32(game,minute){
 const e=game.events.filter(e=>e.minute<=minute).at(-1)
 if(e?.minute!==minute)return 0
 if(GoalReplay.stage(game,e))return 'replay'
 if(!e.decision)return e.type==='shot'&&Date.now()-game.started-time32(game,minute)>=reveal22?1:0
 const elapsed=Date.now()-game.started-time32(game,minute)
 return narrative32(e,game.sides).filter(([at])=>at<=elapsed).length
}
function speech32(e,sides,elapsed,look){
 const parts=narrative32(e,sides)
 const [at,line]=parts.filter(([a])=>a<=elapsed).at(-1)||parts[0]
 const check=Justice.reviewTime(e)
 const next=parts.find(([a])=>a>at)?.[0]??at+1800
 const speed=Math.min(33,Math.min(1350,next-at-200)/line.length)
 const left=line.length*speed+at-elapsed
 const typing=[...line].map((c,i)=>`<span class="typed22" style="animation-delay:${Math.round(at+i*speed-elapsed)}ms">${esc(c)}</span>`).join('')
 const firstCheck=['line','net'].includes(e.decision.kind)?3900:1750
 const reviewing=at>=firstCheck&&at<check-(e.decision.kind==='box'&&e.type==='shot'?2400:0)
 const label=check&&at>=firstCheck?`<b class="var32 ${reviewing?'checking32':''}">VAR · ${e.minute}′ ${reviewing?'':tr(e.decision.changed?'change32':'stay32')}</b>`:''
 return `<div class="broadcaster ${left>0?'speaker22':''}" style="--cycles:${Math.max(0,left)/240}">${voice16(e.goal&&elapsed>=(check||2450)&&elapsed<(check||2450)+2000,look)}<div>${label}<p class="words20">${typing}</p></div></div>`
}
function observer32(c,at){
 const [first,last]=pools31[c.country]||pools31.GB
 const seed=Math.imul(Math.floor(at/1000)+c.index*117+731,134775813)>>>0
 const rng=randomFor(seed)
 const look=[rng(7),rng(6),rng(7),rng(4),rng(3),1,rng(4),rng(4),rng(2),1,0]
 const officials=[0,1,2].map(i=>ref31(c,c.index,i).name)
 let name
 do{name=first[rng(8)]+' '+last[rng(8)]}while(officials.includes(name))
 return `<div class="observer32"><span class="face">${portrait(seed%100000+27,0,true,look,'ins32'+seed)}</span><b>${name}<small>${nationFlag(c.country)} ${nationName(c.country)}</small></b></div>`
}
function cases32(c,report){
 return (report.cases||[]).map(d=>`<div class="case32"><b>${d.minute}′ · ${ref31(c,c.index,d.role).name}</b>
 ${d.checked?'<strong>VAR</strong>':''}<em>${d.loss?'−'+d.loss:'✓'}</em>
 <span>${tr(d.initial+'32')}${d.changed?' → '+tr(d.final+'32'):''}</span>
 ${d.loss?'<small>'+tr('truth32')+' · '+tr(d.truth+'32')+'</small>':''}</div>`).join('')
}
function inspector32(c,r,game){
 if(!r.cases)return ''
 return `<h2 class="ins33">${icon(10)}${tr('ins32')}</h2>`+observer32(c,game.started)+row('VAR',r.checks)+row(tr('change32'),r.changed)+
 `<details class="log32"><summary>${tr('report32')} · ${r.cases.length}</summary>${cases32(c,r)}</details>
 <button class="more" ${lock33()} onclick="go(2,82)">${tr('panel32')} ${data.club.premium?'→':icon(1)+' Premium'}</button>`
}
Object.assign(dictionary,{
 unavailable33:['Недоступно','Unavailable','Indisponible','No disponible','Nicht verfügbar','Indisponível'],
 full33:['Полная статистика','Full statistics','Statistiques complètes','Estadísticas completas','Vollständige Statistik','Estatísticas completas']
})
function lock33(){return data.club.premium?'':'disabled title="Premium"'}
let filter32=null,loaded32=null
function panel32(){
 const c=filter32??=registry31()
 const options=(arr,fn,value)=>arr.map(x=>option16(x,fn(x),value)).join('')
 return `<div class="controls32">${nationFlag(c.country)}
 <select aria-label="${t(21)}" onchange="filter32.country=this.value;filter32.tier=1;render()">${options(Object.keys(countries),nationName,c.country)}</select>
 <select aria-label="${t(12)}" onchange="filter32.tier=+this.value;render()">${options(Array.from({length:nationData(c.country).divisions},(_,i)=>i+1),division,c.tier)}</select>
 <select aria-label="${t(30)}" onchange="filter32.season=+this.value;render()">${options(Array.from({length:data.schedule.number-7},(_,i)=>data.schedule.number-i),n=>t(30)+' '+season48(n),c.season)}</select></div>
 <div class="tabs16">${[tr('main27'),tr('assist27')+' 1',tr('assist27')+' 2'].map((n,i)=>`<button aria-pressed="${i===(c.role||0)}" onclick="filter32.role=${i};render()">${n}</button>`).join('')}</div><div id="board32">…</div>`
}
function panelSide32(){
 return '<div id="side32"></div>'+card(tr('report32'),`<p class="method32">${tr('method32')}</p>`+
 [['foul32',.1],['yellow32',.3],['offside32',.5],['penalty32',1],['red32',1.5],['goal32',2]].map(([k,n])=>row(tr(k),'−'+n)).join(''),6)
}
async function load32(){
 if(!data.club.premium)return
 const board=document.getElementById('board32')
 const c={...filter32},role=c.role||0
 try{
   const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'committee',...c})})
   const payload=await response.json()
   if(!board.isConnected||!data.club.premium)return
   if(!payload.reports)throw Error()
   c.moves=payload.moves
   results31(c,currentDemo())
   const local=Object.values(JSON.parse(localStorage.getItem(series31(c))||'{}'))
   const games=[...payload.reports,...local].sort((a,b)=>(b.at||0)-(a.at||0))
   const rows=Officials.standings(c.tier,games,role)
   loaded32={c,games,rows}
   board.innerHTML=`<div class="title32">${tr('rank31')} · ${rows.length}</div>
   <div class="rank32"><b>#</b><b>${tr('official')}</b><b>${t(36)}</b>${role?'<b>✓</b><b>!</b>':'<i class="yellow27"></i><i class="red27"></i>'}<b>★</b></div>`+
   rows.map(r=>`<button class="rank32" onclick="history32(${r.index})"><b>${r.rank||'–'}</b><span>${ref31(c,r.index,role).name} ${payload.bans[r.index]?'⏸':''}</span><b>${r.games}</b>
   <span>${role?r.calls-r.errors:r.games?(r.yellow/r.games).toFixed(2):'–'}</span><span>${role?r.errors:r.games?(r.red/r.games).toFixed(2):'–'}</span><b>${r.games?r.rating.toFixed(2):'–'}</b></button>`).join('')
   const history=games.filter(g=>g.at).map(g=>`<button class="rank18" onclick="history32(${g.index})"><span>${ref31(c,g.index,role).name}<small>${fixture32(g)} · ${date18(g.at)}</small></span><b>${g.grades[role].grade?.toFixed(1)??'—'}</b></button>`).join('')
   document.getElementById('side32').innerHTML=card(tr('history32'),`<div class="list32">${history||row(t(52))}</div>`,15)+
   card(tr('bans32'),Object.entries(payload.bans).map(([idx,n])=>row(ref31(c,+idx,0).name,n+' · '+t(15))).join('')||row(t(52)),6)+
   card(tr('moves32'),Object.entries(c.moves).filter(([,m])=>m.previous!==c.tier).map(([idx,m])=>row(ref31(c,+idx,role).name,m.previous+' → '+c.tier)).join('')||row(t(52)),3)
 }catch{if(board.isConnected)board.innerHTML='<button class="more" onclick="load32()">'+t(65)+' ↻</button>'}
}
function fixture32(g){
 if(g.demo)return tr('demoGame')
 if(g.friendly)return tr('friendly26')
 const n=Number(g.fixture?.match(/\d+$/)?.[0])
 return g.fixture?.startsWith('cup')?t(13)+' · '+roundName(n):t(12)+' · '+t(33)+' '+n
}
function history32(index){
 if(!data.club.premium)return
 const {c,games,rows}=loaded32,role=c.role||0
 const group={...c,index},r=ref31(c,index,role),row32=rows.find(x=>x.index===index)
 const rng=randomFor(r.seed)
 const look=[rng(7),rng(6),rng(7),rng(4),rng(3),0,rng(4),rng(4),rng(2),1,0]
 const list=games.filter(g=>g.index===index)
 popup(r.name,`<div class="crew27"><small>${role?tr('assist27'):tr('main27')} · ${division(c.tier)}</small>${portrait(r.seed%100000+50,0,false,look,'ref27details').replace('-130 0 260 272','-111 0 222 223')}<strong>★ ${row32.rating?row32.rating.toFixed(2):'–'} · ${tr('games31')} ${row32.games}</strong></div>`+
 list.map((g,i)=>`<details class="log32" ${i?'':'open'}><summary>${fixture32(g)} · ${g.at?date18(g.at):'—'} · ★ ${g.grades[role].grade??'—'}</summary>
 ${g.teams?row(esc(g.teams.join(' – '))):''}
 ${g.at?observer32(group,g.at):''}
 ${row('VAR',g.checks||0)}${row(tr('change32'),g.changed||0)}
 ${g.ban?row(tr('bans32'),g.ban):''}
 ${cases32(group,g)}</details>`).join('')+(list.length?'':row(t(52))))
}
