let transferLimit266=10
const reasons266=[
 'Новичку пока трудно найти общий язык с партнёрами.',
 'Не все в раздевалке тепло приняли нового игрока.',
 'Первая тренировка прошла напряжённо. Команде нужно время, чтобы привыкнуть к новичку.',
 'Конкуренция за место в составе вызвала недовольство у части игроков.',
 'У новичка и старожилов клуба возникли разногласия.',
 'После перехода в раздевалке стало неспокойно. Тренер уже поговорил с игроками.'
]
function transferInbox266(){
 const list=data.social.transfers||[]
 if(!list.length)return ''
 return card('Офис-менеджер',list.map(r=>r.renewal?renewLetter386(r):`<details class="purchase266" ontoggle="readPurchase266(this,${r.id})">
 <summary>${r.opened?'':'<i></i>'}<b>Новый игрок · ${esc(r.name)}</b><small>${date18(r.stamp)}</small></summary>
 <div><p>Мы выиграли аукцион! К клубу ${esc(r.title)} присоединился ${esc(r.name)}. Сумма трансфера — <strong>${priceT(r.price)}</strong>. Новичок получил футболку с номером ${r.num}.</p>
 ${r.loss>0?`<p>${reasons266[(r.id-1)%reasons266.length]} <strong>Командный дух −${r.loss.toLocaleString(locale())}</strong></p>`:''}
 <div class="studio235 arrival266"></div></div></details>`).join('')+(data.social.moreTransfers?'<button onclick="transferLimit266+=10;refreshPanel126()">Ещё письма ↓</button>':''),9)
}
function readPurchase266(box,id){
 if(!box.open||!box.isConnected)return
 const r=data.social.transfers?.find(x=>x.id===id)
 if(!r)return
 if(!r.renewal)box.querySelector('.arrival266').innerHTML=arrival266(r)
 if(r.opened)return
 if(busy){setTimeout(()=>readPurchase266(box,id),200);return}
 // Acknowledge only this letter, keeping the open animation and any mail draft intact.
 fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'readTransfer',letter:id})})
 .then(res=>res.json()).then(result=>{
  if(!result.ok)return
  box.querySelector('summary i')?.remove()
  r.opened=1
  if(data.social.transfers?.includes(r)){
   data.social.officeUnread=Math.max(0,(data.social.officeUnread||0)-1)
   const count=document.querySelector('[data-office295] .alert19')
   if(count){if(data.social.officeUnread)count.textContent=data.social.officeUnread;else count.remove()}
   data.social.unread=Math.max(0,data.social.unread-1)
   document.querySelectorAll('nav [data-section="9"] .alert19').forEach(el=>{if(data.social.unread)el.textContent=data.social.unread;else el.remove()})
  }
 }).catch(()=>{})
}
function plainTop267(skin,key){
 return `<defs><linearGradient id="cotton${key}">
 <stop stop-color="#b3bac8"/><stop offset=".26" stop-color="#fff"/><stop offset=".76" stop-color="#f8f9ff"/><stop offset="1" stop-color="#a1aabc"/></linearGradient></defs>
 <path fill="${skin}" d="M-26 107L-29 153Q0 189 29 153L26 107Z"/>
 <path fill="#612828" opacity=".36" d="M-26 119L-28 142L10 155L27 137L25 117Z"/>
 <path fill="url(#cotton${key})" stroke="#313345" stroke-width="2" d="M-28 140Q0 184 28 140L91 161Q111 168 117 204L130 239L85 252L75 345H-75L-85 252L-130 239L-117 204Q-111 168-91 161Z"/>
 <path stroke="#bcbfcb" fill="none" stroke-width="3" d="M-34 143Q0 193 34 143"/>
 ${[-1,1].map(s=>`<path transform="scale(${s} 1)" fill="#788398" opacity=".28" d="M87 162Q79 191 82 234L63 185L77 205ZM116 192L94 231L111 211Z"/>`).join('')}`
}
function arrival266(r){
 const skin=portraitSkin74[randomFor(r.face*7331)(portraitSkin74.length)],id='arrival'+r.id
 const face=portrait(r.face,r.num,false,null,id,{}, {presentation267:true,style255:r.style})
 const shirt=hangingShirt270(r,id)
 const both=draw=>[-1,1].map(s=>`<g transform="scale(${s} 1)">${draw}</g>`).join('')
 return `<svg viewBox="0 0 720 539" aria-label="Презентация новичка">
 <defs><linearGradient id="${id}skin" x1="0" x2="1" y2=".23">
 <stop stop-color="#51292c"/><stop offset=".32" stop-color="${skin}"/><stop offset=".76" stop-color="${skin}"/><stop offset="1" stop-color="#64352c"/></linearGradient></defs>
 <g transform="translate(360 10)">
 ${face.replace('<svg ','<svg x="-134" width="268" height="348" ')}
 <defs><linearGradient id="${id}trousers">
 <stop stop-color="#131a27"/><stop offset=".23" stop-color="#39465d"/><stop offset=".5" stop-color="#171f30"/><stop offset=".77" stop-color="#39465d"/><stop offset="1" stop-color="#131a27"/>
 </linearGradient></defs>
 <path fill="url(#${id}trousers)" stroke="#10131f" stroke-width="2" d="M-76 339H76Q90 383 92 497H6L0 450L-6 497H-92Q-90 383-76 339Z"/>
 <path fill="#101726" stroke="#525d70" d="M-76 337Q0 347 76 337L79 351Q0 362-79 351Z"/>
 ${both(`<path fill="none" stroke="#617089" stroke-width="1.5" d="M63 355Q68 377 84 389M82 389L88 497"/>
 <path fill="#0c1424" opacity=".6" d="M83 393L51 379L81 400L45 396L80 405ZM0 430L54 410L8 433L25 452L5 440Z"/>
 <path fill="#303c51" stroke="#11192a" d="M67 336H73L75 357H68Z"/>`)}
 ${both(`<path fill="${skin}" stroke="#462a2c" stroke-width="2" d="M86 245L126 232Q141 269 145 299Q145 323 127 323Q111 323 101 298Z"/>
 <path fill="url(#${id}skin)" stroke="#4a2d2b" stroke-width="1.7" d="M145 304Q146 279 102 233Q94 212 79 207L64 214L79 248Q90 283 110 314Q129 336 145 304Z"/>
 <path fill="#fff" opacity=".19" d="M102 243Q141 276 140 298Q134 281 122 267Z"/>`)}
 <g transform="translate(0 61)">${shirt}</g>
 ${both(`<g transform="translate(62 203) rotate(19)" stroke="#562f29" stroke-linejoin="round">
 <path fill="#291a24" opacity=".45" stroke="none" d="M-7 11Q16 1 36 11L30 26L-3 28Z"/>
 <path fill="${skin}" stroke-width="1.4" d="M-7 10Q-6 2 0 1L21 0Q31 1 36 14L33 24L26 21L-5 16Z"/>
 ${[0,1,2,3].map((k)=>`<g transform="translate(${k*8-6} ${[5,3,4,7][k]})">
 <path fill="${skin}" d="M0 5Q0 -2 5 0Q9 1 9 6L8 ${[14,17,15,11][k]}q-4 7 -8 0Z"/>
 <path fill="#ffefdb" opacity=".36" stroke="none" d="M2 4Q5 0 7 4L6 6H2Z"/>
 <path stroke-opacity=".4" fill="none" d="M2 9Q4 8 7 9"/></g>`).join('')}</g>`)}
 </g><rect y="505" width="720" height="34" fill="#141317"/>
 <text x="360" y="528" text-anchor="middle" font-size="18" fill="#ffda86">${esc(r.title)} · ${esc(r.name)}</text></svg>`
}

