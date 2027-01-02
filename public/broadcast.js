Object.assign(dictionary,Object.fromEntries(`whistles|Судья даёт стартовый свисток. Мяч в игре!,Перерыв. Команды уходят в раздевалки.,Второй тайм! Начинаем с центра поля.,Финальный свисток! Спасибо за игру.,Замена,Травма и вынужденная замена,Контратака,Особый момент,ГОЛ!|Kick-off!,Half-time.,Second half begins.,Full time!,Substitution,Injury replacement,Counterattack,Special chance,GOAL!|Coup d’envoi !,Mi-temps.,Reprise.,Fin du match !,Remplacement,Blessure et changement,Contre-attaque,Occasion spéciale,BUT !|¡Comienza!,Descanso.,Segunda parte.,¡Final!,Cambio,Lesión y cambio,Contraataque,Ocasión especial,¡GOL!|Anpfiff!,Halbzeit.,Weiter geht’s.,Abpfiff!,Wechsel,Verletzungswechsel,Konter,Sonderchance,TOR!|Início!,Intervalo.,Segundo tempo.,Fim de jogo!,Substituição,Troca por lesão,Contra-ataque,Chance especial,GOL!
buildUp|Забегание за спину защитнику и прострел низом.,Два коротких паса разрезают оборону.,Мяч отскакивает от защитника прямо в штрафную.,Навес на дальнюю штангу.|A low cross behind the defence.,Two quick passes split the defence.,A deflection into the area.,Cross to the far post.|Centre en retrait.,Deux passes rapides.,Ballon dévié.,Centre au second poteau.|Centro raso.,Dos pases rápidos.,Rebote.,Centro al segundo palo.|Flache Hereingabe.,Zwei schnelle Pässe.,Abpraller.,Flanke zum langen Pfosten.|Cruzamento rasteiro.,Dois passes rápidos.,Rebote na área.,Cruzamento longo.
strike24|бьёт с ходу,целится под перекладину,перебрасывает вратаря,бьёт в дальний угол|shoots first time,aims high,chips the keeper,goes for the far corner|frappe en première intention,vise haut,tente le lob,vise le coin opposé|remata de primeras,apunta alto,intenta la vaselina,busca el palo largo|zieht direkt ab,zielt hoch,lupft den Ball,zielt aufs lange Eck|chuta de primeira,mira alto,tenta a cobertura,busca o canto
offside24|Гол!,Постойте! Боковой поднял флажок. Офсайд! Гол отменён.|Goal!,Wait! The flag is up. Offside! No goal.|But !,Attendez ! Drapeau levé. Hors-jeu ! But annulé.|¡Gol!,¡Un momento! Bandera arriba. ¡Fuera de juego! Gol anulado.|Tor!,Moment! Die Fahne geht hoch. Abseits! Kein Tor.|Gol!,Espere! Bandeira levantada. Impedimento! Gol anulado.
endShot|Вратарь успевает выставить ногу!,Чуть выше ворот! Как жаль!,Мяч в сетке с внешней стороны!,Защитник выносит с линии!,Мяч в сетке!,Точно в девятку!,Мяч опускается за спину вратарю!,От штанги в ворота!|Saved!,Just over!,Into the side netting!,Cleared off the line!,It's in!,Top corner!,Over the keeper and in!,In off the post!|Arrêt !,Au-dessus !,Petit filet extérieur !,Sauvé sur la ligne !,Au fond !,En lucarne !,Le ballon est au fond !,Poteau rentrant !|¡Parada!,¡Alto!,¡Al lateral de la red!,¡Salvan en línea!,¡Adentro!,¡A la escuadra!,¡Por encima del portero!,¡Al palo y dentro!|Gehalten!,Drüber!,Außennetz!,Auf der Linie gerettet!,Drin!,Genau ins Eck!,Über den Torwart ins Netz!,Vom Pfosten ins Tor!|Defesa!,Por cima!,Na rede pelo lado de fora!,Salvo na linha!,Entrou!,No ângulo!,Por cima do goleiro!,Na trave e entrou!
onAir|В эфире|On air|En direct|En directo|Auf Sendung|Ao vivo
restart16|Сыграть снова|Play again|Rejouer|Volver a jugar|Erneut spielen|Jogar novamente
duel16|Атака против защиты|Attack vs defence|Attaque contre défense|Ataque contra defensa|Angriff gegen Abwehr|Ataque contra defesa`.split('\n').map(line=>{const [key,...words]=line.split('|');return [key,words]})))
let game16=null,liveTab16=0,liveTeam16=0
function currentDemo(){
 if(!data.user)return null
 if(game16?.owner!==data.user){
   const raw=localStorage.getItem('demo16:'+data.user)
   game16=raw?JSON.parse(raw):null
 }
 return game16
}
const clocks32=new WeakMap()
function fullTime47(game){return game.events.at(-1).minute}
function finished47(game){return minute16(game)>=fullTime47(game)}
function afterWhistle47(game){return gameNow293()-game.started-time32(game,fullTime47(game))}
function clockLabel47(m){return m<90?m:'90+'+(m-89)}
function time32(game,m){
 if(!game.replaying&&(game.key||game.end))return MatchEngine.scheduledFraction(m,game.end??fullTime47(game))*7200000
 if(!clocks32.has(game))clocks32.set(game,Justice.clock(game))
 return clocks32.get(game)[m]
}
function minute16(game){
 const elapsed=gameNow293()-game.started
 let minute=0
 while(minute<fullTime47(game)&&time32(game,minute+1)<=elapsed)minute++
 return minute
}
function liveLink16(game=currentDemo()){
 if(!game||finished47(game))return ''
 const minute=minute16(game)
 const score=game.events.filter(e=>e.minute<=minute).at(pending20(game,minute)?-2:-1).score
 return `<button class="liveLink16" onclick="go(7,22)">${icon(13)}<strong>LIVE · ${clockLabel47(minute)}′</strong> ${game.sides[0].name} <b>${score.join(' : ')}</b> ${game.sides[1].name}</button>`
}
function reaction74(game,log,now=gameNow293()){
 for(let i=log.length-1;i>=0;i--){
  const e=log[i]
  let kind
  if(GoalReplay.valid(e))kind=e.score[e.side]===5?'five74':'goal74'
  else if(e.type==='injury')kind='hurt74'
  else if(e.type==='coachCard'&&e.second||e.type==='card'&&e.dismissed)kind='shake74'
  else continue
  const start=game.started+time32(game,e.minute)
  if(kind==='hurt74'){
    if(now>=start+Justice.injuryLead)break
    if(now>=start)return {kind,delay:start-now}
    continue
  }
  const delay=start+revealDelay45(game,e)-now
  if(delay<=-3200)break
  if(delay<=0)return {kind,delay}
 }
 return {kind:'',delay:0}
}
function voice16(reaction,look){
 const headphones=`<g stroke="#0c172a" stroke-width="7" fill="none"><path d="M-56 80V62C-56 -14 56 -14 56 62V80"/><rect x="-64" y="63" width="16" height="39" rx="7" fill="#4c6685"/><rect x="48" y="63" width="16" height="39" rx="7" fill="#4c6685"/></g>`
 const color=portraitSkin74[look[0]],suit=['#1a2e54','#185dcc','#364449','#753149','#84704b'][look[10]]
 if(reaction.kind==='hurt74'){
  const strike=`<g stroke="#101c33" stroke-width="4" stroke-linejoin="round">
   <path fill="${suit}" d="M82 139Q126 138 150 158L193 179Q217 201 185 220L112 215Z"/>
   <g class="strike438">
    <path fill="${suit}" d="M193 161Q224 182 198 204L146 220L134 174Z"/>
    <path fill="#ffffff28" stroke="none" d="M143 179L195 165L183 174L146 187Z"/>
    <path fill="#edf5ff" d="M145 174L157 217L144 221L132 179Z"/>
    <g fill="${color}" stroke="#46232a" stroke-width="3">
     <path d="M144 211Q135 225 119 224L100 224Q89 223 92 213Q86 208 91 201Q85 195 91 188Q89 178 100 176L122 170Q133 170 139 182Z"/>
     <path d="M91 188L109 185M91 201L108 198M92 213L109 211M135 180Q116 166 103 181Q102 192 120 186L130 195" fill="none" stroke-linecap="round"/>
    </g>
   </g>
   <path class="impact438" d="M96 221L80 213M102 210L92 193M146 220L164 211" stroke="#ffd373" stroke-width="5" stroke-linecap="round"/>
  </g>`
  return studioArt(reaction,look,headphones,strike)
 }
 const palm=reaction.kind==='goal74'?
  `<path d="M-15 2L-25-24Q-27-35-20-42L-12-47Q-7-51-2-47Q5-51 9-45Q19-46 21-35L22-16L14 3Z"/>
   <path d="M-13-45L-11-32M-2-46L0-33M9-44L10-32M20-29Q3-35-5-27Q-7-20 8-20L13-14" fill="none" stroke="#54282e" opacity=".7"/>`:
  `<path d="M-14 3Q-24-11-24-30L-30-55C-31-64-23-65-20-57L-14-38L-17-72C-17-81-7-81-6-73L-3-41L-2-81C-1-90 9-89 9-80L8-41L15-73C17-81 27-78 25-69L20-34L33-47C41-54 47-46 40-38L27-18Q24-9 14 3Z"/>
   <path d="M-17-28Q-4-36 11-27M15-31Q2-18 9-7M-19-20L-5-16" stroke="#59272a" stroke-width="2" opacity=".42" fill="none"/>
   <path d="M-26-54L-22-41M-12-71L-10-49M3-79V-53M20-70L16-49M35-43L26-33" stroke="#fff4cd" opacity=".35" fill="none"/>`
 const hand=!reaction.kind||reaction.kind==='shake74'?'':`<g class="right74" stroke="#101c33" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path fill="${suit}" d="M-85 157Q-109 152-135 174L-160 200Q-153 232-119 235L-79 209Z"/>
 <g class="forearm74"><path fill="${suit}" d="M-161 209Q-164 235-117 221L-105 99L-146 94Z"/>
 <path fill="#ffffff24" stroke="none" d="M-143 101L-158 207L-146 185L-134 100Z"/>
 <g transform="translate(-125 97)" fill="${color}" stroke="#46232a">${palm}</g>
 <path fill="#edf5ff" d="M-146 92L-104 95L-105 108L-147 104Z"/>
 <path stroke="#e0b15e" d="M-115 117v2m-1 7v2m-1 7v2"/></g></g>`
 return studioArt(reaction,look,headphones,hand)
}
function shotText24(event,team){
 if(lang===0)return MatchCall433.shot(event,team,GoalReplay)
 const {variant,goal,counter,creative,lane,offside}=event
 const word=terms('whistles'),player=team.players[event.id]
 const provider=team.players[event.provider]||player
 const setup=[team.name,event.setPiece!=null?terms('dead26')[event.setPiece]:terms('zoneLabels')[4+lane],counter?word[6]:'',creative?word[7]+' · '+terms('specialties')[provider.specialty]+(provider===player?'':' · '+provider.name):''].filter(Boolean)
 const heading=creative&&provider.specialty===4
 const extra=event.blunder?tr('blunder48')+' ':heading?(event.minute%2?terms('dead26')[1]:terms('dead26')[0])+' · '+terms('special48')[4]:creative?terms('special48')[provider.specialty]+' ':''
 if(GoalReplay.eligible(event)&&!GoalReplay.isMiss(event)){
   const [direction,finish]=GoalReplay.words(event,lang)
   const added=event.addedMinute===1?tr('added47')+' +'+event.addedTotal+'′. ':''
   const assist=event.setPiece===1?team.players[event.taker].name+' → ':''
   const action=heading?terms('specialties')[4]+' · ':''
   const intro=added+setup.join(' · ')+'. '+extra.trim()+' '+assist+player.name+' — '+action+direction+'… '
   return [intro,goal?finish+' '+word[8]+' '+event.score.join(' : '):finish,'']
 }
 const intro=extra+(event.addedMinute===1?tr("added47")+" +"+event.addedTotal+"′. ":"")+setup.join(' · ')+'. '+(heading?'':event.setPiece==null?terms('buildUp')[variant]:event.setPiece===1?team.players[event.taker].name+' →':'')+' '+player.name+' '+(heading?terms('specialties')[4]:terms('strike24')[variant])+'… '
 const result=offside?terms('offside24')[0]:terms('endShot')[variant+(goal?4:0)]+(goal?' '+word[8]+' '+event.score.join(' : '):'')
 return [intro,result,offside?' '+terms('offside24')[1]:'']
}
dictionary.sentOff61=['Вторая жёлтая! Тренер покидает техническую зону','Second yellow! The coach leaves the technical area','Deuxième jaune ! Le coach quitte la zone technique','¡Segunda amarilla! El técnico abandona el área técnica','Zweite Gelbe! Der Trainer verlässt die Coachingzone','Segundo amarelo! O treinador deixa a área técnica']
dictionary.conduct61=[
 'спорит с четвёртым судьёй,выбивает бутылку с водой на поле,оскорбляет арбитра',
 'argues with the fourth official,kicks a water bottle onto the pitch,insults the referee',
 'conteste auprès du quatrième arbitre,envoie une bouteille sur le terrain,insulte l’arbitre',
 'discute con el cuarto árbitro,patea una botella al campo,insulta al árbitro',
 'streitet mit dem vierten Offiziellen,tritt eine Flasche aufs Feld,beleidigt den Schiedsrichter',
 'discute com o quarto árbitro,chuta uma garrafa para o campo,insulta o árbitro']
