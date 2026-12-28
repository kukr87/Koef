const repeat18=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function artPerson(x,y,scale,id,look,slot){
 return `<g transform="translate(${x} ${y}) scale(${scale})">${portrait(id,0,false,look,slot).replace('<svg ','<svg x="-130" y="0" width="260" height="272" '+(slot.startsWith('terrace')?'overflow="visible" ' :''))}</g>`
}
function sky18(id){
 return `<defs><linearGradient id="night${id}" x2="0" y2="1"><stop stop-color="#071328"/><stop offset=".64" stop-color="#20497a"/><stop offset="1" stop-color="#779aba"/></linearGradient><radialGradient id="light${id}"><stop stop-color="#fff"/><stop offset=".16" stop-color="#a5eaff" stop-opacity=".8"/><stop offset="1" stop-color="#76b5ff" stop-opacity="0"/></radialGradient></defs>
 <rect width="800" height="420" fill="url(#night${id})"/>
 ${repeat18(38,i=>`<rect x="${i*22}" y="${99+i*17%48}" width="21" height="130" fill="#122341"/>`)}
 ${[92,708].map(x=>`<g transform="translate(${x} 46)"><path d="M-6 170L-2 0H2L6 170" fill="#0e1a31"/><circle r="105" fill="url(#light${id})"/><rect x="-34" y="-10" width="68" height="20" rx="4" fill="#88adcc"/>${repeat18(18,i=>`<circle cx="${i%9*7-28}" cy="${i<9?-4:4}" r="3" fill="white"/>`)}<path fill="#d8f6ff12" d="M-32 10L-124 220H126L32 10Z"/></g>`).join('')}`
}
function stadiumArt(o){
 const point=(angle,r,depth=0)=>[400+Math.cos(angle)*(245+r),230+Math.sin(angle)*(127+r*.71)+depth].map(Math.round).join(',')
 const band=(a,b,r,R,d=0)=>`M${point(a,r)} A${245+r} ${127+r*.71} 0 0 1 ${point(b,r)} L${point(b,R,d)} A${245+R} ${127+R*.71} 0 0 0 ${point(a,R,d)}Z`
 const visual=stadiumGrowth150(o)
 const seats=o.levels.map((level,i)=>{
   const start=(i+1.5)*Math.PI/2,end=start+Math.PI/2,rows=7+Math.round(visual[i]*18)
   const size=rows*5+8
   return `<g><title>${terms('stands')[i]} · ${level+1}</title>
   <path d="${band(start,end,0,size)}" fill="#182e4d"/>
   ${repeat18(rows,j=>`<path d="${band(start,end,5+j*5,9+j*5)}" fill="${j%7===6?'#e9f2ff':(j%2?'#367bee':'#2262c7')}"/><path d="M${point(start,7+j*5)} A${252+5*j} ${132+3.55*j} 0 0 1 ${point(end,7+j*5)}" fill="none" stroke="#99cfff" stroke-dasharray="2 3" stroke-width="2"/>`)}
   ${repeat18(11,j=>`<path d="M${point(start+j*Math.PI/20,2)}L${point(start+j*Math.PI/20,size)}" stroke="${j%5?'#172841':'#9aacbc'}" stroke-width="${j%5?4:6}"/>`)}
   <path d="${band(start,end,size-2,size+10)}" fill="url(#rim20)" stroke="#c8d7eb" stroke-width="2"/>
   <g transform="translate(${point((start+end)/2,size-10)})"><circle r="16" fill="#091723" stroke="#c0ff5b" stroke-width="2"/><text fill="white" y="6" text-anchor="middle" font-size="18" font-weight="900">${"ABCD"[i]}</text></g></g>`
 }).join('')
 return `<svg class="art18" viewBox="0 0 800 472" role="img" aria-label="${clubName('stadium')}">
 <defs><linearGradient id="rim20" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#6885ab"/></linearGradient>
 <radialGradient id="light20"><stop stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#0a1626" stop-opacity=".44"/></radialGradient>
</defs>
 <rect width="800" height="472" fill="#0b1b30"/>
 ${repeat18(17,i=>`<path d="M${i*65-240} 472l270 -472" stroke="#0f233b" stroke-width="44"/>`)}
 <ellipse cx="400" cy="241" rx="259" ry="136" fill="#060b14" stroke="#1c3452" stroke-width="24"/>
 <ellipse cx="400" cy="230" rx="245" ry="127" fill="#10483e" stroke="#eefbff" stroke-width="4"/>
 ${seats}
 <g transform="translate(400 230) scale(1 .87) translate(-400 -230)">
 ${repeat18(12,i=>`<rect x="${232+i*28}" y="138" width="28" height="184" fill="${i%2?'#329650':'#288448'}"/>`)}
 <g fill="none" stroke="#e5ffdf" stroke-width="2">
 <path d="M232 138H568V322H232ZM400 138V322M232 177H285V283H232M568 177H515V283H568M232 204H250V256H232M568 204H550V256H568M285 211Q304 230 285 249M515 211Q496 230 515 249"/>
 <circle cx="400" cy="230" r="29"/><circle cx="400" cy="230" r="2"/><path fill="#ffffff66" d="M232 215H221V245H232ZM568 215H579V245H568Z"/></g></g>
 <rect width="800" height="472" fill="url(#light20)"/>
 ${o.roof?'<ellipse cx="400" cy="230" rx="313" ry="173" fill="none" stroke="#ced4df" stroke-width="72" opacity=".8"/>':""}
 </svg>`
}
// Raised sleeves and arms replace the normal jersey entirely on the terrace.
function terraceKit39(skin,slot){
 if(slot==='terrace2')return flareKit40(skin)
 const color=kitColor(0),ink=kitInk(color),tilt=[-6,6,0][Number(slot.slice(-1))]
 const mirror=draw=>[-1,1].map(sign=>`<g transform="scale(${sign} 1)">${draw(sign)}</g>`).join('')
 const arm=sign=>{
  const wrist=-9+sign*126*Math.tan(tilt*Math.PI/180)
  return `<path fill="${skin}" d="M110 ${wrist-20}L140 ${wrist-21}L140 ${wrist}C143 ${wrist+18} 171 58 160 82L135 128L99 105L120 66Q108 ${wrist+30} 110 ${wrist}Z"/>
  <path fill="#481e28" opacity=".27" stroke="none" d="M111 ${wrist}L119 ${wrist}Q115 29 132 65L116 104L100 103L121 66Q109 ${wrist+30} 111 ${wrist}Z"/>
  <path fill="#fff" opacity=".23" stroke="none" d="M136 ${wrist+4}Q154 37 156 67L148 61Z"/>
  <path fill="none" stroke="#582a29" stroke-width="2" opacity=".53" d="M121 66L138 72M123 71L132 75"/>`
 }
 return `<g stroke="#121827" stroke-width="2.7" stroke-linejoin="round">
 ${mirror(arm)}
 <path fill="${color}" d="M-31 139Q-68 137-79 126L-112 79Q-129 96-156 100L-123 159Q-108 181-87 193L-90 285H90L87 193Q108 181 123 159L156 100Q129 96 112 79L79 126Q68 137 31 139Z"/>
 ${mirror(()=>`<path fill="${ink}" d="M111 79Q128 96 156 100L150 111Q125 107 104 89Z"/>
 <path fill="#000" opacity=".28" stroke="none" d="M88 193L66 161L73 197L60 280H89ZM149 112L122 157L88 193L105 163Z"/>
 <path fill="#fff" opacity=".22" stroke="none" d="M103 94L67 144L36 148L79 129Z"/>`)}
 <path fill="${skin}" d="M-26 106L-30 143Q0 181 30 143L26 106Z"/>
 <path fill="#482031" opacity=".35" stroke="none" d="M-27 113L-29 142L24 155L27 114Z"/>
 <path fill="${ink}" d="M-32 138Q0 177 32 138L43 141Q0 197-43 141Z"/>
 <g transform="translate(36 196) scale(.52)">${shieldArt(0)}</g>
 <g transform="rotate(${tilt})">
 <path fill="${color}" stroke="${ink}" stroke-width="3" d="M-157 -53Q0 -39 157 -53V-9Q0 6-157 -9Z"/>
 ${mirror(()=>`<path d="M99 -47V-5M149 -51V-9" stroke="${ink}" stroke-width="6"/>
 <path d="M110 -38Q101 -40 103 -50Q105 -60 126 -60Q147 -60 144 -38" fill="${skin}"/>
 ${repeat18(4,j=>`<rect x="${106+j*9}" y="${-55+Math.abs(j-1)*2}" width="10" height="${22-j%2*4}" rx="5" fill="${skin}" stroke="#562d2c" stroke-width="1.5"/>`)}
 <path fill="${skin}" stroke-width="2" d="M137 3Q123 7 110 -1L107 -14Q107 -25 114 -23L121 -11L136 -7"/>`)}
 <text x="0" y="-16" font-family="Arial" font-weight="900" letter-spacing="1" font-size="21" fill="${ink}" text-anchor="middle" stroke="none">NORTHBRIDGE</text></g></g>`
}
function supporterCap40(slot){
 const color=kitColor(0),ink=kitInk(color)
 const tilt=slot==='terrace0'?-5:slot==='terrace1'?5:0
 return `<g transform="rotate(${tilt} 0 38)" stroke="#09152c" stroke-width="2.5" stroke-linejoin="round">
 <path fill="#101933" d="M-53 44Q-53-9 0-10Q53-9 53 44Z"/>
 <path fill="${color}" d="M-37 37Q-36-6 0-10Q36-6 37 37Z"/>
 <ellipse cy="-10" rx="7" ry="3" fill="${color}"/>
 <path d="M-31 18Q-25 1-9-5M-48 26Q-42 4-23 1" fill="none" stroke="#fff5"/>
 <path fill="${ink}" stroke="none" d="M-13 1H13V8L5 6V20L0 24L-5 20V6L-13 8Z"/>
 <path fill="#081224" opacity=".32" stroke="none" d="M-49 43Q0 30 49 43L39 65Q-4 49-42 63Z"/>
 <path fill="${color}" d="M-53 35Q0 21 53 35L63 48Q62 56 45 51Q0 39-45 51Q-62 56-63 48Z"/>
 <path stroke="${ink}" stroke-width="2" fill="none" d="M-59 48Q0 31 59 48"/>
 </g>`
}
function flareKit40(skin){
 const color=kitColor(0),ink=kitInk(color)
 return `<g stroke="#151529" stroke-width="2.5" stroke-linejoin="round">
 <!-- Left sleeve hangs alongside the body. -->
 <path fill="${skin}" d="M82 217L88 285H128L122 213Z"/>
 <path fill="${skin}" d="M-94 128L-125 104Q-134 97-132 82Q-131 61-126 25L-102 23Q-93 53-98 83L-73 104Z"/>
 <path fill="#52192e" opacity=".3" stroke="none" d="M-106 27Q-103 59-108 82L-118 92L-108 89L-90 115L-76 105L-99 83Q-95 55-104 27Z"/>
 <path fill="#ffe1ad" opacity=".65" stroke="none" d="M-122 32Q-128 65-126 88Q-120 71-122 32Z"/>
 <path fill="${color}" d="M-29 138Q-59 135-76 91L-118 120Q-109 157-77 179L-84 284H76L80 223L126 218L111 166Q108 151 83 147L30 135Z"/>
 <path fill="#071639" stroke="none" opacity=".58" d="M-77 179L-61 154L-65 211L-83 256ZM80 224L73 184L56 231L71 217L72 251ZM83 216L119 202L121 217Z"/>
 <path fill="${ink}" d="M-119 119L-76 89L-70 99L-113 130ZM79 212L124 208L126 221L80 225Z"/>
 <path fill="${skin}" d="M-28 108L-29 144Q0 174 29 144L28 108Z"/>
 <g transform="translate(53 185) scale(.45)">${shieldArt(0)}</g>
 <!-- Knit scarf, folded collar and striped ends. -->
 <path fill="#111d38" d="M-38 132Q-67 151-61 251L-27 254L-12 166L22 257L56 252Q45 175 37 132Z"/>
 <path fill="${color}" d="M-30 124Q-60 138-62 244L-27 250L-8 155L24 251L56 245Q51 135 30 124Q0 163-30 124Z"/>
 <path fill="none" stroke="${ink}" stroke-width="7" d="M-60 214L-23 221M-61 228L-25 235M16 221L53 215M20 235L54 229"/>
 <path fill="${color}" d="M-44 132Q0 155 44 132L48 159Q6 187-48 157Z"/>
 <path stroke="${ink}" stroke-width="4" fill="none" d="M-41 151Q0 174 44 151"/>
 <text transform="translate(-35 184) rotate(-79)" fill="${ink}" stroke="none" text-anchor="middle" font-size="10" font-weight="900">TRIUMPH</text>
 <!-- Raised right fist around the flare handle. -->
 <g transform="translate(-119 8) rotate(-13) scale(.92 1)">
 <path fill="${skin}" d="M-15 22Q-29 5-17-16L13-13Q27-5 18 21L13 27L-12 26Z"/>
 <rect x="-8" y="-53" width="16" height="94" rx="4" fill="#c32318"/>
 <path d="M-8 -42H8M-8 -33H8M-8 31H8" stroke="#ffdeaa" stroke-width="5"/>
 ${repeat18(4,i=>`<rect x="-21" y="${i*9-18}" width="${30-i*2}" height="11" rx="5" fill="${skin}" stroke="#763428" stroke-width="1.7"/>`)}
 <path fill="${skin}" stroke="#77342c" d="M18 14Q24-5 12-14L-4-16Q-14-15-6-6L5-2L-1 13"/>
 <circle cy="-54" r="100" fill="url(#flareGlow40)" stroke="none"/>
 <g class="flame40" stroke="none">
 <path fill="#ff4311" d="M-9-49Q-24-67-14-81L-11-71Q-2-82-8-100Q10-89 8-71L16-80Q22-62 9-49Z"/>
 <path fill="#ffbb33" d="M-8-50Q-17-67-6-79L-5-68L2-88Q14-68 7-49Z"/>
 <path fill="#fffce5" d="M-7-49Q-10-57-3-69L0-63L4-77Q11-59 7-49Z"/>
 </g></g></g>`
}
function smoke40(){
 return `<defs>
 <radialGradient id="flareGlow40"><stop stop-color="#fff998"/><stop offset=".18" stop-color="#ff8c14" stop-opacity=".94"/><stop offset=".55" stop-color="#ff2d12" stop-opacity=".46"/><stop offset="1" stop-color="#ff1000" stop-opacity="0"/></radialGradient>
 <radialGradient id="vapour40"><stop stop-color="#fff9ed" stop-opacity=".8"/><stop offset=".56" stop-color="#ffbea8" stop-opacity=".46"/><stop offset="1" stop-color="#ffa591" stop-opacity="0"/></radialGradient>
 </defs>
 <g fill="url(#vapour40)">${repeat18(16,i=>`<circle class="smoke40" cx="${268+i*8+Math.sin(i)*8}" cy="${32-i*3.4}" r="${16+i*2.3}" style="animation-delay:-${i*.39}s"/>`)}</g>
 ${repeat18(14,i=>`<path class="spark40" stroke="#ffd278" stroke-width="2" d="M${269+Math.cos(i*4)*30} ${44+Math.sin(i*5)*22}l${Math.cos(i*4)*4} -5" style="animation-delay:-${i*.17}s"/>`)}`
}
function fanArt(){
 const color=kitColor(0),rand=randomFor(118)
 return `<svg class="art18" viewBox="0 0 800 270" role="img" aria-label="${tr('fans')}">${sky18(2)}
 ${repeat18(315,()=>`<circle cx="${rand(800)}" cy="${95+rand(175)}" r="${4+rand(7)}" fill="${['#3d5b86','#102442',color,'#b59786'][rand(4)]}"/>`)}
 ${smoke40()}
 ${[[127,106,.74,11],[673,106,.74,12],[400,101,.98,15]].map(([x,y,s,id],i)=>artPerson(x,y,s,id,null,'terrace'+i)).join('')}
 ${repeat18(22,i=>`<path d="M${rand(790)} ${rand(105)}l${rand(14)-6} 7" stroke="${['#fff','#ffd473','#98f8ff'][i%3]}" stroke-width="3"/>`)}</svg>`
}
function officeArt(){
 const title=(data.club.title||'Northbridge FC').toUpperCase()
 const ctx=document.createElement('canvas').getContext('2d')
 ctx.font='900 28px sans-serif'
 const width=ctx.measureText(title).width+2*title.length
 const paper=(x,y,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">
 <rect x="-44" y="-20" width="88" height="40" rx="3" fill="#96cb9b" stroke="#173e37" stroke-width="2"/>
 <rect x="-39" y="-15" width="78" height="30" rx="4" fill="none" stroke="#3c8566" stroke-width="2"/>
 <circle r="13" fill="#438667"/><path d="M-34 0h10m48 0h10" stroke="#45866f" stroke-width="5"/>
 <text text-anchor="middle" y="6" font-size="16" font-weight="900" fill="#e2f5be">T</text></g>`
 return `<svg class="art18" viewBox="0 0 800 352" role="img" aria-label="${t(20)}">
 <defs>
 <linearGradient id="room27" x2="1" y2=".55"><stop stop-color="#61828c"/><stop offset=".55" stop-color="#31485a"/><stop offset="1" stop-color="#192b3d"/></linearGradient>
 <linearGradient id="sky27" x2="0" y2="1"><stop stop-color="#77bce4"/><stop offset="1" stop-color="#ffe6bb"/></linearGradient>
 <linearGradient id="wood27" x2="0" y2="1"><stop stop-color="#c48a56"/><stop offset="1" stop-color="#8a4c34"/></linearGradient>
 <linearGradient id="scarf27" x2="0" y2="1"><stop stop-color="${kitColor(0)}"/><stop offset="1" stop-color="${kitColor(0)}"/></linearGradient></defs>
 <rect width="800" height="352" fill="url(#room27)"/>
 <path fill="#203849" d="M0 205H800V270H0Z"/>
 <rect x="-8" y="-10" width="180" height="211" fill="url(#sky27)" stroke="#15314a" stroke-width="12"/>
 <circle cx="53" cy="52" r="24" fill="#fff1bd"/>
 ${repeat18(7,i=>`<rect x="${i*26}" y="${110+(i*23)%40}" width="23" height="81" fill="#7896ab"/>`)}
 <path d="M0 88H169M83 0V198" stroke="#294557" stroke-width="9"/>
 <path d="M0 89H168L467 267H139Z" fill="#ffefc212"/>
 <rect x="615" y="-7" width="195" height="272" fill="#172838" stroke="#5f4236" stroke-width="12"/>
 ${[0,1].map(n=>`<g transform="translate(623 ${n*98})">${repeat18(8,i=>`<rect x="${i*22}" y="${12+(i*7)%18}" width="19" height="${81-(i*7)%18}" rx="2" fill="${['#62758e','#7f4541','#448384','#c79b58'][(i+n)%4]}"/><path stroke="#e4d1ad" stroke-width="4" d="M${i*22+3} 49h13"/>`)}<rect y="92" width="180" height="9" fill="#80563e"/></g>`).join('')}
 <g transform="translate(400 35)">
 <rect x="-194" y="-20" rx="3" width="388" height="50" fill="#0b1b30" opacity=".6"/>
 <rect x="-194" y="-25" rx="3" width="388" height="48" fill="url(#scarf27)" stroke="#e2f2f9" stroke-width="3"/>
 ${[-1,1].map(d=>`<g transform="scale(${d} 1)">
 ${repeat18(10,i=>`<path stroke="${i%2?'#72adf4':'white'}" stroke-width="3" d="M195 ${-22+i*4.8}l14 3"/>`)}</g>`).join('')}
 <text text-anchor="middle" font-size="28" font-weight="900" font-family="sans-serif" fill="${kitInk(kitColor(0))}" y="9" letter-spacing="2" ${width>354?'textLength="354" lengthAdjust="spacingAndGlyphs"':''}>${esc(title)}</text></g>
 <rect x="289" y="118" width="222" height="172" rx="46" fill="#192732" stroke="#112031" stroke-width="6"/>
 ${artPerson(400,64,.89,3,[0,1,1,2,2,1,0,0,0,0,0],'account')}
 <path stroke="#192338" stroke-width="4" fill="#c4efff31" d="M361 126H394V141Q375 151 364 139ZM439 126H406V141Q425 151 436 139ZM394 131H406"/>
 <path d="M0 263H800V352H0Z" fill="url(#wood27)"/><path d="M0 268H800M0 344H800" stroke="#f7c89355" stroke-width="4"/>
 <ellipse cx="398" cy="294" rx="173" ry="20" fill="#49271c4f"/>
 <path d="M295 287L481 282 502 333 312 339Z" fill="#f5ebcf"/><path d="M333 320h129m-132-9h130m-133-8h129" stroke="#7793a8" stroke-width="2"/>
 ${[0,1].map(i=>`<g transform="translate(${126+i*84} ${293+i*18}) rotate(-9)">${repeat18(5,n=>paper(0,-n*4))}<path fill="#fee1a6" d="M-9 -36H9V20H-9Z"/></g>`).join('')}
 <g transform="translate(556 269) rotate(9)"><rect width="69" height="62" rx="6" fill="#172e40"/><rect x="7" y="6" width="55" height="13" fill="#b4c6b0"/>${repeat18(12,i=>`<rect x="${7+i%4*14}" y="${24+Math.floor(i/4)*12}" rx="2" width="11" height="9" fill="${i===11?'#ff9e53':'#839aa8'}"/>`)}</g>
 ${repeat18(4,i=>repeat18(i+3,n=>`<ellipse cx="${663+i*29}" cy="${321-i*5-n*5}" rx="16" ry="5" fill="#fdda68" stroke="#a66c1c" stroke-width="2"/>`))}
 </svg>`
}
function studioArt(reaction,look,headphones,hand){
 return `<svg class="studio18 ${reaction.kind}" style="--delay74:${reaction.delay}ms" viewBox="0 0 480 300" role="img" aria-label="${tr('commentary')}">
 <rect width="480" height="300" fill="#0c1a31"/>
 ${repeat18(8,i=>`<path d="M${i*67} 0l-90 300" stroke="#253e65" stroke-width="24"/>`)}
 <rect x="350" y="20" width="116" height="43" rx="8" fill="#d64042"/><text x="408" y="51" text-anchor="middle" font-size="29" font-weight="900" fill="#fff">● LIVE</text>
 <path d="M0 96H480M0 109H480" stroke="#73bbfc" stroke-width="4"/>
 <rect x="112" y="43" width="246" height="231" rx="58" fill="#111b29" stroke="#608db8" stroke-width="7"/><path d="M126 222V104Q126 57 175 57H296Q344 57 344 104V222" fill="none" stroke="#324a69" stroke-width="12"/>
 ${artPerson(236,18,1,5,look,'studio')}
 <g transform="translate(236 18)"><g class="head74">${headphones}</g>${hand}</g>
 <path d="M0 244H480V300H0Z" fill="#253951"/><path d="M0 244H480" stroke="#81baf5" stroke-width="5"/>
 <path d="M0 140H132L154 253H0Z" fill="#0a1020" stroke="#516b8f" stroke-width="6"/><path d="M60 250V276H107" fill="none" stroke="#121625" stroke-width="9"/>
 <ellipse cx="325" cy="266" rx="43" ry="8" fill="#0c1624"/>
 <path d="M325 264V190L295 163" stroke="#0f1c2b" stroke-width="10" fill="none"/>
 <rect x="272" y="127" width="39" height="70" rx="19" transform="rotate(-39 291 162)" fill="#141a23" stroke="#83acc9" stroke-width="4"/>
 <path d="M291 172L312 155" stroke="#ff4b61" stroke-width="6"/></svg>`
}