function hangingShirt270(r,id){
 const color=r.color,ink=kitInk(color)
 const body='M29 17L58 10Q76 15 94 10L123 17Q110 69 117 140Q94 143 78 142T35 140Q42 69 29 17Z'
 return `<svg x="-151" y="121" width="302" height="302" viewBox="0 0 152 152">
 <defs><linearGradient id="${id}folds" x2="1" y2=".035">
 ${[[0,-.38],[.08,.12],[.15,-.13],[.28,.07],[.48,0],[.68,.04],[.79,-.08],[.9,.12],[1,-.38]].map(([x,a])=>`<stop offset="${x}" stop-color="${a<0?'#070a1b':'white'}" stop-opacity="${Math.abs(a)}"/>`).join('')}
 </linearGradient>
 <linearGradient id="${id}trim" x2=".8" y2="1"><stop stop-color="#aa7227"/><stop offset=".45" stop-color="#fff3ba"/><stop offset="1" stop-color="#e8aa45"/></linearGradient>
 </defs>
 <path fill="${color}" stroke="#111728" d="${body}"/>
 ${stripes46(r.pattern,color,body,true)}
 <path fill="url(#${id}folds)" d="${body}"/>
 ${[0,1].map(side=>`<g transform="${side?'translate(152 0) scale(-1 1)':''}">
 <path fill="${color}" stroke="#111728" d="M29 17Q21 19 16 31L3 60Q13 67 29 70L37 56Q33 28 29 17Z"/>
 <path fill="url(#${id}folds)" d="M29 17Q21 19 16 31L3 60Q13 67 29 70L37 56Z"/>
 <path fill="#060b204d" d="M28 18L37 56L29 70L23 67L30 40L20 55Z M36 55Q46 89 40 140L35 140Q39 91 36 55"/>
 <path stroke="url(#${id}trim)" fill="none" stroke-width="1.2" d="M40 139Q45 94 37 56M29 19L57 12M31 22L57 15"/>
 <path fill="#10122435" d="M34 22L52 38L43 32L47 63ZM39 64L54 134L44 109Z"/>
 <path fill="#fff2" d="M32 22L43 58L36 45ZM38 72L50 120L43 106Z"/>
 <path fill="#101626" d="M5 53Q16 61 32 64L29 70Q14 67 3 60Z"/>
 <path fill="none" stroke="url(#${id}trim)" stroke-width="2" d="M5 55Q16 63 31 66M4 59Q14 66 29 69"/>
 </g>`).join('')}
 <path fill="#101729" d="M55 11Q76 4 97 11Q94 20 76 31Q58 20 55 11"/>
 <path fill="${color}" d="M60 13Q76 8 92 13L76 23Z"/>
 <path fill="#0006" d="M60 13Q76 8 92 13L76 23Z"/>
 <path stroke="url(#${id}trim)" stroke-width="2" fill="none" d="M57 11Q59 17 76 28Q93 17 95 11M59 12Q76 7 93 12"/>
 <path stroke="#fff6" stroke-width=".7" stroke-dasharray="1 1" fill="none" d="M36 137Q55 137 78 139T116 137"/>
 ${shirtMarks270(color,ink,r.crest?{...r.crest,title:r.title}:data.club,{num:r.num})}</svg>`
}

function renewLetter386(r){
 const role=r.job===4?tr('accountant34'):terms('jobs18')[r.job]
 const current=data.office.contracts.find(c=>c.job===r.job&&c.ends===r.ends&&c.renewable)
 return `<details class="purchase266" ontoggle="readPurchase266(this,${r.id})">
 <summary>${r.opened?'':'<i></i>'}<b>Истекает контракт · ${esc(r.name||role)}</b><small>${date18(r.stamp)}</small></summary>
 <div><p>${esc(role)}${r.name?' · '+esc(r.name):''}. Срок контракта истекает ${date18(r.ends,true)}.</p>
 ${current?`<p>До окончания контракта можно продлить его на один, два или три сезона. Скидка на два сезона — 10%, на три — 15%.</p><button type="button" onclick="go(0,17)">${t(17)}</button>`:''}</div></details>`
}
