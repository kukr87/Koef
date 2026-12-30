// Artwork in a 40 × 40 square. Negative space lets the player's skin show through.
const motifs265=[
 ['Дракон','M7 3L15 9 23 5 35 1 29 9 37 10 29 15 34 22 22 17 10 19 5 15 9 12ZM9 24Q35 13 36 27Q37 39 15 36Q5 35 4 29Q15 35 25 31Q35 26 22 25L14 30Z','M11 12L17 11 15 14ZM6 17L2 25 11 21 13 25M26 18L38 27M30 30L34 35M24 33L26 38M17 34V38'],
 ['Лев','M7 1L15 7 20 1 25 7 33 1 30 10H10ZM9 12L1 22 6 21 5 32 12 28 20 39 28 28 35 32 34 21 39 22 31 12 26 16 28 24 20 32 12 24 14 16ZM16 23H24L20 27Z','M10 12H30M12 16L18 19 17 22M28 16L22 19 23 22M20 27L16 29M20 27L24 29'],
 ['Часы','M20 1A17 17 0 1 0 20 35A17 17 0 1 0 20 1M20 5A13 13 0 1 0 20 31A13 13 0 1 0 20 5M19 18L10 12 20 16 26 7 22 19Z','M18 7V10M21 7V10M9 17H12M28 17H31M19 26V29M22 26V29M10 36Q20 29 33 38'],
 ['Волк','M3 1L16 9H24L37 1 33 14 39 23 32 21 30 32 20 39 10 32 8 21 1 23 7 14ZM8 9L15 14 7 13ZM32 9L25 14 33 13ZM9 17L17 20 17 23 12 21ZM31 17L23 20 23 23 28 21ZM20 16L14 30 20 35 26 30ZM17 29H23L20 32Z','M20 3V11'],
 ['Орёл','M20 18Q19 7 28 11L31 15 25 14 23 22 39 4 37 13 29 20 38 16 34 23 26 25 34 26 27 30 23 27 28 39 20 34 12 39 17 27 13 30 6 26 14 25 6 23 2 16 11 20 3 13 1 4Z','M7 6L17 15M33 5L28 10M20 34V39'],
 ['Карп','M15 5Q33 1 32 14Q32 24 20 26L12 34 4 38 7 29 1 24 13 27 19 21Q7 17 15 5ZM19 8A2 2 0 1 0 23 8A2 2 0 1 0 19 8M14 13Q21 19 29 12L22 21Z','M13 5Q19 0 28 3M5 18Q0 10 10 10L7 14M19 34Q38 36 37 21Q29 19 29 27L34 25'],
 ['Череп','M8 24Q-2 2 20 2Q42 2 32 24L28 26 26 34H14L12 26ZM9 14Q8 25 18 18L16 14ZM31 14Q32 25 22 18L24 14ZM20 19L17 25H23ZM15 28V33H25V28Z','M18 28V33M22 28V33M4 27L13 37M36 27L27 37'],
 ['Античность','M4 14Q6 0 20 2Q36 0 37 14L32 10 30 21 25 26 30 37 11 37 16 31 11 29 11 23 6 22 11 15ZM13 13L9 21 14 21 13 26 19 29 25 21 23 12ZM12 14H20L16 17Z','M4 15Q0 8 9 8M27 8Q34 0 36 7M14 24H18M8 39H34'],
 ['Змея','M18 2H22V9H30V12H22L20 39 18 12H10V9H18ZM16 15Q0 21 21 25Q32 29 12 34Q40 31 30 24L14 20 25 17 32 19 37 14 29 12Z','M4 6L12 15M34 4L29 10M10 26Q3 30 10 32'],
 ['Футбол','M20 2A13 13 0 1 0 20 28A13 13 0 1 0 20 2M20 5A10 10 0 1 0 20 25A10 10 0 1 0 20 5M20 9L26 13 24 20H16L14 13ZM3 20Q2 35 21 38L11 29 11 33ZM37 20Q38 35 19 38L29 29 29 33Z','M20 4V10M8 11L15 14M32 11L25 14M12 24L17 19M28 24L23 19'],
 ['Полинезия','M0 1L20 11 40 1 20 18ZM0 11L16 22 3 30 10 22ZM40 11L24 22 37 30 30 22ZM6 37L20 22 34 37 20 30ZM14 39L20 33 26 39Z','M0 6L20 21 40 6M3 35L15 26M37 35L25 26'],
 ['Роза','M20 5Q31 -2 32 9Q42 15 31 22Q29 34 18 28Q5 33 6 20Q-2 9 11 9Q12 0 20 5ZM10 12Q18 7 27 10L19 13 24 18 17 16 16 21 11 18ZM27 12Q32 23 15 24Q26 21 27 12ZM1 26L15 32 18 39 8 36ZM39 26L25 32 22 39 32 36Z','M20 28V40M6 4L12 10M35 6L29 9']
]
const joins265=[
 ['Волны','M0 2Q10 10 20 3T40 3M0 7Q10 15 20 8T40 8'],
 ['Шипы','M0 1L10 10 20 1 30 10 40 1M0 7L5 11M15 11L20 7 25 11M35 11L40 7'],
 ['Цепь','M0 6L8 1 16 6 8 11ZM12 6L20 1 28 6 20 11ZM24 6L32 1 40 6 32 11Z'],
 ['Лавр','M0 6H40M10 6L3 1M10 6L3 11M20 6L13 1M20 6L13 11M30 6L23 1M30 6L23 11M39 6L33 1M39 6L33 11']
]
function motif265(i){
 const [,fill,line]=motifs265[i]
 return `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${fill}"/><path fill="none" stroke="currentColor" stroke-width="1.7" d="${line}"/>`
}
let tattooSerial265=0
function sleeveInk265(code){
 const s=sleeveCode.decode(code)
 if(!s)return ''
 const id='sleeve265_'+(++tattooSerial265)
 return `<defs><clipPath id="${id}"><path d="M77 243Q76 258 72 266L47 281L55 309Q82 300 99 285C108 277 110 263 113 241Z"/></clipPath></defs>
 <g clip-path="url(#${id})" stroke="none" color="#0b1019" opacity=".9" stroke-linejoin="round">
 <path fill="currentColor" opacity=".18" d="M43 235H118V310H43Z"/>
 <path fill="currentColor" opacity=".55" d="M76 236L86 251 77 259 83 255 74 271 55 279 43 309 60 313 103 292 114 242 104 262 93 284 63 300 60 285 87 268 95 241Z"/>
 ${s.bottom?`<g transform="translate(95 260) rotate(15) scale(.8 .69) translate(-20 -20)">${motif265(s.top)}</g>
 <g transform="translate(75 288) rotate(53) scale(.69 .82) translate(-20 -20)">${motif265(s.bottom-1)}</g>`:`<g transform="translate(86 274) rotate(33) scale(.82 1.53) translate(-20 -20)">${motif265(s.top)}</g>`}
 <path transform="translate(75 260) rotate(30) scale(.92 .72)" stroke="currentColor" stroke-width="2.5" fill="none" d="${joins265[s.join][1]}"/>
 </g>`
}
function stylePicker255(id){
 const p=roster().find(p=>p.id===id)
 if(!p?.publicId||!data.club.premium)return
 const dialog=popup('Стиль игрока · '+esc(p.name),`<div class="atelier265">
 <div class="arms265"><button>Тату левая рука</button><button>Тату правая рука</button><button>Тату на шее</button><button>Капитанская</button></div>
 <div class="body265"><div class="model265"></div><div class="design265">
 <div class="parts265"><button>Верх руки</button><button>Локоть</button><button>Предплечье</button></div>
 <div class="grid265"></div><div class="summary265"></div></div></div>
 <footer>За сезон на клуб — одна татуировка и одна капитанская повязка.<button>Сохранить рукав</button></footer></div>`)
 dialog.classList.add('studio265')
 const find=q=>dialog.querySelector(q),save=find('footer button')
 const designs=['left','right'].map(side=>sleeveCode.decode(p.style255?.[side])||{side,top:0,join:0,bottom:12})
 const selected={armband:p.style255?.armband||1,neck:p.style255?.neck||1}
 let saving=false
 let arm=data.club.tattooUsed&&!data.club.captainUsed?3:0,part=0,choice
 function tabs(selector,current,select){
  dialog.querySelectorAll(selector+' button').forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===current))
   if(selector==='.arms265')b.title=(i===3?data.club.captainUsed:data.club.tattooUsed)?'Только примерка до следующего сезона':''
   b.onclick=()=>{select(i);renderPicker()}
  })
 }
 function renderPicker(){
  const d=designs[arm],style={...p.style255}
  tabs('.arms265',arm,i=>arm=i)
  tabs('.parts265',part,i=>part=i)
  const extra=arm===3?'armband':arm===2?'neck':null
  find('.parts265').hidden=!!extra
  choice=extra?(arm===3?2000:2100)+selected[extra]:sleeveCode.encode(d.side,d.top,d.join,d.bottom)
  const used=arm===3?data.club.captainUsed:data.club.tattooUsed
  save.disabled=extra?Number(style[extra])===selected[extra]:choice===style[d.side]
  save.textContent=save.disabled?'Уже выбрано':arm===2?'Сохранить тату':arm>=2?'Сохранить повязку':'Сохранить рукав'
  if(used||saving){
   save.disabled=true
   save.textContent=saving?'Сохранение…':arm===3?'Повязка уже выбрана на сезон':'Тату уже выбрано на сезон'
  }
  if(extra)style[extra]=selected[extra]
  else style[d.side]=choice
  const model=find('.model265')
  model.innerHTML=portrait(p.face||p.id,p.num,false,null,'roster',shirt45({name:teams[0]},p.role),{...p,style255:style})
  if(extra){
   const grid=find('.grid265')
   grid.innerHTML=(arm===3?captain266:motifs265).map(([label],i)=>
    `<button aria-pressed="${selected[extra]===i+1}"><svg viewBox="${arm===3?'-23 -22 46 44':'-1 -1 42 42'}">${arm===3?captainArt266(i+1):motif265(i)}</svg>${label}</button>`).join('')
   grid.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{selected[extra]=i+1;renderPicker()})
   find('.summary265').textContent=arm===3?'В клубе одна повязка. При сохранении она перейдёт этому игроку. Капитана на матч назначьте в указаниях.':'Татуировка на шее'
   return
  }
  const large=model.firstElementChild.cloneNode(false)
  large.classList.add('zoom265')
  large.setAttribute('viewBox','40 235 80 82')
  const skin=portraitSkin74[randomFor((p.face||p.id)*7331)(portraitSkin74.length)]
  large.innerHTML=`<g transform="${arm?'translate(160 0) scale(-1 1)':''}"><path fill="${skin}" d="M77 243Q76 258 72 266L47 281L55 309Q82 300 99 285C108 277 110 263 113 241Z"/>${sleeveInk265(choice)}</g>`
  model.append(large)
  const key=['top','join','bottom'][part]
  const options=part===1?joins265:part===2?[['Один рисунок'],...motifs265]:motifs265
  const grid=find('.grid265')
  grid.innerHTML=options.map(([label,path],i)=>{
   const art=part===1?`<path d="${path}" transform="translate(0 14)" fill="none" stroke="currentColor" stroke-width="2"/>`:motif265(part===2?i?i-1:d.top:i)
   return `<button aria-pressed="${d[key]===i}"><svg viewBox="-1 -1 42 42">${art}</svg>${label}</button>`
  }).join('')
  grid.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{d[key]=i;renderPicker()})
  find('.summary265').textContent=[motifs265[d.top][0],joins265[d.join][0],d.bottom?motifs265[d.bottom-1][0]:'Один рисунок'].join('  ·  ')
 }
 save.onclick=async()=>{
  if(save.disabled||saving)return
  const selection=choice,owner=data.user,season=data.schedule.number
  saving=true
  renderPicker()
  try{
   while(busy&&dialog.open)await new Promise(resolve=>setTimeout(resolve,80))
   if(!dialog.open||owner!==data.user||season!==data.schedule.number)return
   await api('style255',{player:p.publicId,choice:selection})
   const key=selection>=2101?'neck':selection>=2001?'armband':sleeveCode.decode(selection)?.side
   const value=selection>=2101?selection-2100:selection>=2001?selection-2000:selection
   if(data.club?.styles?.[id]?.[key]===value){
    dialog.close()
    savedNotice()
   }
  }finally{
   saving=false
   if(dialog.open)renderPicker()
  }
 }
 renderPicker()
}

