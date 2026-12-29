Object.assign(dictionary,Object.fromEntries(`crest|Изменить эмблему|Edit crest|Modifier le blason|Editar escudo|Wappen ändern|Editar emblema
letter|Буква|Letter|Lettre|Letra|Buchstabe|Letra
shield|Фон эмблемы|Crest background|Fond du blason|Fondo del escudo|Wappenfarbe|Fundo do emblema
palette|Белый,Чёрный,Красный,Синий,Зелёный,Оранжевый|White,Black,Red,Blue,Green,Orange|Blanc,Noir,Rouge,Bleu,Vert,Orange|Blanco,Negro,Rojo,Azul,Verde,Naranja|Weiß,Schwarz,Rot,Blau,Grün,Orange|Branco,Preto,Vermelho,Azul,Verde,Laranja
offer|На трансфер|List player|Mettre en vente|Poner en venta|Anbieten|À venda
release|Удалить|Release|Libérer|Liberar|Entlassen|Dispensar
clubHistory|История клуба|Club history|Histoire du club|Historia del club|Vereinsgeschichte|História do clube
peak|Лучшее место|Peak position|Meilleur rang|Mejor puesto|Beste Platzierung|Melhor posição
finish|Итоговое место|Final position|Classement final|Posición final|Endplatzierung|Posição final
stages|Победитель,Финал,Полуфинал,Четвертьфинал,1/8 финала|Winner,Final,Semi-final,Quarter-final,Round of 16|Vainqueur,Finale,Demi-finale,Quart de finale,Huitièmes|Campeón,Final,Semifinal,Cuartos,Octavos|Sieger,Finale,Halbfinale,Viertelfinale,Achtelfinale|Vencedor,Final,Semifinal,Quartos,Oitavos
full|Смотреть полностью|View all|Tout voir|Ver todo|Alle anzeigen|Ver tudo
deals|История трансферов|Transfer history|Historique des transferts|Historial de fichajes|Transferhistorie|Histórico de transferências
awards|Награды|Honours|Palmarès|Palmarés|Trophäen|Troféus
uniform|Форма клуба|Club kit|Maillot du club|Equipación|Trikot|Equipamento
chooseKit|Изменить цвет|Change colour|Changer de couleur|Cambiar color|Farbe ändern|Alterar cor
locked|Смена цвета доступна с Premium|Colour changes require Premium|Changer la couleur avec Premium|Cambia el color con Premium|Farbwechsel mit Premium|Mude a cor com Premium
division|Дивизион|Division|Division|División|Division|Divisão
close|Закрыть|Close|Fermer|Cerrar|Schließen|Fechar`.split('\n').map(line=>{
  const [key,...words]=line.split('|')
  return [key,words]
})))