dictionary.loss61=['Все линии −10%','All lines −10%','Toutes les lignes −10%','Todas las líneas −10%','Alle Linien −10%','Todas as linhas −10%']
dictionary.upset62=[
 'Финальный свисток! Какая сенсация! Как «{club}» умудрился проиграть этот матч? Фавориту сегодня отчаянно не везло!',
 'Full time! What an upset! How did {club} lose this one? Nothing went the favourites’ way today!',
 'Coup de sifflet final ! Quelle surprise ! Comment {club} a-t-il pu perdre ce match ? Le favori a joué de malchance !',
 '¡Final del partido! ¡Qué sorpresa! ¿Cómo pudo perder {club}? ¡Hoy la suerte le dio la espalda al favorito!',
 'Abpfiff! Was für eine Sensation! Wie konnte {club} dieses Spiel verlieren? Dem Favoriten klebte heute das Pech an den Schuhen!',
 'Apito final! Que surpresa! Como o {club} perdeu este jogo? Hoje a sorte virou as costas ao favorito!'
]
function call16(event,sides){
 if(event.type==='end'&&event.upset){
   const favourite=event.score[0]<event.score[1]?0:1
   return tr('upset62').replace('{club}',()=>sides[favourite].name)
 }
 if(event.decision)return narrative32(event,sides).map(s=>s[1]).join(' ')
 const {type,side,id,out,variant,goal,counter,creative,lane}=event
 const word=terms('whistles')
 const team=sides[side]
 if(type==='coachCard'){
   const coach=headCoach45(team.name)
   return team.name+' · '+tr('head45')+' '+coach.name+' '+terms('conduct61')[event.reason]+'. '+(event.second?tr('sentOff61')+'. '+tr('loss61'):tr('yellow32'))+'.'
 }
 if(type==='stoppage')return tr('added47')+' +'+event.added+'′.'
 if(type==='confusion'&&event.loss<0)return team.name+' · '+tr('rest110')+' +5%'
 if(type==='confusion')return team.name+' · '+tr('confusion34')+' −'+event.loss+'%'
 if(!team)return word[['kick','half','resume','end'].indexOf(type)]
 const player=team.players[id]
 if(type==='card')return team.name+' · '+player.name+' — '+terms('book27')[event.second?2:event.yellow?0:1]+'.'
 if(type!=='shot')return word[type==='injury'?5:4]+' · '+team.players[out].name+' → '+player.name
 return shotText24(event,team).join('')
}
function liveScore16(view,minute){
 const {score,sides,stats}=view
 const club=i=>`<div>${fixtureBadge20(sides[i])}${sides[i].name}<small>${sides[i].formation}${minute!==null||data.club.premium?' · '+stats[i].total.toFixed(1):''}</small></div>`
 return `<div class="liveScore16">${club(0)}<div><b>${score.join(' : ')}</b><small>${view.log.at(-1)?.type==='end'?tr('complete'):minute===null?tr('demoGame'):(playback440?tr('replay440'):'LIVE')+' · '+clockLabel47(minute)+'′'}</small></div>${club(1)}</div>${series235(view)}`
}
function demoLaunch16(){
 const game=currentDemo()
 if(game&&!finished47(game))return `<div class="tools">${liveLink16()}</div>`
 return `<div class="demoLaunch16"><b>${icon(13)} ${tr('demoGame')}</b><p>${tr('demoNote')}</p><div class="tools">${planButton(false,true)}<button class="start16" onclick="launchDemo()">▶ ${tr(game?'restart16':'startGame')}</button></div></div>`
}
function liveView16(){
 const game=screenGame440()
 if(!game||afterWhistle47(game)>=finalDuration281(game))return {minute:null}
 const minute=minute16(game)
 const view=MatchEngine.atMinute(game.sides,game.events,minute)
 const pending=pending20(game,minute)
 if(pending){
   const before=MatchEngine.atMinute(game.sides,view.log.slice(0,-1),minute)
   Object.assign(view,before,{log:view.log})
 }
 return {game,minute,view,pending}
}
function liveMain16(state=liveView16()){
 if(state.minute===null)return playback440?waiting20(playback440.game):waiting20()
 const {minute,view}=state,{sides,stats,log}=view
 if(log.at(-1).type==='end'){
   const elapsed=afterWhistle47(state.game)
   if(elapsed>=13000&&title281(state.game))return celebration281(state.game,view,minute,elapsed-13000)
   return `<article id="demo16" data-minute="${minute}" data-intro="10" data-pending="false:0">${liveScore16(view,minute)}${awards47(view,elapsed)}${speech20(state.game,view,false)}${sharedPitch(sides,stats,'final')}${changes20(view)}${matchPicker20()}</article>`
 }
 const tabs=[t(11),tr('comparison7')]
 const intro=entrance41(state.game)
 let body=''
 if(liveTab16===1)body=timeline48(state.game,view,minute,state.pending)
 else if(intro)body=intro.side?lineCards41(intro):intro.index===-2?`<div class="flight235"><b>${esc(state.game.stadium)} · ${state.game.temp} °C</b></div>`:refereeCards44(state.game)
 else{
   const highlight=review48(state.game,log.at(-1))||GoalReplay.overlay(state.game,log.at(-1))||highlight45(state.game,log)
   body=sharedPitch(sides,stats,'live',stands51(state.game,sides),highlight)
 }
 const quiet=minute-log.at(-1).minute>=2
 const history=(quiet?log.slice():log.slice(0,-1)).reverse()
 const feed=history.length?`<div class="log16">${history.map(e=>event27(e,sides)).join('')}</div>`:'' 
 return `<article id="demo16" data-intro="${intro?.index??10}" data-minute="${minute}" data-pending="${state.pending}:${phase32(state.game,minute)}">${matchPicker20()}${liveScore16(view,minute)}
 <div class="tabs16">${tabs.map((label,i)=>`<button aria-pressed="${liveTab16===i}" onclick="liveTab16=${i};refresh16()">${label}</button>`).join('')}</div>${body}${substitutions75(sides,state.pending&&log.at(-1).type==='injury'?log.slice(0,-1):log)}${speech20(state.game,view,quiet,intro)}${feed}</article>`
}
function liveAside16(state=liveView16()){
 if(state.minute===null)return '<div id="liveAside16"></div>'
 const {view}=state

 return `<div id="liveAside16">${matchFacts44(state.game,state.game.ref440)}${ratings48(view)}${reportAside(state.game,state.pending?{...view,log:view.log.slice(0,-1)}:view)}
 ${crew27(state.game,state.pending?view.log.slice(0,-1):view.log)}
</div>`
}
function refresh16(){
 const beacon=document.getElementById('beacon16')
 if(beacon){header235()}
 const main=document.getElementById('demo16')
 if(!main)return
 const state=liveView16()
 if(main.querySelector('.timeline48 input:active')&&state.minute!==null&&!finished47(state.game))return
 const log=main.querySelector('.log16')?.scrollTop
 main.outerHTML=liveMain16(state)
 refreshCard343(state)
 mountFlight235()

 if(log&&document.querySelector('.log16'))document.querySelector('.log16').scrollTop=log
 const aside=document.getElementById('liveAside16')
 if(aside)aside.outerHTML=liveAside16(state)
}
setInterval(()=>{
 if(document.readyState==='loading'||document.hidden||!data.user)return
 if(page===22)refreshFriendly66()
 const game=screenGame440()
 if(!game)return
 const minute=minute16(game)
 const beacon=document.getElementById('beacon16')
 const tick=minute+':'+pending20(game,minute)+':'+phase32(game,minute)
 if(beacon&&beacon.dataset.minute!==tick){
   beacon.dataset.minute=tick
   header235()
 }
 if(page===15&&finished47(game)&&document.querySelector('.demoLaunch16')===null&&document.querySelector('.center .liveLink16'))render()
 const main=document.getElementById('demo16')
 if(page===22&&main&&afterWhistle47(game)>=finalDuration281(game)&&main.dataset.minute!=='null')return render()
 if(page===22&&main&&afterWhistle47(game)>=13000&&afterWhistle47(game)<finalDuration281(game)&&!main.querySelector('title-show'))return refresh16()
 if(page===22&&main&&main.dataset.minute!=='null'&&(main.dataset.intro!==String(entrance41(game)?.index??10)||(!document.activeElement.matches('.pick20 select')&&main.dataset.minute+':'+main.dataset.pending!==tick)))refresh16()
},100)