const captain266=[
 ['Классика','#f7c431','#171714'],['Графит','#151b26','#ffce64'],['Север','#edf4ff','#182838'],
 ['Рубин','#b62033','#fff'],['Океан','#1555b7','#fff'],['Изумруд','#006b52','#fff'],
 ['Апельсин','#fa6828','#151515'],['Неон','#ceff39','#142522'],['Лиловая','#733db9','#fff'],['Бордовая','#751839','#f7ce77'],['Бирюза','#26e4de','#062b38'],['Фуксия','#dc1878','#fff']
]
function captainArt266(n){
 const [,base,ink]=captain266[n-1]
 return `<path fill="${base}" stroke="#12151d" stroke-width="1" d="M-21 -12Q0 -8 21 -12L21 11Q0 15 -21 11Z"/>
 <path stroke="${ink}" stroke-width="1.5" fill="none" d="M-21 -9Q0 -5 21 -9M-21 8Q0 12 21 8"/>
 <path fill="#080a183d" stroke="none" d="M12 -11H21V11L14 12Z"/>
 <text x="0" y="6" fill="${ink}" font-family="Arial" font-size="16" font-weight="900" text-anchor="middle" stroke="none">C</text>`
}

function sleeveBand267(n,key){
 const [,base,ink]=captain266[n-1]
 const wrap='M76 219Q93 217 109 210L113 231Q95 238 74 240Z'
 return `<g stroke-linejoin="round">
 <defs><linearGradient id="wrap${key}" x1="0" x2="1" y2=".1">
 <stop stop-color="#130e22" stop-opacity=".58"/><stop offset=".18" stop-color="#151022" stop-opacity=".12"/>
 <stop offset=".53" stop-color="white" stop-opacity=".16"/><stop offset=".82" stop-color="#100a20" stop-opacity=".08"/><stop offset="1" stop-color="#100a20" stop-opacity=".48"/></linearGradient></defs>
 <path d="${wrap}" transform="translate(0 2)" fill="#08061580"/>
 <path d="${wrap}" stroke="#100f1a" stroke-width="1" fill="${base}"/>
 <path d="M76 222Q93 220 109 213M75 237Q95 235 112 228" fill="none" stroke="${ink}" stroke-width="1.25"/>
 <text transform="translate(94 232) rotate(-14)" text-anchor="middle" font-family="Arial" font-weight="900" font-size="16" fill="${ink}">C</text>
 <path d="${wrap}" fill="url(#wrap${key})"/></g>`
}
