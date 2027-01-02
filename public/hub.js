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
 const report=data.office.missions?.find(m=>m.chosen===id||m.candidates?.includes(id))
 Object.assign(p,data.office.incoming?.[id]||report?.prospects?.[report.candidates?.indexOf(id)])
 const name=data.office.incoming?.[id]?.name||report?.chosenName||report?.names?.[report.candidates?.indexOf(id)]||p.name
 return {...p,name,nationality:report?.country||data.office.country,num:'',specialty:specialtyFor(id,p.role)}
}
function scoutRegion406(code,iso){
 const row=regionChoices411(code).find(r=>r[7]===iso||r.aliases?.includes(iso))
 if(row)return row[1]
 const name=countries[code]?.regions[iso]?.[1]
 return name?place319(shortRegion319(iso,name)):({'UA-40':'Sevastopol','UA-43':'Simferopol'})[iso]||'—'
}
function missionPlace(m){return nationFlag(m.country)+' '+nationName(m.country)+' · '+esc(scoutRegion406(m.country,m.region))}
function academy(){
 const o=data.office
 const cards=[]
 let free
 for(let i=0;i<3;i++){
  const job=o.scoutJobs?.find(j=>j.scout===i)
  const m=o.missions.find(m=>m.scout===i&&!m.agent&&!m.chosen&&!m.declined)
  if(!job&&!m){free??=i;continue}
  const person=job?.person||m.singlePerson||{name:scoutNames[i],id:data.club.staff?.[i+1]?.id||9+i,look:scoutLooks[i]}
  const ready=o.missions.filter(r=>r.scout===i&&r.candidates&&(!job||r.agent===person.name)).length
  cards.push(`<div class="scout19"><div class="look19">${portrait(person.id,0,false,person.look,'scout'+i)}<span>${icon(2)}</span></div>
   <strong>${esc(person.name)}</strong>${ageBadge401(person)}
   <small>${tr(job?'weeklyPay341':'mission19')} · ${priceT(job?job.fee:m.cost)}</small>
   <small>${missionPlace(job||m)}</small>
   <button class="action18" onclick="go(4,76)">${ready?tr('ready19')+' · '+ready:date18(job?.next??m.finish,true)} →</button>
   ${job?`<button class="release399" onclick="fire399(${i})">${tr('release109')}</button>`:''}</div>`)
 }
 const add=free===undefined?'':`<button class="add402" onclick="choose402(${free})"><span>+</span>${tr(cards.length?'add402':'choose402')}<small><b>${priceT(o.scoutFees[free])} / ${tr('week')}</b>${tr('domestic413')}</small><small><b>${priceT(o.foreignScoutFee)} / ${tr('week')}</b>${tr('international413')}</small></button>`
 return academyNote181()+starter27()+`<div class="academy19"><div class="tools"><b>${tr('scouts')} · ${cards.length}/3</b><b>${nationFlag(o.country)} ${nationName(o.country)}</b></div>
 <div class="scoutGrid">${cards.join('')}${add}</div>${odds418(o)}</div>`
}
Object.assign(dictionary,{
 domestic413:['Регион своей страны','Home country region','Région du pays du club','Región del país del club','Region im Heimatland','Região do país do clube'],
 international413:['Международный выезд','International trip','Déplacement international','Viaje internacional','Auslandsreise','Viagem internacional'],
 choose402:['Выбрать скаута','Choose a scout','Choisir un recruteur','Elegir ojeador','Scout auswählen','Escolher olheiro'],
 add402:['Добавить скаута','Add a scout','Ajouter un recruteur','Añadir ojeador','Scout hinzufügen','Adicionar olheiro'],
 weekly399:['Сразу и каждые 7 дней до увольнения','Now and every 7 days until dismissed','Maintenant et tous les 7 jours jusqu’au licenciement','Ahora y cada 7 días hasta el despido','Sofort und alle 7 Tage bis zur Entlassung','Agora e a cada 7 dias até à demissão'],
 stop399:['Оплаченная поездка завершится. Новых списаний не будет.','The paid trip will finish. No further charges.','La mission payée sera terminée sans autres frais.','El viaje pagado terminará sin más cobros.','Die bezahlte Reise endet ohne weitere Kosten.','A viagem paga termina sem mais cobranças.']
})
function choose402(scout){
 const o=data.office,options=o.scoutOptions?.[scout]
 if(!options)return popup(tr('scouts'),tr('changed22'))
 const dlg=popup(tr('choose402'),`<div class="candidates220">${options.map((p,k)=>`<button>${portrait(p.id,0,false,null,'scout399'+k)}<strong>${esc(p.name)}</strong>${ageBadge401(p)}</button>`).join('')}</div>`)
 dlg.querySelectorAll('.candidates220 button').forEach((button,candidate)=>button.onclick=()=>{
  dlg.close()
  const p=options[candidate]
  const dest=popup(tr('scouts'),`<form class="terms109 edit113 scout402">${staffName401(p)}
   <label><span data-flag></span>${tr('countries89')}
   <select name="country" required>${countryList319().map(code=>option16(code,nationName(code),o.country)).join('')}</select></label>
   <label>${tr('region18')}<select required name="region"></select></label>
   <button value="weekly" class="action18">${tr('sign109')} · <span data-price></span> / ${tr('week')}</button>
   <small>${tr('weekly399')}</small></form>`)
  const form=dest.querySelector('form'),fields=form.elements
  fields.country.onchange=()=>{
   const code=fields.country.value
   const places=regionChoices411(code).map(row=>[row[7],row[1]])
   fields.region.innerHTML=`<option value="" disabled selected hidden>—</option>`+places.map(([iso,name])=>option16(iso,esc(name),null)).join('')
   form.querySelector('[data-flag]').innerHTML=nationFlag(code)
   form.querySelector('[data-price]').innerHTML=priceT(code===o.country?o.scoutFees[scout]:o.foreignScoutFee)
  }
  fields.country.onchange()
  form.onsubmit=e=>{
   e.preventDefault()
   const region=fields.region.value,country=fields.country.value
   dest.close()
   api('scout',{mode:"weekly",scout,country,region,candidate,personId:p.id})
  }

 })
}
function fire399(scout){
 const job=data.office.scoutJobs?.find(j=>j.scout===scout)
 if(!job)return
 const dlg=popup(tr('release109'),`<div class="confirm395"><strong>${esc(job.person.name)}</strong><p>${tr('stop399')}</p><div class="buttons395"><button>${tr('cancel19')}</button><button class="action18">${tr('release109')}</button></div></div>`)
 dlg.querySelector('.buttons395 button').onclick=()=>dlg.close()
 dlg.querySelector('.action18').onclick=()=>{dlg.close();api('scout',{scout,mode:'fire',deal:job.id})}
}
function academyAside(){
 const o=data.office
 const pairs=o.missions.filter(m=>m.candidates).length+Number(o.trial.length>0)
 return card(tr('trip19'),row(t(43),priceT(data.perks.balance))+row(tr('age'),'15–18')+row(tr('maxSkill19'),'10')+row(tr('prospects28'),pairs*2)+row(tr('signings28'),pairs)+`<button class="more" onclick="go(4,${page===4?76:4})">${page===4?tr('reports19'):tr('scouts')} →</button>`,4)
}
function scoutReports(){
 return data.office.missions.map(m=>`<section class="report19"><div class="tools"><b>${m.scout===-1?tr('trial27'):esc(m.agent||m.singlePerson?.name||scoutNames[m.scout])}</b><small>${missionPlace(m)}</small></div>
 ${m.declined?row('Никто не подписан',date18(m.finish)):m.chosen?row('✓ '+esc(youthPlayer(m.chosen).name),date18(m.finish)):m.candidates?
 `<p>${tr('choose19')}</p>${m.candidates.map(id=>{
 const p=youthPlayer(id)
 return `<div class="candidate19"><div class="tools">${miniPlayer(p,'young')}<b>${nationFlag(p.nationality)} ${p.name}<small>${position(p)} · ${ageText(p.age)}</small></b><strong>Σ ${p.total}</strong><button class="action18" onclick="signYouth(${id})">${tr('sign19')}</button></div><div class="youthSkills">${skillKeys.map((key,i)=>meter(key,p.skills[i])).join('')}</div></div>`
 }).join('')}${declinePair295(m.id)}`:`<small>${date18(m.started)} → ${date18(m.finish,true)}</small>${progress18(Math.min(gameNow293()-m.started,604800000),604800000)}`}</section>`).join('')||row(t(52))+`<button class="more" onclick="go(4)">${tr('scouts')} →</button>`
}
function declinePair295(id){
 return `<button type="button" class="more" onclick="if(confirm('Отказаться от обоих игроков? После закрытия отчёта подписать их будет нельзя.'))api('declineYouth',{id:${id}})">Не подписывать обоих</button>`
}
function signYouth(id){
 if(confirm(tr('choose19')+' · '+youthPlayer(id).name+'?'))api('signYouth',{id})
}
let currentThread=Number(location.hash.match(/^#forum\/(\d+)$/)?.[1]||0)
function forumHeader(p,key){
 return byline(p,key).replace('<time>','<small>'+owner127(p.author)+'</small><time>')
}
function message19(p,kind){
 return `<div class="chatPost">${forumHeader(p,kind)}<p>${translated312(p.msg)}</p>${kind==='legacy'?complaintButton139(p):''}</div>`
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
 return card(t(5),data.social.threads.slice(0,10).map(r=>`<button class="rank18" onclick="openThread(${r.id})"><span>${r.locked?'🔒 ':''}${translated312(r.subject)}<small>${nick305(r.author)} · ${t(board39(r.branch))}</small></span><b>${r.messages-1}</b></button>`).join('')||row(t(52)),5)
}
function friendOnline161(seen){
 return seen>0&&Date.now()+clockDelta22-seen<45000
}
function presence162(online){
 return online?t(29):['Не на сайте','Offline','Hors ligne','Desconectado','Offline','Offline'][lang]
}
function refreshFriends161(){
 const seen=new Map(data.friends.map(f=>[f.name,f.seen]))
 document.querySelectorAll('.friendOnline161').forEach(el=>{
  const online=friendOnline161(seen.get(el.dataset.owner))
  el.dataset.online=online
  el.title=presence162(online)
  el.setAttribute('aria-label',el.title)
 })
}
function friendRow(name,buttons,key,seen){
 const online=friendOnline161(seen),status=presence162(online)
 return `<div class="friend19">${face18(1,data.faces[name]||[0,1,0,1,1,1,0,1,0,0,0],key+name)}<button class="managerLink22" onclick="visitManager22('${esc(name)}')">${nick305(name)}${key==='friend'?`<span class="friendOnline161" data-owner="${esc(name)}" data-online="${online}" role="img" title="${status}" aria-label="${status}"></span>`:''}<small>${owner127(name)}</small></button>${buttons}</div>`
}
function friendsPage(){
 const s=data.social
 const act=(a,name,label)=>`<button class="action18" onclick="api('${a}',{target:'${name}'})">${label}</button>`

 return `<form onsubmit="submitData(event,'friend')">${input('target',48)}<button>＋ ${t(50)}</button></form>`+
 (incoming79(data).length?'<h2>'+tr('friendly26')+'</h2>'+incoming79(data).map(g=>row(nick305(g.host)+'<small>'+date26(g.at)+' · '+time34(g.at)+'</small>',replies79(g))).join(''):'')+
 (s.invitations.length?`<h2>${tr('requests19')}</h2>`+s.invitations.map(n=>friendRow(n,act('accept',n,tr('accept19'))+act('decline',n,tr('decline19')),'in')).join(''):'')+
 (s.sent.length?`<h2>${tr('sent19')}</h2>`+s.sent.map(n=>friendRow(n,act('cancelInvite',n,tr('cancel19')),'out')).join(''):'')+
 `<h2>${t(8)} · ${data.friends.length}${data.club.premium?'':' / 10'}</h2>`+
 data.friends.map(f=>friendRow(f.name,`<button type="button" class="friendAction160 mail160" data-owner="${esc(f.name)}" onclick="openMail126(this.dataset.owner)">${icon(9)} ${tr('write79')}</button><button type="button" class="friendAction160 boot159" data-owner="${esc(f.name)}" onclick="challenge159(this)">${boot159()} ${tr('friendly26')}</button>`+act('delete',f.name,'×'),'friend',f.seen)+friendNews157(f.news)).join('')
}
function count19(n){return n?`<b class="alert19">${n}</b>`:''}
Object.assign(dictionary,{
 from124:['От кого','From','De','De','Von','De'],
 to124:['Кому','To','À','Para','An','Para'],
 all124:['Все письма','All mail','Tous','Todos','Alle','Todos'],
 in124:['Входящие','Inbox','Reçus','Recibidos','Eingang','Recebidas'],
 out124:['Отправленные','Sent','Envoyés','Enviados','Gesendet','Enviadas'],
 new124:['Новое письмо','New message','Nouveau message','Nuevo mensaje','Neue Nachricht','Nova mensagem']
})
let mailFilter124='all',mailDraft124=''
function filterMail124(filter){
 mailFilter124=filter
 document.querySelectorAll('.mailTabs124 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.folder===filter))
 let visible=0
 for(const letter of document.querySelectorAll('.letter124')){
  letter.hidden=filter!=='all'&&letter.dataset.folder!==filter
  if(!letter.hidden)visible++
 }
 document.querySelector('.empty124').hidden=!!visible
}
function reply124(button){
 const form=document.querySelector('.compose124')
 recipient=form.elements.target.value=button.dataset.owner
 form.scrollIntoView({block:'center'})
 form.elements.msg.focus({preventScroll:true})
}
function letter124(p){
 const sent=p.author===data.user,who=sent?p.target:p.author
 const look=data.faces[who]||[0,1,0,1,1,1,0,1,0,0,0]
 const folder=sent?'out':'in'
 return `<section class="letter124" data-folder="${folder}" ${mailFilter124==='all'||mailFilter124===folder?'':'hidden'}>
 <div class="letterHead124"><span class="face">${portrait(1,0,true,look,'letter'+p.id)}</span>
 <div><small>${tr(sent?'to124':'from124')}</small><button class="managerLink22" data-owner="${esc(who)}" onclick="visitManager22(this.dataset.owner)">${nick305(who)}</button></div>
 <time>${stamp29(p.time)}</time>${sent?'':`<button class="reply124" data-owner="${esc(who)}" onclick="reply124(this)">↩︎ ${tr('reply29')}</button>${complaintButton139(p,false,true)}`}</div>
 <div class="letterText124">${translated312(p.msg,true)}</div></section>`
}
let mailPeer126='',mailLimit126=50
const drafts126=new Map()
function selectMail126(peer){
 drafts126.set(mailPeer126,mailDraft124)
 mailPeer126=recipient=peer
 mailLimit126=50
 mailDraft124=drafts126.get(peer)||''
 mailFilter124='all'
}
function openMail126(peer){
 selectMail126(peer)
 go(9)
 window.scrollTo(0,0)
}
function refreshPanel126(){
 if(![9,21,77,83,84,89,92,93,94,95].includes(page))return
 if(busy)return setTimeout(refreshPanel126,100)
 api('check')
}
function conversations126(threads){
 const rows=threads.map(c=>{
  const look=data.faces[c.peer]||[0,1,0,1,1,1,0,1,0,0,0]
  const incoming=c.incomingId??data.posts.findLast(p=>p.author===c.peer&&p.target===data.user)?.id
  return `<div class="mailRow156"><button class="peer126" data-peer="${esc(c.peer)}" onclick="openMail126(this.dataset.peer)">
   <span class="face">${portrait(1,0,true,look,'peer'+c.peer)}</span>
   <span><strong>${nick305(c.peer)}</strong><small>${c.author===data.user?'↗ ':'↙ '}${translated312(c.msg)}</small></span>
   <time>${stamp29(c.time)}</time><b>${c.total}</b></button>
   ${incoming?complaintButton139({author:c.peer,id:incoming},true,true):''}</div>`
 }).join('')
 return `<article class="peers126"><h2>${icon(9)}${t(9)}<button class="more" onclick="document.querySelector('.compose124 input[name=target]').focus()">＋ ${tr('new124')}</button></h2>${rows||row(t(52))}</article>`
}
function mailPage(){
 const {conversations=[],peer,letters:history=[]}=data.social.mail||{}
 const letters=peer===mailPeer126?history:[]
 const contact=conversations.find(c=>c.peer===mailPeer126)
 const older=contact?.total>letters.length&&letters.length?`<button class="more" onclick="mailLimit126+=50;refreshPanel126()">${tr('more34')} ↓</button>`:''
 const counts={all:letters.length,in:letters.filter(p=>p.author!==data.user).length}
 counts.out=counts.all-counts.in
 return (mailPeer126?'':academyNote181()+tourMail92()+conversations126(conversations))+`<article><h2>${icon(9)}${mailPeer126?nick305(mailPeer126):tr('new124')}${mailPeer126?`<button class="back126" onclick="openMail126('')">← ${t(9)}</button>`:''}</h2>
 <form class="editor29 compose124" onsubmit="submitData(event,'post')">
 <label>${tr('to124')}<input name="target" required maxlength="16" placeholder="${t(48)}" value="${esc(recipient)}" ${mailPeer126?'readonly':''} oninput="recipient=this.value"></label>
 ${referenceTools124()}
 <textarea name="msg" rows="3" maxlength="500" required placeholder="${t(47)}" oninput="mailDraft124=this.value;preview29(this)">${esc(mailDraft124)}</textarea>
 <div class="preview29" hidden></div><button type="submit">${t(49)} →</button></form></article>
 ${mailPeer126?`<article class="mailBox124"><div class="mailTabs124">${Object.keys(counts).map(k=>`<button data-folder="${k}" aria-pressed="${mailFilter124===k}" onclick="filterMail124(this.dataset.folder)">${tr(k+'124')} <b>${counts[k]}</b></button>`).join('')}</div>
 ${letters.map(letter124).join('')}<div class="empty124" ${counts[mailFilter124]?'hidden':''}>${row(t(52))}</div>${older}</article>`:''}`
}
function markRead19(){
 if(page!==9||!data.social?.personalUnread||document.hidden)return
 const lastID=data.posts.filter(p=>p.target===data.user).at(-1)?.id
 if(lastID)setTimeout(()=>{if(!busy&&page===9&&data.social?.personalUnread)api('readMail',{lastID})},80)
}

function socialIcons126(){
 const marks={
  'ВКонтакте':'<path d="M2 5h3.5c.3 5 2.5 8 4.7 8.8V5H14v5.2c2-.2 4-2.9 4.9-5.2h3.5c-.8 3-2.4 5.2-4.8 6.9 2.6 1.5 4.5 4 5.4 7.1h-4c-.7-2.6-2.7-4.6-5-4.9V19C6.4 19 2.3 13.8 2 5"/>',
  Telegram:'<path d="M21.6 3.5c.9-.34 1.48.23 1.28 1.36l-3.23 15.2c-.2.99-.86 1.23-1.72.77l-5.04-3.72-2.43 2.35c-.27.27-.49.49-1.01.49l.36-5.14L19.2 6.3c.41-.36-.09-.56-.63-.21L6.96 13.4l-5-1.56c-1.09-.34-1.1-1.09.22-1.61z"/>',
  YouTube:'<path fill-rule="evenodd" d="M2 6Q4 3 20 5Q24 5 23 16Q23 20 12 20Q1 20 1 16Q0 9 2 6M10 9v7l6-3.5z"/>',
  Instagram:'<g stroke="currentColor" fill="none" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.6" cy="6.7" r="1.2"/>',
  TikTok:'<path d="M13 2h3.5A5.8 5.8 0 0 0 22 7.5v3.7a10 10 0 0 1-5.5-1.8v6.1A6.6 6.6 0 1 1 11 9v3.8a3 3 0 1 0 2 2.8z"/>',
  RUTUBE:'<path fill-rule="evenodd" d="M3 5h11a5.5 5.5 0 0 1 1.5 10.8L21 21h-5.4l-5-5H7v5H3zm4 3.5v4h7a2 2 0 0 0 0-4z"/><circle cx="21" cy="3" r="2.3"/>'
 }
 return '<div class="social126">'+Object.entries(marks).map(([name,path])=>`<span title="${name}" role="img" aria-label="${name}"><svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg></span>`).join('')+'</div>'
}

function friendNews157(n){
 if(!n)return ''
 const [last,next,played,points,out,won,pending]=[
 ['Последний матч','Следующий матч','Игры','Очки','Вылет','Победитель','Соперник пока неизвестен'],
 ['Last match','Next match','Played','Pts','Eliminated','Winner','Opponent pending'],
 ['Dernier match','Prochain match','Joués','Pts','Éliminé','Vainqueur','Adversaire à déterminer'],
 ['Último partido','Próximo partido','PJ','Pts','Eliminado','Campeón','Rival por definir'],
 ['Letztes Spiel','Nächstes Spiel','Spiele','Pkt','Ausgeschieden','Sieger','Gegner offen'],
 ['Último jogo','Próximo jogo','Jogos','Pts','Eliminado','Campeão','Adversário a definir']
 ][lang]
 const game=(g,label)=>{
  if(!g)return ''
  const on=!!watched34()[g.key]
  const live=g.at<=Date.now()+clockDelta22
  return `<div class="fixture157"><small>${live&&!g.score?(lang?'● LIVE':'● лайв'):label} · ${date26(g.at)} · ${time34(g.at)}</small>
  <div>${esc(g.pair[0].name)} <b>${g.score?g.score.join(' : '):'–'}</b> ${esc(g.pair[1].name)}</div>
  ${g.score?'':`<button class="watch157" data-item="${esc(JSON.stringify(g))}" aria-pressed="${on}" onclick="toggle34(this)">${antenna158()} ${tr(on?'unwatch34':'watch34').replace('Лайв','лайв')}</button>`}</div>`
 }
 const c=n.cup
 return `<section class="news157"><strong>${esc(n.title)}</strong>
 ${game(n.last,last)}${game(n.next,next)}
 <table><thead><tr><th>№</th><th>${t(12)}</th><th>${played}</th><th>${points}</th></tr></thead><tbody>
 ${n.standings.map(r=>`<tr class="${r.friend?'selected157':''}"><td>${r.place}</td><td>${esc(r.name)}</td><td>${r.played}</td><td>${r.pts}</td></tr>`).join('')}</tbody></table>
 ${c?`<div class="cup157">${icon(13)} ${t(13)} · ${c.status==='won'?won:c.status==='out'?out+' · '+roundName(c.stage):roundName(c.stage)+' · '+esc(c.opponent||pending)}</div>`:''}</section>`
}

async function challenge159(button){
 const name=button.dataset.owner,title=tr('friendly26')+' · '+esc(name)
 button.disabled=true
 try{
  const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'check',viewOwner:name})})
  const d=await response.json()
  if(page!==8)return
  const dates=d.office?.visitor?.friendlyDates
  if(!dates||!d.friends.some(f=>f.name===name))throw Error()
  const pending=d.schedule.games.filter(g=>!g.status&&(g.host===name||g.guest===name))
  const free=dates.filter(at=>!pending.some(g=>Math.abs(g.at-at)<dayMS))
  const notices=pending.map(g=>row(date26(g.at)+' · '+time34(g.at),g.host===name?tr('requests19'):tr('sent19'))).join('')
  if(!free.length)return popup(title,notices||row(tr(d.coach.eliminated[d.schedule.number]?'busy79':'locked34')))
  popup(title,notices+`<form class="invite26 challenge159" data-owner="${esc(name)}" onsubmit="event.preventDefault();this.closest('dialog').close();api('invite26',{guest:this.dataset.owner,at:Number(this.elements.at.value)})">
  <select name="at" required>${free.map(at=>option16(at,date26(at)+' · '+time34(at),free[0])).join('')}</select>
  <button type="submit">${tr('invite26')}</button></form>`)
 }catch{popup(title,row(t(65)))}
 finally{button.disabled=false}
}

function odds418(o){
 if(!o.youthOdds)return ''
 const title=['Шанс по уровню лучшего навыка','Best skill odds','Probabilité du meilleur niveau','Probabilidad del mejor nivel','Chance je Höchstwert','Probabilidade do melhor nível'][lang]
 const other=['Остальные навыки','Other skills','Autres compétences','Otras habilidades','Weitere Fähigkeiten','Outras habilidades'][lang]
 const list=o.youthOdds.map(([chance,max],i)=>row((i+1)+' · '+other+' '+(max?'0–'+max:'0'),chance.toLocaleString(locales414[lang],{maximumFractionDigits:5})+'%')).join('')
 return '<details class="box18"><summary>'+tr('domestic413')+' · '+title+'</summary>'+list+'</details>'
}
