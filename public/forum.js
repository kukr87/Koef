Object.assign(dictionary,Object.fromEntries(`last29|Прошедший матч|Last match|Dernier match|Último partido|Letztes Spiel|Último jogo
player29|Игрок|Player|Joueur|Jugador|Spieler|Jogador
insert29|Вставить ссылку|Insert link|Insérer le lien|Insertar enlace|Link einfügen|Inserir link
missing29|Такой ID не найден|ID not found|ID introuvable|ID no encontrado|ID nicht gefunden|ID não encontrado
topics29|Темы|Topics|Sujets|Temas|Themen|Tópicos
reply29|Ответить|Reply|Répondre|Responder|Antworten|Responder
preview29|Предпросмотр|Preview|Aperçu|Vista previa|Vorschau|Prévia
empty29|Здесь пока нет тем. Откройте первую тему.|No topics yet. Start the first topic.|Aucun sujet. Créez le premier.|Aún no hay temas. Crea el primero.|Noch keine Themen. Eröffne das erste.|Ainda não há tópicos. Crie o primeiro.
post29|Текст публикации|Post text|Texte du message|Texto de la publicación|Beitrag|Texto da publicação`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]})))
const stamp29=at=>new Date(at).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
function refTitle37(kind){
 return kind==='match'?tr('match37'):kind==='club'?t(0):tr('player29')
}
function link29(kind,id,ref){
 if(!ref)return `<span title="${tr('missing29')}">${refTitle37(kind)} · ID ${id}</span>`
 id=ref.id??id
 return `<a class="ref29" href="#${kind==='player'&&id>=100001?'player-id':kind}/${id}" target="_blank" rel="noopener">${icon(kind==='match'?15:kind==='club'?0:11)}${kind==='club'?'Northbridge FC · '+esc(ref.owner):esc(ref.name)}${kind==='match'?'':' <small>ID '+id+'</small>'}</a>`
}
function rich29(text,links){
 return esc(text).replace(/\[(player|club|match):([1-9]\d{0,14})\]/g,(_,k,id)=>link29(k,id,links[k+':'+id]))
}
async function resolve29(kind,id){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'reference',kind,id})})
 if(!r.ok)throw Error()
 return (await r.json()).link
}
async function follow29(kind,id){
 if(kind==='match')return openMatch38(id)
 if(kind==='market-player')return viewMarket(id)
 if(kind==='lot')return showLot22(id)
 if(kind==='youth')return inspect27(id)
 try{
   const ref=await resolve29(kind==='player-id'?'player':kind==='player'?'legacyPlayer':kind,id)
   if(!ref)return alert(tr('missing29'))

   if(ref.owner===data.user){
     if(kind==='club')go(0)
     else showPlayer(ref.local)
     return
   }
   visit22=ref.owner
   section=8;page=81
   await api('visit')
   if(kind==='club')return
   const list=data.marketplace.visitor?.players||[]
   const i=list.findIndex(p=>p.publicId===ref.id)
   if(i<0)return alert(tr('missing29'))
   if(list[i].lot)showLot22(list[i].lot)
   else viewPrivate22(i)
 }catch{alert(t(65))}
}
function post29(p,i){
 const profile=data.social.profiles[p.author],country=profile.country||'GB'
 const look=data.faces[p.author]||[0,1,0,1,1,1,0,1,0,0,0]
 return `<section class="post29"><div class="author29">
 <a href="#club/${profile.id}" target="_blank" rel="noopener"><span class="face">${portrait(1,0,true,look,'forum'+p.id)}</span><b>${esc(p.author)}</b>
 <small>${badge(0,profile)} Northbridge FC</small></a>
 <small>${nationFlag(country)} ${nationName(country)}</small><small>${profile.division>1?t(12)+' '+profile.division:t(28)}</small></div>
 <div class="body29"><header><time>${stamp29(p.time)}</time><span>#${i+1}</span></header><div>${rich29(p.msg,data.social.links)}</div></div></section>`
}
function compose29(first){
 return `<form class="editor29" onsubmit="submitData(event,'${first?'thread':'respond'}')">
 ${first?`<input name="subject" required maxlength="100" placeholder="${tr('subject19')}" aria-label="${tr('subject19')}">`:''}
 <div class="tools29">${['player','club','match'].map((kind,i)=>{
   const title=refTitle37(kind)+' · ID'
   return `<span class="insert30" data-kind="${kind}">
     <button type="button" title="${tr('insert29')}" onclick="pick29(this)">${icon([11,0,15][i])} ${title}</button>
     <span class="entry30" hidden>${icon([11,0,15][i])}<input aria-label="${title}" placeholder="ID" maxlength="15" autocomplete="off" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'');this.closest('.tools29').lastElementChild.textContent=''" onkeydown="idKey30(event)">
     <button type="button" aria-label="${tr('insert29')}" title="${tr('insert29')}" onclick="insert30(this)">✓</button>
     <button type="button" aria-label="${tr('close')}" onclick="close30(this)">×</button></span>
   </span>`
 }).join('')}<span role="alert"></span></div>
 <textarea name="msg" required maxlength="1000" rows="5" placeholder="${tr('post29')}" oninput="preview29(this)"></textarea>
 <div class="preview29" hidden></div><button type="submit">${first?tr('new19'):tr('reply29')} →</button></form>`
}
const refs29=new Map()
function preview29(field){
 const box=field.nextElementSibling
 box.hidden=!field.value.match(/\[(club|player|match):\d+\]/)
 if(!box.hidden)box.innerHTML='<small>'+tr('preview29')+'</small>'+rich29(field.value,Object.fromEntries(refs29))
}
function close30(control){
 const cell=control.closest('.insert30')
 cell.lastElementChild.hidden=true
 cell.firstElementChild.hidden=false
 cell.querySelector('input').value=''
 cell.parentElement.lastElementChild.textContent=''
}
function pick29(button){
 const cell=button.parentElement
 for(const other of cell.parentElement.querySelectorAll('.insert30'))close30(other)
 button.hidden=true
 cell.lastElementChild.hidden=false
 cell.querySelector('input').focus()
}
function idKey30(event){
 if(event.key==='Enter'||event.key==='Escape'){
   event.preventDefault()
   if(event.key==='Enter')insert30(event.target)
   else close30(event.target)
 }
}
async function insert30(control){
 const cell=control.closest('.insert30'),kind=cell.dataset.kind
 const input=cell.querySelector('input'),id=Number(input.value)
 const field=control.form.elements.msg,error=cell.parentElement.lastElementChild
 if(input.readOnly)return
 if(!id){input.focus();return}
 input.readOnly=true
 try{
   const ref=await resolve29(kind,id)
   if(!cell.isConnected||cell.lastElementChild.hidden||Number(input.value)!==id)return
   if(!ref){error.textContent=tr('missing29');input.select();return}
   const key=kind+':'+(ref.id??id),token='['+key+'] '
   const start=field.selectionStart,end=field.selectionEnd
   if(field.value.length+token.length-(end-start)>1000){error.textContent='1000 / 1000';return}
   refs29.set(key,ref)
   field.setRangeText(token,start,end,'end')
   close30(control)
   field.focus()
   preview29(field)
 }catch{error.textContent=t(65)}
 finally{input.readOnly=false}
}
dictionary.questions39=['Вопросы','Questions','Questions','Preguntas','Fragen','Perguntas']
dictionary.about39=['Об игре','About the game','À propos du jeu','Sobre el juego','Über das Spiel','Sobre o jogo']
function forumPage(){
 const branch=branch39(page),s=data.social
 const active=s.threads.find(r=>r.id===currentThread)
 if(active)return `<div class="heading29"><button onclick="go(5,page)">← ${tr('topics29')}</button><h2>${esc(active.subject)}</h2></div>`+
 s.discussion.map(post29).join('')+compose29(false)
 const id='#'+branch,topics=s.threads.filter(r=>r.branch===branch)
 return `<div class="heading29"><button onclick="toggleTopic('${id}')">${subscribed(page)?'★':'☆'} ${t(44)}</button>
 <button class="new29" onclick="const box=document.querySelector('.start29');box.hidden=!box.hidden;if(!box.hidden)box.querySelector('input').focus()">＋ ${tr('new19')}</button></div>
 <div class="start29" hidden>${compose29(true)}</div>
 <div class="index29"><b>${tr('topics29')} · ${topics.length}</b><span>${tr('answers19')}</span></div>
 ${topics.map(r=>`<button class="topic29" onclick="openThread(${r.id})">${icon(5)}<span>${esc(r.subject)}<small>${esc(r.author)} · ${stamp29(r.recent)}</small></span><b>${r.messages-1}</b></button>`).join('')||`<p class="empty29">${tr('empty29')}</p>`}
 ${data.posts.filter(p=>p.target===id).map(p=>message19(p,'legacy')).join('')}`
}