dictionary.rest110=['После перерыва все линии восстановили','After the break all lines regain','Après la pause, toutes les lignes récupèrent','Tras el descanso, todas las líneas recuperan','Nach der Pause erholen sich alle Linien um','Após o intervalo, todas as linhas recuperam']

dictionary.watch440=['Посмотреть игру','Watch match','Voir le match','Ver partido','Spiel ansehen','Ver jogo']
dictionary.replay440=['Повтор','Replay','Rediffusion','Repetición','Wiederholung','Repetição']
dictionary.exit440=['Закрыть повтор','Close replay','Fermer','Cerrar','Schließen','Fechar']
let playback440=null
function screenGame440(){
 return playback440?.game??currentDemo()
}
function button440(source){
 return `<button class="action18 watch440" onclick="play440(${source})">▶ ${tr('watch440')}</button>`
}
function recording440(report,now){
 const game=structuredClone(report.game)
 const {view,ref}=report
 game.originalStart=game.started
 game.started=now+entranceMs41
 game.report38=true
 game.replaying=true
 game.ref440=ref
 if(ref?.stage&&['league','cup'].includes(ref.kind))game.fixture=[ref.kind,ref.season,ref.stage].join('-')
 game.stadium||=game.sides[0].name+' Arena'
 game.weather??=game.sides[0].weather??MatchEngine.weatherAt(game.originalStart,0)
 game.temp??=game.sides[0].temp??MatchEngine.temperatureAt(game.originalStart,game.weather)
 // Public reports contain the final XI and already adjusted zone strengths.
 if(view?.timeline){
   game.sides.forEach((s,i)=>{
     s.dismissed=[];s.bookings={};s.entered={};s.coachOff=false
     s.neutral=true;s.keepAttacking=true
     const stars=new Map(s.lineup.map((id,j)=>[id,view.stats[i].stars[j]]))
     for(const p of view.stats[i].departed||[])stars.set(p.id,p.stars)
     const changes=game.events.filter(e=>e.side===i&&(e.type==='sub'||e.type==='injury'))
     for(const e of changes.slice().reverse())s.lineup[e.i]=e.out
     const ids=s.lineup.slice()
     s.frames=view.timeline.map((frame,m)=>{
       for(const e of changes)if(e.minute===m)ids[e.i]=e.id
       return [frame[i],view.starFrames?.[m]?.[i]??ids.map(id=>stars.get(id)??0)]
     })
   })
 }
 return game
}
function play440(report){
 if(!report?.game||report.game.events.at(-1)?.type!=='end')return
 playback440={page,section,owner:data.user,scroll:window.scrollY,report,game:recording440(report,gameNow293())}
 liveTab16=0;liveTeam16=0
 section=7;page=22
 render()
 window.scrollTo(0,0)
}
function exit440(){
 if(!playback440)return
 const previous=playback440
 playback440=null
 page=previous.page;section=previous.section
 render()
 window.scrollTo(0,previous.scroll)
}
function controls440(){
 return `<div class="pick20"><stadium-sound></stadium-sound><b>↻ ${tr('replay440')}</b>${playback440.report.sample?esc(tr('sample38')):''}
 <button class="action18" onclick="exit440()">× ${tr('exit440')}</button></div>`
}
