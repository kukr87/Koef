dictionary.match37=['Матч','Match','Match','Partido','Spiel','Partida']
dictionary.news37=['Новости','News','Actualités','Noticias','Nachrichten','Notícias']
function matchId37(key){
 const id=data.schedule.matchIds?.[key]
 return id?`<a class="open38" href="#match/${id}" data-match="${id}" aria-label="${tr("match37")}" title="${tr("match37")}">${icon(15)}</a>`:""
}
function matchFacts44(game,ref){
 const [type,,round]=game?.key?.split('-')||[]
 const kind=ref?.kind||type||'demo',stage=ref?.stage??Number(round)
 const {country,tier}=game?.crew||registry31()
 const competition={cup:t(13),friendly:tr('friendly26'),premium:t(73)}[kind]||division(tier)
 const phase=kind==='demo'?tr('demoGame'):stage?(kind==='league'?t(33)+' '+stage:roundName(stage)):''
 const id=ref?.id??(game?.key?data.schedule.matchIds[game.key]:game?.publicId)
 return card(nationFlag(country)+' '+nationName(country),
   `<div class="matchFacts44"><strong>${competition}</strong>${phase?'<span>'+phase+'</span>':''}</div>`+
   row(tr('match37'),copyId34(id))+(ref?.manager?row(t(10),nick305(ref.manager)):''),15)
}
async function registerDemo37(game){
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'demoRef',started:game.started})})
  const {id}=await res.json()
  if(!id||game!==currentDemo())return
  game.publicId=id
  localStorage.setItem('demo16:'+data.user,JSON.stringify(game))
  if(page===22)render()
 }catch(err){console.warn(err)}
}

