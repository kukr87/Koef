Object.assign(dictionary,Object.fromEntries(`subject|Тема пресс-релиза|Headline|Titre|Título|Überschrift|Título
homeKit|Домашняя|Home|Domicile|Local|Heim|Casa
awayKit|Гостевая|Away|Extérieur|Visitante|Auswärts|Fora
jersey|Футболка|Shirt|Maillot|Camiseta|Trikot|Camisa
shorts|Шорты|Shorts|Short|Pantalón|Hose|Calções
allYears|Все сезоны|All seasons|Toutes les saisons|Todas las temporadas|Alle Saisons|Todas as temporadas
others|Другие|More|Autres|Otros|Weitere|Outros
coachTitle|Тренер|Coach|Entraîneur|Entrenador|Trainer|Treinador
coachLvl|Уровень|Level|Niveau|Nivel|Stufe|Nível
leader|Лидерство|Leadership|Leadership|Liderazgo|Führung|Liderança
schemes|Опыт построений|Formation experience|Expérience tactique|Experiencia táctica|Formationserfahrung|Experiência tática
warning|Опыт ≤ 2 · с 35′ все линии −15%, с 80′ −25%|Experience ≤ 2 · risk of confusion|Expérience ≤ 2 · risque de confusion|Experiencia ≤ 2 · riesgo de confusión|Erfahrung ≤ 2 · Verwechslungsgefahr|Experiência ≤ 2 · risco de confusão
reports|Недельные отчёты|Weekly reports|Bilans hebdomadaires|Informes semanales|Wochenberichte|Relatórios semanais
nextReport|Следующий отчёт|Next report|Prochain bilan|Próximo informe|Nächster Bericht|Próximo relatório
weekPlan|Каждое воскресенье|Every Sunday|Chaque dimanche|Cada domingo|Jeden Sonntag|Todo domingo
included|Тренируются|Training|À l’entraînement|Entrenan|Im Training|Em treino
excluded|Без тренировки|Not training|Au repos|Sin entrenar|Trainingsfrei|Sem treino
commentary|Комментарий матча|Match commentary|Fil du match|Relato del partido|Spielbericht|Relato do jogo
maintain24|Поддержание|Maintenance|Maintien|Mantenimiento|Erhalt|Manutenção
passRule|Все нападающие, затем полузащитники ближе к центру. Всего до пяти.|Forwards first, then central midfielders. Up to five.|Attaquants puis milieux centraux. Cinq maximum.|Delanteros y luego medios centrales. Máximo cinco.|Stürmer, dann zentrale Mittelfeldspieler. Maximal fünf.|Atacantes e depois meias centrais. Até cinco.`.split('\n').map(line=>{const [key,...words]=line.split('|');return [key,words]})))
function archivePage(){
 const historyPage=page===74
 return card(tr(historyPage?'clubHistory':'deals'),`<div class="tools"><button onclick="go(0)">← ${t(0)}</button>${historyPage?'':`<select onchange="document.querySelector('.archiveRows').innerHTML=transferRows(Infinity,+this.value)||row(t(52))"><option value="0">${tr('allYears')}</option>${[8,...seasons.map(s=>s[0])].map(y=>`<option value="${y}">${t(30)} ${y}</option>`).join('')}</select>`}</div><div class="archiveRows">${historyPage?seasons.map(seasonRow).join(''):transferRows(Infinity)}</div>`,historyPage?15:3)
}
function honoursPage(n=0){
 const list=earned(),pages=Math.ceil(list.length/10)
 return `<div class="honourShelf"><div class="awards">${list.slice(n*10,n*10+10).map((a,i)=>trophy(a,i)).join('')}</div>${pages>1?`<div class="tools"><button onclick="this.closest('.honourShelf').outerHTML=honoursPage(${(n+pages-1)%pages})">←</button>${n+1}/${pages}<button onclick="this.closest('.honourShelf').outerHTML=honoursPage(${(n+1)%pages})">${tr('others')} →</button></div>`:''}</div>`
}
function kits(colors=data.club.colors||[kitColor(0),'#113675','#f6f9ff','#135fee'],edit=false){
 return `<div class="pairKits">${[0,2].map(i=>`<div><b>${tr(i?'awayKit':'homeKit')}</b><div class="garment">${shirt(0,colors[i])}<svg viewBox="0 0 152 76"><path d="M38 3Q76 9 114 3L126 67L82 72L76 43L70 72L26 67Z" fill="${colors[i+1]}" stroke="#fff5"/><path d="M38 4L26 67L36 68L45 5M114 4L126 67L115 68L107 5M76 24L63 72L70 72L76 43L82 72L89 72Z" fill="#0003"/><path d="M37 11Q76 17 115 11M27 61L70 66M82 66L125 61" fill="none" stroke="#fff6" stroke-width="3"/><g transform="translate(94 36) scale(.23)">${shieldArt(0)}</g></svg></div>${edit?['jersey','shorts'].map((k,j)=>`<label>${tr(k)}<input type="color" value="${colors[i+j]}"></label>`).join(''):''}</div>`).join('')}</div>`
}
function editKit(){
 const box=popup(tr('uniform'),`<div class="kitEdit">${kits(undefined,true)}<button class="saveLook">${tr('save')}</button></div>`)
 const pick=()=>Array.from(box.querySelectorAll('input'),p=>p.value)
 box.oninput=()=>{
   const tmp=document.createElement('div')
   tmp.innerHTML=kits(pick())
   box.querySelectorAll('.garment').forEach((el,i)=>el.innerHTML=tmp.querySelectorAll('.garment')[i].innerHTML)
 }
 box.querySelector('.saveLook').onclick=()=>api('kit',{colors:pick()})
}
function trainingSelection(cup,plan=selectedPlan34(cup)){
 const team=roster()

 const formation=plan?.formation||'4-4-2'
 const ids=team.map(p=>p.id)
 if(plan?.lineup?.every(id=>ids.includes(id)))return {formation,lineup:plan.lineup,subs:plan.subs?.filter(s=>ids.includes(s.in))||[]}
 return {formation,lineup:autoEleven(ids,formation,id=>team.find(p=>p.id===id))}
}
function miniPlayer(p,slot){
 return `<span class="face">${portrait(p.face||p.id,p.num,true,null,slot+p.id)}</span>`
}
function groupPage(){
 const {skill,intensity}=data.coach
 return `<div class="drill">
 <div class="tools"><b>${tr('weekPlan')} · 17:00</b><span>90 min</span></div>
 ${activeGrade(2)?`<div class="assist21">${icon(14)} ${terms('jobs18')[2]} · ${tr('speed21')} +${activeGrade(2)*5}%</div>`:''}
 <div class="drillTabs">${skillKeys.map((k,i)=>`<button value="${i}" aria-pressed="${skill===i}" onclick="this.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===this));updateDrill()">${tr(k)}</button>`).join('')}</div>
 <div class="splitLoad">${loadText(skill,intensity)}</div>
 <input aria-label="${tr('intensity')}" type="range" min="0" max="100" value="${intensity}" oninput="updateDrill()">
 <div class="tools"><button class="saveLook" onclick="api('schedule',drillSettings())">${tr('save')}</button></div>
 <div id="previewTraining">${trainingPreview(skill,intensity)}</div></div>`
}
function loadText(skill,intensity){
 return `<b>${tr(skillKeys[skill])} · ${intensity}%</b><b>${tr('stamina')} · ${100-intensity}%</b>`
}
function drillSettings(){
 const field=document.querySelector('.drill')
 return {skill:+field.querySelector('[aria-pressed=true]').value,intensity:+field.querySelector('input').value}
}
function updateDrill(){
 const {skill,intensity}=drillSettings()
 document.querySelector('.splitLoad').innerHTML=loadText(skill,intensity)
 document.querySelector('#previewTraining').innerHTML=trainingPreview(skill,intensity)
}
function trainingPreview(skill,intensity){
 const team=roster(),week=trainingWeek34(skill)
 const slots=slotsFor('5-5-3')
 const field=[3,2,1,0].map(line=>`<div>${slots.filter(s=>s.line===line).map(s=>
  `<span class="${trains(s,skill)?'receives':'rests'}"><b>?</b></span>`).join('')}</div>`).join('')
 return `<div class="practiceField">${field}</div>${week}`
}
function shortDate(time){
 return new Date(time).toLocaleDateString(locale(),{day:'numeric',month:'short',timeZone:data.schedule.zone})
}
function risk(formation){
 return (data.coach.experience[formation]||0)<=2?`<small class="danger">${tr('warning')}</small>`:''
}
function blocks(label,value,max){
 return `<div class="blockMeter"><span>${label}</span><div>${Array.from({length:max},(_,i)=>`<i class="${i<value?'filled':''}"></i>`).join('')}</div><b>${value}/${max}</b></div>`
}
function coachCard(){
 const coach=data.coach
 const face=portrait(7,0,true,[3,2,3,0,1,1,1,1,0,0,0],'coach')
 return card(tr('coachTitle'),`<div class="coachInfo"><span class="face">${face}</span><b>Oliver Brooks</b></div>${blocks(tr('coachLvl'),coach.level,5)}${blocks(tr('leader'),coach.leadership,10)}`,10)
}
function coachAside(){
 let saturday=data.coach.next

 const coach=data.coach
 return coachCard()+calculator26()+card(tr('schemes'),formations.map(f=>blocks(f,coach.experience[f]||0,8)).join('')+`<small class="danger">${tr('warning')}</small>`,12)
 +card(tr('reports'),`<div class="tools">${tr('nextReport')}<b>${shortDate(saturday)}</b></div>`+coach.reports.map(({date,rows},index)=>`<details class="cupPast" ${!index?'open':''}><summary>${new Date(date).toLocaleDateString(locale(),{timeZone:data.schedule.zone})}</summary>${rows.map((r,i)=>{
  const p=players.find(p=>p.id===r.id)||data.office.incoming[r.id]||(r.id>=2000000?youthPlayer(r.id):r.id>1000000?purchasedPlayer({id:r.id-1000000}):giftPlayer({id:r.id-35}))
  const delta=(from,to)=>`<b class="${to>from?'increase':to<from?'decrease':''}">${from} → ${to}</b>`
  return `<div class="reportLine">${miniPlayer(p,'weekly'+index+'x'+i+'x')}<div>${p.name} · ${r.minutes} min<small>${tr(skillKeys[r.skill])} ${delta(r.old,r.level)}</small><small>${tr('stamina')} ${delta(r.stamina,r.energy)}</small></div></div>`
 }).join('')}</details>`).join(''),15)
}
