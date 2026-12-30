'use strict'
const $=s=>document.querySelector(s),root=$('#root')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const roles={owner:'Владелец',admin:'Администратор',moderator:'Модератор',user:'Менеджер'}
const scopes={game:'Вход в игру',mail:'Личная почта',forum:'Форум и публикации'}
const titles={seasonStart:'Начать сезон с нуля',seasonClock:'Управление сезоном',role:'Назначение роли',premium:'Продление премиума',maintenance:'Технический режим',warn:'Предупреждение',ban:'Ограничение доступа',club:'Настройки клуба',player:'Редактирование игрока',delete:'Удаление игрока',cash:'Изменение бюджета',reverse:'Аннулирование трансфера',refund:'Отмена покупки'}
const countries=new Intl.DisplayNames(['en'],{type:'region'})
const country=k=>k==="GB"?"England":countries.of(k)||k
const date=x=>x>=253402300799000?'Навсегда':new Date(x).toLocaleString('ru')
const num=n=>n.toLocaleString('ru')
const option=(items,v)=>Object.entries(items).map(([k,t])=>`<option value="${esc(k)}" ${String(v)===k?'selected':''}>${esc(t)}</option>`).join('')
const field=(label,k,v='',extra='')=>`<label>${label}<input required name="${k}" value="${esc(v)}" ${extra}></label>`
const select=(label,k,items,v)=>`<label>${label}<select name="${k}">${option(items,v)}</select></label>`
const button=(label,cls='gold')=>`<button class="${cls}">${label}</button>`
const box=(title,body)=>`<section><h2>${title}</h2>${body}</section>`
const row=(text,right='')=>`<div class="between item"><div>${text}</div>${right}</div>`
const form=(op,html,label,cls='gold',id='')=>`<form data-op="${op}" data-id="${id}" class="row">${html}${button(label,cls)}</form>`
const tab=(id,label)=>`<button type="button" data-tab="${id}" class="${page===id?'active':''}">${label}</button>`
let key='',d,page='home',pane='profile',manager='',filter='',search='',pending,busy=false,timer
function toast(s){clearTimeout(timer);$('#notice').textContent=s;timer=setTimeout(()=>$('#notice').textContent='',4600)}
function login(){
 key='';manager='';d=null;page='home';pane='profile';filter='';search='';$('dialog').close();pending=null;$('#session').textContent=''
 root.innerHTML=`<section class="login"><small>TRIUMPH / ПЕРСОНАЛ</small><h1>Панель управления</h1><p>Используйте ник и пароль от игры. Вход доступен только сотрудникам.</p><form data-op="login">${field('Ник','name','','autocomplete="username"')}${field('Пароль','password','','type="password" autocomplete="current-password"')}${button('Войти')}</form></section>`
}
async function request(q={}){
 if(busy)return
 busy=true
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Staff-Session':key},body:JSON.stringify({action:'desk',op:'view',manager,...q})})
  const result=await res.json()
  if(result.login){login();if(result.message)toast(result.message);return}
  if(result.ok){
   if(q.op==='ping'&&d){
    const tab=$('[data-tab="complaints"]')
    tab.textContent='Жалобы · '+result.pending
    if(page==='complaints'&&!$('dialog').open&&(result.pending!==d.pending||result.latest!==(d.complaints[0]?.id||0))){
     busy=false
     return await request()
    }
   }
   return
  }
  if(result.message)return toast(result.message)
  key=result.key;d=result
  if(q.op&&q.op!=='login')toast('Изменения сохранены')
  render()
 }catch(err){console.error(err);toast('Не удалось получить данные. Обновите страницу.')}
 finally{busy=false}
}
function records(logs){
 return logs.map(l=>row(`<b>${esc(l.actor)}</b> · ${titles[l.op]} · ${esc(l.subject)}<small>${date(l.at)}</small>${esc(l.reason)}<details><summary>Подробности</summary>${esc(l.detail)}</details>`)).join('')||'<p>Изменений пока нет</p>'
}
function home(){
 const staff=d.clubs.filter(c=>c.role)
 const stats=[['Клубы менеджеров',d.clubs.length],['Страны',new Set(d.clubs.map(c=>c.country)).size],['Премиум',d.clubs.filter(c=>c.premiumUntil>d.now).length],['В игре',d.clubs.filter(c=>c.seen>d.now-45000).length]]
 return `<div class="grid">${stats.map(([t,n])=>box(t,'<b class="stat">'+n+'</b>')).join('')}</div>`+
 box('Персонал',staff.map(c=>row(esc(c.owner)+' · '+roles[c.role],`<button data-user="${esc(c.owner)}">Профиль</button>`)).join('')+
 '<p>Модератор выдаёт предупреждения и ограничивает публикации и письма. Администратор также управляет клубами, составами, финансами, сделками и блокировкой входа.</p>'+
 (d.me==='owner'?'<p>Для назначения откройте «Клубы», найдите менеджера по нику и выберите роль. При назначении добавляется месяц премиума с автоматическим продлением на время работы.</p>':''))+
 (d.clock?box('Сезон '+Math.max(1,d.clock.number-7),`<p>${d.clock.paused?'На паузе':'Идёт'} · Игровое время ${date(d.clock.now)}</p><p>Пауза останавливает игру для всех, включая матчи, аукционы и сроки подписок. После запуска игра продолжится с того же момента.</p>`+form('seasonClock','',d.clock.paused?'Продолжить сезон':'Приостановить сезон',d.clock.paused?'gold':'danger')+
 box('Старт с нуля','<p>Для всех стран. Выбранный и последующие сезоны потеряют результаты лиги, кубка, Лиги чемпионов и сезонную статистику. Турнирные таблицы обнулятся. Указания на официальные матчи будут сняты. Составы клубов и деньги сохранятся. Первый тур — в ближайший следующий вторник.</p>'+
 form('seasonStart',field('Номер сезона','number',Math.max(1,d.clock.number-7),'type="number" min="1" max="999"')+field('Повторите номер','confirm','','inputmode="numeric" autocomplete="off"'),'Начать сезон с нуля','danger'))):'')+
 (d.me==='owner'?box('Технические работы',`<p>${d.maintenance?esc(d.maintenance):'Сайт открыт. При включении останется доступ только у владельца. Текст причины увидят посетители.'}</p>`+form('maintenance','',d.maintenance?'Открыть сайт':'Закрыть на обслуживание',d.maintenance?'gold':'danger')):'')+box('Последние действия',records(d.logs.slice(0,5)))
}
function list(){
 const arr=d.clubs.filter(c=>(!filter||c.country===filter)&&[c.owner,c.title,c.clubId].join(' ').toLowerCase().includes(search.toLowerCase().trim()))
 $('#clubs').innerHTML=arr.map(c=>`<button data-user="${esc(c.owner)}" class="${manager===c.owner?'chosen':''}">${esc(c.title||'Northbridge FC')}<small>${esc(c.owner)} · ${c.country} · ID ${c.clubId}</small></button>`).join('')||'Ничего не найдено'
}
function profile(c){
 let html=''
 if(d.me==='owner'){
  if(c.owner!==d.actor)html+=box('Права доступа',form('role',select('Роль','role',{user:'Менеджер',moderator:'Модератор',admin:'Администратор'},c.role||'user'),'Сохранить'))
  html+=box('Премиум',form('premium',select('Срок','amount',{1:'Месяц',3:'Три месяца',6:'Полгода',12:'Год','-1':'Навсегда'}),'Продлить'))
 }
 if(d.me!=='moderator')html+=box('Клуб',form('club',field(c.allowRename?'Изменить имя клуба':'Клуб · смена в межсезонье','title',c.title||'Northbridge FC',c.allowRename?'maxlength="28"':'readonly')+field('Стадион','stadium',c.stadium||'Northbridge Arena','maxlength="36"')+field('Фан-клуб','fans',c.fans||'Blue Lions','maxlength="36"'),'Сохранить'))
 return html
}
function moderation(c){
 const rules={forum:scopes.forum,mail:scopes.mail}
 if(d.me!=='moderator')rules.game=scopes.game
 return box('Ограничения',c.blocks.map(b=>row(scopes[b.scope]+' · '+date(b.until)+'<small>'+esc(b.reason)+'</small>')).join('')+
 form('ban',select('Раздел','scope',rules)+select('Срок','amount',{0:'Снять ограничение',1:'Сутки',3:'3 дня',7:'Неделя',30:'30 дней','-1':'Навсегда'},1),'Применить','danger'))+
 box('Нарушения · '+c.warnings.length,form('warn','','Добавить предупреждение')+c.warnings.map(w=>row(esc(w.reason)+'<small>'+date(w.stamp)+'</small>')).join(''))
}
function players(c){
 return box('Состав · '+c.players.length,c.players.map(p=>`<details class="item"><summary>№ ${p.num} · ${esc(p.name)} · ${p.age} лет · <b>${p.total}</b></summary>
 <form data-op="player" data-id="${p.id}">${field('Имя и фамилия','player',p.name,'maxlength="55"')}<div class="skills">${['Вратарь','Защита','Полузащита','Атака','Фланг','Пас','Стандарты'].map((s,i)=>field(s,'s'+i,p.skills[i],'type="number" min="0" max="25"')).join('')}</div>${button('Сохранить')}</form>
 ${form('delete','','Удалить из команды','danger',p.id)}</details>`).join(''))
}
function finance(c){
 return box('Доступно · '+num(c.balance),form('cash',field('Поправка со знаком, например −50000 или 50000','amount','','type="number" step="1"'),'Изменить бюджет'))+
 box('Последние операции',c.ledger.map(l=>row(esc(l.kind)+'<small>'+date(l.at)+'</small>',num(l.amount))).join('')||'Операций нет')
}
function deals(c){
 return box('Аукционы и трансферы',c.trades.map(t=>row(esc(t.playerName||'Лот №'+t.id)+' · '+num(t.price)+'<small>'+esc(t.seller)+' → '+esc(t.leader||'Нет ставок')+' · '+date(t.ends)+'</small>',form('reverse','',t.closed?'Вернуть игрока и деньги':'Отменить аукцион','danger',t.id))).join('')||'Сделок пока нет')+
 box('Прямые покупки',c.buys.map(p=>row(esc(p.name)+' · '+num(p.price),form('refund','','Отменить покупку','danger',p.id))).join('')||'Покупок пока нет')
}
function clubs(){
 const codes=[...new Set(d.clubs.map(c=>c.country))].sort((a,b)=>country(a).localeCompare(country(b),'ru'))
 const sidebar=box('Клубы по странам',select('Страна','country',{'':'Все страны',...Object.fromEntries(codes.map(k=>[k,country(k)]))},filter)+`<input id="find" placeholder="Ник, клуб или ID" value="${esc(search)}"><div id="clubs"></div>`)
 const c=d.club
 const tabs={profile:'Профиль',moderation:'Модерация',...d.me!=='moderator'?{players:'Игроки',finance:'Финансы',deals:'Трансферы'}:{}}
 if(!tabs[pane])pane='profile'
 const body=c?`<h1>${esc(c.owner)} · ${esc(c.title||'Northbridge FC')}</h1><p>${country(c.country)} · ID ${c.clubId} · ${roles[c.role||'user']} · Премиум ${c.premiumUntil>d.now?date(c.premiumUntil):'не активен'}</p><nav>${Object.entries(tabs).map(([k,t])=>`<button data-pane="${k}" class="${pane===k?'active':''}">${t}</button>`).join('')}</nav>${({profile,moderation,players,finance,deals})[pane](c)}`:box('Выберите менеджера','Найдите клуб по стране, названию или нику.')
 return `<div class="split">${sidebar}<div>${body}</div></div>`
}
function complaints139(){
 return box('Жалобы · '+d.pending,d.complaints.map(c=>{
  const mail=c.source==='mail'
  const author=d.clubs.find(a=>a.owner===c.author)
  const allowed=author&&c.author!==d.actor&&(!author.role||d.me==='owner'||(d.me==='admin'&&author.role==='moderator'))
  const actions=allowed?form('warn','','Предупредить','gold',c.id)+
   form('ban',select('Срок ограничения','amount',{1:'Сутки',3:'3 дня',7:'Неделя',30:'30 дней','-1':'Навсегда'}),mail?'Запретить писать в почте':'Запретить писать на форуме','danger',c.id):''
  return `<article class="item report173" data-report="${c.id}">
  <div class="between"><b>Жалоба №${c.id} · ${mail?'Личная почта':'Форум '+esc(c.source)} · сообщение №${c.post}</b><small>${date(c.sent)}</small></div>
  Автор <button data-user="${esc(c.author)}">${esc(c.author)}</button>
  <blockquote>${esc(c.msg)}</blockquote>
  <small>Пожаловался · ${esc(c.reporter)} · ${date(c.created)}</small>
  <p>${esc(c.reason||'Причина не указана')}</p>
  <div class="row">${actions}<button data-resolve="${c.id}">Закрыть без мер</button></div></article>`
 }).join('')||'<p>Открытых жалоб нет</p>')
}
function render(){
 $('#session').innerHTML=`${esc(d.actor)} · ${roles[d.me]} <button data-exit>Выйти</button>`
 root.innerHTML=`<nav>${tab('home','Обзор')}${tab('clubs','Клубы')}${tab('complaints','Жалобы · '+d.pending)}${tab('logs','Журнал')}<button data-refresh>↻ Обновить</button></nav>`+(page==='complaints'?complaints139():page==='home'?home():page==='logs'?box('Журнал действий',records(d.logs)):clubs())
 if(page==='clubs')list()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||busy)return
 const x=b.dataset
 if(x.resolve&&confirm('Закрыть жалобу для всех модераторов?'))return request({op:'resolve',id:+x.resolve})
 if('exit'in x)return request({op:'exit'})
 if('refresh'in x)return request()
 if(x.tab){page=x.tab;render();if(page==="complaints")request()}
 if(x.pane){pane=x.pane;render()}
 if(x.user){manager=x.user;page='clubs';pane='profile';request()}
})
root.oninput=e=>{
 if(e.target.id==='find'){search=e.target.value;list()}
 if(e.target.name==='country'){filter=e.target.value;list()}
}
root.onsubmit=e=>{
 e.preventDefault()
 const f=e.target,{op,id}=f.dataset,q=Object.fromEntries(new FormData(f))
 if(op==='login')return request({op,...q})
 if(op==='player'){q.skills=Array.from({length:7},(_,i)=>+q['s'+i])}
 if(op==='seasonStart'){q.number=Number(q.number);q.revision=d.clock.revision}
 if(op==='seasonClock'){q.paused=!d.clock.paused;q.revision=d.clock.revision}
 if(op==='maintenance')q.active=!d.maintenance
 if('amount'in q)q.amount=Number(q.amount)
 const report=f.closest('[data-report]')&&d.complaints.find(c=>c.id===+id)
 pending=report?{op,...q,complaint:report.id,manager:report.author,scope:op==='ban'?(report.source==='mail'?'mail':'forum'):undefined}:{op,...q,manager:['seasonClock','seasonStart','maintenance'].includes(op)?'':d.club.owner,id:id?+id:undefined}
 $('#question').textContent=titles[op]
 $('#context').textContent=[pending.manager, f.querySelector('button').textContent, ...Array.from(f.querySelectorAll('select'),s=>s.selectedOptions[0].textContent), report?'Жалоба № '+id+' будет закрыта':id?'№ '+id:'',op==='cash'?q.amount:'',op==='seasonStart'?'Сезон № '+q.number+' для всех клубов. Сброс результатов необратим.':'',op==='maintenance'&&q.active?'Причина будет видна всем посетителям.':''].filter(Boolean).join(' · ')
 $('#approve').reset();$('dialog').showModal()
}
$('#cancel').onclick=()=>$('dialog').close()
$('#approve').onsubmit=e=>{e.preventDefault();$('dialog').close();request({...pending,reason:e.target.elements.reason.value.trim()})}
login()
setInterval(()=>{if(key&&!busy)request({op:"ping"})},15000)
