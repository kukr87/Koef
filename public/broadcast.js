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
function time32(game,m){
 if(game.key)return m*80000
 if(!clocks32.has(game))clocks32.set(game,Justice.clock(game))
 return clocks32.get(game)[m]
}
function minute16(game){
 const elapsed=Date.now()-game.started
 let minute=0
 while(minute<90&&time32(game,minute+1)<=elapsed)minute++
 return minute
}
function liveLink16(){
 const game=currentDemo()
 if(!game||minute16(game)===90)return ''
 const minute=minute16(game)
 const score=game.events.filter(e=>e.minute<=minute).at(pending20(game,minute)?-2:-1).score
 return `<button class="liveLink16" onclick="go(7,22)">${icon(13)}<strong>LIVE · ${minute}′</strong> ${game.sides[0].name} <b>${score.join(' : ')}</b> ${game.sides[1].name}</button>`
}
function voice16(celebrate,look){
 const headphones=`<g stroke="#0c172a" stroke-width="7" fill="none"><path d="M-56 80V62C-56 -14 56 -14 56 62V80"/><rect x="-64" y="63" width="16" height="39" rx="7" fill="#4c6685"/><rect x="48" y="63" width="16" height="39" rx="7" fill="#4c6685"/></g>`
 const hand=`<g class="wave16"><path fill="#233347" d="M64 236L72 188L93 95L121 100Q121 231 96 241Z"/><path fill="#bd734e" stroke="#271721" stroke-width="2" d="M94 98L84 82L85 58Q91 52 94 64L98 70L102 48Q108 42 112 50L125 62L121 84L115 98Z"/></g>`
 return studioArt(celebrate,look,headphones,hand)
}
function shotText24(event,team){
 const {variant,goal,counter,creative,lane,offside}=event
 const word=terms('whistles'),player=team.players[event.id]
 const provider=team.players[event.provider]||player
 const setup=[team.name,event.setPiece!=null?terms('dead26')[event.setPiece]:terms('zoneLabels')[4+lane],counter?word[6]:'',creative?word[7]+' · '+terms('specialties')[provider.specialty]+(provider===player?'':' · '+provider.name):''].filter(Boolean)
 const intro=setup.join(' · ')+'. '+(event.setPiece==null?terms('buildUp')[variant]:event.setPiece===1?team.players[event.taker].name+' →':'')+' '+player.name+' '+terms('strike24')[variant]+'… '
 const result=offside?terms('offside24')[0]:terms('endShot')[variant+(goal?4:0)]+(goal?' '+word[8]+' '+event.score.join(' : '):'')
 return [intro,result,offside?' '+terms('offside24')[1]:'']
}
function call16(event,sides){
 if(event.decision)return narrative32(event,sides).map(s=>s[1]).join(' ')
 const {type,side,id,out,variant,goal,counter,creative,lane}=event
 const word=terms('whistles')
 const team=sides[side]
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
 return `<div class="liveScore16">${club(0)}<div><b>${score.join(' : ')}</b><small>${minute===90?tr('complete'):minute===null?tr('demoGame'):'LIVE · '+minute+'′'}</small></div>${club(1)}</div>`
}
function demoLaunch16(){
 const game=currentDemo()
 if(game&&minute16(game)<90)return `<div class="tools">${liveLink16()}</div>`
 return `<div class="demoLaunch16"><b>${icon(13)} ${tr('demoGame')}</b><p>${tr('demoNote')}</p><div class="tools">${planButton(false,true)}<button class="start16" onclick="launchDemo()">▶ ${tr(game?'restart16':'startGame')}</button></div></div>`
}
function liveView16(){
 const game=currentDemo()
 if(!game||minute16(game)===90)return {minute:null}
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
 if(state.minute===null)return waiting20()
 const {minute,view}=state,{sides,stats,log}=view
 const tabs=[t(11),tr('liveSkills'),tr('comparison7')]
 let body=''
 if(liveTab16===0)body=sharedPitch(sides,stats)
 if(liveTab16===1){
   const side=sides[liveTeam16]
   body=`<div class="tabs16">${sides.map((s,i)=>`<button onclick="liveTeam16=${i};refresh16()" aria-pressed="${liveTeam16===i}">${s.name}</button>`).join('')}</div>
   <div class="skillTable16"><table><thead><tr><th>${t(11)}</th>${skillKeys.map(k=>`<th title="${tr(k)}">${tr(k).slice(0,3)}</th>`).join('')}<th>★</th></tr></thead><tbody>${side.lineup.map((id,i)=>{
     if(side.dismissed?.includes(id))return ''
     const p=side.players[id]
     return `<tr><td>${miniPlayer(p,'detail16')}${p.name}</td>${p.skills.map(v=>`<td>${v}</td>`).join('')}<td>${stats[liveTeam16].stars[i].toFixed(1)}</td></tr>`
   }).join('')}</tbody></table></div>`
 }
 if(liveTab16===2)body=lineReport(sides,view)
 const quiet=minute-log.at(-1).minute>=2
 const history=(quiet?log.slice():log.slice(0,-1)).reverse()
 const feed=history.length?`<div class="log16">${history.map(e=>event27(e,sides)).join('')}</div>`:'' 
 return `<article id="demo16" data-intro="${Date.now()<state.game.started}" data-minute="${minute}" data-pending="${state.pending}:${phase32(state.game,minute)}">${matchPicker20()}${liveScore16(view,minute)}
 <div class="tabs16">${tabs.map((label,i)=>`<button aria-pressed="${liveTab16===i}" onclick="liveTab16=${i};refresh16()">${label}</button>`).join('')}</div>${body}${speech20(state.game,view,quiet)}${feed}${changes20(view)}</article>`
}
function liveAside16(state=liveView16()){
 if(state.minute===null)return '<div id="liveAside16"></div>'
 const {view}=state
 const pct=Math.round(100*view.possession)
 return `<div id="liveAside16">${card(tr("match37"),broadcastId37(state.game),15)}${reportAside(state.game,state.pending?{...view,log:view.log.slice(0,-1)}:view)}${card(tr('demoGame'),row(tr('chances7'),view.attempts.join(' : '))+(state.minute===null&&!data.club.premium?'':row(tr('mid'),pct+'% · '+(100-pct)+'%')+view.sides.map((s,i)=>row(s.name,view.stats[i].total.toFixed(1))).join('')),7)}
 ${crew27(state.game,state.pending?view.log.slice(0,-1):view.log)}
</div>`
}
function refresh16(){
 const beacon=document.getElementById('beacon16')
 if(beacon)beacon.innerHTML=liveLink16()
 const main=document.getElementById('demo16')
 if(!main)return
 const state=liveView16()
 const tableScroll=main.querySelector('.skillTable16')?.scrollLeft
 const log=main.querySelector('.log16')?.scrollTop
 main.outerHTML=liveMain16(state)
 if(tableScroll&&document.querySelector('.skillTable16'))document.querySelector('.skillTable16').scrollLeft=tableScroll
 if(log&&document.querySelector('.log16'))document.querySelector('.log16').scrollTop=log
 const aside=document.getElementById('liveAside16')
 if(aside)aside.outerHTML=liveAside16(state)
}
setInterval(()=>{
 if(document.readyState==='loading'||document.hidden||!data.user)return
 const game=currentDemo()
 if(!game)return
 const minute=minute16(game)
 const beacon=document.getElementById('beacon16')
 const tick=minute+':'+pending20(game,minute)+':'+phase32(game,minute)
 if(beacon&&beacon.dataset.minute!==tick){
   beacon.dataset.minute=tick
   beacon.innerHTML=liveLink16()
 }
 if(page===15&&minute===90&&document.querySelector('.demoLaunch16')===null&&document.querySelector('.center .liveLink16'))render()
 const main=document.getElementById('demo16')
 if(page===22&&main&&minute===90&&main.dataset.minute!=='null')return render()
 if(page===22&&main&&main.dataset.minute!=='null'&&(minute===90||main.dataset.intro!==String(Date.now()<game.started)||(!document.activeElement.matches('.pick20 select')&&main.dataset.minute+':'+main.dataset.pending!==tick)))refresh16()
},100)
