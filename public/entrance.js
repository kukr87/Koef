// Use the broadcast clock so reopening a match resumes the current line.
const flightMs248=10000, welcomeMs41=4000, lineMs41=4000, entranceMs41=flightMs248+welcomeMs41+10*lineMs41
function entrance41(game,now=gameNow293()){
 const whistle=game.started+(game.key&&!game.replaying?entranceMs41:0)
 const remaining=whistle-now
 if(remaining<=0)return null
 const index=10-Math.ceil(remaining/lineMs41)
 if(index<0){
   const elapsed=Math.max(0,entranceMs41-remaining)
   return elapsed<flightMs248?{index:-2,elapsed}:{index:-1,elapsed:elapsed-flightMs248}
 }
 const side=game.sides[Math.floor(index/5)],line=index%5
 const elapsed=(10-index)*lineMs41-remaining
 if(line===4){
   const coach=headCoach45(side.name)
   return {index,side,coach,elapsed,words:side.name+'. '+tr('head45')+' — '+coach.name+'.'}
 }
 const players=MatchEngine.layout(side.formation,side.zones).flatMap((slot,i)=>slot.line===line?[side.players[side.lineup[i]]]:[])
 if(!players.length){
   const label=tr('formationName')
   return {index,side,line,label,players,elapsed,words:side.name+'. '+label+' — '+side.formation+'.'}
 }
 const label=tr(['gk','def','mid','atk'][line])
 return {index,side,line,label,players,elapsed,
   words:side.name+'. '+label+' — '+players.map(p=>p.name).join(', ')+'.'}
}
function shirt45(side,line){
 const club=teams.indexOf(side.name)
 const away=side.awayKit
 const own=club===0&&data.club.premium&&data.club.colors
 const color=line===0?'#07866c':own?own[away?2:0]:away?side.awayColor||'#f6f9ff':side.homeColor||'#135fee'
 const office=data.office
 const tier=side.tier??(club<0?nationalSeeds().find(c=>c.name===side.name)?.tier:null)??office.sponsor.division
 const sponsor=club===0?office.sponsor.brand:side.sponsor?.brand||Sponsors315.partner(side.country||office.country,tier,side.owner||side.name)
 return {club,color,sponsor,initial:side.name[0],pattern:club===0&&line!==0?data.club.patterns?.[away?1:0]:0}
}
function playerCard45(p,kit,slot,side){
   const parts=p.name.trim().split(' '),surname=parts.pop()
   return `<div class="star41">
     ${matchPortrait280(p,side,kit,slot)}
     <div class="name41"><small>${esc(parts.join(' '))}</small><strong>${esc(surname)}</strong></div>
     <b>${p.num}</b></div>`
 }
