Object.assign(dictionary,Object.fromEntries(`soon20|Скоро будет матч|Match coming soon|Match à venir|Próximo partido|Bald geht’s los|Partida em breve
watch20|Смотреть демо-матч|Watch demo match|Voir la démo|Ver partido de prueba|Testspiel ansehen|Ver demonstração
subs20|Замены|Substitutions|Remplacements|Cambios|Wechsel|Substituições
finish20|Закончили матч|Finished on the pitch|Sur le terrain à la fin|Terminaron el partido|Bei Abpfiff auf dem Feld|Terminaram em campo
pitch20|На поле|On the pitch|Sur le terrain|En el campo|Auf dem Platz|Em campo
select20|Выбрать матч|Select match|Choisir le match|Elegir partido|Spiel wählen|Escolher partida`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]})))
function playIcon20(item,on){
 const title=tr(on?'unwatch34':'watch34')
 return `<button class="watch20 ${on?'active34':''}" data-item="${esc(JSON.stringify(item))}" onclick="toggle34(this)" aria-pressed="${on}" aria-label="${title}" title="${title}"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="14" rx="4"/><path d="M8 21H16M12 18V21"/><path fill="currentColor" stroke="none" d="M10 7L16 11L10 15Z"/></svg></button>`
}
function matchPicker20(){
 const active=currentDemo()
 return `<div class="pick20">${icon(7)}<button class="action18" onclick="launchDemo()">▶ ${tr('demoGame')}${active&&!active.key&&minute16(active)<90?' · LIVE':''}</button></div>`
}
function waiting20(){
 return `<article id="demo16" data-minute="null"><div class="waiting20">${icon(13)}<strong>${tr('soon20')}</strong><small>${tr('nextRound')} · ${matchDate(Math.min(30,currentRound26()+1))} · 14:00</small></div>${matchPicker20()}</article>`
}
function fixtureBadge20(s){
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
const reveal22=3150
function pending20(game,minute){
 const last=game.events.filter(e=>e.minute<=minute).at(-1)
 if(!last||last.minute!==minute)return false
 const hold=Justice.reviewTime(last)||(last.decision&&last.type==='shot'?2450:0)||(last.type==='shot'?Math.min(reveal22,time32(game,minute+1)-time32(game,minute)-250):0)
 return hold>0&&Date.now()-game.started-time32(game,minute)<hold
}
function speech20(game,view,quiet){
 const last=view.log.at(-1)
 const [,look]=hosts20[game.host??0]
 const pre=Date.now()<game.started
 const elapsed=Date.now()-game.started-time32(game,last.minute)+(pre?9000:0)
 if(last.decision&&!quiet)return speech32(last,view.sides,elapsed,look)
 const preface=tr('welcome26')+' '+game.sides.map(t=>t.name+' ('+t.formation+', '+terms('styles')[t.tactic]+')').join(' — ')+'. '+terms('weather26')[game.weather??0]+', '+game.temp+' °C.' 
 const shot=last.type==='shot'
 const [intro,outcome,flag]=shot?shotText24(last,view.sides[last.side]):[pre?preface:call16(last,view.sides),'','']
 const type=(s,start,speed)=>[...s].map((char,i)=>`<span class="typed22" style="animation-delay:${Math.round(start+i*speed-elapsed)}ms">${esc(char)}</span>`).join('')
 const step=shot?1150/intro.length:pre?Math.min(72,8000/intro.length):32
 const decision=reveal22+1600
 const text=type(intro,0,step)+(elapsed>=reveal22?type(outcome,reveal22,26)+type(flag,decision,26):'')
 const speechEnd=!shot||elapsed<reveal22?intro.length*step:elapsed<decision?reveal22+outcome.length*26:decision+flag.length*26
 const delay=speechEnd-elapsed
 const speaking=!quiet&&delay>0
 return `<div class="broadcaster ${speaking?'speaker22':''}" style="--cycles:${Math.max(0,delay)/240}">${voice16(last.goal&&elapsed>=reveal22&&elapsed<5550,look)}<div><p class="words20">${quiet?'':text}</p></div></div>`
}
function changes20(view,end=false){
 const changes=view.log.filter(e=>e.type==='sub'||e.type==='injury')
 const rows=changes.map(e=>{
   const s=view.sides[e.side]
   const player=(id,mark)=>`<span>${miniPlayer(s.players[id],'change'+e.minute+mark)}${s.players[id].name}</span>`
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
 const running=list.filter(g=>minute16(g)<90)
 const past=list.filter(g=>minute16(g)===90).slice(0,10)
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
   const until=minute16(game)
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
 let game=[previous,...liveArchive20()].find(g=>g&&(scheduled?g.key===scheduled.key:(g.index??0)===index)&&minute16(g)<90)
 if(!game){
   let sides=pair.map(c=>({...((c.id===0)?mySheet(scheduled?.cup??index>=8,scheduled?.fixture):rivalSheet(c.id??(128+c.seed))),name:c.name}))
   if(sides.some(s=>s.lineup.some(id=>!id)))return alert(t(11)+' < 11')
   const started=scheduled?.at??Date.now()+9000,capacity=pair[0].id===0?data.office.capacity:10000+(index%9)*1500
   const live=scheduled&&pair.some(c=>c.id===0)&&data.coach.live
   if(live){
     const mine=pair.find(c=>c.id===0),other=pair.find(c=>c.id!==0)
     sides=structuredClone(live.sides)
     sides[0].name=mine.name
     sides[1].name=other.name
     const rival=rivalSheet(1)
     Object.values(sides[1].players).forEach((p,i)=>p.name=Object.values(rival.players)[i].name)
   }
   const weather=live?live.weather:scheduled?0:randomFor(started)(4),temp=[21,13,17,31][weather]+randomFor(started+1200)(5)
   sides.forEach(t=>t.weather=weather)
   if(!scheduled)attachWorkload24(sides,started,previous)
   const host=((previous?.host??Math.floor(Math.random()*hosts20.length))+1+randomFor(started)(hosts20.length-1))%hosts20.length
   if(previous)results31(assignment31(previous),previous)
   const crew=live?.crew||(scheduled?Officials.assignment('GB',1,8,started>>>0):assign31())
   game={key:scheduled?.key,crew,owner:data.user,index,host,weather,temp,started,sides,events:MatchEngine.simulate(sides,scheduled?started+7200000:started,crew),capacity,stadium:pair[0].id===0?data.club.stadium||'Northbridge Arena':pair[0].name+' Arena',crowd:attendanceFor({started,capacity}).crowd}
 }
 selectedReport=0
 game16=game
 saveGames20(previous)
 if(!game.key&&!game.publicId)registerDemo37(game)
 liveTab16=0;liveTeam16=0
 go(7,22)
}
