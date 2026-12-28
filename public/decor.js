function fabric183(c,text,color,t){
 const open=Math.min(1,t/.66,(5-t)/.52)
 if(open<=0||!text)return
 c.save()
 c.beginPath();c.rect(315*(1-open),0,630*open,30);c.clip()
 c.fillStyle=color;c.fillRect(0,0,630,30)
 c.fillStyle='#06132ac9';c.fillRect(0,0,630,30)
 c.fillStyle='#ffd47c'
 for(const y of [2,24])c.fillRect(0,y,630,1)
 for(const x of [18,612]){c.save();c.translate(x,13);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore()}
 c.font='900 17px Arial';c.textAlign='center';c.fillStyle='white'
 c.fillText(text,315,19,564)
 c.restore()
}
function wave183(c,cloth,t){
 for(let x=0;x<630;x+=2){
  const phase=x*.095-t*4,y=1.6*Math.sin(x*.038+t*3)+.55*Math.cos(phase)
  c.drawImage(cloth,x*2,0,4,54,x,21+y,2,23)
  if(Math.abs(x-315)>315*Math.min(1,t/.66,(5-t)/.52))continue
  c.fillStyle='rgba(0,0,0,'+(.12+.12*Math.sin(phase))+')'
  c.fillRect(x,21+y,2,23)
 }
}
const options183={
 seats:['Кресла','Синие','Название · золото','Название · белый и красный','Название · радуга'],
 lawn:['Стрижка газона','Полосы','Шахматная','Кольца'],
 lights:['Прожекторы','Классика','Ледяная линия','Янтарные башни'],
 evening:['Освещение','Дневное','Вечернее'],
 gate:['Главный вход','Стандарт','Золотая арка','Синий портал'],
 statues:['Статуи легенд','Без статуй','Бронза','Серебро']
}
function decorPanel183(o){
 if(!data.club.premium)return ''
 const d=o.decor||{}
 return `<details class="box18 style183" ontoggle="if(this.open)preview183(this.querySelector('form'))">
 <summary style="cursor:pointer;color:#efbc63;font-weight:bold">Оформление стадиона · Premium</summary>
 <form style="display:grid;gap:10px;padding:12px 0" onsubmit="event.preventDefault();api('stadiumStyle',{decor:settings183(this)})">
 <label>Баннер хозяев · 15-я и 55-я минуты · 5 секунд <output></output>
 <input style="width:100%" name="banner" maxlength="32" value="${esc(d.banner||'')}" placeholder="Вперёд, команда!" oninput="preview183(this.form)"></label>
 <canvas width="1260" height="54" style="width:100%"></canvas>
 <small>Кириллица, латиница, цифры и знаки ! ? . , ' ’ : + # - · Очистите поле, чтобы убрать баннер.</small>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px">
 ${Object.entries(options183).map(([key,[label,...list]])=>`<label>${label}<select style="width:100%" name="${key}">${list.map((v,i)=>`<option value="${i}" ${d[key]===i?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}
 </div><button type="button" onclick="tryArena183(this.form)">Примерить на стадионе</button><button>Сохранить оформление</button></form></details>`
}
function settings183(f){
 return Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,k==='banner'?v.trim():Number(v)]))
}
function preview183(f){
 const b=f.elements.banner,c=f.querySelector('canvas').getContext('2d')
 b.setCustomValidity(/^[a-zA-Zа-яА-ЯёЁІіЇїЄєЎў0-9 !?.,'’:+#-]*$/u.test(b.value)?'':'Замените неподдерживаемые символы')
 f.querySelector('output').value=b.value.length+'/32'
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,630,27)
 fabric183(c,b.value.trim()||'Вперёд, команда!','#175ebf',1)
}
function tryArena183(f){
 const o={...data.office,decor:settings183(f)},state=disposeArena142?.()
 document.querySelector('.arena142').outerHTML=stadiumView142(o)
 mountArena142(state,o)
 document.querySelector('.arena142').scrollIntoView({block:'center',behavior:'smooth'})
}
