let reportIndex310=0,reportCategory334='managers'
function openReports334(category){
 reportCategory334=category
 reportIndex310=0
 go(9,95)
}
function reportButton310(){
 const q=data.club.reports
 if(!q)return ''
 const button=(key,label,n)=>`<button class="option ${page===95&&reportCategory334===key?'active':''}" onclick="openReports334('${key}')">${shoutingFace324}${label}${count19(n)}<em>›</em></button>`
 if(!q.counts)return button('managers','Жалобы',q.pending)
 return '<h3>Жалобы</h3>'+button('managers','Менеджеры',q.counts.managers)+button('moderators','Модераторы',q.counts.moderators)
}
function reports310(){
 const q=data.club.reports
 if(!q)return card('Жалобы',row('Нет доступа'))
 if(!q.items||q.category!==reportCategory334)return card('Жалобы',row('Загрузка…'))
 reportIndex310=q.page
 const items=q.items.map(c=>{
  const canAct=c.author!==data.user
  const thread=data.social.threads.find(t=>'#t'+t.id===c.source)
  const source=c.source==='mail'?'Личная почта':'Форум'+(thread?' · '+esc(thread.subject):'')
  return `<section class="report310">
   <header><b>Жалоба №${c.id} · ${source}</b><time>${stamp29(c.created)}</time></header>
   <section class="post29">
    ${authorProfile311(c.author,'complaint'+c.id)}
    <div class="evidence311"><small>Сообщение №${c.post} · ${stamp29(c.sent)}</small><p>${rich29(c.msg,data.social.links)}</p></div>
   </section>
   <section class="reason311"><small>Пожаловался · <b>${nick305(c.reporter)}</b> ${c.country?nationFlag(c.country)+' '+esc(nationName(c.country)):''}</small><p>${esc(c.reason||'Без пояснения')}</p></section>
   <footer>
    ${canAct?`<button onclick="review310(${c.id},'resolve')">Закрыть без мер</button>`:''}
    ${canAct?`<button class="warn312" onclick="review310(${c.id},'warn')">Устное наказание</button>
     <button class="author310" onclick="review310(${c.id},'ban')">Ограничить доступ</button>`:'Жалобу на ваше сообщение должен рассмотреть другой сотрудник'}
   </footer>
  </section>`
 }).join('')
 const pager=q.pending>20?`<div class="pages310"><button ${q.page?'':'disabled'} onclick="reportIndex310--;refreshPanel126()">←</button> ${q.page+1} / ${Math.ceil(q.pending/20)} <button ${(q.page+1)*20<q.pending?'':'disabled'} onclick="reportIndex310++;refreshPanel126()">→</button></div>`:''
 return card((reportCategory334==='moderators'?'Жалобы на модераторов':'Жалобы на менеджеров')+' · '+q.pending,(items||row('Нет открытых жалоб'))+pager,9)
}
function review310(id,action){
 const dismiss=action==='resolve',ban=action==='ban'
 const c=data.club.reports?.items?.find(r=>r.id===id)
 if(!c)return refreshPanel126()
 const dialog=document.createElement('dialog')
 dialog.className='review310'
 dialog.innerHTML=`<form><h2>Жалоба №${id} · ${nick305(c.author)}</h2>
 ${dismiss?'Закрыть жалобу без мер и уведомления?':`
 ${ban?`
 <label>Запретить отправку сообщений<select name="scope"><option value="forum">На форуме</option><option value="mail" ${c.source==='mail'?'selected':''}>В личной почте</option><option value="both">На форуме и в почте</option></select></label>
 <label>Срок в сутках<input type="number" name="days" required min="1" step="1" value="1"></label>
 <label><input type="checkbox" name="forever" onchange="this.form.elements.days.disabled=this.checked"> Навсегда</label>`:'Устное наказание без ограничения доступа'}
 <label>Текст письма от администрации и причина нарушения<textarea name="reason" required minlength="3" maxlength="300" rows="3"></textarea></label>`}
 <output role="alert"></output><footer><button type="button">Отмена</button><button type="submit">${dismiss?'Закрыть без мер':ban?'Применить и отправить':'Отправить предупреждение'}</button></footer></form>`
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 const f=dialog.querySelector('form')
 f.querySelector('button').onclick=()=>dialog.close()
 f.onsubmit=async e=>{
  e.preventDefault()
  const button=f.querySelector('[type=submit]')
  if(button.disabled)return
  button.disabled=true
  const fields=f.elements
  const decision={decision:action}
  if(!dismiss)decision.reason=fields.reason.value
  if(ban){
   decision.scope=fields.scope.value
   decision.amount=fields.forever.checked?-1:Number(fields.days.value)
  }
  try{
   const result=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'reviewComplaint',id,...decision})}).then(r=>r.json())
   if(!result.ok){f.querySelector('output').textContent=result.denied||'Обновите страницу и проверьте доступ';return}
   dialog.close()
   refreshPanel126()
  }catch{f.querySelector('output').textContent='Ошибка соединения. Обновите список жалоб.'}
  finally{button.disabled=false}
 }
 dialog.showModal()
}

function adminMark319(size){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 32 32" style="flex:none;color:#fff">
  <path d="M7 6H2C2 12 5 16 10 16M25 6H30C30 12 27 16 22 16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>
  <path fill="currentColor" fill-rule="evenodd" d="M6 3H26L25 11Q24 19 17.5 20V23L21 25H11L14.5 23V20Q8 19 7 11ZM10.5 6.5V9H14.6V16H17.4V9H21.5V6.5Z"/>
  <rect x="8" y="26.5" width="16" height="3" rx="1" fill="currentColor"/>
 </svg>`
}
function notices312(){
 const channels={forum:'Форум',mail:'Личная почта',both:'Форум и личная почта'}
 return (data.social.notices?.items||[]).map(n=>{
  const from=`<div class="from312">${adminMark319(24)} ${tr('admin34')}<time>${stamp29(n.stamp)}</time></div>`
  if(n.body)return `<section class="notice312">${from}<h3>${translated312(n.subject)}</h3><p>${translated312(n.body,true)}</p></section>`
  const term=n.days===-1?'Навсегда':n.days+' сут.'
  return `<section class="notice312">
   ${from}
   <h3>${n.scope?'Ограничение доступа':'Устное наказание'}</h3>
   <small>${channels[n.channel]} · Сообщение №${n.post}</small>
   <p>${esc(n.reason)}</p>
   <div class="term312">${n.scope?'Запрещена отправка сообщений · '+channels[n.scope]+' · '+term:'Доступ к форуму и почте этим решением не ограничен.'}</div>
   <button onclick="go(10,90)">История нарушений →</button>
  </section>`
 }).join('')
}
