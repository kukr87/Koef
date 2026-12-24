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
function shieldArt(i,style=data.club){
  const fill=i?1:style?.shield??1
  const ink=i?0:style?.letter??0
  return `<path d="M32 3 61 12V34Q61 56 32 69Q3 56 3 34V12Z" fill="${palette[fill]}" stroke="#fff" stroke-width="3"/>
  <text x="32" y="49" text-anchor="middle" font-family="Arial" font-weight="900" font-size="39" fill="${palette[ink]}" stroke="${kitInk(palette[ink])}" stroke-width="1.1" paint-order="stroke">${teams[i][0]}</text>`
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
function editCrest(){
  const choice={shield:data.club.shield,letter:data.club.letter}
  const colors=['shield','letter'].map(field=>`<fieldset><legend>${tr(field)}</legend>
    ${palette.map((c,i)=>`<button data-field="${field}" data-color="${i}" aria-label="${terms('palette')[i]}" title="${terms('palette')[i]}" style="--swatch:${c}"></button>`).join('')}</fieldset>`).join('')
  const box=popup(tr('crest'),`<div class="crestBuilder"><div class="crestSample"></div>${colors}<button class="saveLook">${tr('save')}</button></div>`)
  const refresh=()=>{
    box.querySelector('.crestSample').innerHTML=badge(0,choice)
    box.querySelectorAll('[data-field]').forEach(btn=>{
      const {field,color}=btn.dataset
      btn.setAttribute('aria-pressed',choice[field]===+color)
      btn.onclick=()=>{
        const other=field==='letter'?'shield':'letter'
        if(choice[other]===+color)choice[other]=choice[field]
        choice[field]=+color
        refresh()
      }
    })
  }
  refresh()
  box.querySelector('.saveLook').onclick=()=>api('crest',choice)
}
let stripeId46=0
function stripes46(pattern,color,outline,small=false){
 if(!pattern)return ''
 const id='shirtClip46'+(++stripeId46)
 const lines=pattern===3?'M-76 133L86 346':Array.from({length:10},(_,i)=>
   pattern===1?'M-90 '+(150+i*22)+'h180':'M'+(-72+i*16)+' 130v225').join(' ')
 return `<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs>
   <g clip-path="url(#${id})"><path class="stripes46" transform="${small?'translate(76 -72) scale(.5 .6)':'scale(1)'}" d="${lines}" fill="none" stroke="${kitInk(color)}" stroke-width="${[0,10,4,26][pattern]}" opacity=".48"/></g>`
}
function shirt(i,color=kitColor(i),pattern=0){
  return `<svg class="shirt" viewBox="0 0 152 143" aria-hidden="true">
    <path d="M54 8Q76 24 98 8L127 21 150 56 122 76 112 62 115 134Q76 141 37 134L40 62 30 76 2 56 25 21Z" fill="${color}" stroke="#ffffff40" stroke-width="1.5"/>
    ${stripes46(pattern,color,'M54 8Q76 24 98 8L115 16 112 62 115 134Q76 141 37 134L40 62 37 16Z',true)}
    <path d="M54 8Q76 24 98 8Q76 52 54 8M27 25L40 61 37 134 48 135 43 48Z M125 25L112 61 115 134 104 135 109 48Z" fill="#0003"/>
    <path stroke="#ffffff40" stroke-width="3" fill="none" d="M51 10Q76 57 101 10M5 51L33 71M119 71L147 51M38 128Q76 135 114 128"/>
    <g transform="translate(88 42) scale(.28)">${shieldArt(i)}</g>
    ${i===0?sponsorMark(76,100,67,kitInk(color)):''}<text x="55" y="60" font-weight="bold" font-size="16" fill="${kitInk(color)}">10</text></svg>`
}
function division(n){return n===1?t(28):lang===0&&n<=8?['Премьер-лига','Первая лига','Вторая лига','Третья лига','Четвёртая лига','Пятая лига','Шестая лига','Седьмая лига'][n-1]:tr('division')+' '+n}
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
  const title=(league?division(league):t(13))
  const label=terms('stages')[0]+' · '+title+(year?' · '+t(30)+' '+season48(year):' · DEMO')
  const metal=[
    ['#935315','#fff5bd','#f2a332'],['#86460f','#fff8b3','#ffbd35'],
    ['#4e6586','#f1fbff','#99aecb'],['#7a3521','#ffd5a4','#d28051']
   ][league]||["#394551","#d5dfe9","#778491"]
  const shape=[
    'M24 21H76L67 33C90 68 58 58 50 76C42 58 10 68 33 33Z',
    'M16 10L32 19L39 6L50 18L61 6L68 19L84 10L81 28Q78 64 50 74Q22 64 19 28Z',
    'M22 12L50 29L78 12L70 55L50 72L30 55Z',
    'M12 25H88L78 48L50 71L22 48Z'
  ][league%4]
  const id='prize'+year+'-'+league+'-'+index
  return `<button class="award" aria-label="${label}" title="${label}">
   <svg viewBox="0 0 100 112">
   <defs><linearGradient id="${id}">${[0,2,1,2,0,2,1].map((c,i)=>`<stop offset="${i/6}" stop-color="${metal[c]}"/>`).join('')}</linearGradient></defs>
   <g fill="url(#${id})">
   <path d="M42 64H58L56 82L74 92H26L44 82Z M24 95H76L82 106H18Z"/>
   ${league!==2?'<path fill="none" stroke="url(#'+id+')" stroke-width="6" d="M32 28Q-9 16 19 50L43 65M68 28Q109 16 81 50L57 65"/>':''}
   <path d="${shape}" stroke="${metal[1]}" stroke-width="1.3"/>
   <path d="M27 26L36 28Q36 50 48 66Q28 51 27 26Z" fill="#fff3"/>
   <path d="M22 94H78L84 108H16Z" fill="#111826" stroke="${metal[2]}" stroke-width="2"/>
   <rect x="33" y="97" width="34" height="8" rx="2"/>
   ${league===0?'<path d="M24 19Q50 -6 76 19Z"/><circle cx="50" cy="6" r="5"/>':league===1?'<path d="M21 17L16 3 37 12 50 1 63 12 84 3 79 17Z"/>':''}
   </g><path d="M31 32L37 51L44 60Z" fill="#fff9"/>
   <text x="50" y="54" text-anchor="middle" fill="#482b15" font-size="22" font-weight="900">${league?['','I','II','III'][league]||league:'★'}</text>
   </svg><small>${year?season48(year):"★"}</small><span>${label}</span></button>`
}
function earned(){
 const awards=seasons.filter(([year])=>year>=8).flatMap(([year,league,place,,stage])=>[...(place===1?[[year,league]]:[]),...(stage===0?[[year,0]]:[])])
 return awards.concat([[0,1],[0,2],[0,3],[0,4],[0,0],[0,5],[0,2],[0,3],[0,1],[0,0]].slice(0,Math.max(0,10-awards.length)))
}
function clubSidebar(){
  const more=fn=>`<button class="more" onclick="${fn}()">${tr('full')} →</button>`
  return card(tr('clubHistory'),seasonRow(seasons[0])+more('fullHistory'),15)
    +card(t(34),standings()+'<button class="more" onclick="go(0,12)">'+t(38)+' →</button>',12)
    +card(tr('deals'),'<div class="recentDeals">'+transferRows(10)+'</div>'+more('allTransfers'),3)
    +card(tr('awards'),honoursPage(),13)
    +card(tr('uniform'),`<div class="uniform">${kits()}${data.club.premium?
      '<button class="editLink" onclick="editKit()">'+tr('chooseKit')+'</button>':'<small>'+tr('locked')+'</small>'}</div>`,11)
}