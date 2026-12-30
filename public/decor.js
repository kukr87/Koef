function fabric183(c,text,color){
 if(!text)return
 c.save()
 c.fillStyle=color;c.fillRect(0,0,630,30)
 c.fillStyle='#06132ac9';c.fillRect(0,0,630,30)
 c.fillStyle='#ffd47c'
 for(const y of [2,24])c.fillRect(0,y,630,1)
 for(const x of [18,612]){c.save();c.translate(x,13);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore()}
 c.font='900 17px Arial';c.textAlign='center';c.fillStyle='white'
 c.fillText(text,315,19,564)
 c.restore()
}
const options183={
 canopy:['Форма крыши','Классическая','Арочная','Двойной гребень'],
 seats:['Кресла','Синие','Название · золото','Название · белый и красный','Название · белый'],
 lawn:['Стрижка газона','Полосы','Шахматная','Кольца'],
 lights:['Прожекторы','Классика','Ледяная линия','Янтарные башни'],
 evening:['Освещение','Дневное','Вечернее'],
 gate:['Главный вход','Стандарт','Золотая арка','Синий портал'],
 statues:['Статуи легенд','Без статуй','Бронза','Серебро']
}
function arenaIcon186(name){
 const paths={
 canopy:'M2 14Q12 0 22 14L21 16Q12 9 3 16ZM4 16V21M20 16V21',
 seats:'M5 13V6Q5 3 8 3H16Q19 3 19 6V13M5 11H3V18H21V11H19M6 18V21M18 18V21M5 14H19',
 lawn:'M2 21H22M7 18Q7 12 3 6Q10 10 11 18M12 14Q13 7 19 3Q15 11 15 18M18 18L22 11',
 lights:'M2 3H22V14H2ZM12 3V21M7 21H17M6 8H8M16 8H18',
 evening:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
 gate:'M2 8L12 2L22 8V10H2ZM4 10V20M20 10V20M9 10V20M15 10V20M2 21H22',
 statues:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 try:'M9 13L18 3Q22 1 21 5L12 16ZM10 15Q4 12 4 18L2 21Q14 22 10 15Z',
 save:'M3 3H17L21 7V21H3ZM7 3V10H16V3M7 21V14H17V21',
 expand:'M2 21V14H7V21ZM9 21V9H14V21ZM16 21V3H21V21Z'
 }
 return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
}
function expansion186(capacity){
 const steps=[10000,25000,50000,75000,100000,150000]
 const i=steps.findLastIndex(v=>v<=capacity)
 const progress=i===5?100:20*(i+(capacity-steps[i])/(steps[i+1]-steps[i]))
 return `<article class="expansion186"><h2>${arenaIcon186('expand')}Расширение стадиона</h2>
 <p>Вместимость <b>${money(capacity)}</b> из 150 000 мест</p>
 <div class="track186" style="--filled:${progress}%" role="meter" aria-label="Вместимость стадиона" aria-valuemin="10000" aria-valuemax="150000" aria-valuenow="${capacity}">
 ${steps.map(v=>`<span class="${capacity>=v?'done':''}">${money(v)}</span>`).join('')}</div></article>`
}
function decorPanel183(o){
 if(!data.club.premium)return ''
 const d=o.decor||{}
 return `<section class="style183">
 <strong>Оформление стадиона · Premium</strong>
 <form onsubmit="event.preventDefault();api('stadiumStyle',{decor:settings183(this)})">
 <fieldset class="tifo281 fireworks283"><legend>Чемпионский салют · 6,5 секунды</legend>
 ${['Фестиваль','Золотой дождь','Ледяные кольца','Цвета клуба'].map((text,i)=>`<label><input type="radio" name="salute" value="${i}" ${(d.salute||0)===i?'checked':''}><salute-sample data-kind="${i}"></salute-sample>${text}</label>`).join('')}
 <button type="button" onclick="previewSalute283(this.form)">▶ Посмотреть салют</button></fieldset>
 <fieldset class="tifo281"><legend>Большой баннер · 10 секунд после стартового свистка</legend>
 ${['Без баннера','Корона','Орёл','Кубок','Молнии','Крепость','Звёзды','Футбольный мяч','Горы'].map((name,i)=>`<label><input type="radio" name="tifo" value="${i}" ${(d.tifo||0)===i?'checked':''}><img alt="" src="${cloth281(i,data.club.colors?.[0]||kitColor(0)).toDataURL()}">${name}</label>`).join('')}
 </fieldset>
 <label>Баннер хозяев · 15-я и 55-я минуты · 5 секунд <output>${(d.banner||"").length}/32</output>
 <input name="banner" maxlength="32" value="${esc(d.banner||'')}" placeholder="Вперёд, команда!" oninput="preview183(this.form)"></label>
 <small>Кириллица, латиница, цифры и знаки ! ? . , ' ’ : + # - · Очистите поле, чтобы убрать баннер.</small>
 <div class="choices186">
 ${Object.entries(options183).map(([key,[label,...list]])=>`<label>${arenaIcon186(key)}${label}<select name="${key}" onchange="tryArena183(this.form,false)">${list.map((v,i)=>`<option value="${i}" ${d[key]===i?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}
 </div><div class="actions186"><button type="button" onclick="tryArena183(this.form)">${arenaIcon186('try')}Примерить на стадионе</button><button>${arenaIcon186('save')}Сохранить оформление</button></div></form></section>`
}
function settings183(f){
 return Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,k==='banner'?v.trim():Number(v)]))
}
function preview183(f){
 const b=f.elements.banner
 b.setCustomValidity(/^[a-zA-Zа-яА-ЯёЁІіЇїЄєЎў0-9 !?.,'’:+#-]*$/u.test(b.value)?'':'Замените неподдерживаемые символы')
 f.querySelector('output').value=b.value.length+'/32'
}
function tryArena183(f,scroll=true){
 const o={...data.office,decor:settings183(f)},state=disposeArena142?.()
 document.querySelector('.arena142').outerHTML=stadiumView142(o)
 mountArena142(state,o)
 if(scroll)document.querySelector('.arena142').scrollIntoView({block:'center',behavior:'smooth'})
}
