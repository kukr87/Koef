const staffTerm109=105*86400000
function price109(job,level,leader=1){
 return job===5?100000*level**2+25000*leader**2:50000*level**2
}
function release109(c,now){
 return Math.ceil(price109(c.job,c.level,c.leader)*.2*Math.max(0,c.ends-now)/staffTerm109)
}
if(typeof module!=='undefined')module.exports={staffTerm109,price109,release109}
if(typeof dictionary!=='undefined')Object.assign(dictionary,{
 fee109:['Компенсация при расторжении — 20% стоимости оставшегося срока.','Early termination costs 20% of the remaining term.','Résiliation anticipée · 20 % du solde','Rescisión · 20 % del plazo restante','Kündigung · 20 % der Restlaufzeit','Rescisão · 20% do período restante'],
 duration109:['Срок в сезонах','Seasons','Saisons','Temporadas','Spielzeiten','Temporadas'],
 staff34:['Контракты штаба','Staff contracts','Contrats','Contratos','Verträge','Contratos'],
 sign109:['Подписать','Hire','Engager','Contratar','Einstellen','Contratar'],
 renew109:['Переподписать','Extend','Prolonger','Renovar','Verlängern','Renovar'],
 release109:['Расторгнуть','Terminate','Résilier','Rescindir','Kündigen','Rescindir'],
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
 const name=main?head.name:staff18[job],role=main?tr('head45'):job===4?tr('accountant34'):terms('jobs18')[job]
 return {main,name,role,c,face:face18(main?head.id:job+8,main?head.look:looks18[job],'job'+job)}
}
function staffPage(){
 const o=data.office
 const stat=(label,value)=>`<span>${label} <b>${value}</b></span>`
 function slot(job){
  const {main,name,role,c,face}=person113(job)
  const years=c?Math.round((c.ends-c.starts)/staffTerm109):1
  const level=c?.level||1,leader=c?.leader||1
  return `<section class="staff113 ${main?'chief113':''}" data-job="${job}">
   ${face}<div class="bio113"><small>${role}</small><strong>${name}</strong>
   <div class="stats113">${stat(tr('coachLvl'),level+'/5')}${main?stat(tr('leader'),leader+'/10'):''}${stat(tr('duration109'),years)}</div>
   <div class="status113">${c?'✓ '+tr('until109')+' '+date26(c.ends)+(main?' · '+terms('temperaments')[c.temper]:''):tr('vacant113')+' · '+money(price109(job,level,leader))}</div></div>
   <button type="button" onclick="edit113(${job})" aria-label="${tr(c?'renew109':'sign109')} · ${name}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4"/></svg>${tr(c?'renew109':'sign109')}</button></section>`
 }
 return `<div class="list113">${slot(5)}<div class="limit113">${tr('staffLimit')}<b>${o.members.length}/3</b></div>${staff18.map((_,i)=>slot(i)).join('')}</div>`
}
function edit113(job){
 const {main,c,name,role}=person113(job)
 const locked=!main&&!c&&data.office.members.length>=3
 const pick=(key,label,max)=>`<label>${label}<select name="${key}">${Array.from({length:max},(_,i)=>option16(i+1,i+1,1)).join('')}</select></label>`
 popup(role,`<form class="terms109 edit113" data-job="${job}" oninput="quote109(this)" onsubmit="event.preventDefault();hire109(this)">
 <strong>${name}</strong>
 ${c?`<b>${tr('coachLvl')} ${c.level}/5 ${main?' · '+tr('leader')+' '+c.leader+'/10':''}</b><small>${tr('until109')} ${date26(c.ends)}</small>`:pick('level',tr('coachLvl'),5)+(main?pick('leader',tr('leader'),10):'')}
 <small data-effect>${main?tr('temper')+' · '+(c?terms('temperaments')[c.temper]:tr('hidden109')):staffEffect21(job,c?.level||1)}</small>
 ${pick('years',(c?'+ ':'')+tr('duration109'),3)}
 ${locked?'<small>'+tr('staffLimit')+'</small>':''}
 <button class="action18" ${locked?'disabled':''}>${tr(c?'renew109':'sign109')} · <span data-fee>${money(price109(job,c?.level||1,c?.leader||1))}</span></button>
 ${c?`<button type="button" class="end109" onclick="hire109(this.form,true)">${tr('release109')} · ${money(release109(c,data.marketplace.now))}</button>`:''}</form>`)
}
function quote109(form){
 const job=+form.dataset.job,c=data.office.contracts.find(a=>a.job===job),f=form.elements
 const level=c?.level||+f.level.value,leader=c?.leader||+(f.leader?.value||1),years=+f.years.value
 const amount=price109(job,level,leader)*years
 form.querySelector('[data-fee]').textContent=money(amount)
 if(job!==5)form.querySelector('[data-effect]').innerHTML=staffEffect21(job,level)
 return {job,level,leader,years,amount,c}
}
function hire109(form,release=false){
 const {job,level,leader,years,amount,c}=quote109(form)
 const mode=release?'release':c?'renew':'sign'
 const fee=release?release109(c,data.marketplace.now):amount
 if(confirm((release?tr('fee109')+'\n':'')+tr(mode+'109')+' · '+person113(job).name+' · '+money(fee)+'?'))api('hire',{mode,job,level,leader,years,deal:c?.id,ends:c?.ends})
}
function poolAside109(){
 const {dates,queues,games,number}=data.schedule
 const booked=games.filter(g=>g.status===1&&g.at>data.marketplace.now).map(g=>`<div class="terms109"><b>✓ ${date26(g.at)} · ${time34(g.at)}</b><span>${esc(g.host===data.user?g.guest:g.host)}</span></div>`).join('')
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
function orders112(){
 const games=allGames34().filter(g=>(g.round||g.cup)&&Object.hasOwn(data.schedule.orderable||{},g.fixture)).slice(0,3)
 if(!games.length)return ''
 const rounds=leagueData(8).rounds
 const draw=games.some(g=>g.cup)?cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false):[]
 const rows=games.map(g=>{
   let home,away
   if(g.round){
     const m=rounds[g.round-1][0]
     home=teams[m.home];away=teams[m.away]
   }else{
     const m=draw.find(r=>r.length===g.cup)?.find(m=>m.a?.mine||m.b?.mine)
     if(!m?.a?.name||!m.b?.name||m.a.pending||m.b.pending)return ''
     home=m.a.name;away=m.b.name
   }
   return `<div class="order112"><small>${t(g.cup?13:12)} · ${date26(g.at)} · ${time34(g.at)}</small><strong>${esc(home)} – ${esc(away)}</strong>${planButton(!!g.cup,true,g.fixture)}</div>`
 }).join('')
 return rows?card('<span aria-hidden="true">⚽</span> '+tr('next112'),rows):''
}
