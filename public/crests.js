// Artwork uses a common 64 x 72 shield and centred 40 x 40 symbols.
const Crest83=(()=>{
 const shapes=[
 'M32 3 61 12V34Q61 56 32 69Q3 56 3 34V12Z',
 'M3 10Q32 -3 61 10V32Q60 54 32 69Q4 54 3 32Z',
 'M32 6a30 30 0 1 1 0 60a30 30 0 1 1 0-60',
 'M32 3L61 19V52L32 69L3 52V19Z',
 'M3 6H61V39Q61 65 32 67Q3 65 3 39Z',
 'M32 3L62 35L32 69L2 35Z']
 const path=d=>`<path d="${d}"/>`
 const mirror=d=>path(d)+'<g transform="scale(-1 1)">'+path(d)+'</g>'
 const place=(x,y,k,art)=>`<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`
 const star=path('M0 -10L2 -3 10 -3 4 2 6 9 0 5 -6 9 -4 2 -10 -3 -2 -3Z')
 const crown=path('M-15 -5L-7 0 -5 -5 -2 0 0 -8 2 0 5 -5 7 0 15 -5 11 4H-11ZM-11 5H11V7H-11Z')
 const wings=mirror('M0 0Q13 -4 20 -15Q21 -6 9 -2Q16 -3 20 -6Q19 1 8 2L17 1Q14 7 6 6L12 9Q6 11 0 5Z')
 const ball='<circle r="17" fill="none" stroke="currentColor" stroke-width="3"/>'+Array.from({length:5},(_,i)=>`<g transform="rotate(${72*i})">${path('M0 -6L-1 -12 -6 -16H6L1 -12 0 -6 5 -2 3 5 -3 5 -5 -2Z')}</g>`).join('')
 const castle=path('M-17 12V-6H-10V12H-7V-12H7V12H10V-6H17V12H4V6A4 4 0 0 0 -4 6V12ZM-9 -13V-19H-5V-16H-2V-19H2V-16H5V-19H9V-13Z')+mirror('M9 -7V-12H12V-10H15V-12H18V-7Z')
 const peaks=path('M-21 7L-12 -4 -8 -1 0 -12 13 1 15 -2 22 7 14 2 13 5 0 -8 4 1 0 -2 -6 6 -4 0 -12 5 -11 1Z')
 const wave=path('M-18 0Q-12 -5 -6 0T6 0T18 0Q12 8 6 4T-6 4T-18 0')
 const icons=['',
 path('M-13 -13L-6 -16 -4 -19 5 -18 12 -12 7 -13 14 -6 9 -7 12 0 5 -4 4 2 11 6 9 14 15 16 14 19 4 18 5 11 0 9 -7 13 -8 18H-17L-15 15 -12 14 -11 8 -5 4 -6 -1 -13 4 -18 2 -19 -3 -15 -2 -13 0 -7 -6 -14 -7 -18 -12 -14 -12 -12 -10 -5 -10 -3 -13 -8 -12 -10 -10 -13 -11ZM8 6Q19 6 15 -7Q10 -12 17 -17L16 -12Q23 -9 18 0Q17 8 9 9Z'),
 wings+path('M-3 -9L-9 -10 -5 -14 4 -14 3 -5 6 5 3 8 7 16 1 13 0 19 -2 13 -7 16 -3 8 -6 5Z'),
 mirror('M0 -12L7 -9 15 -19 18 -2 14 -5 18 5 10 13 11 4 7 8 5 14 0 19V15L5 10H0V7H4L7 1 14 -2 6 -1 3 3 0 -4Z'),
 path('M-20 5L19 5 13 12H-11ZM-1 -18H1V5H-1ZM0 -17H9L1 -13ZM-2 -13Q-9 -7 -8 3H-2ZM2 -12Q9 -5 7 3H2Z')+mirror('M11 -11H12V5H11ZM13 -8Q18 -4 18 3H13Z')+place(0,15,.93,wave),
 place(0,-9,.95,peaks)+place(0,8,.73,castle),ball,wings,
 path('M-2 -9H2V11Q10 10 12 4L8 3 18 -3 18 8 15 6Q12 15 0 19Q-12 15 -15 6L-18 8V-3L-8 3 -12 4Q-10 10 -2 11ZM-9 -6H9V-3H-9Z')+'<circle cy="-13" r="4" fill="none" stroke="currentColor" stroke-width="3"/>',
 path('M1 -19H14L4 -4H14L-9 20 -4 4H-15Z'),castle,place(0,0,1.7,star),place(0,0,1.3,crown),
 path('M0 -20Q-16 -5 -6 4L-17 -5Q-17 9 -4 9H-9V12H-3L0 19 3 12H9V9H4Q17 9 17 -5L6 4Q16 -5 0 -20Z'),
 mirror('M0 -4L16 -17 19 -18 18 -13 4 1 13 10 17 7 19 9 15 13 19 17 16 20 12 16 8 19 6 17 9 13 0 5Z')]
 // Append only: saved badges reference symbols by index.
 const cut=d=>`<path fill-rule="evenodd" d="${d}"/>`
 const rays=(n,d)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n})">${path(d)}</g>`).join('')
 icons.push(
   // Cup, trident, diamond, compass
   cut('M-12 -16H12V-13H19Q19 0 9 2Q7 6 2 7V13L10 15V18H-10V15L-2 13V7Q-7 6 -9 2Q-19 0 -19 -13H-12ZM-12 -10H-16Q-15 -4 -10 -2ZM12 -10H16Q15 -4 10 -2Z'),
   path('M0 -20L6 -10H2V4Q12 4 12 -6H8L16 -15 19 -4 16 -6Q16 6 2 9V18H-2V9Q-16 6 -16 -6L-19 -4 -16 -15 -8 -6H-12Q-12 4 -2 4V-10H-6Z'),
   mirror('M0 18L-6 -4H0ZM-3 15L-19 -4H-9ZM-18 -7L-11 -15 -8 -7ZM-6 -9L-8 -15H-1ZM0 -13L-4 -7H0Z'),
   rays(4,'M0 -20L5 -5 0 0ZM5 -7L13 -13 7 -5Z')+'<circle r="3"/>',
   // Crescent, sun, number ten shirt, evergreen
   path('M6 -18A19 19 0 1 0 18 9A16 16 0 0 1 6 -18Z')+place(10,-5,.76,star),
   '<circle r="10"/>'+rays(12,'M-3 -12L0 -20 3 -12Z'),
   cut('M-6 -17Q0 -9 6 -17L14 -14 20 -4 13 0 11 -4V17H-11V-4L-13 0 -20 -4 -14 -14ZM-8 -3L-5 -5H-3V8H-6V-1L-8 0ZM-1 -5H8V8H-1ZM2 -2V5H5V-2Z'),
   path('M0 -20L11 -6H6L15 3H9L18 13H3V19H-3V13H-18L-9 3H-15L-6 -6H-11Z'),
   // Spartan helmet, bull, fox, horse
   path('M-18 -3Q-20 -20 0 -20Q20 -20 18 -3L13 -7Q0 -22 -13 -7Z')+mirror('M0 -11Q14 -10 13 3L16 15 5 19 4 8 10 4V1L2 4 1 13H0Z'),
   mirror('M0 -10L9 -8Q17 -8 19 -18Q22 -5 11 -3L17 0 10 2 7 11 3 7 6 3 2 1 3 7 0 8Z')+cut('M-8 14Q0 4 8 14L5 19H-5ZM-5 13L-2 14V17ZM5 13L2 14V17Z'),
   mirror('M0 -6L7 -8 18 -18 14 -2 19 3 5 6 0 15V3L7 2 11 -2 4 0 0 3ZM5 8L16 5 2 17Z'),
   cut('M-13 18Q-12 9 -2 1L-13 5 -19 0 -8 -12 -9 -19 -2 -15 4 -18 2 -13Q16 -9 17 4L10 -1 16 12 9 7 12 18ZM-9 -6L-3 -8 -6 -4Z'),
   // Fleur-de-lis, aviation, football boot, winged football, crossed hammers
   mirror('M0 -20Q8 -13 3 -5L1 5H0ZM3 4C4 -14 21 -11 17 0L12 4Q13 -5 7 4ZM0 6H10V9H0ZM0 10H4L9 15 4 14 0 20Z'),
   mirror('M0 -20Q3 -19 3 -8L19 2V6L3 2 2 12 8 16V19L0 17Z'),
   cut('M-18 -12Q-12 -5 -7 -12L4 -3Q6 -1 14 0Q20 1 19 7H-18Q-20 0 -18 -12ZM-14 -3L-6 4H1ZM-6 -5L-4 -7 -2 -6 -4 -3ZM-2 -2L0 -4 2 -3 0 0Z')+path('M-18 9H18L16 12H14V15H10V12H5V15H1V12H-7V15H-11V12H-14V15H-18Z'),
   mirror('M10 -5Q16 -8 21 -15Q21 -6 12 -2L20 -5Q19 1 12 2L18 2Q16 7 9 7Q12 1 10 -5Z')+place(0,0,.52,ball),
   mirror('M-19 -7L-6 -20 -1 -15 -14 -2ZM-10 -5L-6 -9 0 -3 6 -9 10 -5 0 5ZM2 6L6 2 18 14 14 18Z')
 )
 // Match equipment and supporters' motifs. Keep existing indices stable.
 const lines=d=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
 icons.push(
   // Goal and ball
   lines('M-18 13V-13H18V13M-17 -5H17M-17 3H0M-9 -13V12M0 -13V-3M9 -13V-3')+place(9,8,.45,ball),
   // Keeper glove
   path('M-9 11L-18 0Q-19 -6 -14 -4L-9 1V-12Q-7 -16 -5 -12V-3H-3V-17Q0 -21 2 -17V-3H4V-15Q7 -19 9 -15V-2H11V-10Q14 -13 16 -9L14 4 10 11ZM-9 13H10V19H-9Z'),
   // Referee whistle
   cut('M-7 -5H19V3H7L2 12A11 11 0 1 1 -7 -5ZM-7 1A5 5 0 1 0 -7 11A5 5 0 1 0 -7 1Z')+lines('M0 -9L-4 -16M5 -9V-19M10 -9L15 -16'),
   // Corner flag
   path('M-10 -18H-7V14H-10ZM-5 -17L17 -10 -5 -3Z')+lines('M-19 18L-9 12 19 18M-3 14Q-2 10 -12 14')+place(7,6,.32,ball),
   // Pitch
   lines('M-13 -18H13V18H-13ZM-13 0H13M-7 -18V-11H7V-18M-7 18V11H7V18M0 -6A6 6 0 1 0 0 6A6 6 0 1 0 0 -6'),
   // Speed lines
   place(6,0,.71,ball)+path('M-20 -9H-6L-9 -5ZM-21 -2H-9V2ZM-20 9L-9 5 -6 9Z'),
   // Medal
   path('M-17 -19H-7L0 -7H-10ZM-4 -19H16L9 -7H3L10 -17H-3Z')+place(0,6,.63,ball),
   // Scarf
   cut('M-19 -12H19V9H11V-2H-11V9H-19ZM-13 -10H-10V-4H-13ZM-6 -10H-3V-4H-6ZM3 -10H6V-4H3ZM10 -10H13V-4H10Z')+mirror('M11 11H14V16H11ZM16 11H19V16H16Z'),
   // Football on a plinth
   place(0,-6,.69,ball)+path('M-6 7H6L10 13H-10ZM-14 15H14V19H-14Z'),
   // Football and crossed flags
   mirror('M-17 -18L-6 -15 -10 -6 -19 -9ZM-4 -16L-1 -15 -6 -8 -8 -10ZM-8 9L-5 11 -9 19 -12 17Z')+place(0,1,.62,ball)
 )
 const stars=n=>Array.from({length:n},(_,i)=>place((i-(n-1)/2)*10,0,.45,star)).join('')
 const tops=['',crown,stars(1),stars(2),stars(3),place(0,0,.64,peaks)]
 const leaves=mirror('M0 13Q18 6 20 -12Q21 6 1 15ZM16 1Q11 -4 15 -9ZM18 -4Q23 -6 23 -11ZM12 6Q8 2 11 -3ZM14 6Q21 6 22 0ZM8 10Q4 7 6 2ZM7 11Q14 14 17 9Z')
 const bases=['',leaves,wave,path('M-19 -4Q0 2 19 -4L16 0 19 4Q0 9 -19 4L-16 0Z'),place(0,0,.38,ball),stars(3)]
 const patterns=['',path('M0 0H32V72H0Z'),path('M0 0H12V72H0ZM25 0H39V72H25ZM52 0H64V72H52Z'),path('M0 16H64V24H0ZM0 32H64V40H0ZM0 48H64V56H0Z'),path('M0 0L64 64V72H54L0 18Z'),path('M0 0H32V36H64V72H32V36H0Z')]
 const groups={shape:shapes,pattern:patterns,icon:icons,top:tops,base:bases}
 const colors=['field','stripe','ink','rim','upper','lower']
 const presets=[
 [0,0,1,1,0,'132c86','224bad','fffbea','ffcd48'],
 [2,0,2,3,0,'00372b','105942','fffbea','fffbea'],
 [1,2,3,0,0,'0c0b0c','bb1224','fffbea','ef1b2c'],
 [2,0,4,0,0,'0569ad','1085bf','fffbea','fffbea'],
 [1,0,0,0,1,'081642','234289','ffcd48','ffcd48'],
 [3,0,5,0,0,'401561','652683','eee7ff','eee7ff']
 ].map(([shape,pattern,icon,top,base,field,stripe,ink,rim])=>({shape,pattern,icon,top,base,field:'#'+field,stripe:'#'+stripe,ink:'#'+ink,rim:'#'+rim,upper:'#'+rim,lower:'#'+rim,letter:'T'}))
 function valid(d){
   return !!d&&Object.keys(d).length===12&&Object.entries(groups).every(([k,a])=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<a.length)&&colors.every(k=>typeof d[k]==='string'&&/^#[a-f0-9]{6}$/i.test(d[k]))&&typeof d.letter==='string'&&/^[\p{L}\d]$/u.test(d.letter)
 }
 let serial=0
 function art(d){
   const shape=shapes[d.shape],id='badge83'+(++serial)
   const symbol=icons[d.icon]||`<text text-anchor="middle" y="13" font-family="Georgia,serif" font-size="38" font-weight="bold">${d.letter}</text>`
   const layer=(color,body)=>`<g fill="${color}" color="${color}">${body}</g>`
   const tight=d.shape===5
   return `<defs><clipPath id="${id}">${path(shape)}</clipPath></defs>
   <g clip-path="url(#${id})">${layer(d.field,path(shape))}${layer(d.stripe,patterns[d.pattern])}</g>
   <g fill="none" stroke="${d.rim}" stroke-width="2.6" stroke-linejoin="round">${path(shape)}
   <g transform="translate(3.2 3.6) scale(.9)" stroke-width="1">${path(shape)}</g></g>
   ${layer(d.upper,place(32,tight?23:18,tight?.54:.78,tops[d.top]))}
   ${layer(d.ink,place(32,35+(d.top?5:0)-(d.base?5:0),(tight?.72:1)*(d.top&&d.base?.54:d.top||d.base?.74:1),symbol))}
   ${layer(d.lower,place(32,d.base===1?44:tight?49:52,tight?.54:.8,bases[d.base]))}`
 }
 return {art,groups,colors,presets,valid}
})()
if(typeof module!=='undefined')module.exports=Crest83

