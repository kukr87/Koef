const staffTerm109=119*86400000
function price109(job,level,leader=1){
 return job===5?100000*level**2+25000*leader**2:50000*level**2
}
function release109(c,now){
 return Math.ceil(price109(c.job,c.level,c.leader)*.4*Math.max(0,c.ends-now)/staffTerm109)
}
if(typeof module!=='undefined')module.exports={staffTerm109,price109,release109}
if(typeof dictionary!=='undefined')Object.assign(dictionary,{
 fee109:['Компенсация при расторжении — 40% стоимости оставшегося срока.','Early termination costs 40% of the remaining term.','Résiliation anticipée · 40 % du solde','Rescisión · 40 % del plazo restante','Kündigung · 40 % der Restlaufzeit','Rescisão · 40% do período restante'],
 duration109:['Срок в сезонах','Seasons','Saisons','Temporadas','Spielzeiten','Temporadas'],
 staff34:['Контракты штаба','Staff contracts','Contrats','Contratos','Verträge','Contratos'],
 sign109:['Подписать','Hire','Engager','Contratar','Einstellen','Contratar'],
 release109:['Уволить','Terminate','Résilier','Rescindir','Kündigen','Rescindir'],
 hidden109:['После подписания','After signing','Après signature','Tras firmar','Nach Vertragsabschluss','Após assinar'],
 pool109:['Вступить в пул','Join pool','Rejoindre','Entrar','Beitreten','Participar'],
 exit109:['Выйти из пула','Leave pool','Quitter','Salir','Verlassen','Sair'],
 until109:['Действует до','Until','Jusqu’au','Hasta','Bis','Até']
})
if(typeof dictionary!=='undefined')Object.assign(dictionary,{
 vacant113:['Без контракта','No contract','Sans contrat','Sin contrato','Ohne Vertrag','Sem contrato'],

})
function person113(job){
 const main=job===5,head=headCoach45(teams[0]),c=data.office.contracts.find(a=>a.job===job)
 const role=main?tr('head45'):job===4?tr('accountant34'):terms('jobs18')[job]
 if(!c)return {main,role}
 const p=c.person||(main?head:{name:staff18[job],id:data.club.staff?.[job+4].id||job+8,look:looks18[job]})
 return {main,name:p.name,role,c,face:main?`<span class="face">${coachPortrait78(data.club,p,true,'job5')}</span>`:face18(p.id,p.look,'job'+job)}
}
function staffPage(){
 const o=data.office
 const stat=(label,value)=>`<span>${label} <b>${value}</b></span>`
 function slot(job){
  const {main,name,role,c,face}=person113(job)
  if(!c)return `<section class="staff113 vacant220" data-job="${job}"><strong>${role}</strong>
   ${main||o.members.length<3?`<button type="button" onclick="choose220(${job})">${tr('sign109')}</button>`:''}</section>`
  const years=Math.round((c.ends-c.starts)/staffTerm109)
  const {level,leader}=c
  return `<section class="staff113 ${main?'chief113':''}" data-job="${job}">
   ${face}<div class="bio113"><small>${role}</small><strong>${name}</strong>
   <div class="stats113">${stat(tr('coachLvl'),level+'/5')}${main?stat(tr('leader'),leader+'/10'):''}${stat(tr('duration109'),years)}</div>
   <div class="status113"> ${'✓ '+tr('until109')+' '+date26(c.ends)+(main?' · '+terms('temperaments')[c.temper]:'')}</div></div>
   <button type="button" onclick="dismiss133(${job})" title="${tr('fee109')}">${tr('release109')}</button></section>`
 }
 const hired=new Set(o.contracts.map(c=>c.job))
 const jobs=staff18.map((_,i)=>i).sort((a,b)=>Number(hired.has(b))-Number(hired.has(a)))
 return `<div class="list113">${hired.has(5)?slot(5):''}<div class="limit113">${tr('staffLimit')}<b>${o.members.length}/3</b></div>${jobs.map(slot).join('')}${hired.has(5)?'':slot(5)}</div>`
}
function choose220(job){
 const {main,c,role}=person113(job)
 const options=data.office.staffOptions?.[job]
 if(c||!options||(!main&&data.office.members.length>=3))return
 popup(role,`<div class="candidates220">${options.map((p,i)=>`<button type="button" onclick="this.closest('dialog').close();edit113(${job},${i})">
 ${portrait(p.id,0,false,p.look,'candidate'+job+'_'+i,null,{headCoach:main})}<strong>${esc(p.name)}</strong></button>`).join('')}</div>`)
}
function edit113(job,candidate){
 const {main,c,role}=person113(job)
 const selected=data.office.staffOptions[job][candidate]
 if(c||!main&&data.office.members.length>=3)return
 const pick=(key,label,max)=>`<label>${label}<select name="${key}">${Array.from({length:max},(_,i)=>option16(i+1,i+1,1)).join('')}</select></label>`
 popup(role,`<form class="terms109 edit113" data-candidate="${candidate}" data-job="${job}" oninput="quote109(this)" onsubmit="event.preventDefault();hire109(this)">
 <strong>${esc(selected.name)}</strong>
 ${pick('level',tr('coachLvl'),5)+(main?pick('leader',tr('leader'),10):'')}
 <small data-effect>${main?tr('temper')+' · '+tr('hidden109'):staffEffect21(job,1)}</small>
 ${pick('years',tr('duration109'),3)}
 <button class="action18">${tr('sign109')} · <span data-fee>${priceT(price109(job,1,1))}</span></button></form>`)
}
function quote109(form){
 const job=+form.dataset.job,f=form.elements
 const level=+f.level.value,leader=+(f.leader?.value||1),years=+f.years.value
 const amount=price109(job,level,leader)*years
 form.querySelector('[data-fee]').innerHTML=priceT(amount)
 if(job!==5)form.querySelector('[data-effect]').innerHTML=staffEffect21(job,level)
 return {job,level,leader,years,amount}
}
function hire109(form){
 const {job,level,leader,years,amount}=quote109(form)
 const candidate=Number(form.dataset.candidate)
 if(confirm(tr('sign109')+' · '+data.office.staffOptions[job][candidate].name+' · '+currencyText(amount)+'?'))api('hire',{mode:'sign',job,level,leader,years,candidate})
}
function dismiss133(job){
 const {c,name}=person113(job)
 if(!c)return
 const fee=release109(c,data.marketplace.now)
 if(confirm(tr('fee109')+'\n'+tr('release109')+' · '+name+' · '+currencyText(fee)+'?'))api('hire',{mode:'release',job,deal:c.id,ends:c.ends})
}
function poolAside109(){
 const {dates,queues,games,number}=data.schedule
 const booked=games.filter(g=>g.status===1&&g.at>data.marketplace.now).map(g=>`<div class="terms109"><b>✓ ${date26(g.at)} · ${time34(g.at)}</b><span>${nick305(g.host===data.user?g.guest:g.host)}</span></div>`).join('')
 const rows=dates.map(at=>{
  const q=queues.find(x=>x.at===at)
  const title=`<b>${date26(at)} · ${time34(at)}</b>`
  return q?`<div class="terms109">${title}<small>● ${tr('waiting79')} · ${q.preference?nationName(q.preference):tr('any34')}</small><button class="end109" onclick="api('leavePool',{at:${at}})">${tr('exit109')}</button></div>`:
  `<form class="terms109" onsubmit="event.preventDefault();api('pool',{at:${at},preference:this.preference.value})">${title}<select name="preference" aria-label="${tr('any34')}"><option value="">${tr('any34')}</option>${Object.keys(countries).map(k=>option16(k,nationName(k),'')).join('')}</select><button class="action18">${tr('pool109')} →</button></form>`
 })
 const empty=rows.length?'':`<div class="terms109"><b>${tr('pool109')}</b><span>${tr(data.coach.eliminated[number]?'noDates112':'locked34')}</span></div>`
 return card(tr('friendlies112'),'<div class="pool109">'+booked+empty+rows.join('')+'</div>',15)
}
if(typeof dictionary!=='undefined')Object.assign(dictionary,{
 friendlies112:['Товарищеские матчи','Friendlies','Matchs amicaux','Amistosos','Freundschaftsspiele','Amistosos'],
 noDates112:['Нет свободных дат','No free dates','Aucune date libre','Sin fechas libres','Keine freien Termine','Sem datas livres'],
 next112:['Ближайшие матчи','Upcoming matches','Prochains matchs','Próximos partidos','Nächste Spiele','Próximos jogos']
})
function needTours112(p){
 return [0,10].includes(p)&&Object.keys(data.schedule?.orderable||{}).some(k=>k.startsWith('private-'))
}
function fixtureClub211(id,name,visitor){
 const style=visitor?(id===0?visitor:Number.isInteger(id)?visitorSeat170(id):null):null
 const crest=visitor?(style?badge(id,style):botMark48()):Number.isInteger(id)?badge(id):botMark48()
 return `<span>${crest}<b>${esc(name)}</b></span>`
}
function orders112(visitor=null){
 const schedule=visitor?.calendar||data.schedule
 const scores=visitor?.scores||data.coach.scores
 const team=visitor?visitorTeam170:team127
 const now=gameNow293()
 const games=[...schedule.rounds,...schedule.tuesdays.filter(g=>g.cup)]
  .filter(g=>g.at>now&&!scores[(g.round?'league'+g.round:'cup'+g.cup)])
  .sort((a,b)=>a.at-b.at)
 const rounds=leagueData(8,schedule,scores).rounds
 let draw
 const rows=[]
 for(const g of games){
   if(rows.length===3)break
   let home,away,homeId,awayId
   if(g.round){
     const m=rounds[g.round-1][0]
     homeId=m.home;awayId=m.away
     home=team(homeId);away=team(awayId)
   }else{
     if(!visitor&&data.coach.eliminated[schedule.number])continue
     draw??=cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false,schedule,scores)
     const m=draw.find(r=>r.length===g.cup)?.find(m=>m.a?.mine||m.b?.mine)
     if(!m?.a?.name||!m.b?.name||m.a.pending||m.b.pending)continue
     homeId=m.a.mine?0:m.a.id;awayId=m.b.mine?0:m.b.id
     const label=(c,id)=>Number.isInteger(id)&&id<16?team(id):c.name
     home=label(m.a,homeId);away=label(m.b,awayId)
   }
   const pair=`<div class="pair211">${fixtureClub211(homeId,home,visitor)}<span>–</span>${fixtureClub211(awayId,away,visitor)}</div>`
   rows.push(`<div class="order112"><small>${t(g.cup?13:12)} · ${date26(g.at,schedule.zone)} · ${time34(g.at,schedule.zone)}</small>${pair}${visitor?'':planButton(!!g.cup,true,g.fixture)}</div>`)
 }
 const ball='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path fill="currentColor" d="M12 8l3.8 2.8-1.45 4.45h-4.7L8.2 10.8Z"/><path d="M12 8V5L8 3m4 2 4-2M8.2 10.8l-3-1L6 4.1m-.8 5.7L2 13m13.8-2.2 3-1L18 4.1m.8 5.7L22 13M9.65 15.25 7.7 18 3 16.5m4.7 1.5 1.1 3.45m5.55-6.2L16.3 18l4.7-1.5M16.3 18l-1.1 3.45"/></svg>'
 return card(ball+tr('next112'),rows.join('')||row(t(52)))
}
