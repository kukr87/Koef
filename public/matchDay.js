function series235(view){
 const series=view.log.at(-1)?.shootout
 if(!series)return ''
 return '<details class="series235" open><summary>Серия пенальти · '+series.score.join(' : ')+'</summary>'+series.kicks.map(k=>{
  const side=view.sides[k.side],other=view.sides[1-k.side]
  return row(esc(side.players[k.id]?.name||side.name)+' → '+esc(other.players[k.keeper]?.name||other.name),Math.round(100*k.chance)+'% · '+(k.goal?'⚽ Гол':'✕ Мимо'))
 }).join('')+'</details>'
}
function leagueInfo235(){
 const group=viewedLeague119||{code:data.office.country,group:homeGroup119()}
 const info=data.office.news235
 return info?.code===group.code&&info.group===group.group?info:null
}
const status235=['🟥','🩹','📥','📤','🏆']
function news235(){
 const info=leagueInfo235()
 return card('Последние новости лиги',info?.items.length?info.items.map(n=>row(status235[n.type]+' '+esc(n.text),date26(n.at))).join(''):row(info?'В этом сезоне пока нет новостей':'Загрузка…'),12)
}
function counts235(){
 if(leagueYear!==8)return ''
 const info=leagueInfo235()
 const head=['Дисквалификации в лиге','Травмы','Покупки за сезон','Продажи за сезон']
 const rows=leagueSeason120().table.map(({id})=>{
  const owner=viewedLeague119?groupSeat120(id)?.owner:id?seat48(id)?.owner:data.user
  const values=info?.rows?.[owner]||[0,0,0,0]
  return '<tr><td>'+esc(team127(id,!!viewedLeague119))+'</td>'+values.map((v,i)=>'<td title="'+head[i]+'">'+(v?'<b>'+v+'</b>':'0')+'</td>').join('')+'</tr>'
 })
 return card('Клубы лиги','<table class="counts235"><thead><tr><th></th>'+head.map((v,i)=>'<th title="'+v+'" aria-label="'+v+'">'+status235[i]+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>',12)
}
function preview235(ref,clubs,header,buttons){
 const table=leagueData(8).table
 const sides=clubs.map((c,i)=>{
  const id=teams.indexOf(c.title),team=c.bot?rivalSheet(Math.max(1,id)):null
  const coach=c.coach||headCoach45(c.title)
  const mark=c.bot?botMark48():badge(0,c)
  return {...c,coach,mark,rating:c.rating??Math.round(MatchEngine.rate(team).total),place:c.place||(c.owner===data.user?table.findIndex(t=>t.id===0)+1:id>=0?table.findIndex(t=>t.id===id)+1:null)}
 })
 const max=Math.max(1,...sides.map(s=>s.rating))
 const badgeBox=c=>`<div>${c.mark}<strong>${esc(c.title)}</strong></div>`
 const bar=(c,i)=>`<div><b>${c.rating}</b><span style="--bar:${100*c.rating/max}%;--ink:${i?'#79b5ff':'#ffda70'}"></span></div>`
 const bio=(c,i)=>{
  const face=c.bot?robot48(true,null):portrait(1,0,true,c.look||looks18[0],'manager235'+i)
  const coach=c.coach
  const tier=c.tier||(ref.kind==='league'?clubs.find(side=>side.tier)?.tier:1)||1
  const group=c.group??(ref.kind==='league'?clubs.find(side=>side.tier)?.group:null)
  const league=division(tier)+(tier>1&&group!=null?' · '+(group+2-2**(tier-1)):'')
  return `<section><div><span class="face">${face}</span><div><strong class="role247">Менеджер</strong><b>${nick305(c.owner||'BOT')}</b><small>${c.joined?'В игре с '+date18(c.joined):'Бот'}</small><small>${league}</small><small>Место · ${c.place||'—'}</small></div></div>
   <div><span class="face">${c.bot?robot48(true,null,coach.look):portrait(coach.id,0,true,coach.look,'trainer235'+i)}</span>
    <div><strong class="role247">Тренер</strong><b>${esc(coach.name)}</b><small>Уровень · ${c.level||1}/5</small><small>Лидерство · ${c.leader||1}/10</small><small>Характер · ${terms('temperaments')[c.temper??MatchEngine.coachTemper(c.title)]}</small></div></div></section>`
 }
 const guest=(c,i)=>{
  const coach=c.coach
  const actor=c.bot?robot48(false,null,coach.look):portrait(coach.id,0,false,coach.look,c.message?'studio235'+i:'press235'+i)
  return `<div class="podium235"><div class="quote235">${c.message?esc(c.message):''}</div><div class="speakers235"><div class="coach235 ${c.message?'says235':''}">${actor}</div></div>
   <div class="desk235"><i></i><em></em><strong>${c.mark}${esc(coach.name)}</strong></div></div>`
 }
 const own=sides.find(s=>s.owner===data.user)
 if(ref.kind==='friendly'&&own)buttons=planButton(false,true,'friendly-'+ref.kickoff)
 if(own&&!buttons&&ref.kind==='league')buttons=planButton(false,true,'league-'+ref.season+'-'+ref.stage)
 return `<article class="before235">${header}
 <section class="versus235">${badgeBox(sides[0])}<div><small>Рейтинг команд</small>${sides.map(bar).join('')}</div>${badgeBox(sides[1])}</section>
 <div class="bios235">${sides.map(bio).join('')}</div></article>
 <article class="conference235"><h2>${icon(15)}Пресс-конференция</h2>
 <div class="pressStrip243" aria-hidden="true"><b>TRIUMPH</b><span>⚽</span><b>TRIUMPH</b></div>
 <div class="studio235">${sides.map(guest).join('')}</div>
 ${own?`<form onsubmit="sendPress235(event,${ref.id})"><textarea required rows="3" name="message" maxlength="180" aria-label="Интервью перед матчем" placeholder="Короткое интервью перед матчем" oninput="this.form.querySelector('small').textContent=this.value.length+' / '+this.maxLength">${esc(own.message||'')}</textarea><small>${(own.message||'').length} / 180</small><button>Опубликовать</button><output></output></form>`:''}
 <div class="actions235">${buttons}</div></article>`
}
async function sendPress235(e,id){
 e.preventDefault()
 const f=e.target
 f.querySelector('button').disabled=true
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'interview235',id,message:f.elements.message.value.trim()})})
  const {preview}=await res.json()
  if(!preview)throw Error()
  if(page===85&&report38.ref.id===id){report38.preview=preview;render()}
 }catch{f.querySelector('output').textContent='Не удалось опубликовать интервью';f.querySelector('button').disabled=false}
}
function header235(){
 const beacon=document.getElementById('beacon16')
 if(!beacon||!data.user)return
 const handshake=`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-label="Товарищеский матч"><path d="M1 6l4-2 4 9-4 2zM23 6l-4-2-4 9 4 2zM7 7l4-1 2 1m4 1-3-1c-2-1-3 1-5 3 1 2 3 1 4 0l5 5c1 2-1 3-2 2l-3-3m3 3c0 2-2 2-3 1l-2-2m2 2c0 2-2 2-3 1l-4-4"/></svg>`
 const lines=[]
 const club=o=>esc((o===data.user?data.club:data.office.seats.find(c=>c.owner===o))?.title||'Northbridge FC')
 const line=(g,target)=>`<button class="liveLink16" onclick="go(7,22);document.getElementById('${target}')?.scrollIntoView({block:'center'})">${handshake}<strong>LIVE · ${g.minute}′</strong> ${club(g.home)} <b>${g.score.join(' : ')}</b> ${club(g.away)}</button>`
 const active=currentDemo(),live=data.coach?.live
 if(active?.key&&!finished47(active))lines.push(liveLink16())
 else if(live&&data.marketplace.now>=live.at-7200000&&data.marketplace.now<live.at){
  const fixture=liveList34().find(g=>g.at===live.at-7200000&&g.pair.some(c=>c.id===0))
  if(fixture){
   const pair=fixture.pair.slice().sort((a,b)=>Number(b.id===0)-Number(a.id===0))
   const sides=pair.map(c=>({name:c.id===0?data.club.title||'Northbridge FC':c.id<16?team127(c.id):c.name}))
   lines.push(liveLink16({...live,started:fixture.at,sides}))
  }
 }
 for(const g of data.schedule.games||[])if(g.live)lines.push(line({...g.live,home:g.host,away:g.guest},'friendlyPitch66'))
 const pins=tourPins117()
 const games=data.tour?.live||data.tour?.list?.flatMap(c=>c.games||[])||[]
 for(const g of games)if(!g.done&&g.minute!=null&&started99(g)&&([g.home,g.away].includes(data.user)||pins.has(g.id)))lines.push(line(g,'tourLive'+g.id))
 if(!lines.length&&active&&!finished47(active))lines.push(liveLink16())
 const html=lines.join('')
 if(beacon.dataset.content!==html){beacon.innerHTML=html;beacon.dataset.content=html}
 beacon.closest('.top')?.classList.toggle('onAir235',!!html)
}
// Keep the broadcast schedule fixed, even when the 3D model loads late.
function flightAngle263(elapsed){
 return Math.PI/6+2*Math.PI*Math.min(flightMs248,Math.max(0,elapsed))/24000
}
async function mountFlight235(){
 const root=document.querySelector('#demo16 .flight235')
 if(!root||root.dataset.busy)return
 root.dataset.busy=1
 const game=currentDemo(),home=game.sides.find(s=>!s.awayKit)||game.sides[0]
 const owner=home.bot?null:home.owner||(home.name===teams[0]?data.user:data.office.seats.find(s=>s.title===home.name)?.owner||seat48(teams.indexOf(home.name))?.owner)

 const start=performance.now()-(entrance41(game)?.elapsed??0)
 const office={levels:[0,0,0,0],title:home.name,...attendanceFor(game),color:home.homeColor||shirt45({...home,awayKit:false},1).color,matchSeed:game.started}
 if(owner===data.user&&!game.key)game.venue={...office,levels:data.office.levels,roof:data.office.roof,capacity:data.office.capacity,decor:data.office.decor,stadium:data.club.stadium||game.stadium,color:shirt45({...home,awayKit:false},1).color}
 const preview=document.createElement('canvas')
 root.prepend(preview)
 let draw,model,failed=false
 function fallback(){
  model?.canvas.replaceWith(preview)
  model?.dispose()
  model=null
  failed=true
  if(root.isConnected)(draw??=arenaPreview150(preview,office))(flightAngle263(performance.now()-start),.5,.92)
 }
 function frame(now){
  if(!root.isConnected){model?.dispose();return}
  const f=Math.min(1,Math.max(0,(now-start)/flightMs248))
  const args=[flightAngle263(f*flightMs248),.5,.92-.08*Math.sin(Math.PI*f)]
  if(model){
   try{model.draw(...args)}catch{fallback()}
  }
  if(!model)(draw??=arenaPreview150(preview,office))(...args)
  if(f<1)requestAnimationFrame(frame)
  else if(model)setTimeout(frame,300,performance.now())
 }
 const load=import('./stadium3d.js?v=281').catch(()=>null)
 try{
  const venue=game.venue||(owner?await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'venue235',owner})}).then(r=>r.json()):{})
  if(!root.isConnected)return
  Object.assign(office,venue)
  game.venue={...office}
  if(venue.capacity)Object.assign(game,{stadium:venue.stadium,capacity:venue.capacity,crowd:venue.crowd})
  const percent=(100*office.crowd/office.capacity).toLocaleString(locale(),{maximumFractionDigits:1})
  root.querySelector('b').textContent=game.stadium+' · '+money(office.crowd)+' / '+money(office.capacity)+' · '+percent+'% · '+terms('weather26')[game.weather??0]+' '+game.temp+' °C'
 }catch{/* Keep the fixture's attendance and kit when venue data is unavailable. */}
 const mod=await load
 if(!root.isConnected||performance.now()-start>=flightMs248)return
 try{
  model=mod.mount(root,office)
  model.canvas.addEventListener('webglcontextlost',()=>{if(root.isConnected&&!failed)fallback()},{once:true})
  preview.replaceWith(model.canvas)
 }catch{fallback()}
 frame(performance.now())
}
