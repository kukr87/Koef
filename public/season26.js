Object.assign(dictionary,Object.fromEntries(`portion26|Доля тренировки|Training share|Part de formation|Parte del entrenamiento|Trainingsanteil|Parcela do treino
calc26|Калькулятор тренировок|Training calculator|Calcul d’entraînement|Calculadora de entrenamiento|Trainingsrechner|Calculadora de treino
total138|Общий срок|Total time|Durée totale|Tiempo total|Gesamtdauer|Tempo total
target26|Цель|Target|Objectif|Objetivo|Ziel|Meta
sessions26|занятий|sessions|séances|sesiones|Einheiten|sessões
limit26|До 36 лет цель недостижима|Target unreachable by 36|Objectif inaccessible avant 36 ans|Meta inalcanzable antes de los 36|Ziel bis 36 nicht erreichbar|Meta inalcançável até os 36
weather26|Солнечно,Дождь,Облачно,Жара,Мороз,Снег,Туман|Sunny,Rain,Cloudy,Hot,Frost,Snow,Fog|Soleil,Pluie,Nuageux,Chaleur,Gel,Neige,Brouillard|Sol,Lluvia,Nublado,Calor,Helada,Nieve,Niebla|Sonnig,Regen,Bewölkt,Heiß,Frost,Schnee,Nebel|Sol,Chuva,Nublado,Calor,Geada,Neve,Nevoeiro
dead26|Штрафной,Угловой,Пенальти|Free kick,Corner,Penalty|Coup franc,Corner,Penalty|Tiro libre,Córner,Penalti|Freistoß,Ecke,Elfmeter|Falta,Escanteio,Pênalti
welcome26|Сегодня играют|Today's teams|Bienvenue ! Ce soir|¡Bienvenidos! Hoy juegan|Willkommen! Heute spielen|Boas-vindas! Hoje jogam
friendly26|Товарищеский матч|Friendly|Match amical|Amistoso|Freundschaftsspiel|Amistoso
invite26|Пригласить|Invite|Inviter|Invitar|Einladen|Convidar
accept26|Принять|Accept|Accepter|Aceptar|Annehmen|Aceitar
calendar26|Календарь сезона|Season schedule|Calendrier|Calendario|Spielplan|Calendário`.split('\n').map(line=>{const [k,...v]=line.split('|');return [k,v]})))
function calculator26(){
 if(!data.club.premium)return ''
 const p=roster().find(p=>p.age<=35&&p.skills[data.coach.skill]<25)||roster()[0]
 if(!p)return card(tr('calc26'),row(tr('limit26')),14)
 const opts=(key,label,lo,hi,val,step=1)=>`<label>${label}<select name="${key}">${Array.from({length:1+(hi-lo)/step},(_,i)=>option16(lo+i*step,lo+i*step,val)).join('')}</select></label>`
 const level=p.skills[data.coach.skill]
 return card(tr('calc26'),`<form class="calc26" oninput="compute26(this,event.target.name)" onsubmit="return false">
 <select aria-label="${t(11)}" name="player">${roster().map(q=>option16(q.id,q.name,p.id)).join('')}</select>
 <select aria-label="${t(14)}" name="skill">${skillKeys.map((k,i)=>option16(i,tr(k),data.coach.skill)).join('')}</select>
 ${opts('age',tr('age'),15,35,p.age)}${opts('days',tr('days'),0,101,p.days)}
 ${opts('level',tr('coachLvl'),0,24,level)}${opts('target',tr('target26'),1,25,25)}
 ${opts('trainer',tr('coachTitle'),1,5,data.coach.level)}${opts('leader',tr('leader'),1,10,data.coach.leadership)}
 ${opts('assistant',terms('jobs18')[2],0,5,activeGrade(2))}<span></span>
 ${opts('minutes',new Date(Date.UTC(2026,0,6)).toLocaleDateString(locale(),{weekday:'long',timeZone:'UTC'})+' · min',0,90,90)}
 ${opts('saturday',new Date(Date.UTC(2026,0,10)).toLocaleDateString(locale(),{weekday:'long',timeZone:'UTC'})+' · min',0,90,90)}
 <label class="wide26">${tr('intensity')} <b></b><input name="intensity" type="range" min="0" max="100" value="${data.coach.intensity}"></label>
 <output></output></form>`,14)
}
function compute26(form,changed){
 if(!form)return
 const f=form.elements
 const p=roster().find(p=>p.id===+f.player.value)
 const skill=+f.skill.value
 if(changed==='player'||changed==='skill'){
   f.age.value=Math.min(35,p.age)
   f.days.value=p.days
   f.level.value=Math.min(24,p.skills[skill])
 }
 for(const option of f.target.options)option.disabled=+option.value<=+f.level.value
 if(+f.level.value>=+f.target.value)f.target.value=25
 const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,+v]))
 const now=gameNow293()
 const locked=!changed||changed==='player'||changed==='skill'
 if(locked&&(p.age>35||p.skills[skill]===25)){
   form.querySelector('output').textContent=p.age>35?tr('maintain24'):'25 / 25 · MAX'
   return
 }
 const current=p.age===values.age&&p.days===values.days&&p.skills[skill]===values.level
 const progress=current?earnedShare(data.coach,p.id+'-'+skill,p.age,values.level):0
 const head=data.office.contracts.find(c=>c.job===5)
 const coachDecline=head?.level===values.trainer&&head.leader===values.leader?staffForecast382(head):undefined
 const gains=projectGrowth({...values,coachDecline,now,banked:current?data.coach.week[p.id+'-'+skill]?.unsettled||0:0,prior:current?data.coach.trainingLoad?.[p.id]||0:0,zone:data.coach.zone,progress,next:data.coach.next,tick:current?data.coach.ageTick[p.id]??now:now})
 form.querySelector('.wide26 b').textContent=values.intensity+'%'
 const last=gains.at(-1)
 const [tue,sat]=weeklyCredits(values.minutes,values.saturday)
 const points=trainingPoints(values.intensity,values.assistant)*(tue+sat)/90
 const credit='<strong>'+minutePair133(tue,values.minutes)+' + '+minutePair133(sat,values.saturday)+' = '+minutePair133(tue+sat,values.minutes+values.saturday)+' · '+((tue+sat)/90*100).toLocaleString(locale(),{maximumFractionDigits:1})+'%</strong>'
 const elapsed=g=>Math.ceil((g.at-now)/dayMS)
 const duration=g=>{
   const n=elapsed(g),weeks=Math.floor(n/7),days=n%7
   return weeks?weeks+' '+tr('week')+(days?' '+days+' '+tr('days'):'')+' ('+n+' '+tr('days')+')':n+' '+tr('days')
 }
 const reached=last?.level===values.target
 const summary=reached?duration(last):points?tr('limit26'):tr('portion26')+' · 0%'
 const end=last?`<p>${values.level} → ${last.level} · ${date26(last.at)}${reached?'':' · '+duration(last)}</p>`:''
 const rows=gains.map(g=>`<div><b>${g.level-1} → ${g.level}</b><span>${elapsed(g)} ${tr('days')}</span><span>${date18(g.at)}</span></div>`).join('')
 form.querySelector('output').innerHTML=`<b>${tr('total138')} · ${values.level} → ${values.target}</b><strong class="total138">${summary}</strong>${end}${credit}${rows}`

}
Object.assign(dictionary,{
 unavailable26:['Проверьте ник и свободную дату у обоих клубов.','Check the name and both clubs’ availability.','Vérifiez le nom et la disponibilité des clubs.','Comprueba el nombre y la fecha de ambos clubes.','Name und Termin beider Teams prüfen.','Verifique o nome e a data dos clubes.'],
 spare26:['Свободные четверги','Free Thursdays','Jeudis libres','Jueves libres','Freie Donnerstage','Quintas-feiras livres'],
})
function date26(at,zone=data.schedule.zone){
 return new Date(at).toLocaleString(locale(),{timeZone:zone,weekday:'short',day:'numeric',month:'short',year:'numeric'})
}
function friendlies26(){
 const {games,dates}=data.schedule
 if(!data.coach.eliminated?.[data.schedule.number])return card(tr('friendly26'),row(tr('locked34')),15)
 if(!games.length)return ''
 return card(tr('friendly26'),games.map(g=>{
   const home=g.host===data.user
   const reply=(action,label)=>`<button class="reply26" onclick="api('${action}',{id:${g.id}})">${label}</button>`
   return row((g.status?matchId37('friendly-'+g.at):'')+nick305(home?g.guest:g.host)+'<small>'+date26(g.at)+'</small>',g.score?(home?g.score:g.score.slice().reverse()).join(' : '):g.status?(g.at>gameNow293()?'✓ '+planButton(true,false,'friendly-'+g.at):'● LIVE'):(!home?reply('accept26',tr('accept26')):'')+reply('cancel26','×'))
 }).join(''),15)
}

function oldScore26(round){
 const g=leagueData(8).rounds[round-1][0]
 return g.a==null?'–':(g.home?[g.b,g.a]:[g.a,g.b]).join(' : ')
}
function nextOpponent26(){
 return data.schedule.rounds[Math.min(29,currentRound26())].opponent
}
