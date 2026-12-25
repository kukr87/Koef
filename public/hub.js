Object.assign(dictionary,Object.fromEntries(`scouts|Скауты|Scouts|Recruteurs|Ojeadores|Scouts|Olheiros
reports19|Отчёты скаутов|Scout reports|Rapports de recrutement|Informes de ojeadores|Scoutingberichte|Relatórios dos olheiros
dispatch|Отправить на 7 дней|Send for 7 days|Envoyer 7 jours|Enviar 7 días|7 Tage entsenden|Enviar por 7 dias
ready19|Отчёт готов|Report ready|Rapport prêt|Informe listo|Bericht bereit|Relatório pronto
choose19|Подписать одного из двух|Sign one of two|Recruter un joueur sur deux|Fichar a uno de dos|Einen von zwei verpflichten|Contratar um dos dois
sign19|Подписать|Sign|Recruter|Fichar|Verpflichten|Contratar
prospects28|Кандидаты|Candidates|Candidats|Candidatos|Kandidaten|Candidatos
signings28|Можно подписать|Signings available|Recrutements possibles|Fichajes disponibles|Mögliche Verpflichtungen|Contratações disponíveis
trip19|Поиск игроков|Scouting|Recrutement|Ojeo|Spielersuche|Observação
talent19|Лучшие игроки|Top players|Meilleurs joueurs|Mejores jugadores|Beste Spieler|Melhores jogadores
active19|Активные лиги|Active leagues|Ligues actives|Ligas activas|Aktive Ligen|Ligas ativas
requests19|Заявки в друзья|Friend requests|Demandes d’amis|Solicitudes|Freundschaftsanfragen|Pedidos de amizade
sent19|Отправленные заявки|Sent requests|Demandes envoyées|Solicitudes enviadas|Gesendete Anfragen|Pedidos enviados
accept19|Принять|Accept|Accepter|Aceptar|Annehmen|Aceitar
decline19|Отклонить|Decline|Refuser|Rechazar|Ablehnen|Recusar
cancel19|Отменить|Cancel|Annuler|Cancelar|Abbrechen|Cancelar
new19|Новая тема|New topic|Nouveau sujet|Nuevo tema|Neues Thema|Novo tópico
subject19|Название темы|Topic title|Titre du sujet|Título del tema|Thementitel|Título do tópico
boardName19|Название ветки|Board name|Nom de rubrique|Nombre del foro|Forenname|Nome da secção
board19|Разделы форума|Forum boards|Rubriques|Secciones|Foren|Secções
answers19|Ответы|Replies|Réponses|Respuestas|Antworten|Respostas
back19|Назад|Back|Retour|Volver|Zurück|Voltar
maxSkill19|Максимум навыка|Max skill|Niveau maximal|Habilidad máxima|Max. Fähigkeit|Máximo da habilidade
mission19|Поездка|Trip|Mission|Viaje|Reise|Viagem
club19|Команда|Team|Équipe|Equipo|Team|Equipa`.split('\n').map(s=>{const [k,...w]=s.split('|');return [k,w]})))
const scoutNames=['Jack Palmer','Diego Vega','Daniel Stone']
const scoutLooks=[[5,3,3,2,1,1,1,2,1,2,2],[2,0,1,0,2,1,3,1,1,2,3],[3,1,5,1,1,1,1,0,0,2,4]]
function youthPlayer(id){
 const p=basePlayer(id)
 return {...p,num:'',specialty:specialtyFor(id,p.role)}
}
function missionPlace(m){return nationFlag(m.country)+' '+esc(countries[m.country].regions[m.region][lang])}
function academy(){
 const o=data.office
 const places=Object.entries(countries[o.country].regions).sort((a,b)=>a[1][lang].localeCompare(b[1][lang],locale()))
 return starter27()+`<div class="academy19"><div class="tools"><b>${tr('scouts')} · 15–18</b><b>${nationFlag(o.country)} ${nationName(o.country)}</b></div>
 <div class="scoutGrid">${scoutNames.map((name,i)=>{
 const m=o.missions.find(m=>m.scout===i&&!m.chosen)
 return `<div class="scout19"><div class="look19">${portrait(9+i,0,false,scoutLooks[i],'scout'+i)}<span>${icon(2)}</span></div><strong>${name}</strong>
 <small>${tr('mission19')} · ${money(o.scoutFees[i])}</small>
 ${m?`<small>${missionPlace(m)}</small><button class="action18" onclick="go(4,76)">${m.candidates?tr('ready19'):date18(m.finish,true)} →</button>`:
 `<form onsubmit="sendScout(event,${i})"><select name="region" required aria-label="${tr('region18')}"><option value="">${tr('region18')}</option>${places.map(([code,w])=>option16(code,w[lang],o.region)).join('')}</select>
 <button ${o.scoutFees[i]>data.perks.balance?'disabled':''}>${tr('dispatch')}</button></form>`}</div>`
 }).join('')}</div></div>`
}
function sendScout(e,scout){
 e.preventDefault()
 const region=e.target.region.value
 if(confirm(scoutNames[scout]+' · '+countries[data.office.country].regions[region][lang]+' · '+money(data.office.scoutFees[scout])+'?'))api('scout',{scout,region})
}
function academyAside(){
 const o=data.office
 const pairs=o.missions.filter(m=>m.candidates).length+Number(o.trial.length>0)
 return card(tr('trip19'),row(t(43),money(data.perks.balance))+row(tr('age'),'15–18')+row(tr('maxSkill19'),'10')+row(tr('prospects28'),pairs*2)+row(tr('signings28'),pairs)+`<button class="more" onclick="go(4,${page===4?76:4})">${page===4?tr('reports19'):tr('scouts')} →</button>`,4)
}
function scoutReports(){
 return data.office.missions.map(m=>`<section class="report19"><div class="tools"><b>${m.scout===-1?tr('trial27'):scoutNames[m.scout]}</b><small>${missionPlace(m)}</small></div>
 ${m.chosen?row('✓ '+basePlayer(m.chosen).name,date18(m.finish)):m.candidates?
 `<p>${tr('choose19')}</p>${m.candidates.map(id=>{
 const p=youthPlayer(id)
 return `<div class="candidate19"><div class="tools">${miniPlayer(p,'young')}<b>${p.name}<small>${position(p)} · ${ageText(p.age)}</small></b><strong>Σ ${p.total}</strong><button class="action18" onclick="signYouth(${id})">${tr('sign19')}</button></div><div class="youthSkills">${skillKeys.map((key,i)=>meter(key,p.skills[i])).join('')}</div></div>`
 }).join('')}`:`<small>${date18(m.started)} → ${date18(m.finish,true)}</small>${progress18(Math.min(Date.now()-m.started,604800000),604800000)}`}</section>`).join('')||row(t(52))+`<button class="more" onclick="go(4)">${tr('scouts')} →</button>`
}
function signYouth(id){
 if(confirm(tr('choose19')+' · '+basePlayer(id).name+'?'))api('signYouth',{id})
}
function staffPage(){
 const {members,grades}=data.office
 return `<div class="box18"><div class="tools">${tr('staffLimit')}<b>${members.length}/3</b></div><div class="staffGrid">${staff18.map((name,i)=>{
 const hired=members.includes(i)
 return `<div class="staffSlot"><button class="person18" aria-pressed="${hired}" ${!hired&&members.length>=3?'disabled':''} onclick="toggleStaff(${i})">${face18(i+8,looks18[i],'job'+i)}<b>${name}</b><small>${i===4?tr('accountant34'):terms('jobs18')[i]}</small><em>${hired?'✓':'+'}</em></button>
 ${hired?`<div class="level19">${tr('coachLvl')} ${grades[i]}/5<div>${[1,2,3,4,5].map(n=>`<button class="${grades[i]>=n?'lit':''}" aria-label="${tr('coachLvl')} ${n}" onclick="grade19(${i},${n})">${n}</button>`).join('')}</div><small class="effect21">${staffEffect21(i,grades[i])}</small></div>`:''}</div>`
 }).join('')}</div></div>`
}
function grade19(i,n){
 const grades=data.office.grades.slice()
 grades[i]=n
 api('hire',{members:data.office.members,grades})
}
let currentThread=Number(location.hash.match(/^#forum\/(\d+)$/)?.[1]||0)
function forumHeader(p,key){
 return byline(p,key).replace('<time>','<small>Northbridge FC</small><time>')
}
function message19(p,kind){
 return `<div class="chatPost">${forumHeader(p,kind)}<p>${esc(p.msg)}</p></div>`
}
function openThread(id){
 const r=data.social.threads.find(r=>r.id===id)
 if(!r)return
 if(busy){setTimeout(()=>{if(section===5)openThread(id)},120);return}
 go(5,board39(r.branch));currentThread=id
 history.replaceState(null,'','#forum/'+id)
 api('discussion')
}
function forumAside(){
 return card(t(5),data.social.threads.slice(0,10).map(r=>`<button class="rank18" onclick="openThread(${r.id})"><span>${esc(r.subject)}<small>${esc(r.author)} · ${t(board39(r.branch))}</small></span><b>${r.messages-1}</b></button>`).join('')||row(t(52)),5)
}
function friendRow(name,buttons,key){
 return `<div class="friend19">${face18(1,data.faces[name]||[0,1,0,1,1,1,0,1,0,0,0],key+name)}<button class="managerLink22" onclick="visitManager22('${esc(name)}')">${esc(name)}<small>Northbridge FC</small></button>${buttons}</div>`
}
function friendsPage(){
 const s=data.social
 const act=(a,name,label)=>`<button class="action18" onclick="api('${a}',{target:'${name}'})">${label}</button>`
 const item=p=>({build:terms('stands')[p.detail],buy:listings[p.detail-1]?.name,press:p.detail,thread:p.detail,scout:scoutNames[p.detail]||tr('trial27')})[p.kind]
 return `<form onsubmit="submitData(event,'friend')"><button type="button" class="lookup22" onclick="visitManager22(this.form.elements.target.value)">${icon(2)} ${t(11)}</button>${input('target',48)}<button>＋ ${t(50)}</button></form>`+
 (incoming79(data).length?'<h2>'+tr('friendly26')+'</h2>'+incoming79(data).map(g=>row(esc(g.host)+'<small>'+date26(g.at)+' · '+time34(g.at)+'</small>',replies79(g))).join(''):'')+
 (s.invitations.length?`<h2>${tr('requests19')}</h2>`+s.invitations.map(n=>friendRow(n,act('accept',n,tr('accept19'))+act('decline',n,tr('decline19')),'in')).join(''):'')+
 (s.sent.length?`<h2>${tr('sent19')}</h2>`+s.sent.map(n=>friendRow(n,act('cancelInvite',n,tr('cancel19')),'out')).join(''):'')+
 `<h2>${t(8)} · ${data.friends.length}${data.club.premium?'':' / 10'}</h2>`+
 data.friends.map(f=>friendRow(f.name,`${Date.now()-f.seen<45000?'<i class="dot19"></i>':''}<button title="${t(9)}" onclick="recipient='${f.name}';go(9)">${icon(9)}</button>`+act('delete',f.name,'×'),'friend')).join('')+
 `<h2>${t(51)}</h2>`+(s.feed.map((p,i)=>message19({...p,id:i,msg:t(({build:16,buy:3,press:0,thread:5,scout:4})[p.kind])+' · '+item(p)},'feed')).join('')||row(t(52)))
}
function count19(n){return n?`<b class="alert19">${n}</b>`:''}
function mailPage(){
 return tourMail92()+`<form onsubmit="submitData(event,'post')">${input('target',48)}${input('msg',47)}<button>${t(49)}</button></form>`+data.posts.filter(p=>!p.target.startsWith('#')&&!data.tour?.mail.some(m=>m.post===p.id)).reverse().map(p=>message19({...p,msg:'→ '+p.target+' · '+p.msg},'mail')+(p.author!==data.user?`<button class="more" onclick="recipient='${p.author}';go(9);document.querySelector('[name=msg]').focus()">${tr('reply34')} ↩</button>`:'')).join('')
}
function markRead19(){
 if(page!==9||!data.social?.unread||document.hidden)return
 const lastID=data.posts.filter(p=>p.target===data.user).at(-1)?.id
 if(lastID)setTimeout(()=>{if(!busy&&page===9&&data.social?.unread)api('readMail',{lastID})},80)
}