const palette=['#ffffff','#090b0f','#ee3748','#1465ed','#10ac69','#ff851c']
const kitColors=['#135fee','#c52c49','#793ba8','#17a276','#f2961f','#292936','#32aebe','#393bad','#de6330','#944463','#0e7669','#eeeaea','#af1642','#305543','#a648cc','#27888d']
function kitColor(i){return i===0&&data.club?.kit||kitColors[i]}
function kitInk(color=kitColor(0)){
  const [r,g,b]=color.slice(1).match(/../g).map(v=>parseInt(v,16))
  return r*.299+g*.587+b*.114>150?'#0b0e13':'#ffffff'
}
function shieldArt(i,style){
  style??=i?seat48(i):data.club
  if(style?.design)return Crest83.art(style.design)
  const fill=style?.shield??1
  const ink=style?.letter??0
  return `<path d="M32 3 61 12V34Q61 56 32 69Q3 56 3 34V12Z" fill="${palette[fill]}" stroke="#fff" stroke-width="3"/>
  <text x="32" y="49" text-anchor="middle" font-family="Arial" font-weight="900" font-size="39" fill="${palette[ink]}" stroke="${kitInk(palette[ink])}" stroke-width="1.1" paint-order="stroke">${esc(style?.title?.[0]||teams[i][0])}</text>`
}
function badge(i,style){
  if(i>0&&!style&&!seat48(i))return botMark48()
  return `<svg class="crest" viewBox="0 0 64 72" aria-hidden="true">${shieldArt(i,style)}</svg>`
}
function popup(title,body){
  const dialog=document.createElement('dialog')
  dialog.className='customDialog'
  dialog.innerHTML=`<h2>${title}<button aria-label="${tr('close')}" onclick="this.closest('dialog').close()">×</button></h2><div class="dialogContent">${body}</div>`
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  return dialog
}
let stripeId46=0
function stripes46(pattern,color,outline,small=false){
 if(!pattern)return ''
 const id='shirtClip46'+(++stripeId46)
 // Print in panel coordinates. Pinstripes bow with the chest and taper at the waist.
 const lines=pattern===3?'M-86 125L88 359':Array.from({length:15},(_,i)=>{
   const y=132+i*16,x=(i-7)*13
   return pattern===1?`M-90 ${y}q90 12 180 0`:`M${x} 125C${x*1.12} 205 ${x*.84} 255 ${x*1.06} 362`
 }).join(' ')
 return `<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs>
 <g clip-path="url(#${id})"><path class="stripes46" transform="${small?'translate(76 -72) scale(.5 .6)':'scale(1)'}" d="${lines}" fill="none" stroke="${kitInk(color)}" stroke-width="${pattern===3?26:pattern===1?2:2.4}" opacity=".46"/></g>`
}
function fabric82(id,outline,color,stops){
 return `<defs><linearGradient id="${id}">${stops.map((a,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${a<0?'#04091a':'white'}" stop-opacity="${Math.abs(a)}"/>`).join('')}</linearGradient></defs>
 <path d="${outline}" fill="${color}"/>`
}
function shirt(i,color=kitColor(i),pattern=0,style){
 const panel='M54 8Q76 50 98 8L121 16Q110 33 114 59C110 88 111 113 115 133Q76 141 37 133C41 113 42 88 38 59Q42 33 31 16Z'
 const shape='M57 7Q76 17 95 7L121 16Q129 19 134 29L149 56L124 70L114 59C110 88 111 113 115 133Q76 141 37 133C41 113 42 88 38 59L28 70L3 56L18 29Q23 19 31 16Z'
 const shade="cloth"+(++stripeId46)
 const cloth=fabric82(shade,shape,color,[-.32,.12,-.08,-.28,.09,.02,.13,.04,-.09,.05,-.32,-.06,.11,-.34])
 return `<svg class="shirt" viewBox="0 0 152 143" aria-hidden="true">
 ${cloth}${stripes46(pattern,color,panel,true)}
 <path fill="url(#${shade})" d="${shape}"/>
 <path d="M31 16Q42 33 38 59L30 37ZM121 16Q110 33 114 59L122 37ZM38 59L60 77L40 67M114 59L95 72L113 66M40 103L65 119L40 111M112 100L91 120L113 110M38 126L57 122L38 129" fill="#020819" opacity=".19"/>
 <path d="M31 17Q42 33 38 59M121 17Q110 33 114 59M38 128Q76 136 114 128M41 109L60 118M111 99L97 111" stroke="#fff" opacity=".26" fill="none"/>
 <path d="M57 7Q76 17 95 7Q76 43 57 7" fill="#172136"/>
 <path d="M54 8Q76 50 98 8M5 53L30 67M122 67L147 53" stroke="${color}" stroke-width="6" fill="none"/>
 <path d="M54 8Q76 50 98 8M5 53L30 67M122 67L147 53" stroke="${kitInk(color)}" opacity=".55" stroke-width="2" fill="none"/>
 <g transform="translate(88 42) scale(.28)">${shieldArt(i,style)}</g>
 ${i===0?sponsorMark(76,100,67,kitInk(color),style?.brand):''}<text x="55" y="60" font-weight="bold" font-size="16" fill="${kitInk(color)}">10</text></svg>`
}
function shorts82(color,trim,style){
 const shape='M38 3Q76 9 114 3L115 14Q122 30 125 66Q107 72 82 72L76 45L70 72Q45 72 27 66Q30 30 37 14Z'
 const shade="cloth"+(++stripeId46)
 const cloth=fabric82(shade,shape,color,[-.35,-.08,.14,.04,-.07,-.38,-.11,.08,.16,-.07,-.35])
 return `<svg viewBox="0 0 152 76">${cloth}<path d="${shape}" fill="url(#${shade})"/>
 <path fill="#030914" opacity=".24" d="M38 3Q76 9 114 3L115 14Q76 20 37 14ZM76 26L61 70L70 71L76 45L82 71L91 70ZM39 15L48 45L42 15M113 15L104 45L110 15"/>
 <path fill="none" stroke="${trim}" stroke-width="4" d="M40 15Q33 42 31 66M112 15Q119 42 121 66"/>
 <path fill="none" stroke="#fff" opacity=".38" d="M38 7Q76 13 114 7M38 11Q76 17 114 11M28 62Q50 68 70 68M82 68Q102 68 124 62M74 13L71 24M78 13L81 22"/>
 <g transform="translate(94 36) scale(.23)">${shieldArt(0,style)}</g></svg>`
}

function division(n){
 const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||n
 return n===1?roman+' · '+t(28):roman+' '+t(12).toLocaleLowerCase(locale())
}
function seasonRow([year,league,place,peak,stage]){
  if(year<8)return year===7?row(t(30)+' '+season48(),t(33)+' '+currentRound26()):''
  return `<div class="seasonReport"><strong>${division(league)}<span>${t(30)} ${season48(year)}</span></strong>
    <div>${tr('finish')}<b class="count29">${place}</b></div>
    <div>${tr('peak')}<b class="count29">${peak}</b></div>
    <div>${t(13)}<b>${terms('stages')[stage]}</b></div></div>`
}
function fullHistory(){go(0,74);scrollTo(0,0)}
function allTransfers(){go(0,75);scrollTo(0,0)}
function transferRows(count,year=0){
 const purchases=data.perks.purchases.map(p=>({name:purchasedPlayer(p).name,season:8,fee:p.price,to:0}))
 // Archived demo transfers use the same season numbers as the club archive.
 const archive=seasons.filter(([year])=>year>=8).reverse().flatMap(([season])=>{
   const rand=randomFor(season*1209)
   return Array.from({length:4},(_,i)=>{
     const rival=rand(15)+1
     return {name:['Hugo','Harry','Leon','David'][i]+' '+['Walters','Porter','Moore','Parker','Holmes','Lucas','Jones'][season-1],
       from:i%2?rival:0,to:i%2?0:rival,fee:(rand(40)+4)*50000,season}
   })
 })
 const trades=data.office.account.trades.map(r=>({season:8,fee:r.price,name:r.playerName,route:esc(r.seller)+' → '+esc(r.leader)}))
 return [...archive,...sales,...purchases,...trades].reverse().filter(s=>!year||year===s.season).slice(0,count).map(s=>`<div class="deal">
   ${s.from==null?icon(3):badge(s.from)}<div><b>${s.name}</b><small>${s.route||((teams[s.from]||t(3))+' → '+teams[s.to])}</small></div>
   <div>${money(s.fee)}<small>${s.season<8?tr('sample')+' · ':''}${t(30)} ${season48(s.season)}</small></div></div>`).join('')
}
function trophy([year,league],index){
  const title=league?division(league):lang?t(13):'Кубок страны'
  const reason=lang?terms('stages')[0]:league?'Первое место':'Победа в финале'
  const detail=year?reason+' · '+t(30)+' '+season48(year):lang?'Preview':'Образец · пока не получено'
  const label=title+' · '+detail
  const metal=[
    ['#935315','#fff5bd','#f2a332'],['#86460f','#fff8b3','#ffbd35'],
    ['#4e6586','#f1fbff','#99aecb'],['#7a3521','#ffd5a4','#d28051'],
    ['#284675','#e2f6ff','#62b4de'],['#12665f','#d6fff1','#4db794'],
    ['#70384b','#ffe3ce','#de8291'],['#553477','#fbecff','#ba9de5'],
    ['#354448','#d9edef','#84a4ae']
   ][league]||["#394551","#d5dfe9","#778491"]
  const shape=[
    'M24 21H76L67 33C90 68 58 58 50 76C42 58 10 68 33 33Z',
    'M16 10L32 19L39 6L50 18L61 6L68 19L84 10L81 28Q78 64 50 74Q22 64 19 28Z',
    'M22 12L50 29L78 12L70 55L50 72L30 55Z',
    'M12 25H88L78 48L50 71L22 48Z',
    'M24 12H76L70 22L79 41L57 72H43L21 41L30 22Z',
    'M19 13Q50 29 81 13L69 31Q79 62 50 73Q21 62 31 31Z',
    'M30 7L50 19L70 7L76 52L50 74L24 52Z',
    'M15 17H85Q68 34 70 49L50 72L30 49Q32 34 15 17Z',
    'M26 10H74V47Q74 67 50 74Q26 67 26 47Z'
  ][league]||'M22 12H78L64 65H36Z'
  const id='prize'+year+'-'+league+'-'+index
  return `<button type="button" class="award cup235" aria-label="${esc(label)}" style="--rim:${metal[2]};--glint:${metal[1]};--shade:${metal[0]}">
   <svg aria-hidden="true" viewBox="0 0 100 112">
   <defs><linearGradient id="${id}">${[0,2,1,2,0,2,1].map((c,i)=>`<stop offset="${i/6}" stop-color="${metal[c]}"/>`).join('')}</linearGradient></defs>
   <g fill="url(#${id})">
   <path d="M42 64H58L56 82L74 92H26L44 82Z M24 95H76L82 106H18Z"/>
   ${league!==2?'<path fill="none" stroke="url(#'+id+')" stroke-width="6" d="M32 28Q-9 16 19 50L43 65M68 28Q109 16 81 50L57 65"/>':''}
   <path d="${shape}" stroke="${metal[1]}" stroke-width="1.3"/>
   <path d="M27 26L36 28Q36 50 48 66Q28 51 27 26Z" fill="#fff3"/>
   <path d="M25 94H75L79 108H21Z" fill="#111826" stroke="${metal[2]}" stroke-width="2"/>
   <rect x="33" y="97" width="34" height="8" rx="2"/>
   ${league===0?'<path d="M24 19Q50 -6 76 19Z"/><circle cx="50" cy="6" r="5"/>':league===1?'<path d="M21 17L16 3 37 12 50 1 63 12 84 3 79 17Z"/>':''}
   </g><path d="M31 32L37 51L44 60Z" fill="#fff9"/>
   <text x="50" y="54" text-anchor="middle" fill="#191820" stroke="${metal[1]}" stroke-width="1.6" paint-order="stroke" font-size="${league>6?15:22}" font-weight="900">${league?['','I','II','III','IV','V','VI','VII','VIII'][league]||league:'★'}</text>
   </svg>${year?'<small>'+season48(year)+'</small>':''}<template><b>${esc(title)}</b>${esc(detail)}</template></button>`
}
function earned(){
 const awards=[]
 for(const item of data.office.leagueArchive||[]){
  if(item.table[0]?.id===0&&item.table[0].tier)awards.push([item.season,item.table[0].tier])
 }
 for(const year of data.office.cupWins||[])awards.push([year,0])
 if(data.schedule.rounds.at(-1).at+7200000<=data.marketplace.now&&leagueData(8).table[0].id===0)
  awards.push([data.schedule.number,data.office.sponsor.division])
 awards.sort((a,b)=>b[0]-a[0])
 // Keep unearned designs visible as previews without a season number.
 const catalogue=[1,2,3,4,5,6,7,8,0].map(n=>[0,n])
 return awards.concat(catalogue.filter(([,n])=>!awards.some(a=>a[1]===n)))
}
function clubSidebar(){
  const more=fn=>`<button class="more" onclick="${fn}()">${tr('full')} →</button>`
  return card(tr('clubHistory'),seasonRow(seasons[0])+more('fullHistory'),15)
    +card(t(34),standings()+'<button class="more" onclick="go(0,12)">'+t(38)+' →</button>',12)
    +card(tr('deals'),'<div class="recentDeals">'+transferRows(10)+'</div>'+more('allTransfers'),3)
    +card(tr('awards'),honoursPage(),13)

}
// A body-level tooltip remains visible beside narrow, clipped sidebars.
let currentPrize237
function hidePrize237(){
 document.getElementById('prizeInfo237')?.remove()
 currentPrize237=null
}
function showPrize237(e){
 const button=e.target.closest?.('.cup235')
 if(!button||currentPrize237===button)return
 hidePrize237()
 currentPrize237=button
 const info=document.createElement('div')
 info.id='prizeInfo237'
 info.setAttribute('role','tooltip')
 info.style.setProperty('--rim',button.style.getPropertyValue('--rim'))
 info.append(button.querySelector('template').content.cloneNode(true))
 document.body.append(info)
 const r=button.getBoundingClientRect()
 info.style.left=Math.max(6,Math.min(innerWidth-info.offsetWidth-6,r.left+(r.width-info.offsetWidth)/2))+'px'
 info.style.top=(r.top>info.offsetHeight+r.height*.3+15?r.top-info.offsetHeight-r.height*.3-12:r.bottom+12)+'px'
}
for(const name of ['pointerover','focusin','click'])document.addEventListener(name,showPrize237)
for(const name of ['pointerout','focusout'])document.addEventListener(name,e=>{
 if(currentPrize237?.contains(e.target)&&!currentPrize237.contains(e.relatedTarget)&&e.pointerType!=='touch')hidePrize237()
})
document.addEventListener('pointerdown',e=>{if(!currentPrize237?.contains(e.target))hidePrize237()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePrize237()})
window.addEventListener('scroll',hidePrize237,true)
window.addEventListener('resize',hidePrize237)