// Keep a draft when a new client is served by a still-running older server.
function restoreCrest83(d){
 if(!d.club||d.club.design)return
 try{
   const draft=JSON.parse(localStorage.getItem('crest83:'+d.user))
   if(Crest83.valid(draft))d.club.design=draft
 }catch{}
}
function editCrest(){
 const {groups,colors,presets,art}=Crest83
 const words=[
 'Шаблоны,Форма,Узор,Символ,Сверху,Снизу,Фон,Узор,Знак,Кант,Верх,Низ',
 'Presets,Shape,Pattern,Symbol,Top,Bottom,Field,Pattern,Symbol,Edge,Top,Base',
 'Modèles,Forme,Motif,Symbole,Haut,Bas,Fond,Motif,Signe,Bord,Haut,Bas',
 'Modelos,Forma,Patrón,Símbolo,Arriba,Abajo,Fondo,Patrón,Signo,Borde,Arriba,Abajo',
 'Vorlagen,Form,Muster,Symbol,Oben,Unten,Grund,Muster,Zeichen,Rand,Oben,Unten',
 'Modelos,Forma,Padrão,Símbolo,Topo,Base,Fundo,Padrão,Sinal,Borda,Topo,Base'
 ][lang].split(',')
 const {shield,letter,design}=data.club
 const choice={...design||{...presets[4],shape:0,base:0,letter:teams[0][0],field:palette[shield],ink:palette[letter],rim:'#ffffff'}}
 const buttons=(key,list)=>list.map((_,i)=>`<button data-key="${key}" data-id="${i}" aria-label="${key} ${i+1}"></button>`).join('')
 const box=popup(tr('crest'),`<div class="studio83"><section><div class="crestSample"></div>
 <label>${tr('letter')} <input maxlength="1" value="${choice.letter}" type="text"></label>
 <div class="inks83">${colors.map((k,i)=>`<label>${words[6+i]}<input type="color" name="${k}"></label>`).join('')}</div>
 <button class="saveLook">${tr('save')}</button></section><div>
 ${Object.entries({preset:presets,...groups}).map(([k,a],i)=>`<div class="group-${k}"><h4>${words[i]}</h4><div class="choices83 pick-${k}">${buttons(k,a)}</div></div>`).join('')}</div></div>`)
 box.classList.add('editor83')
 const fit=()=>{
   box.style.zoom=1
   const scale=Math.min(1,(innerHeight-24)/box.scrollHeight,(innerWidth-20)/box.scrollWidth)
   box.style.zoom=scale
 }
 window.addEventListener('resize',fit)
 box.addEventListener('close',()=>window.removeEventListener('resize',fit),{once:true})
 const initial=box.querySelector('input[type=text]')
 function refresh(){
   box.querySelector('.crestSample').innerHTML=badge(0,{design:choice})
   for(const k of colors)box.querySelector('[name='+k+']').value=choice[k]
   for(const btn of box.querySelectorAll('[data-key]')){
     const key=btn.dataset.key,i=+btn.dataset.id
     const sample=key==='preset'?presets[i]:{...choice,[key]:i}
     btn.setAttribute('aria-pressed',key==='preset'?Object.keys(sample).every(k=>choice[k]===sample[k]):choice[key]===i)
     btn.innerHTML=`<svg viewBox="0 0 64 72">${art(sample)}</svg>`
   }
 }
 box.onclick=e=>{
   const btn=e.target.closest('[data-key]')
   if(!btn)return
   const key=btn.dataset.key,i=+btn.dataset.id
   if(key==='preset'){Object.assign(choice,presets[i]);initial.value=choice.letter}
   else choice[key]=i
   refresh()
 }
 box.oninput=({target})=>{
   if(target===initial){
     if(!/^[\p{L}\d]$/u.test(initial.value))return
     choice.letter=[...initial.value.toUpperCase()][0]
     choice.icon=0
   }else if(colors.includes(target.name))choice[target.name]=target.value
   refresh()
 }
 refresh()
 fit()
 const save=box.querySelector('.saveLook')
 if(!data.supportsCrests){
   save.onclick=()=>{
     localStorage.setItem('crest83:'+data.user,JSON.stringify(choice))
     data.club.design=choice
     box.close()
     render()
     savedNotice()
   }
 }else save.onclick=()=>api('crest',{shield,letter,design:choice})
}
