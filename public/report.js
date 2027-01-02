// Special chances have their own bucket, so the four counts add up to the total.
function matchCounts(log){
 const replay=typeof module==='undefined'?GoalReplay:require('./goalReplay')
 const counts=Array.from({length:2},()=>({lanes:[0,0,0,0],goals:0,saves:0,injuries:0,shots:0,scored:[0,0,0,0,0],yellow:0,red:0}))
 for(const e of log){
   if(e.type==='card'){
     if(e.yellow)counts[e.side].yellow++
     if(e.dismissed)counts[e.side].red++
   }
   if(e.type==='injury')counts[e.side].injuries++
   if(e.type!=='shot')continue
   const c=counts[e.side]
   c.shots++
   if(e.setPiece!=null)c.lanes[4]=(c.lanes[4]||0)+1
   else c.lanes[e.creative?3:e.lane]++
   if(e.goal){c.goals++;c.scored[e.setPiece!=null?4:e.creative?3:e.lane]++}
   else if(replay.isSave(e))counts[1-e.side].saves++
 }
 return counts
}
if(typeof module!=='undefined')module.exports={matchCounts}
else Object.assign(dictionary,Object.fromEntries(`chanceSplit|Распределение моментов|Chance distribution|Répartition des occasions|Reparto de ocasiones|Chancenverteilung|Distribuição de chances
laneNames|Слева,По центру,Справа,Спецсобытия|Left,Centre,Right,Special events|Gauche,Axe,Droite,Événements spéciaux|Izquierda,Centro,Derecha,Especiales|Links,Mitte,Rechts,Sonderereignisse|Esquerda,Centro,Direita,Especiais
attendance|Зрители|Attendance|Spectateurs|Asistencia|Zuschauer|Público
occupancy|Заполняемость|Occupancy|Remplissage|Ocupación|Auslastung|Ocupação
keeperSaves|Сейвы вратаря|Keeper saves|Arrêts du gardien|Paradas del portero|Torwartparaden|Defesas do goleiro
eventStats|События матча|Match events|Faits du match|Eventos|Spielereignisse|Eventos do jogo
lineTotals|Рейтинг по линиям|Line ratings|Notes par ligne|Valoración por líneas|Mannschaftsteile|Notas por setor
matchReport|Обзор матча|Match report|Résumé du match|Informe del partido|Spielbericht|Resumo da partida
pastDemos|Сыгранные демо-матчи|Completed demos|Démos terminées|Demos terminadas|Gespielte Testspiele|Demonstrações concluídas
allDef|Вся защита|Total defence|Défense totale|Defensa total|Abwehr gesamt|Defesa total
allAtk|Вся атака|Total attack|Attaque totale|Ataque total|Angriff gesamt|Ataque total`.split('\n').map(line=>{const [key,...words]=line.split('|');return [key,words]})))