dictionary.sample38=['Реконструкция по итоговому счёту','Reconstruction based on the final score','Reconstitution à partir du score final','Reconstrucción según el resultado final','Rekonstruktion anhand des Endstands','Reconstrução pelo resultado final']
dictionary.return38=['Назад','Back','Retour','Volver','Zurück','Voltar']
dictionary.decider38=['Решающий гол по регламенту кубка','Cup tie-break goal','But décisif en coupe','Gol de desempate de copa','Entscheidungstor im Pokal','Gol de desempate da copa']
let selected38,report38,loading38=0
function route38(hash){
 if(location.hash!=='#'+hash)history.pushState({detail38:true},'','#'+hash)
}
window.addEventListener('popstate',()=>location.reload())
function back38(fallback){
 if(history.state?.detail38)history.back()
 else go(...fallback)
}
function backButton38(s,p){
 return `<button class="return38" onclick="back38([${s},${p}])">← ${tr('return38')}</button>`
}
function openProfile38(kind,id){
 careerState354=null
 selected38={kind,id}
 page=86
 section=kind==='youth'?4:kind==='player-id'?8:3
 route38(kind+'/'+id)
 render()
 window.scrollTo(0,0)
}
function profileBody38(){
 const {kind,id}=selected38
 const prior=backButton38(section,menus[section][0])
 let html
 if(kind==='lot'){
  const lot=data.marketplace.lots.find(l=>l.id===id)
  if(lot)html=lotBody22(lot)+career(lot.player,lot.seller)
 }else if(kind==='player-id'){
  const p=data.marketplace.visitor?.players.find(p=>p.publicId===id)
  if(p)html=privateBody38(p)
 }else if(kind==='youth'){
  if(data.office.trial.includes(id)){
   const prospect=youthPlayer(id)
   html=playerCard(prospect)+`<button class="more" onclick="signYouth(${id})">${tr('sign19')}</button>`+career(prospect,'')
  }
 }
 return card(tr('player29')+prior,html||row(tr('missing29')),11)
}
function profileAside38(){
 const {kind}=selected38
 const visitor=data.marketplace.visitor
 if(visitor&&['player-id','lot'].includes(kind)){
  return card(t(11),'<div class="roster visitorRoster318">'+visitor.players.map((p,i)=>`<button onclick="${p.lot?'showLot22('+p.lot+')':'viewPrivate22('+i+')'}"><span>${p.num}</span>${portrait(p.face||p.publicId,p.num,true,null,'roster38'+p.publicId,null,{...p,visitorKit:data.office.visitor})}<div>${esc(p.name)}<small>${position(p)}</small></div><b title="${tr('total')}" aria-label="${tr('total')} ${p.total}">${p.total}</b></button>`).join('')+'</div>',11)
 }
 if(kind==='youth')return academyAside()
 return card(t(3),available18().slice(0,15).map((p,i)=>marketRow(p,true,'side38'+i)).join(''),3)+marketAside()
}
function demoList38(){
 const list=demoArchive().filter(g=>g.publicId)
 if(!list.length)return ''
 return card(tr('pastDemos'),list.map(g=>row(`<a class="open38" href="#match/${g.publicId}" data-match="${g.publicId}">${icon(15)}${stamp29(g.started)}</a> ${button440('{game:demoArchive().find(g=>g.started==='+g.started+')}')}`,g.events.at(-1).score.join(' : '))).join(''),7)
}
// Keep the watch and tactics buttons independent from the match link.
document.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 const el=event.target.closest('[data-match]')||event.target.closest('.row')?.querySelector('.open38')
 if(!el||!Number(el.dataset.match)||event.target.closest('button,input,select')&&!event.target.closest('.open38'))return
 event.preventDefault()
 event.stopPropagation()
 openMatch38(+el.dataset.match)
},true)
async function openMatch38(id){
 const request=++loading38,from=page
 try{
  const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'matchReport',id})})
  const {link,report,preview,history}=await response.json()
  if(request!==loading38||from!==page)return
  if(!link)return alert(tr('missing29'))
  report38=prepare38(link,report);report38.preview=preview;report38.history=history
  page=85;section=0
  route38('match/'+id)
  render()
  window.scrollTo(0,0)
 }catch(e){console.error(e);alert(t(65))}
}
function prepare38(ref,saved){
 const local=demoArchive().find(g=>g.publicId===ref.id||g.key&&data.schedule.matchIds[g.key]===ref.id)
 const started=ref.kickoff||ref.id*86400000
 if(local&&!saved&&!local.key){
  const view=MatchEngine.atMinute(local.sides,local.events,local.events.at(-1).minute)
  return {ref,game:{...local,report38:true},view}
 }
 if(!ref.result)return {ref}
 const score=ref.result.split(':').map(Number)
 const names=[ref.home,ref.away]
 let view,crew,initial,sample=false
 if(saved){
  view=saved.view;crew=saved.crew
  if(ref.manager&&ref.away===teams[0]){
   for(const k of ['sides','stats','attempts','score'])view[k].reverse()
   view.possession=1-view.possession
   view.timeline?.forEach(z=>z.reverse())
   view.starFrames?.forEach(z=>z.reverse())
   for(const event of view.log){
    if(event.shootout){event.shootout.score.reverse();for(const k of event.shootout.kicks)k.side=1-k.side}
    if(event.side!=null)event.side=1-event.side
    event.score?.reverse()
   }
  }
  const rival=rivalSheet(1)
  view.sides.forEach((s,i)=>Object.values(s.players).forEach((p,j)=>{
   if(!p.name)p.name=Object.values(rival.players)[j]?.name||'#'+p.num
  }))
 }else{
  const ids=names.map(name=>teams.includes(name)?teams.indexOf(name):129+nationalSeeds().findIndex(c=>c.name===name))
  const sides=initial=ids.map(i=>rivalSheet(i))
  sides[0].awayKit=false;sides[1].awayKit=true;sides[0].neutral=ref.kind==="cup"&&ref.stage===1
  MatchEngine.setWeather(sides,started,MatchEngine.weatherAt(started,ids[0]))
  crew=Officials.assignment('GB',1,8,started>>>0)
  let log=MatchEngine.simulate(sides,started+7200000+(ref.kind==="league"?data.schedule.group||0:0),crew,{noInjuries:ref.kind==="friendly",cup:ref.kind==="cup"})
  // Historical seed fixtures predate snapshots. Keep the published score authoritative.
  sample=!ref.kickoff||ids.includes(0)
  if(sample||log.at(-1).score.some((n,i)=>n!==score[i])&&ref.kind!=='cup'){
   sample=true
   log=reconstruct38(log,sides,score)
  }
  view=MatchEngine.atMinute(sides,log,log.at(-1).minute)
 }
 view.sides.forEach((s,i)=>{s.name=esc(names[i]);s.awayKit=i===1})
 const decider=ref.kind==='cup'&&view.score[0]===view.score[1]&&score[0]!==score[1]
 if(decider)view.score=score
 const game={started,crew,events:view.log,sides:initial||view.sides,report38:true,capacity:10000,stadium:ref.home+' Arena',...saved?.attendance}
 return {ref,view,game,sample,decider}
}
function reconstruct38(log,sides,target){
 const totals=[0,0]
 for(let i=0;i<2;i++){
  const shots=log.filter(e=>e.type==='shot'&&e.side===i)
  while(shots.length<target[i]){
   const e={type:'shot',side:i,id:sides[i].lineup[10],minute:2+shots.length*3+i,lane:1,variant:1}
   shots.push(e);log.push(e)
  }
  shots.sort((a,b)=>Number(!!b.goal)-Number(!!a.goal))
  shots.forEach((e,j)=>{
   if(!!e.goal!==(j<target[i])){
    e.goal=j<target[i];e.offside=false;delete e.decision
   }
  })
 }
 for(const e of log.sort((a,b)=>a.minute-b.minute)){
  if(e.goal)totals[e.side]++
  e.score=totals.slice()
 }
 return log
}
function matchPage38(){
 const {ref,view,sample,decider}=report38
 const type={league:t(12),cup:t(13),premium:t(73),friendly:tr('friendly26'),demo:tr('demoGame')}[ref.kind]
 const stage=ref.stage?(ref.kind==='league'?t(33)+' '+ref.stage:roundName(ref.stage)):''
 const title=[type,ref.season?t(30)+' '+season48(ref.season):'',stage].filter(Boolean).join(' · ')
 const time=ref.kickoff?new Date(ref.kickoff).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short',timeZone:data.schedule.zone})+' · '+data.schedule.zone:''
 const header=`<h2>${icon(15)}${title}${backButton38(0,15)}</h2><div class="stamp38">${time}${sample?'<strong>'+tr('sample38')+'</strong>':''}</div>`
 if(!view){
  const buttons=fixtureTools48(ref)
  if(ref.kickoff>Date.now()+clockDelta22&&report38.preview)return preview235(ref,report38.preview,header,buttons)
  const active=liveList34().findIndex(g=>data.schedule.matchIds[g.key]===ref.id&&g.at<=Date.now()+clockDelta22)
  const demo=currentDemo()
  const running=demo?.publicId===ref.id&&!finished47(demo)
  return `<article>${header}<div class="detail37"><div><span>${esc(ref.home||tr('waiting'))}</span><b>${buttons||"–"}</b><span>${esc(ref.away||tr('waiting'))}</span></div>${running?'<button class="more" onclick="go(7,22)">● LIVE</button>':active>=0?'<button class="more" onclick="watchNow34('+active+')">● LIVE</button>':ref.kind==='demo'?tr('demoGame'):tr('waiting')}</div></article>`
 }
 const {sides,stats,log}=view
 return `<article class="archivedGame">${header}${button440('report38')}${liveScore16(view,90)}${decider?row(tr('decider38'),ref.result):''}${sharedPitch(sides,stats,'final')}${changes20(view)}</article>${awards47(view)}`+
 card(tr('comparison7'),timeline48(report38.game,view,view.log.at(-1).minute),12)+card(tr('commentary'),log.map(e=>event27(e,sides)).join(''),15)
}
function matchAside38(){
 const {ref,view,game}=report38
 const info=matchFacts44(game,ref)
 if(!view)return info+(report38.preview?history255(report38):"")

 return info+card(tr('rating7'),view.sides.map((s,i)=>row(s.name,view.stats[i].total.toFixed(1))).join(''),12)+reportAside(game,view)+crew27(game,view.log)
}