function coachPortrait78(side,coach,mini=false,slot='head45'){
 return side.bot?robot48(mini,null,coach.look):portrait(coach.id,0,mini,coach.look,slot,null,{headCoach:true})
}
function lineCards41({side,line,index,label,players,coach}){
 if(coach){
   const face=coachPortrait78(side,coach)
   const card=`<div class="star41 official44">${face}<div class="name41"><small>${terms('temperaments')[side.coachTemper??MatchEngine.coachTemper(side.name)]}</small><strong>${esc(coach.name)}</strong></div></div>`
   return presentation44(index,kitColor(teams.indexOf(side.name))||kitColor(1),fixtureBadge20(side)+' '+esc(side.name),tr('head45'),card)
 }
 const kit=shirt45(side,line)
 const cards=players.map((p,i)=>playerCard45(p,kit,'intro'+index+'-'+i,side)).join('')||`<strong style="font-size:36px">${esc(side.formation)}</strong>`
 return presentation44(index,kit.color,fixtureBadge20(side)+' '+esc(side.name),label,cards)
}
function presentation44(index,color,title,label,cards){
 return `<section class="stage41" style="--shirt:${color}">
   <header>${title} <span>${label}</span></header>
   <div class="row41">${cards}</div>
   <footer>${Array.from({length:12},(_,i)=>`<i class="${i<=index+2?'done':''}"></i>`).join('')}</footer>
 </section>`
}
function refereeCards44(game){
 const c=assignment31(game)
 const cards=[1,0,2].map(role=>{
   const {face,r}=officialPortrait44(c,role,'intro')
   return `<div class="star41 official44">${face}<div class="name41"><small>${tr(role?'assist27':'main27')}</small><strong>${esc(r.name)}</strong></div></div>`
 }).join('')
 return presentation44(-1,'#aa791f',nationFlag(c.country)+' '+nationName(c.country),tr('refs34'),cards)
}
function entranceKit41(kit,skin){
 const {color,club,initial,sponsor}=kit, ink=kitInk(color)
 const crest=kit.bot?`<g transform="scale(.62)">${botKick48}</g>`:club>=0?shieldArt(club):shieldArt(1).replace('>'+teams[1][0]+'</text>','>'+esc(initial)+'</text>')
 return `<g stroke="#191426" stroke-width="2" stroke-linejoin="round">
 ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
   <path fill="${skin}" d="M77 236L71 265 40 281 54 311Q110 294 111 273L113 235Z"/>
 ${kit.bot?`<g fill="${skin}"><path d="M79 257L109 249 106 270 87 288 68 290 73 272Z"/><circle cx="93" cy="268" r="13" fill="#28394b"/><circle cx="93" cy="268" r="8"/><circle cx="93" cy="268" r="3" fill="#65f4ff"/><path d="M75 277L87 294M81 274L93 291M69 281L81 298" stroke="#192a3f" stroke-width="3"/></g>`:`   <path fill="#562123" opacity=".24" stroke="none" d="M73 261L108 252 82 274 61 286Z"/>`}
   <path fill="${color}" d="M58 156Q106 155 112 198L119 249 76 260 59 213Z"/>
   <path fill="${ink}" stroke="none" d="M75 248L117 237 118 243 76 254Z"/>
 </g>`).join('')}
 <path fill="${color}" d="M-30 139L-80 157Q-66 224-71 258L-75 350H75L71 258Q66 224 80 157L30 139Z"/>
 ${stripes46(kit.pattern,color,'M-30 139L-80 157Q-66 224-71 258L-75 350H75L71 258Q66 224 80 157L30 139Z')}
 <path fill="#061326" opacity=".3" stroke="none" d="M-80 160L-48 290 -65 276 -43 327 -74 344 -70 250Z M79 161L70 248 74 344 42 323 60 290 34 301 62 268Z"/>
 <path fill="${skin}" d="M-27 105L-31 145Q0 195 31 145L27 105"/>
 ${kit.bot?`<g stroke="#142435" fill="none"><path stroke-width="6" d="M-24 113V146M24 113V146M-15 119V151M15 119V151"/><path d="M-13 137H13M-13 143H13M-13 149H13M-9 155H9"/><path stroke="#89f7ff" d="M-23 124V141M23 124V141"/></g>`:` <path fill="#4c1926" opacity=".5" stroke="none" d="M-27 118L-29 143 10 157 29 134 26 113Z"/>`}
 <path fill="${ink}" d="M-30 140L0 164 30 140 40 145Q25 169 0 177Q-25 169-40 145Z"/>
 ${kit.staff?kit.ref?'<path fill="#252832" d="M-54 199H-17V224L-36 229 -54 224ZM15 199H52V224H15Z"/><path fill="white" d="M20 202H47V219H20Z"/><text x="0" y="256" text-anchor="middle" fill="#141e2e" stroke="none" font-family="Arial" font-weight="900" font-size="29">Referee</text>':'<path fill="#f5f7ff" d="M-29 144L0 165 29 144 0 262Z"/><path fill="#b03446" d="M-9 166H9L4 181 11 222 0 260 -11 222 -4 181Z"/><path fill="#405379" d="M-30 137L-58 178 -38 190 -52 199 0 269ZM30 137L58 178 38 190 52 199 0 269Z"/>':`<g transform="translate(22 179) scale(.43)">${crest}</g>
 ${shirtNumber115(kit.num,color)}
 ${kit.bot?'':sponsorMark(0,256,132,ink,sponsor)}`}
 </g>`
}

// Season totals before kickoff. Live events are counted from the visible log,
// never by incrementing a stored number on redraw.
const seasonTally45=new WeakMap()
function priorGoals45(game,side,p){
 const club=teams.indexOf(side.name)
 if(club===0){
   const season=data.schedule.number
   return fixtures(p,season).filter(g=>g.season===season&&g.fixture!==game.key)
     .reduce((sum,g)=>sum+g.scored,0)
 }
 if(!seasonTally45.has(game))seasonTally45.set(game,new Map())
 const cache=seasonTally45.get(game)
 if(!cache.has(side.name)){
   const tally=club>0?leagueGoals45(club,leagueData(8),game.originalStart??game.started).tally:{}
   const seeds=nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0}))
   for(const [i,round] of cupRounds29(seeds,false).entries()){
     const at=data.schedule.tuesdays[6+i].at
     if(at>=(game.originalStart??game.started))break
     const g=round.find(m=>m.score&&(m.a.name===side.name||m.b.name===side.name))
     if(!g)continue
     const team=Number(g.b.name===side.name)
     const match=neutralGame34(g.a.id??128+g.a.seed,g.b.id??128+g.b.seed,at)
     for(const [s,id] of match.goals)if(team===s)tally[id]=(tally[id]||0)+1
   }
   cache.set(side.name,tally)
 }
 return cache.get(side.name)[p.id]||0
}
function moment45(game,log,now=gameNow293()){
 for(let i=log.length-1;i>=0;i--){
   const e=log[i]
   if(!(e.type==='injury'||e.type==='coachCard'||e.type==='shot'&&e.goal&&!e.offside||e.type==='card'&&(e.yellow||e.dismissed)))continue
   const elapsed=now-game.started-time32(game,e.minute)-revealDelay45(game,e)-(e.goal?GoalReplay.duration:0)
   if(elapsed<0)continue
   if(elapsed>=3200)return null
   const goals=log.slice(0,i+1).filter(g=>g.type==='shot'&&g.goal&&!g.offside&&g.side===e.side&&g.id===e.id).length
   return {e,elapsed,goals}
 }
 return null
}
function flip46(total){
 const half=(n,part)=>`<span class="${part}"><b>${n}</b></span>`
 return `<div class="count45"><div class="flip46" aria-label="${total}">
   ${half(total,'top46')}${half(total-1,'bottom46')}
   ${half(total-1,'top46 falling46')}${half(total,'bottom46 landing46')}
 </div><small>${tr('goals')} · ${tr('current')}</small></div>`
}
function warning46(second){
 return `<div class="caution45${second?' second46':''}">
   <div><i></i><strong>${second?terms('book27')[2].split(/[.!]/)[0]:tr('yellow32')}</strong></div>
   ${second?'<div class="red46"><i></i><strong>'+tr('red46')+'</strong></div>':''}
 </div>`
}
function highlight45(game,log){
 const moment=moment45(game,log)
 if(!moment)return ''
 const {e,elapsed,goals}=moment,side=game.sides[e.side],id=e.type==='injury'?e.out:e.id,player=side.players[id]
 const kit=shirt45(side,side.lineup[0]===id?0:1)
 if(e.type==='injury'){
  return `<div class="moment45" style="--shirt:${kit.color};--offset:-${elapsed}ms">
   ${playerCard45(player,kit,'event45',side)}
   <div class="caption45"><div>${fixtureBadge20(side)} ${esc(side.name)} · ${clockLabel47(e.minute)}′</div>
    <strong class="injury74">${terms('whistles')[5]}</strong>
    <div class="weeks74"><svg viewBox="0 0 84 84" aria-hidden="true"><g transform="rotate(-45 42 42)">
     <rect x="1" y="26" width="82" height="32" rx="14" fill="#ffca91"/>
     <rect x="28" y="28" width="28" height="28" rx="5" fill="#fff1df"/>
     <path stroke="#d04936" stroke-width="5" d="M42 33v18M33 42h18"/>
     <path stroke="#af6648" stroke-linecap="round" stroke-width="4" d="M12 38h0m8 0h0m-8 8h0m8 0h0M64 38h0m8 0h0m-8 8h0m8 0h0"/></g></svg>
     <b>${e.recoveryHours?hours21(e.recoveryHours):e.weeks+' '+tr('week')}</b></div></div></div>`
 }
 if(e.type==='coachCard'){
   const head=headCoach45(side.name)
   return `<div class="moment45" style="--shirt:${kit.color};--offset:-${elapsed}ms">
    <div class="star41 official44">${coachPortrait78(side,head)}<div class="name41"><small>${tr('head45')}</small><strong>${esc(head.name)}</strong></div></div>
    <div class="caption45"><div>${fixtureBadge20(side)} ${esc(side.name)} · ${clockLabel47(e.minute)}′</div>${warning46(e.second)}${e.second?'<b>'+tr('loss61')+'</b>':''}</div></div>`
 }
 const total=e.goal?priorGoals45(game,side,player)+goals:0
 const effect=e.goal?`<strong class="shout45">${tr('goal45')}</strong>${flip46(total)}`:e.yellow?warning46(e.second):`<div class="caution45"><div class="red46"><i></i><strong>${tr('red46')}</strong></div></div>`
 return `<div class="moment45" style="--shirt:${kit.color};--offset:-${elapsed}ms">
   ${playerCard45(player,kit,'event45',side)}
   <div class="caption45"><div>${fixtureBadge20(side)} ${esc(side.name)} · ${clockLabel47(e.minute)}′</div>${effect}</div>
 </div>`
}

dictionary.added47=['Судья добавляет','Added time','Temps additionnel','Tiempo añadido','Nachspielzeit','Tempo adicional']
dictionary.worst47=['Худший игрок матча','Lowest rated player','Note la plus basse','Peor jugador','Schwächster Spieler','Pior jogador']
dictionary.best47=['Лучший игрок матча','Player of the match','Joueur du match','Jugador del partido','Spieler des Spiels','Melhor jogador']
function weather47(game){
 const weather=game.weather??0
 const sun='<circle cx="40" cy="40" r="18" fill="currentColor"/>'+Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 40 40)" d="M40 6V14"/>`).join('')
 const cloud='<path fill="currentColor" d="M19 53a13 13 0 0 1-1-26 21 21 0 0 1 41 4 11 11 0 0 1 1 22Z"/>'
 const frost='<path d="M40 7V73M11 23L69 57M11 57L69 23M27 13L40 25 53 13M27 67L40 55 53 67M12 38L25 32 22 17M68 42L55 48 58 63M22 63L25 48 12 42M58 17L55 32 68 38"/>'
 const symbol=[sun,cloud+'<path d="M25 61l-4 9m19-9-4 9m19-9-4 9"/>',cloud,sun+'<path d="M60 60q8-8 0-15t0-15M70 60q8-8 0-15t0-15"/>',frost,cloud+'<path d="M21 62v4M40 65v4M58 61v4"/>','<path d="M14 22H52M25 34H68M9 46H55M20 58H64"/>'][weather]
 const teams=game.sides.map(s=>`<div>${fixtureBadge20(s)}<b>${esc(s.name)}</b><small>${s.formation} · ${terms('styles')[s.tactic]}</small></div>`).join('')
 return `<section class="stage41 weather47 sky${weather}"><header>${esc(game.stadium)}</header>
 <div class="row41">${teams}<div class="sky47"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">${symbol}</svg><b>${game.temp} °C</b><small>${terms('weather26')[weather]}</small></div></div></section>`
}
function podium47(view){
 const ratings=view.sides.flatMap((side,i)=>{
   const stats=view.stats[i]
   const active=side.lineup.map((id,j)=>({id,stars:stats.stars[j]})).filter(r=>!side.dismissed?.includes(r.id))
   return [...active,...(stats.departed||[])].filter(r=>side.players[r.id]&&Number.isFinite(r.stars))
    .map(r=>({...r,side,player:side.players[r.id]}))
 }).sort((a,b)=>a.stars-b.stars)
 return [ratings[0],ratings.at(-1)]
}
function awards47(view,elapsed=2000){
 const cards=podium47(view).map(({side,player,stars,id},i)=>{
   const kit=shirt45(side,side.lineup[0]===id?0:1)
   return `<div class="award47" style="--shirt:${kit.color};--wait:${(i?3800:1450)-elapsed}ms">
   <strong>${tr(i?'best47':'worst47')}</strong>
   ${playerCard45(player,kit,'award'+i,side)}
   <div>${fixtureBadge20(side)} ${esc(side.name)} <b>★ ${stars.toFixed(1)}</b></div></div>`
 }).join('')
 return `<section class="stage41 results47"><header>${tr('complete')}</header><div class="row41">${cards}</div></section>`
}