function groundLines(){
 return `<svg aria-hidden="true" viewBox="0 0 700 400" preserveAspectRatio="none"><g fill="none" stroke="#deffe7" stroke-width="2">
 <rect x="9" y="9" width="682" height="382" rx="3"/><path d="M350 9V391"/><circle cx="350" cy="200" r="52"/><circle cx="350" cy="200" r="3" fill="#fff"/>
 ${[0,1].map(i=>`<g transform="${i?'translate(700 0) scale(-1 1)':''}"><path d="M9 87H112V313H9M9 147H44V253H9M9 172H2V228H9M112 157Q152 200 112 243M9 24Q23 24 24 9M9 376Q23 376 24 391"/><circle cx="82" cy="200" r="2"/></g>`).join('')}
 </g></svg>`
}
function fieldHeader(sides){
 return `<div class="groundKeys">${sides.map(s=>`<span${s.bot?' data-bot57':''}>${s.name} <b>${s.formation}</b></span>`).join('')}</div>`
}
function sharedPitch(sides,stats=null,slot='live',stadium=null,highlight=''){
 return `<div class="pitchWrap${stadium?" stadium51":""}">${fieldHeader(sides)}${stadium||""}<div class="fullPitch">${highlight}${groundLines()}${sides.map((team,side)=>{
   const layout=MatchEngine.layout(team.formation,team.zones)
   return `<div class="pitchHalf">${[0,1,2,3].map(line=>`<div class="line65" style="--rows:${line===0?1:line===3?3:5}">${layout.map((s,i)=>{
     if(s.line!==line)return ''
     const row=line===0?1:(line===3?2:3)+(side?-s.x:s.x)
     const style=`style="grid-row:${row}"`
     const p=team.players[team.lineup[i]]
     const sentOff=team.dismissed?.includes(p.id)
     const pick=slot==='final'||page===22&&['live','friendly'].includes(slot)?`role="button" tabindex="0" data-live343="${slot}" data-team="${side}" data-player="${p.id}"`:''
     const arrow=!sentOff&&team.moves[i]
     return `<div class="groundPlayer${sentOff?' sent228':''}" ${pick} ${style} title="${p.name} · ${position(p)}"><div>${pitchPortrait228(p,team,line,side===1?!sides[0].awayKit:sides[1].awayKit===false,slot+side)}${arrow?'<em>'+['',side?'←':'→',side?'→':'←',side?'↓':'↑',side?'↑':'↓'][arrow]+'</em>':''}</div><span>${p.name.split(' ').at(-1)}</span>${stats?`<small>★ ${stats[side].stars[i].toFixed(1)}</small>`:''}</div>`
   }).join('')}</div>`).join('')}</div>`
 }).join('')}</div></div>`
}
function comparisonBar(label,a,b){
 const pct=Math.round(100*MatchEngine.share(a,b))
 return `<div class="zoneItem"><div><b>${a.toFixed(1)} · ${pct}%</b>${label}<b>${100-pct}% · ${b.toFixed(1)}</b></div><div class="zoneBar" style="--ratio:${pct}%"></div></div>`
}
function lineReport(sides,view){
 const {stats}=view
 const groups=[[tr('rating7'),null],[tr('allAtk'),[4,5,6]],[tr('mid'),[3]],[tr('allDef'),[0,1,2]]]
 const labels=terms('zoneLabels')
 const laneNames=terms('laneNames')
 function duel(i){
   const a=stats[0].z[i],b=stats[1].z[6-i]
   const pct=Math.round(MatchEngine.share(a,b)*100)
   const title=labels[i]+' / '+labels[6-i]
   const desc=i===3?tr('mid'):i%4===1?laneNames[1]:laneNames[i%4]+' / '+laneNames[2-i%4]
   return `<div class="duelCell" title="${title}"><span>${desc}</span><strong>${pct}% <b>${100-pct}%</b></strong><div class="zoneBar" style="--ratio:${pct}%"></div><small>${a.toFixed(1)} · ${b.toFixed(1)}</small></div>`
 }
 return `<div class="zonePanel reportPanel"><h4>${tr('duel16')}</h4>${fieldHeader(sides)}
 <div class="duelKeys"><span><b>${tr('def')}</b> / <b>${tr('atk')}</b></span><span><b>${tr('atk')}</b> / <b>${tr('def')}</b></span></div>
 <div class="duelPitch">${groundLines()}${[0,1,2,3,4,5,6].map(duel).join('')}</div>
 <h4>${tr('lineTotals')}</h4>
 ${groups.map(([label,ids])=>comparisonBar(label,...stats.map(s=>ids?ids.reduce((n,i)=>n+s.z[i],0):s.total))).join('')}
 ${[6,5,4,2,1,0].map(i=>comparisonBar(labels[i],stats[0].z[i],stats[1].z[i])).join('')}</div>`
}
function attendanceFor(game){
 const capacity=game.capacity||48000
 return {capacity,crowd:game.crowd??Math.round(capacity*(.74+randomFor(game.started)(2601)/10000))}
}
function reportAside(game,view){
 const counts=matchCounts(view.log)
 const counters=matchCounts(view.log.filter(e=>e.counter))
 const counterRow=counters.some(c=>c.shots)?`<div class="metric"><b>${counters[0].shots} (${counters[0].goals})</b>↳ ${tr('counter34')}<b>${counters[1].shots} (${counters[1].goals})</b></div>`:''
 const head=`<div class="countKeys">${view.sides.map((s,i)=>`<span>${fixtureBadge20(s)} ${s.name}</span>`).join('')}</div>`
 const metric=(label,fn)=>`<div class="metric"><b>${fn(counts[0])}</b>${label}<b>${fn(counts[1])}</b></div>`
 const {capacity,crowd}=attendanceFor(game)
 const fill=100*crowd/capacity
 const stadium=game.stadium?esc(game.stadium):clubName('stadium')
 return card(tr('chanceSplit'),head+metric(tr('chances7')+' ('+tr('goals')+')',c=>c.shots+' ('+c.goals+')')+counterRow+[2,1,0,3,4].map(i=>metric(i===4?tr(skillKeys[6]):terms('laneNames')[i],c=>(c.lanes[i]||0)+' ('+c.scored[i]+')')).join(''),12)
 +card(tr('eventStats'),head+metric(tr('goals'),c=>c.goals)+metric(tr('keeperSaves'),c=>c.saves)+metric(tr('injuries'),c=>c.injuries)+metric(cardLabel27('yellow27'),c=>c.yellow)+metric(cardLabel27('red27'),c=>c.red),15)
 +card(tr('attendance'),`<div class="attendance"><strong>${stadium}</strong><div><b>${money(crowd)}</b> / ${money(capacity)}</div><div class="zoneBar" style="--ratio:${fill}%"></div><small>${tr('occupancy')} <b>${fill.toFixed(1)}%</b></small></div>`,16)
}
let selectedReport=0
function demoArchive(){
 const list=JSON.parse(localStorage.getItem('reports17:'+data.user)||'[]')
 const game=currentDemo()
 if(game&&finished47(game))list.unshift(game)
 return list.filter(g=>finished47(g)).sort((a,b)=>b.started-a.started)
}
function archivedReport(){
 if(page!==15)return null
 const list=demoArchive()
 const game=list.find(g=>g.started===selectedReport)||list[0]
 if(!game)return null
 return {game,view:MatchEngine.atMinute(game.sides,game.events,game.events.at(-1).minute),minute:90}
}
function archiveSummary(){
 const report=archivedReport()
 if(!report)return ''
 const {game,view}=report
 const options=demoArchive().map(g=>{
   const time=new Date(g.started).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
   return option16(g.started,g.sides.map(s=>s.name).join(' – ')+' · '+time+' · '+g.events.at(-1).score.join(' : '),game.started)
 }).join('')
 return `<article class="archivedGame" data-latest="${demoArchive()[0].started}"><div class="tools"><b>${tr('pastDemos')}</b><select onchange="selectedReport=Number(this.value);render()">${options}</select></div>${button440('archivedReport()')}${liveScore16(view,90)}${sharedPitch(view.sides,view.stats,'past')}${changes20(view)}${lineReport(view.sides,view)}<div class="log16">${view.log.map(e=>event27(e,view.sides)).join('')}</div></article>`
}
