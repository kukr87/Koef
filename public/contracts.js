function coachPrice380(level,leader){
 if(level===1)return Math.round(1000000*1.2**(leader-1))
 return Math.round(150000000*.70**(5-level)*.85**(10-leader))
}
const staffTerm109=119*86400000
function staffWeekly386(level,years=1){
 return [0,100000,200000,300000,500000,700000][level]*[0,100,90,85][years]/100
}
function signingPrice380(job,level,leader,years=1){
 return job===5?coachPrice380(level,leader):staffWeekly386(level,years)
}
// The old head coach rate is retained only for historical payroll migrations.
function price109(job,level,leader=1){
 return job===5?100000*level**2+25000*leader**2:50000*level**2
}
// Round cumulative wages so all 17 instalments sum to the exact season price.
function weekly383(annual,index=0){
 return Math.round(annual*(index+1)/17)-Math.round(annual*index/17)
}
function release109(c){
 return c.job===5?Math.round(c.paid/5):c.totalCost
}
function coachLoss382(starts,at){
 return Math.max(0,Math.floor((at-starts)/staffTerm109)-2)
}
function staffForecast382(head){
 return at=>head?.nextLoss&&at>=head.nextLoss?1+Math.floor((at-head.nextLoss)/staffTerm109):0
}
function nextLoss382(c,at){
 return c.starts+(3+coachLoss382(c.starts,at))*staffTerm109
}
if(typeof module!=='undefined')module.exports={staffWeekly386,signingPrice380,coachPrice380,weekly383,staffTerm109,price109,release109,coachLoss382,nextLoss382}
if(typeof dictionary!=='undefined')Object.assign(dictionary,{
 needCoach376:['Указания не сохранены. Для матча нужен главный тренер с действующим контрактом. Подпишите его в разделе «Персонал».','Orders not saved. Hire a head coach under Staff with a contract covering the match.','Consignes non enregistrées. Engagez un entraîneur principal sous contrat pour le match dans Personnel.','Instrucciones sin guardar. Contrata a un entrenador principal para el partido en Personal.','Anweisungen nicht gespeichert. Verpflichte unter Personal einen Cheftrainer mit gültigem Vertrag für das Spiel.','Instruções não guardadas. Contrate um treinador principal para o jogo em Pessoal.'],
 prior378:['Из вашего штаба','Former staff','Ancien du club','Ya trabajó en el club','Ehemaliger Mitarbeiter','Já trabalhou no clube'],
 renew376:['Продлить','Extend','Prolonger','Renovar','Verlängern','Renovar'],
 extend383:['Ещё один сезон · оплата по неделям','One more season · paid weekly','Une saison de plus · paiement hebdomadaire','Una temporada más · pago semanal','Eine weitere Saison · wöchentliche Zahlung','Mais uma época · pagamento semanal'],
 staffExit34:['Компенсация за увольнение','Dismissal fee','Indemnité de départ','Indemnización','Abfindung','Indemnização'],
 fee109:['При увольнении спишется только 20% от уже оплаченной суммы с учётом продлений.','Dismissal costs 20% of the amount already paid, including extensions.','Le départ coûte 20 % des sommes versées, prolongations comprises.','El despido cuesta el 20 % de lo pagado, incluidas las renovaciones.','Entlassung kostet 20 % der bisherigen Zahlungen inklusive Verlängerungen.','A dispensa custa 20% do valor pago, incluindo renovações.'],
 fee386:['При увольнении спишется полная стоимость контракта с учётом скидок и продлений. Выплаченная зарплата не возвращается и не уменьшает эту сумму.','The full contract cost including discounts and extensions is charged. Wages already paid are neither refunded nor deducted.','Le coût total du contrat, remises et prolongations comprises, sera débité. Les salaires versés ne sont ni remboursés ni déduits.','Se cobrará todo el contrato con descuentos y prórrogas. Los salarios pagados no se devuelven ni se descuentan.','Die gesamten Vertragskosten inklusive Rabatten und Verlängerungen werden abgebucht. Gezahlte Gehälter werden weder erstattet noch abgezogen.','Será cobrado o valor integral com descontos e renovações. Os salários pagos não são devolvidos nem deduzidos.'],
 full386:['Стоимость контракта','Contract total','Coût du contrat','Total del contrato','Vertragssumme','Total do contrato'],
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
 return {main,person:p,name:p.name,role,c,face:main?`<span class="face">${coachPortrait78(data.club,p,true,'job5')}</span>`:face18(p.id,p.look,'job'+job)}
}
function staffPage(){
 const o=data.office
 const stat=(label,value)=>`<span>${label} <b>${value}</b></span>`
 function slot(job){
  const {main,person,role,c,face}=person113(job)
  if(!c)return `<section class="staff113 vacant220" data-job="${job}"><strong>${role}<small class="vacancy378">${tr("vacant113")}</small></strong>
   ${main||o.members.length<3?`<button type="button" onclick="choose220(${job})">${tr('sign109')}</button>`:''}</section>`
  const years=Math.round((c.ends-c.starts)/staffTerm109)
  const {level,leader}=c
  return `<section class="staff113 ${main?'chief113':'signed389'}" data-job="${job}">
   ${face}<div class="bio113"><small>${role}</small>${staffName401(person)}
   <div class="stats113">${stat(tr('coachLvl'),level+'/5')}${main?stat(tr('leader'),leader+'/10'):''}${main?'':stat(tr('duration109'),years)}</div>
   ${main?'':'<div class="stats113">'+stat(tr('weeklyPay341'),priceT(c.weekly))+'</div>'}
   ${main?'<div class="status113">'+(terms('temperaments')[c.temper]??'')+'</div>':`<div class="dates389">${tr('until109')} <time>${date26(c.ends)}</time></div>`}</div>
   <div class="actions376">${!c.renewable?'':`<button type="button" onclick="renew376(${job})">${tr("renew376")}</button>`}<button type="button" onclick="dismiss133(${job})" title="${tr(main?'fee109':'fee386')}">${tr('release109')}</button></div></section>`
 }
 const hired=new Set(o.contracts.map(c=>c.job))
 const jobs=staff18.map((_,i)=>i).sort((a,b)=>Number(hired.has(b))-Number(hired.has(a)))
 return `<div class="list113">${slot(5)}<div class="limit113">${tr('staffLimit')}<b>${o.members.length}/3</b></div>${jobs.map(slot).join('')}</div>`
}
function choose220(job){
 const {main,c,role}=person113(job)
 const options=data.office.staffOptions?.[job]
 if(c||!options||(!main&&data.office.members.length>=3))return
 popup(role,`<div class="candidates220">${options.map((p,i)=>`<button type="button" onclick="this.closest('dialog').close();edit113(${job},${i})">
 ${portrait(p.id,0,false,p.look,'candidate'+job+'_'+i,null,{headCoach:main})}${staffName401(p)}${p.prior?`<small class="vacancy378">${tr("prior378")}</small>`:""}</button>`).join('')}</div>`)
}
function edit113(job,candidate){
 const {main,c,role}=person113(job)
 const selected=data.office.staffOptions[job]?.[candidate]
 if(!selected)return popup(role,tr("changed22"))
 if(c||!main&&data.office.members.length>=3)return
 const pick=(key,label,max)=>`<label>${label}<select name="${key}">${Array.from({length:max},(_,i)=>option16(i+1,i+1,selected.prior?.[key]||1)).join('')}</select></label>`
 popup(role,`<form class="terms109 edit113" data-person="${selected.id}" data-candidate="${candidate}" data-job="${job}" oninput="quote109(this)" onsubmit="event.preventDefault();hire109(this)">
 ${staffName401(selected)}
 ${pick('level',tr('coachLvl'),5)+(main?pick('leader',tr('leader'),10):'')}
 <small data-effect>${main?tr('temper')+' · '+(terms('temperaments')[selected.prior?.temper]??tr('hidden109')):staffEffect21(job,selected.prior?.level||1)}</small>
 ${main?'':termPicker386()}
 <button class="action18">${tr('sign109')} · ${main?'':tr('weeklyPay341')+' · '} <span data-fee>${priceT(signingPrice380(job,selected.prior?.level||1,selected.prior?.leader||1))}</span></button></form>`)
}
function quote109(form){
 const job=+form.dataset.job,f=form.elements
 const level=+f.level.value,leader=+(f.leader?.value||1),years=+(f.years?.value||1)
 const amount=signingPrice380(job,level,leader,years)
 form.querySelector('[data-fee]').innerHTML=priceT(amount)
 if(job!==5)form.querySelector('[data-effect]').innerHTML=staffEffect21(job,level)
 return {job,level,leader,years,amount}
}
function hire109(form){
 const {job,level,leader,years,amount}=quote109(form)
 const candidate=Number(form.dataset.candidate)
 if(data.office.staffOptions[job]?.[candidate]?.id!==Number(form.dataset.person))return popup(tr('sign109'),tr('changed22'))
 staffConfirm395('sign109',job,data.office.staffOptions[job][candidate].name,amount,years,'',()=>{
  form.closest('dialog').close()
  api('hire',{mode:'sign',job,level,leader,years,candidate,personId:Number(form.dataset.person)})
 })
}
function termPicker386(){
 return `<label>${tr('duration109')}<select name="years"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>`
}
function renew376(job){
 const {c,name,role}=person113(job)
 if(!c?.renewable||job===5)return
 const dialog=popup(role,`<form class="terms109 edit113">${staffName401(person113(job).person)}
 ${termPicker386()}
 <small data-end></small><button class="action18">${tr('renew376')} · ${tr('weeklyPay341')} · <span data-fee></span></button></form>`)
 const f=dialog.querySelector('form')
 f.oninput=()=>{
  const years=+f.elements.years.value,weekly=staffWeekly386(c.level,years)
  f.querySelector('[data-end]').textContent=tr('until109')+' '+date26(c.ends+years*staffTerm109)
  f.querySelector('[data-fee]').innerHTML=priceT(weekly)
 }
 f.oninput()
 f.onsubmit=e=>{
  e.preventDefault()
  const years=+f.elements.years.value
  staffConfirm395('renew376',job,name,staffWeekly386(c.level,years),years,'',()=>{
   dialog.close()
   api('hire',{mode:'renew',job,deal:c.id,ends:c.ends,years})
  })
 }
}
function dismiss133(job){
 const {c,name}=person113(job)
 if(!c)return
 const fee=release109(c)
 staffConfirm395('release109',job,name,fee,Math.round((c.ends-c.starts)/staffTerm109),tr(job===5?'fee109':'fee386'),()=>{
  api('hire',{mode:'release',job,deal:c.id,ends:c.ends,fee})
 })
}
function staffConfirm395(action,job,name,amount,years,note,apply){
 const label=action==='release109'?'staffExit34':job===5?'sign109':'weeklyPay341'
 const dialog=popup(tr(action),`<div class="confirm395">
  <small>${person113(job).role}</small><strong>${esc(name)}</strong>
  ${job===5?'':row(tr('duration109'),years)}
  <div class="sum395">${tr(label)} <b>${priceT(amount)}</b></div>
  ${note?`<p>${note}</p>`:''}
  <div class="buttons395"><button type="button" autofocus>${tr('cancel19')}</button><button type="button" class="action18">${tr(action)}</button></div></div>`)
 dialog.querySelector('.buttons395 button').onclick=()=>dialog.close()
 dialog.querySelector('.action18').onclick=()=>{dialog.close();apply()}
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

if(typeof dictionary!=='undefined')Object.assign(dictionary,{
 effects390:['Эффекты','Effects','Effets','Efectos','Effekte','Efeitos'],
 base390:['Относительно тренера с уровнем 1 и лидерством 1','Compared with level 1 and leadership 1','Par rapport au niveau 1 et leadership 1','Frente al nivel 1 y liderazgo 1','Gegenüber Stufe 1 und Führung 1','Face ao nível 1 e liderança 1'],
 gameForm390:['Прирост формы за игру','Form gain per game','Gain de forme par match','Mejora por partido','Formgewinn pro Spiel','Ganho de forma por jogo']
})
function staffEffects390(){
 const items=[5,0,1,2,3,4].map(job=>{
  const c=data.office.contracts.find(x=>x.job===job)
  if(!c)return ''
  const {level,leader}=c
  const role=job===5?tr('head45'):job===4?tr('accountant34'):terms('jobs18')[job]
  let effect
  if(job===5){
   const speed=workload(15,1,1,1)/workload(15,1,level,leader)-1
   effect=tr('speed21')+' <b>+'+speed.toLocaleString(locale(),{style:'percent',maximumFractionDigits:1})+'</b><small>'+tr('base390')+'</small>'
  }else if(job===2){
   effect=tr('speed21')+' <b>+'+5*level+'%</b><br>'+tr('risk21')+' <strong>+'+[0,3,5,7,10,12][level]+'%</strong>'
  }else{
   effect=staffEffect21(job,level)
   if(job===3)effect+='<br>'+tr('gameForm390')+' <b>+'+5*level+'%</b>'
  }
  return `<div class="effect390"><h4>${role}</h4>${effect}</div>`
 }).join('')
 return items?card(tr('effects390'),items,10):''
}

// Stable for existing employees and candidates, including after signing.
function staffAge401(person){
 let seed=2166136261
 for(const ch of person.id+'|'+person.name)seed=Math.imul(seed^ch.charCodeAt(0),16777619)
 const rand=randomFor(seed),group=rand(10)
 return group===0?18+rand(12):group<=5?30+rand(21):51+rand(30)
}
function ageBadge401(person){
 return `<span class="age401">${ageText(staffAge401(person))}</span>`
}
function staffName401(person){
 return `<strong class="staffName401"><span>${esc(person.name)}</span>${ageBadge401(person)}</strong>`
}
