function history255({preview,history=[]}){
 return card('История встреч',`<div class="history255"><strong>${preview.map(c=>esc(c.title)).join(' — ')}</strong>${history.map(g=>row(date18(g.at)+' · '+({league:'Лига',cup:'Кубок',friendly:'Тов.'}[g.kind]),g.score.join(' : '))).join('')||'<p>Команды ещё не встречались</p>'}</div>`,15)
}
function nominees255(){
 const x=data.office.nominees
 if(!x)return card(t(92),'…',13)
 const titles=['Вратарь','Защитник','Полузащитник','Нападающий','Бомбардир','Тренер']
 const units=['сейвы','звёзды','звёзды','звёзды','голы','очки за матч']
 const ceremony=new Date(x.end).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · 17:00 МСК'
 function list(groups,closed,archive){
  return groups.map((group,k)=>card(titles[k]+(closed?' · '+units[k]:''),
   group.slice(0,archive?1:5).map((p,i)=>`<div class="nom255 ${closed&&!i?'winner255':''}"><b>${closed?(!i?icon(13):i+1):''}</b>${portrait(p.face||1,0,true,p.look,'award'+archive+k+i,null,{headCoach:k===5})}<div>${esc(p.name)}<small>${esc(p.title)}${closed?' · игр '+p.games:''}</small></div><strong>${closed?+p.value.toFixed(2):''}</strong></div>`).join('')||row('Пока нет результатов'),13)).join('')
 }
 return card(t(92),`<div class="history255"><b>Сезоны ${season48(x.first)}–${season48(x.last)} · ${x.closed?'Победители':'Объявление победителей · '+ceremony}</b><p>${x.closed?'Победители отмечены кубком.':'Номинанты перечислены по алфавиту. Места и статистика откроются на церемонии.'} Учитываем официальные матчи за три сезона. Звёзды суммируются за игры от 65 минут. У тренеров при равенстве средних очков выше тот, у кого больше побед.</p></div>`,13)+list(x.groups,x.closed,false)+(x.previous?card('Победители · сезоны '+season48(x.first-3)+'–'+season48(x.last-3),'',13)+list(x.previous,true,true):'')
}
const tattoos255=['M0 0L6 6 12 0M0 6L6 12 12 6','M0 0Q6 16 12 0M0 6Q6 22 12 6','M6 0L8 4 12 5 9 8 10 12 6 9 2 12 3 8 0 5 4 4Z','M0 6Q0 0 6 0T12 6 6 12 0 6Q0 2 6 3T7 8 5 6','M9 0L2 7H7L3 12 11 5H6Z','M0 7Q5 1 9 5T12 7M0 11Q5 5 9 9T12 11','M0 0L12 12M12 0L0 12M0 6H12','M6 0V12M0 6H12M2 2L10 10M10 2L2 10']
function ink255(n,key){
 if(!n)return ''
 if(n>=18)return sleeveInk265(n)
 return `<defs><pattern id="ink${key}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#121929" opacity=".34"/><path d="${tattoos255[n-1]}" fill="none" stroke="#131926" stroke-width="1.8"/></pattern></defs><path fill="url(#ink${key})" opacity=".9" d="M77 243Q76 258 72 266L47 281L55 309Q82 300 99 285C108 277 110 263 113 241Z"/>`
}
function styleButton255(p){
 if(!data.club.premium||!p.publicId)return ''
 return `<button class="style286" title="Редактор · Premium" onclick="stylePicker255(${p.id})"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 21l2-7L17 2l5 5-12 12zM5 14l5 5M14 5l5 5M3 21l5-5"/></svg>Редактор</button>`
}
function sign255(){
 go(0,0)
 const c=data.club,skin=portraitSkin74[c.appearance?.[0]]||portraitSkin74[0]
 const cloth=managerColor256(c.appearance)
 const el=document.createElement('dialog')
 el.className='sign255'
 el.innerHTML=`<div class="room255"><div class="frame255">${displayShirt190(c.colors?.[0]||kitColor(0),c.patterns?.[0],c)}</div>
 <div class="mural256"></div>
 <div class="chair255">${portrait(1,0,false,c.appearance,'sign255')}</div>
 <div class="desk255"></div>${desk258()}<svg class="pen255" viewBox="0 0 400 90">
 <defs>
 <linearGradient id="fabric256" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".46"/></linearGradient>
 <linearGradient id="hand256" x2=".2" y2="1"><stop stop-color="${skin}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="#65332d"/></linearGradient>
 </defs>
 <ellipse cx="200" cy="68" rx="163" ry="10" opacity=".19"/>
 ${[1,-1].map(side=>`<g transform="translate(${side===1?0:400} 0) scale(${side} 1)">
 <path id="arm256${side}" fill="${cloth}" stroke="#10162a" stroke-width="1.7" d="M56 -3Q48 7 42 39Q37 60 51 65Q77 71 112 69L120 38Q96 29 82 30L80 12"/>
 <use href="#arm256${side}" fill="url(#fabric256)" style="mix-blend-mode:multiply" opacity=".18"/>
 <path fill="url(#fabric256)" d="M43 40Q60 18 120 38L112 69Q25 76 43 40"/>
 <path fill="#0b1223" opacity=".27" d="M81 30L58 35L79 25L75 11ZM67 39L90 32L76 40L93 36Z"/>
 <path fill="${c.appearance[9]===0?'#edf2ff':cloth}" stroke="#172033" d="M113 36L125 40L117 70L105 69Z"/>
 <circle cx="97" cy="61" r="2" fill="#d0ae74"/>
 </g>`).join('')}
 <g fill="url(#hand256)" stroke="#663736" stroke-width="1.1" stroke-linejoin="round">
 <path d="M277 43Q260 36 246 43L225 55Q220 60 228 61L235 58L219 70Q216 76 224 75L235 69L227 77Q226 82 233 81L247 73L242 78Q240 84 247 83L261 75Q270 74 283 65Z"/>
 <path fill="none" d="M235 69L248 58M247 73L257 63M261 75L269 68M235 58L244 53"/>
 <path d="M124 42Q136 33 148 40L163 49L166 62Q168 68 161 68L158 73L149 74L138 70L118 65Z"/>
 <path d="M132 45Q141 37 150 42L159 51Q161 55 158 58Q154 60 151 56L145 51L141 52Q150 58 153 64Q153 69 147 67L137 58"/>
 <path fill="none" d="M129 59L140 69M140 47L145 51M151 54L155 51"/>
 <path d="M120 9Q121 5 125 6L164 70L164 79L158 73Z" fill="#141725" stroke="#f4c160"/>
 <path fill="${skin}" d="M139 63Q141 54 149 56L156 61Q159 66 154 68L145 67"/>
 </g></svg>
 <div class="paper255"><small>TRIUMPH &nbsp; / &nbsp; 01</small>${badge(0)}<h1>Football manager</h1><b>${esc(c.title||teams[0])}</b><p>${nick305(data.user)}</p>
 <svg class="autograph255" viewBox="0 0 220 70"><path d="M22 51C80 -30 20 24 46 58L87 7Q48 70 87 40T100 49Q114 25 113 42T141 30Q133 58 147 47T170 30Q148 66 191 38L30 62" fill="none" stroke="#15447b" stroke-width="2.4" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
 <defs><linearGradient id="grip296" x2=".1" y2="1"><stop stop-color="${skin}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="#743c31"/></linearGradient></defs>
 <g visibility="hidden" class="writer261" stroke="#573027" stroke-width="1.1" stroke-linejoin="round">
 <path fill="${skin}" d="M22 -13Q45 -42 74 -24L111 11L147 43L105 102L65 67Q35 59 28 44L18 26Q14 15 24 11L18 8Q10 1 22 -13Z"/>
 <path fill="#562b23" opacity=".32" d="M23 15Q37 30 55 31L85 75L45 56Z"/>
 <path fill="${skin}" d="M38 5Q17 5 21 17L36 31Q25 30 33 42L47 53Q59 59 69 45L61 21Z"/>
 <path fill="none" d="M36 31L49 39M25 14L43 25"/>
 <path fill="${skin}" d="M40 -23Q53 -36 75 -24Q96 -19 105 3L136 31L94 78L68 62Q52 54 48 32L27 14Q22 5 31 -4Z"/>
 <path fill="url(#grip296)" d="M84 -18Q73 -29 48 -34Q36 -38 29 -32L15 -19C8 -11 15 -3 23 -7L37 -17Q40 -19 45 -15L62 -4"/>
 <path fill="#fff0e3" stroke="#723b32" stroke-width=".7" opacity=".53" d="M16 -18L22 -24L29 -18L22 -11Q14 -9 16 -18Z"/>
 <path fill="#47221a" stroke="none" opacity=".32" d="M12 0L67 -32L82 -27L17 6Z"/>
 <g transform="rotate(-28)">
 <path d="M0 0L18 -5H152Q165 0 152 5H18Z" fill="#101823" stroke="#513919"/>
 <path fill="#ecbd68" stroke="none" d="M0 0L18 -5V5ZM22 -5H24V5H22ZM110 -5H114V5H110ZM151 -5Q163 0 151 5Z"/>
 <path stroke="#fff1cc" stroke-width="1.2" d="M26 -3H109M116 -3H151"/>
 <path stroke="#c68f43" stroke-width="2.2" fill="none" d="M149 -3L146 -7H122L119 -5"/>
 </g>
 <path fill="url(#grip296)" d="M77 17Q59 2 43 -10L30 -16C19 -20 11 -8 21 3L47 22Q52 34 62 39"/>
 <path fill="#fff0e3" stroke="#723b32" stroke-width=".7" opacity=".53" d="M21 -12Q25 -15 34 -10L30 -2Q17 -4 21 -12Z"/>
 <path fill="none" opacity=".45" d="M38 -30L36 -24M42 -31L40 -26M45 1L42 8M49 3L46 10M61 32Q73 20 81 20"/>
 <path fill="#faf7e9" d="M89 77L136 20L156 37L105 94Z"/>
 <path fill="${cloth}" stroke="#162335" d="M93 89L148 23L360 194L285 277Z"/>
 </g>
 <g class="steady261" fill="${skin}" stroke="#623c30" stroke-width="1.1">
 <path d="M-174 106L-104 21L-94 -50Q-91 -66 -81 -59L-77 -22L-68 -79Q-62 -90 -55 -78L-56 -27L-44 -87Q-38 -99 -31 -87L-36 -23L-21 -69Q-13 -79 -8 -68L-22 -8L-26 13L-6 -5Q8 -13 11 -3Q13 4 3 12L-17 42Q-28 58 -57 66L-106 145Z"/>
 <path fill="#fff" opacity=".32" d="M-19 -66Q-14 -73 -11 -66L-14 -56L-21 -57ZM-42 -84Q-37 -92 -34 -84L-35 -75H-43ZM-4 -1Q7 -9 8 -1L1 7Z"/>
 <path fill="none" opacity=".35" d="M-40 20L-26 13M-42 -46L-34 -45M-27 -34L-19 -32"/>
 <path fill="${cloth}" stroke="#172133" d="M-123 33L-49 90L-196 268L-288 192Z"/>
 </g></svg></div></div>`
 document.body.append(el)
 el.showModal()
 const path=el.querySelector('.autograph255 path'),hand=el.querySelector('.writer261'),len=path.getTotalLength()
 el.oncancel=event=>event.preventDefault()
 let start=performance.now(),paused=null,frameId,animations=[]
 function visibility(){
  if(document.hidden&&paused===null){
   paused=performance.now()
   cancelAnimationFrame(frameId)
   animations=el.getAnimations({subtree:true}).filter(a=>a.playState==="running")
   animations.forEach(a=>a.pause())
  }else if(!document.hidden&&paused!==null){
   start+=performance.now()-paused
   paused=null
   animations.forEach(a=>a.play())
   frameId=requestAnimationFrame(tick)
  }
 }
 el.onclose=()=>{document.removeEventListener('visibilitychange',visibility);el.remove()}
 document.addEventListener('visibilitychange',visibility)
 visibility()
 function tick(now){
  if(!el.open||paused!==null)return
  const t=now-start
  if(t>8500)return el.close()
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const down=smooth((t-3020)/950),lift=smooth((t-6750)/980)
  const u=clamp((t-3970)/2780)
  const f=u+.019*Math.sin(u*8*Math.PI)
  const p=path.getPointAtLength(f*len)
  path.setAttribute('stroke-dashoffset',1-f)
  hand.setAttribute('visibility',down>0&&lift<1?'visible':'hidden')
  const x=p.x+(1-down)*340+lift*430,y=p.y+(1-down)*92+lift*(100*lift-88)
  hand.setAttribute('transform',`translate(${x} ${y}) rotate(${(100-p.x)*.055+lift*14+Math.sin(u*22)*2})`)
  hand.nextElementSibling.setAttribute('transform',`translate(${-14-170*(1-smooth((t-2630)/930))} -22)`)
  frameId=requestAnimationFrame(tick)
 }
 frameId=requestAnimationFrame(tick)
}
let medalId257=0
function medal257(p){
 const wins=p.medals??data.club.playerAwards?.[p.publicId]
 if(!wins)return ''
 return [false,true].map(keeper=>{
  const list=wins.filter(w=>w.keeper===keeper)
  if(!list.length)return ''
  const id='gold257'+(++medalId257)
  const title=keeper?'Золотые перчатки':'Золотая бутса'
  const details=list.map(w=>['Лучший вратарь','Лучший защитник','Лучший полузащитник','Лучший нападающий','Лучший бомбардир'][w.category]+' · '+['Сейвы','Звёзды','Звёзды','Звёзды','Голы'][w.category]+' '+(+w.value.toFixed(2))+' · сезоны '+season48(w.last-2)+'–'+season48(w.last)).join('<br>')
  const glove='<path d="M5 27L4 21 0 14Q0 11 3 12L6 15V5Q7 2 9 5V11 2Q11 -1 12 2V11 3Q14 1 15 4V12 6Q18 4 18 7V17L15 23V27Z"/><path d="M4 21L15 22M6 17L11 19 16 15" fill="none"/>'
  return `<span class="medal257" tabindex="0" aria-label="${title}"><svg viewBox="0 0 42 32" aria-hidden="true"><defs><linearGradient id="${id}" x2=".3" y2="1"><stop stop-color="#fffad5"/><stop offset=".45" stop-color="#ffdc60"/><stop offset=".8" stop-color="#c78016"/><stop offset="1" stop-color="#ffeb90"/></linearGradient></defs>
  <g fill="url(#${id})" stroke="#925609" stroke-width="1.1" stroke-linejoin="round">${keeper?`<g transform="translate(0 2)">${glove}</g><g transform="translate(42 2) scale(-1 1)">${glove}</g>`:`<path d="M3 5Q10 13 16 4L28 14Q41 15 41 22Q39 26 25 25L8 22Q0 22 2 14Z"/><path d="M5 22V26H9L10 22M14 23V27H18L19 24M27 25V29H31V25M35 25V28H38V24"/><path fill="none" d="M2 18L25 22H40M19 7L14 12M22 10L17 15M25 12L21 17M6 10L6 18"/> `}</g></svg><span role="tooltip"><strong>${title}</strong>${details}</span></span>`
 }).join('')
}

