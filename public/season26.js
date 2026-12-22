Object.assign(dictionary,Object.fromEntries(`portion26|Доля тренировки|Training share|Part de formation|Parte del entrenamiento|Trainingsanteil|Parcela do treino
calc26|Калькулятор тренировок|Training calculator|Calcul d’entraînement|Calculadora de entrenamiento|Trainingsrechner|Calculadora de treino
target26|Цель|Target|Objectif|Objetivo|Ziel|Meta
sessions26|занятий|sessions|séances|sesiones|Einheiten|sessões
limit26|До 36 лет цель недостижима|Target unreachable by 36|Objectif inaccessible avant 36 ans|Meta inalcanzable antes de los 36|Ziel bis 36 nicht erreichbar|Meta inalcançável até os 36
weather26|Ясно,Дождь,Облачно,Жара|Sunny,Rain,Cloudy,Hot|Soleil,Pluie,Nuageux,Chaleur|Sol,Lluvia,Nublado,Calor|Sonnig,Regen,Bewölkt,Heiß|Sol,Chuva,Nublado,Calor
dead26|Штрафной,Угловой,Пенальти|Free kick,Corner,Penalty|Coup franc,Corner,Penalty|Tiro libre,Córner,Penalti|Freistoß,Ecke,Elfmeter|Falta,Escanteio,Pênalti
welcome26|Добрый вечер! Сегодня играют|Welcome! Tonight’s teams|Bienvenue ! Ce soir|¡Bienvenidos! Hoy juegan|Willkommen! Heute spielen|Boas-vindas! Hoje jogam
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
 ${opts('level',tr('coachLvl'),0,24,level)}${opts('target',tr('target26'),1,25,Math.min(25,level+1))}
 ${opts('trainer',tr('coachTitle'),1,5,data.coach.level)}${opts('leader',tr('leader'),1,10,data.coach.leadership)}
 ${opts('assistant',terms('jobs18')[2],0,5,activeGrade(2))}${opts('minutes','min',0,90,90)}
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
   f.target.value=Math.min(25,+f.level.value+1)
 }
 if(changed==='level'||+f.level.value>=+f.target.value)f.target.value=+f.level.value+1
 const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,+v]))
 const now=Date.now()
 const locked=!changed||changed==='player'||changed==='skill'
 if(locked&&(p.age>35||p.skills[skill]===25)){
   form.querySelector('output').textContent=p.age>35?tr('maintain24'):'25 / 25 · MAX'
   return
 }
 const current=p.age===values.age&&p.days===values.days&&p.skills[skill]===values.level
 const progress=current?earnedShare(data.coach,p.id+'-'+skill,p.age,values.level):0
 const gains=projectGrowth({...values,zone:data.coach.zone,progress,next:data.coach.next,tick:current?data.coach.ageTick[p.id]??now:now})
 form.querySelector('.wide26 b').textContent=values.intensity+'%'
 const last=gains.at(-1)
 const points=trainingPoints(values.intensity,values.assistant,values.minutes)
 const weeks=(1-progress)*workload(values.age,values.level,values.trainer,values.leader)/points
 const rate=Number.isFinite(weeks)?`<div>${values.level} → ${values.level+1} <b>≈ ${weeks.toLocaleString(locale(),{maximumFractionDigits:3})} ${tr('week')}</b></div>`:''
 
 form.querySelector('output').innerHTML=`<div>${tr('portion26')} <b>${(creditedMinutes(values.minutes)/90).toLocaleString(locale(),{style:'percent',maximumFractionDigits:2})}</b></div>`+rate+(last?.level===values.target?`<strong>${last.sessions} ${tr('week')} · ${last.sessions*7} ${tr('days')}</strong>`:`<strong>${points?tr('limit26'):tr('portion26')+' · 0%'}</strong>`)+gains.map((g,i)=>`<div><b>${g.level-1} → ${g.level} · ${g.sessions-(gains[i-1]?.sessions||0)} ${tr('week')}</b> ${date18(g.at)}</div>`).join('')
}
Object.assign(dictionary,{
 unavailable26:['Проверьте ник и свободную дату у обоих клубов.','Check the name and both clubs’ availability.','Vérifiez le nom et la disponibilité des clubs.','Comprueba el nombre y la fecha de ambos clubes.','Name und Termin beider Teams prüfen.','Verifique o nome e a data dos clubes.'],
 spare26:['Свободные вторники · состав кубка','Free Tuesdays · cup lineup','Mardis libres · effectif de coupe','Martes libres · alineación de copa','Freie Dienstage · Pokalaufstellung','Terças livres · escalação da copa']
})
function date26(at){
 return new Date(at).toLocaleString(locale(),{timeZone:data.schedule.zone,weekday:'short',day:'numeric',month:'short',year:'numeric'})
}
function friendlies26(){
 const {games,dates}=data.schedule
 if(!data.coach.eliminated?.[data.schedule.number])return card(tr('friendly26'),row(tr('locked34')),15)
 const invite=dates.length?`<form class="invite26" onsubmit="event.preventDefault();api('invite26',{guest:this.guest.value.trim(),at:+this.at.value})"><input name="guest" required maxlength="16" placeholder="${t(48)}"><select name="at">${dates.map(d=>option16(d,date26(d),dates[0])).join('')}</select><button>${tr('invite26')}</button></form>`:''
 return card(tr('friendly26'),pool34()+invite+games.map(g=>{
   const home=g.host===data.user
   const reply=(action,label)=>`<button class="reply26" onclick="api('${action}',{id:${g.id}})">${label}</button>`
   return row((g.status?matchId37('friendly-'+g.at):'')+esc(home?g.guest:g.host)+'<small>'+date26(g.at)+'</small>',g.score?(home?g.score:g.score.slice().reverse()).join(' : '):g.status?(g.at>Date.now()?'✓ '+planButton(true,false,'friendly-'+g.at):'● LIVE'):(!home?reply('accept26',tr('accept26')):'')+reply('cancel26','×'))
 }).join(''),15)
}

function oldScore26(round){
 const g=leagueData(8).rounds[round-1][0]
 return g.a==null?'–':(g.home?[g.b,g.a]:[g.a,g.b]).join(' : ')
}
function nextOpponent26(){
 return data.schedule.rounds[Math.min(29,currentRound26())].opponent
}
