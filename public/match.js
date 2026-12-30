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
warning|Опыт ≤ 2 · все линии с 35′ −10%, с 46′ −5%, с 70′ −15%|Experience ≤ 2 · risk of confusion|Expérience ≤ 2 · risque de confusion|Experiencia ≤ 2 · riesgo de confusión|Erfahrung ≤ 2 · Verwechslungsgefahr|Experiência ≤ 2 · risco de confusão
reports|Недельные отчёты|Weekly reports|Bilans hebdomadaires|Informes semanales|Wochenberichte|Relatórios semanais
nextReport|Следующий отчёт|Next report|Prochain bilan|Próximo informe|Nächster Bericht|Próximo relatório
weekPlan|Лига · Вт и Сб|League · Tue & Sat|Ligue · Mar et sam|Liga · Mar y sáb|Liga · Di und Sa|Liga · Ter e sáb
included|Тренируются|Training|À l’entraînement|Entrenan|Im Training|Em treino
excluded|Без тренировки|Not training|Au repos|Sin entrenar|Trainingsfrei|Sem treino
commentary|Комментарий матча|Match commentary|Fil du match|Relato del partido|Spielbericht|Relato do jogo
maintain24|Поддержание|Maintenance|Maintien|Mantenimiento|Erhalt|Manutenção
passRule|Все нападающие, затем полузащитники ближе к центру. Всего до пяти.|Forwards first, then central midfielders. Up to five.|Attaquants puis milieux centraux. Cinq maximum.|Delanteros y luego medios centrales. Máximo cinco.|Stürmer, dann zentrale Mittelfeldspieler. Maximal fünf.|Atacantes e depois meias centrais. Até cinco.`.split('\n').map(line=>{const [key,...words]=line.split('|');return [key,words]})))
function archivePage(){
 const historyPage=page===74
 return card(tr(historyPage?'clubHistory':'deals'),`<div class="tools"><button onclick="go(0)">← ${t(0)}</button>${historyPage?'':`<select onchange="document.querySelector('.archiveRows').innerHTML=transferRows(Infinity,+this.value)||row(t(52))"><option value="0">${tr('allYears')}</option>${[8].map(y=>`<option value="${y}">${t(30)} ${season48(y)}</option>`).join('')}</select>`}</div><div class="archiveRows">${historyPage?seasons.map(seasonRow).join(''):transferRows(Infinity)}</div>`,historyPage?15:3)
}
function honoursPage(n=0){
 const list=earned(),pages=Math.ceil(list.length/10)
 return `<div class="honourShelf"><div class="awards">${list.slice(n*10,n*10+10).map((a,i)=>trophy(a,i)).join('')}</div>${pages>1?`<div class="tools"><button onclick="this.closest('.honourShelf').outerHTML=honoursPage(${(n+pages-1)%pages})">←</button>${n+1}/${pages}<button onclick="this.closest('.honourShelf').outerHTML=honoursPage(${(n+1)%pages})">${tr('others')} →</button></div>`:''}</div>`
}
dictionary.pattern46=['Рисунок','Pattern','Motif','Diseño','Muster','Padrão']
dictionary.stripes46=['Без полос,Тонкие горизонтальные,Тонкие вертикальные,Диагональ ↘','Plain,Horizontal,Thin vertical,Diagonal ↘','Uni,Horizontales,Verticales fines,Diagonale ↘','Lisa,Horizontales,Verticales finas,Diagonal ↘','Einfarbig,Waagerecht,Dünn senkrecht,Diagonal ↘','Lisa,Horizontais,Verticais finas,Diagonal ↘']
// Recolour the silver fabric while retaining shadows, highlights and gold piping.
function shirtMarks270(color,ink,style,player){
 return ` <g style="filter:drop-shadow(0 1px 1px #0005)">
 <g transform="translate(88 36) scale(.28)">${shieldArt(player?.club??0,style)}</g>
 <text x="54" y="52" text-anchor="middle" fill="${ink==='#ffffff'?'#ffda80':ink}" font-family="Arial" font-weight="900" font-size="17">${player?Number(player.num)||"":10}</text>

 ${sponsorMark(76,84,59,ink,player?.sponsor||style?.brand)}
 </g>`
}
function displayShirt190(color,pattern,style,rack=false,player=null){
 const id='jersey190_'+(++stripeId46)
 const ink=kitInk(color)
 const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
 const channels=rgb.map((v,i)=>{
  const tone=x=>Math.min(1,x*v)
  const white=x=>v+(1-v)*x
  const values=[0,tone(.08),tone(.19),tone(.33),tone(.55),tone(.79),v,white(.27),1]
  return `<feFunc${'RGB'[i]} type="table" tableValues="${values.join(' ')}"/>`
 }).join('')
 const panel='M29 24L58 10Q58 16 76 29Q94 16 94 10L123 24L115 62Q105 91 117 147Q76 153 35 147Q47 91 36 62Z'
 return `<svg viewBox="0 0 152 152" class="${player?"squadShirt":"shirt"}" aria-hidden="true" ${player?'x="-137" y="124" width="274" height="274"':""}>
 <defs><filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
 <feComponentTransfer result="tinted">${channels}</feComponentTransfer>
 <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 -5 0 0" result="gold"/>
 <feComposite in="SourceGraphic" in2="gold" operator="in"/>
 <feComposite in2="tinted" operator="over"/>
 </filter></defs>
 ${player?`<clipPath id="${id}Waist"><path d="M39 74H113L116 99V148H36V99Z"/></clipPath>
 <g clip-path="url(#${id}Waist)"><use href="#${id}Fabric" transform="translate(-6.08 0) scale(1.08 1)"/></g>`:''}
 <image id="${id}Fabric" href="/jersey190.webp?v=191" width="152" height="152" filter="url(#${id})"/>
 ${stripes46(pattern,color,panel,true)}
 ${shirtMarks270(color,ink,style,player)}</svg>${rack?`<svg class="rack191" viewBox="0 0 1024 1536" aria-hidden="true">
 <image href="/rack191.webp" width="1024" height="1536" filter="url(#${id})"/>
 </svg>`:''}`
}
function kits(colors=data.club.colors||[kitColor(0),'#113675','#f6f9ff','#135fee'],edit=false,patterns=data.club.patterns||[0,0],style,rack=false){
 return `<div class="pairKits">${[0,2].map(i=>`<div><b>${tr(i?'awayKit':'homeKit')}</b><div class="garment">${displayShirt190(colors[i],patterns[i/2],style,rack)}${style&&!rack?shorts82(colors[i+1],colors[i],style):''}</div>${edit?`<label>${tr('jersey')}<input type="color" value="${colors[i]}"></label><label class="pattern46">${tr('pattern46')}<select>${terms('stripes46').map((name,n)=>option16(n,name,patterns[i/2])).join('')}</select></label>`:''}</div>`).join('')}</div>`
}
function editKit(){
 if(!data.club.premium)return
 const box=popup(tr('uniform'),`<div class="kitEdit">${kits(undefined,true)}<button class="saveLook">${tr('save')}</button></div>`)
 // The stored kit still has alternating shirt and shorts colours.
 const pick=()=>{
   const [home,away]=box.querySelectorAll('input[type=color]')
   return [home.value,data.club.colors?.[1]||'#113675',away.value,data.club.colors?.[3]||'#135fee']
 }
 const patterns=()=>Array.from(box.querySelectorAll('.pattern46 select'),p=>Number(p.value))
 box.oninput=()=>{
   const tmp=document.createElement('div')
   tmp.innerHTML=kits(pick(),false,patterns())
   box.querySelectorAll('.garment').forEach((el,i)=>el.innerHTML=tmp.querySelectorAll('.garment')[i].innerHTML)
 }
 box.querySelector('.saveLook').onclick=()=>api('kit',{colors:pick(),patterns:patterns()})
}
function trainingSelection(cup,plan=selectedPlan34(cup),team=roster()){

 const formation=plan?.formation||'4-4-2'
 const ids=team.map(p=>p.id)
 if(plan?.lineup?.every(id=>ids.includes(id)))return {formation,zones:plan.zones,lineup:plan.lineup,subs:plan.subs?.filter(s=>ids.includes(s.in))||[]}
 return {formation,lineup:autoEleven(ids,formation,id=>team.find(p=>p.id===id))}
}
function matchPortrait280(p,team,kit,slot){
 const originalClub=kit.club
 kit={...kit,field228:true}
 if(kit.club<0||kit.club>=teams.length)kit.club=1
 kit.crest228=team.design?{design:team.design}:kit.club?originalClub<0?{title:team.name}:seat48(kit.club)||{}:data.club
 const style=p.style255||(!kit.club&&data.club.styles?.[p.id])
 return portrait(p.face||p.id,p.num,false,null,slot,kit,style?{...p,style255:{...style,armband:team.captain===p.id?style.armband:null}}:p)
}
function pitchPortrait228(p,team,line,away,slot){
 const name=team.name||teams[0]
 const kit=shirt45({...team,name,awayKit:team.awayKit??away},line)
 const face=matchPortrait280(p,team,kit,'field'+slot+p.id)
 const red=team.dismissed?.includes(p.id)
 const card=red?'red':team.bookings?.[p.id]?'yellow':''
 return '<span class="bust228">'+face.replace('-134 0 268 348','-115 0 230 234')+'</span>'+
  (card?'<i class="'+card+'27"></i>':'')+trait34(p)+'<b>'+p.num+'</b>'
}
function miniPlayer(p,slot){
 return `<span class="face">${portrait(p.face||p.id,p.num,true,null,slot+p.id,null,p)}</span>`
}
function groupPage(){
 const {skill,intensity}=data.coach
 return `<div class="drill">
 <div class="tools"><b>${tr('weekPlan')}</b><span>90′ + 90′ × ½ = 135′</span></div>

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
 return `<div class="blockMeter ${max===8?(value<=2?"low48":value===3?"mid48":"high48"):""}"><span>${label}</span><div>${Array.from({length:max},(_,i)=>`<i class="${i<value?'filled':''}"></i>`).join('')}</div><b>${value}/${max}</b></div>`
}
dictionary.head45=['Главный тренер','Head coach','Entraîneur principal','Entrenador principal','Cheftrainer','Treinador principal']
dictionary.goal45=['ГООЛ!','GOAL!','BUUUT !','¡GOOOL!','TOOOR!','GOLO!']
function headCoach45(name){
 const signed=data?.office?.contracts?.find(c=>c.job===5)?.person
 if(name===teams[0]&&signed)return signed
 if(name===teams[0]&&data?.club?.staff)return data.club.staff[0]
 if(name===teams[0])return {id:7,name:'Oliver Brooks',look:[3,2,3,0,1,1,1,1,0,0,0]}
 const id=Array.from(name).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,17)
 const rand=randomFor(id)
 const first='Ian Martin Robert James Alan Paul Diego Marcus Thomas George Victor Carlo'.split(' ')
 const last='Kerr Jensen Hill Walker Holt Nolan Gray Foster Blake Murphy Porter Wilson Silva Lane Stone Moore'.split(' ')
 return {id,name:first[rand(first.length)]+' '+last[rand(last.length)],look:[rand(7),rand(6),rand(7),rand(4),rand(3),0,rand(4),rand(4),rand(2),rand(2)*2,rand(5)]}
}
function coachCard(){
 const coach=data.coach
 const head=headCoach45(teams[0])
 const face=data.club.bot?robot48(true,null,head.look):portrait(head.id,0,true,head.look,'coach')
 return card(tr('coachTitle'),`<div class="coachInfo"><span class="face">${face}</span><b>${head.name}</b></div>${row(tr('temper'),coach.temper==null?tr('hidden109'):terms('temperaments')[coach.temper])}${blocks(tr('coachLvl'),coach.level,5)}${blocks(tr('leader'),coach.leadership,10)}`,10)
}
function trainingLetters295(){
 const current=Object.values(data.coach.week||{})
 const reports=[...(current.length?[{rows:current}]:[]),...data.coach.reports]
 const week=['Текущая неделя','This week','Cette semaine','Esta semana','Diese Woche','Esta semana'][lang]

 const coach=data.coach
 return card(page===94?'Тренерский штаб · '+tr('reports'):tr('reports'),`<div class="tools">${tr('nextReport')}<b>${date26(coach.next)}</b></div>`+(!reports.length?row(t(52)):'')+reports.map(({date,rows},index)=>`<details class="cupPast" ${!index||current.length&&index===1?'open':''}><summary>${!date?week:new Date(date).toLocaleDateString(locale(),{timeZone:data.schedule.zone})}</summary>${!rows.length?row(t(52)):rows.map((r,i)=>{
  const p=players.find(p=>p.id===r.id)||data.office.incoming[r.id]||(r.id>=2000000?youthPlayer(r.id):r.id>1000000?purchasedPlayer({id:r.id-1000000}):giftPlayer({id:r.id-35}))
  const delta=(from,to)=>`<b class="${to>from?'increase':to<from?'decrease':''}">${from} → ${to}</b>`
  return `<div class="reportLine">${miniPlayer(p,'weekly'+index+'x'+i+'x')}<div>${p.name} · ${minutePair133(r.minutes,r.played)}<small>${tr(skillKeys[r.skill])} ${delta(r.old,r.level)}</small><small>${tr('stamina')} ${delta(r.stamina,r.energy)}</small></div></div>`
 }).join('')}</details>`).join(''),15)
 }
function coachAside(){
 const coach=data.coach
 return coachCard()+trainingLetters295()+calculator26()+card(tr('schemes'),formations.map(f=>blocks(f,coach.experience[f]||0,8)).join('')+`<small class="danger">${tr('warning')}</small>`,12)
}
dictionary.red46=['Красная карточка','Red card','Carton rouge','Tarjeta roja','Rote Karte','Cartão vermelho']