function desk258(){
 return `<svg class="items258" viewBox="0 0 1000 260" aria-hidden="true">
 <defs>
 <linearGradient id="china258"><stop stop-color="#857566"/><stop offset=".18" stop-color="#f0e2cc"/><stop offset=".45" stop-color="#fffcf4"/><stop offset=".88" stop-color="#cabba8"/><stop offset="1" stop-color="#83786b"/></linearGradient>
 <radialGradient id="tea258"><stop stop-color="#b35b14"/><stop offset="1" stop-color="#451b09"/></radialGradient>
 <linearGradient id="stamp258"><stop stop-color="#0b121f"/><stop offset=".32" stop-color="#58647a"/><stop offset=".55" stop-color="#263147"/><stop offset="1" stop-color="#080c12"/></linearGradient>
 <g id="file258">
 <rect width="175" height="196" rx="2" fill="#faf6e9" stroke="#ad9d83"/>
 <path stroke="#203851" stroke-width="6" d="M16 21H83M122 21H159"/>
 <path stroke="#96846b" d="M16 33H159M16 154H159"/>
 ${Array.from({length:11},(_,i)=>`<path stroke="#94989c" stroke-width="2" d="M16 ${47+i*9}h${[96,140,130,110][i%4]}"/>`).join('')}
 <g transform="translate(130 156) rotate(-23)" stroke="#30548f" fill="none" opacity=".8"><circle r="23" stroke-width="2"/><circle r="18"/><path d="M-12 -4H12M-12 5H12M-9 0H9" stroke-width="2"/><circle r="20" stroke-dasharray="2 3"/></g>
 <path d="M17 178Q60 139 33 178T67 163L46 180 89 169" stroke="#163168" fill="none"/>
 </g></defs>
 <g class="files258">
 <rect x="83" y="52" width="216" height="215" rx="6" fill="#152436" transform="rotate(-9 180 150)"/>
 <use href="#file258" transform="translate(100 47) rotate(-8)"/>
 <use href="#file258" transform="translate(159 28) rotate(9)"/>
 <use href="#file258" transform="translate(81 42) rotate(-4)"/>
 <path fill="none" stroke="#858686" stroke-width="3" d="M104 39v29q7 9 11 0V35q-8 -13 -15 0v27"/>
 </g>
 <g transform="translate(321 134)">
 <ellipse cy="9" rx="36" ry="15" opacity=".3"/>
 <rect x="-28" y="-14" width="56" height="20" rx="5" fill="#181829"/>
 <ellipse cy="3" rx="28" ry="9" fill="#171721"/>
 <path fill="url(#stamp258)" d="M-28 0V-17Q-28 -29 -9 -30V-48C-9 -56 -26 -69 -14 -79Q0 -88 14 -79C26 -69 9 -56 9 -48V-30Q28 -29 28 -17V0Q0 14 -28 0"/>
 <path stroke="#c99956" stroke-width="4" fill="none" d="M-27 -12Q0 -2 27 -12M-10 -37H10"/>
 </g>
 <g transform="translate(751 90) scale(.65)">
 <ellipse cy="13" rx="88" ry="32" opacity=".32"/>
 <ellipse rx="80" ry="29" fill="url(#china258)" stroke="#c3a676" stroke-width="3"/>
 <ellipse rx="62" ry="21" fill="#9d8b7b"/>
 <path d="M44 -54C93 -80 85 -18 36 -20" stroke="url(#china258)" stroke-width="12" fill="none"/>
 <path fill="url(#china258)" d="M-52 -66Q-49 -7 -28 0Q0 12 28 0Q49 -7 52 -66Z"/>
 <ellipse cy="-66" rx="52" ry="17" fill="#ae9a83" stroke="#fff5df" stroke-width="4"/>
 <ellipse cy="-63" rx="48" ry="13" fill="url(#tea258)"/>
 <path d="M-37 -65Q-25 -72 -10 -71" fill="none" stroke="#f8ce81" stroke-width="2"/>
 <path d="M8 -63Q27 -49 29 -53T34 -24" stroke="#fffdea" stroke-width="1.7" fill="none"/>
 <path fill="#376448" stroke="#e9be68" stroke-width="2" d="M26 -22L34 -28 42 -24 45 -7 29 -4Z"/>
 <path fill="#ffdd93" d="M35 -10Q27 -17 39 -22Q42 -14 35 -10"/>
 </g></svg>`
}

function bands272(p){
 if(!data.club.storedBands)return ''
 const {armband}=p.style255||{}
 const button=(choice,remove)=>{
  const [label,color]=captain266[choice-2001]
  return `<button onclick="api('moveBand',{player:${p.publicId},choice:${choice},remove:${remove}})"><span style="color:${color};text-shadow:0 0 2px white">●</span> ${remove?'Снять':'Надеть'} капитанскую повязку · ${label}</button>`
 }
 const actions=[armband&&button(2000+armband,true),
  ...data.club.storedBands.filter(c=>!armband&&c>=2001&&c<=2012).map(c=>button(c,false))].filter(Boolean)
 return actions.length?`<div style="display:grid;gap:6px;margin:10px 0"><small>Межсезонье · Снятую повязку можно надеть в карточке другого игрока без расхода сезонного изменения.</small>${actions.join('')}</div>`:''
}
