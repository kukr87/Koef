Object.assign(dictionary,Object.fromEntries(`soon20|Скоро будет матч|Match coming soon|Match à venir|Próximo partido|Bald geht’s los|Partida em breve
watch20|Смотреть демо-матч|Watch demo match|Voir la démo|Ver partido de prueba|Testspiel ansehen|Ver demonstração
injury384|Травма|Injury|Blessure|Lesión|Verletzung|Lesão
off384|Ушёл с поля|Off|Sortie|Sale|Ausgewechselt|Saiu
on384|Вышел на поле|On|Entrée|Entra|Eingewechselt|Entrou
subs20|Замены|Substitutions|Remplacements|Cambios|Wechsel|Substituições
finish20|Закончили матч|Finished on the pitch|Sur le terrain à la fin|Terminaron el partido|Bei Abpfiff auf dem Feld|Terminaram em campo
pitch20|На поле|On the pitch|Sur le terrain|En el campo|Auf dem Platz|Em campo
select20|Выбрать матч|Select match|Choisir le match|Elegir partido|Spiel wählen|Escolher partida`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]})))
function antenna158(){
 return '<svg class="antenna158" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5a9.5 9.5 0 0 0 0 13M19 2.5a9.5 9.5 0 0 1 0 13M8 5.5a5.3 5.3 0 0 0 0 7M16 5.5a5.3 5.3 0 0 1 0 7M8 21.5 12 10l4 11.5M9.5 18h5"/><circle cx="12" cy="9" r="1.65" fill="currentColor"/></svg>'
}
function playIcon20(item,on){
 const title=tr(on?'unwatch34':'watch34')
 return `<button class="watch20 ${on?'active34':''}" data-item="${esc(JSON.stringify(item))}" onclick="toggle34(this)" aria-pressed="${on}" aria-label="${title}" title="${title}">${antenna158()}</button>`
}
function matchPicker20(){
 if(playback440)return controls440()
 const active=currentDemo()
 return `<div class="pick20">${icon(7)}<stadium-sound></stadium-sound><button class="action18" onclick="launchDemo()">▶ ${tr('demoGame')}${active&&!active.key&&!finished47(active)?' · LIVE':''}</button></div>`
}
function waiting20(game=currentDemo()){
 if(game&&finished47(game)){
  const minute=fullTime47(game)
  const view=MatchEngine.atMinute(game.sides,game.events,minute)
  return `<article id="demo16" data-minute="null">${matchPicker20()}${game.replaying?'':button440('{game:currentDemo()}')}${liveScore16(view,minute)}${sharedPitch(view.sides,view.stats,'final')}${changes20(view)}<h3>${tr('comparison7')}</h3>${timeline48(game,view,minute)}</article>`
 }
 return `<article id="demo16" data-minute="null"><div class="waiting20">${icon(13)}<strong>${tr('soon20')}</strong><small>${tr('nextRound')} · ${matchDate(Math.min(30,currentRound26()+1))} · 14:00</small></div>${matchPicker20()}</article>`
}
function fixtureBadge20(s){
 if(s.bot||s.id>15)return botMark48()
 const i=teams.indexOf(s.name)
 return i>=0?badge(i):badge(1).replace('>'+teams[1][0]+'</text>','>'+esc(s.name[0])+'</text>')
}
const hosts20=[
 ['Oliver Hayes',[1,2,1,0,2,1,0,1,0,0,0]],
 ['Hugo Morel',[5,1,3,1,1,1,1,0,1,0,3]],
 ['Leo Ramos',[3,0,2,2,2,1,1,2,0,0,2]],
 ['Marcus Cole',[4,2,4,0,1,1,0,1,1,0,1]],
 ['David Ward',[0,4,0,1,0,1,3,0,0,0,4]]
]
// Keep the outcome off the scoreboard until the commentator reaches the shot.
const reveal22=typeof Justice==='undefined'?3600:Justice.reveal
function revealDelay45(game,last){
 if(last.type==='injury')return Justice.injuryLead
 if(last.type==='coachCard')return 2900
 if(last.type==='shot')return Justice.shotResultTime(last)+1500
 return Justice.reviewTime(last)+(last.type==='card'?1500:0)
}
function pending20(game,minute){
 const last=game.events.filter(e=>e.minute<=minute).at(-1)
 if(!last||last.minute!==minute)return false
 const hold=revealDelay45(game,last)
 return hold>0&&gameNow293()-game.started-time32(game,minute)<hold
}
function speech20(game,view,quiet,pre=null){
 const last=view.log.at(-1)
 const [,look]=hosts20[game.host??0]
 let elapsed=pre?pre.elapsed:gameNow293()-game.started-time32(game,last.minute)-(game.key&&!game.replaying&&last.minute===0?entranceMs41:0)
 const studio=voice16(reaction74(game,view.log),look)
 if(last.type==='injury'){
   elapsed-=Justice.injuryLead
   if(elapsed<0)return `<div class="broadcaster">${studio}<div><p class="words20">…</p></div></div>`
 }
 if(last.decision&&!quiet)return speech32(last,view.sides,elapsed,studio)
 const preface=terms('weather26')[game.weather??0]+', '+game.temp+' °C. '+tr('welcome26')+' '+game.sides.map(t=>t.name+' ('+t.formation+', '+terms('styles')[t.tactic]+')').join(' — ')+'.'
 const crew=pre?.index===-1?assignment31(game):null
 const officials=crew?' '+tr('main27')+' — '+ref31(crew,crew.index,0).name+'. '+tr('assist27')+' — '+[1,2].map(role=>ref31(crew,crew.index,role).name).join(', ')+'.':''
 const shot=last.type==='shot'
 const [intro,outcome,flag]=shot?shotText24(last,view.sides[last.side]):[pre?pre.words||(crew?officials:preface):call16(last,view.sides),'','']
 const type=(s,start,speed)=>[...s].map((char,i)=>`<span class="typed22" style="animation-delay:${Math.round(start+i*speed-elapsed)}ms">${esc(char)}</span>`).join('')
 const step=last.type==='coachCard'?Math.min(32,2700/intro.length):shot?1150/intro.length:pre?Math.min(58,((pre.words?lineMs41:pre.index===-2?flightMs248:welcomeMs41)-500)/intro.length):32
 const decision=reveal22+1500
 const text=type(intro,0,step)+(elapsed>=reveal22?type(outcome,reveal22,Math.min(26,1300/outcome.length))+type(flag,decision,26):'')
 const speechEnd=!shot||elapsed<reveal22?intro.length*step:elapsed<decision?reveal22+Math.min(1300,outcome.length*26):decision+flag.length*26
 const delay=speechEnd-elapsed
 const speaking=!quiet&&delay>0
 return `<div class="broadcaster ${speaking?'speaker22':''}" style="--cycles:${Math.max(0,delay)/240}">${studio}<div><p class="words20">${quiet?'':(shot?attack421(last,view.sides,elapsed>=reveal22).svg:'')+text}</p></div></div>`
}
function substitutions75(sides,log){
 const changes=log.filter(e=>e.type==='sub'||e.type==='injury')
 if(!changes.length)return ''
 // Use the pitch order, including fixtures where the viewer manages the away side.
 const halves=sides.map((team,side)=>{
  const rows=changes.filter(e=>e.side===side).reverse().map((e,index)=>{
   const hurt=e.type==='injury'
   const recovery=e.recoveryHours?hours21(e.recoveryHours):e.weeks?e.weeks+' '+tr('week'):''
   const player=(p,on)=>{
    if(!p)return ''
    const label=tr(on?'on384':'off384')
    return `<div class="change384 ${on?'in384':'out384'}" title="${label} · ${esc(p.name)}">
     <b aria-label="${label}">${on?'↑':'↓'}</b>${miniPlayer(p,'switch384-'+side+'-'+index+'-'+Number(on)+'-')}
     <span>${p.num}</span><strong>${esc(p.name)}</strong></div>`
   }
   return `<div class="sub75${hurt?' hurt384':''}">
    <time>${clockLabel47(e.minute)}′</time>
    <div>${player(team.players[e.out],false)}${player(team.players[e.id],true)}
     ${hurt?`<small>✚ ${tr('injury384')}${recovery?' · '+tr('return21')+' '+recovery:''}</small>`:''}</div></div>`
  }).join('')
  return `<div data-side="${side}"><h4>${esc(team.name)}</h4>${rows||'<div class="noSub75">—</div>'}</div>`
 })
 return `<section class="subs75" aria-label="${tr('subs20')} · ${tr('injury384')}">${halves.join('')}</section>`
}
function changes20(view,end=false){
 const changes=view.log.filter(e=>e.type==='sub'||e.type==='injury')
 const rows=changes.map(e=>{
   const s=view.sides[e.side]
   const player=(id,mark)=>`<span role="button" tabindex="0" data-live343="final" data-team="${e.side}" data-player="${id}">${miniPlayer(s.players[id],'change'+e.minute+mark)}${s.players[id].name}</span>`
   const recovery=e.recoveryHours?`<small class="medical21">${tr('return21')} · ${hours21(e.recoveryHours)}</small>`:''
   return `<div class="change20"><b>${e.minute}′</b>${fixtureBadge20(s)}${player(e.out,'off')}<strong>→</strong>${player(e.id,'on')}</div>${recovery}`
 }).join('')
 return `<div class="changes20">${rows?'<h2>'+icon(3)+tr('subs20')+'</h2>'+rows:''}
 ${end?`<h2>${icon(11)}${tr('finish20')}</h2><div class="end20">${view.sides.map(s=>`<div><strong>${s.name}</strong>${s.lineup.filter(id=>!s.dismissed?.includes(id)).map(id=>`<span>${miniPlayer(s.players[id],'last')}${s.players[id].name}</span>`).join('')}</div>`).join('')}</div>`:''}</div>`
}
function liveArchive20(){
 const list=JSON.parse(localStorage.getItem('reports17:'+data.user)||'[]')
 return list
}
function saveGames20(previous){
 const list=liveArchive20().filter(g=>g.started!==game16.started&&g.started!==previous?.started)
 if(previous&&previous.started!==game16.started)list.unshift(previous)
 const running=list.filter(g=>!finished47(g))
 const past=list.filter(g=>finished47(g)).slice(0,10)
 localStorage.setItem('reports17:'+data.user,JSON.stringify([...running,...past]))
 localStorage.setItem('demo16:'+data.user,JSON.stringify(game16))
}
function attachWorkload24(sides,started,previous){
 // Keep a compact week of playing time even after a full report is evicted.
 const key='minutes24:'+data.user
 const cutoff=started-7*dayMS
 const history=JSON.parse(localStorage.getItem(key)||'{}')
 for(const at in history)if(+at<=cutoff)delete history[at]
 for(const game of [previous,...liveArchive20()]){
   if(!game||game.started<=cutoff||game.started>=started)continue
   const until=Math.min(90,minute16(game))
   history[game.started]=game.sides.map((s,i)=>({name:s.name,minutes:MatchEngine.playedMinutes(game,i,until)}))
 }
 for(const side of sides){
   side.weekMinutes={}
   for(const pair of Object.values(history)){
     const entry=pair.find(t=>t.name===side.name)
     if(entry)for(const [id,min] of Object.entries(entry.minutes))side.weekMinutes[id]=(side.weekMinutes[id]||0)+min
   }
 }
 localStorage.setItem(key,JSON.stringify(history))
}
function launchDemo(index=0,scheduled=null){
 if(scheduled&&(scheduled.at>Date.now()+clockDelta22||scheduled.at+7200000<=Date.now()+clockDelta22))return
 const previous=currentDemo()
 const pair=scheduled?.pair||[{id:0,name:teams[0]},{id:1,name:teams[1]}]
 if(!pair)return
 let game=[previous,...liveArchive20()].find(g=>g&&(scheduled?g.key===scheduled.key:!g.key&&(g.index??0)===index)&&!finished47(g))
 if(!game){
   let sides=pair.map(c=>({...((c.id===0)?mySheet(scheduled?.cup??index>=8,scheduled?.fixture,scheduled?.at??gameNow293(),!scheduled):rivalSheet(c.id??(128+c.seed))),name:c.name}))
   if(sides.some(s=>s.lineup.some(id=>!id)))return alert(t(11)+' < 11')
   const started=scheduled?.at??gameNow293()+entranceMs41,capacity=pair[0].id===0?data.office.capacity:10000+(index%9)*1500
   const live=scheduled&&(pair.some(c=>c.id===0)?data.coach.live:data.schedule.streams?.[scheduled.key])
   if(live){
     const mine=pair.find(c=>c.id===0)||pair[0],other=pair.find(c=>c!==mine)
     sides=structuredClone(live.sides)
     sides[0].name=mine.name
     sides[1].name=other.name
     const rival=rivalSheet(1)
     for(const s of sides)if(s.bot)Object.values(s.players).forEach((p,i)=>p.name=Object.values(rival.players)[i].name)
   }
   const weather=live?.weather??MatchEngine.weatherAt(started,pair[0].id)
   const temp=MatchEngine.setWeather(sides,started,weather)
   sides[1].awayKit=true
   const own=sides.find(t=>t.name===teams[0])
   if(own){
     const round=scheduled?.fixture?.match(/^league-\d+-(\d+)$/)
     own.awayKit=round?leagueData(8).rounds[Number(round[1])-1]?.some(g=>g.away===0):pair[1].id===0
     sides.find(t=>t!==own).awayKit=!own.awayKit
   }
   if(scheduled?.fixture?.match(/^cup-\d+-1$/))sides[0].neutral=true
   if(!scheduled)attachWorkload24(sides,started,previous)
   const host=((previous?.host??Math.floor(Math.random()*hosts20.length))+1+randomFor(started)(hosts20.length-1))%hosts20.length
   if(previous)results31(assignment31(previous),previous)
   const crew=live?.crew||(scheduled?Officials.assignment('GB',1,8,started>>>0):assign31())
   game={ownSide343:live?(pair.some(c=>c.id===0)?0:-1):pair.findIndex(c=>c.id===0),fixture:scheduled?.fixture,key:scheduled?.key,crew,owner:data.user,index,host,weather,temp,started,sides,events:live?.events||MatchEngine.simulate(sides,scheduled?started+7200000+(scheduled.cup?0:data.schedule.group||0):started,crew,{cup:!!scheduled?.cup}),capacity,stadium:pair[0].id===0?data.club.stadium||'Northbridge Arena':pair[0].name+' Arena',crowd:attendanceFor({started,capacity}).crowd}
   if(live?.venue){
     const {capacity,crowd,stadium}=live.venue
     Object.assign(game,{venue:live.venue,capacity,crowd,stadium})
   }
 }
 selectedReport=0
 game16=game
 saveGames20(previous)
 if(!game.key&&!game.publicId)registerDemo37(game)
 liveTab16=0;liveTeam16=0
 go(7,22)
}
