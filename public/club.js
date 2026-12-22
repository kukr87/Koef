Object.assign(dictionary,Object.fromEntries(`players|Игроки|Players|Joueurs|Jugadores|Spieler|Jogadores
nextPlayer|Следующий игрок|Next player|Joueur suivant|Siguiente jugador|Nächster Spieler|Próximo jogador
temperaments|Приятный,Скользкий,Спокойный,Вспыльчивый,Амбициозный,Общительный|Pleasant,Devious,Calm,Hot-headed,Ambitious,Sociable|Agréable,Sournois,Calme,Impulsif,Ambitieux,Sociable|Agradable,Astuto,Tranquilo,Impulsivo,Ambicioso,Sociable|Angenehm,Hinterlistig,Ruhig,Reizbar,Ehrgeizig,Gesellig|Agradável,Astuto,Calmo,Impulsivo,Ambicioso,Sociável
fans|Фан-клуб|Fan club|Fan-club|Peña|Fanclub|Clube de fãs
spirit|Командный дух|Team spirit|Esprit d’équipe|Espíritu de equipo|Teamgeist|Espírito de equipa
great|Отличный|Excellent|Excellent|Excelente|Ausgezeichnet|Excelente
worldRank|В мире|Worldwide|Monde|Mundial|Weltweit|Mundial
countryRank|В стране|National|National|Nacional|National|Nacional
members|Участники|Members|Membres|Miembros|Mitglieder|Membros
edit|Изменить|Edit|Modifier|Editar|Ändern|Editar
save|Сохранить|Save|Enregistrer|Guardar|Speichern|Guardar
saved|Сохранено|Saved|Enregistré|Guardado|Gespeichert|Guardado
look|Внешность|Appearance|Apparence|Aspecto|Aussehen|Aparência
skin|Тон кожи|Skin tone|Teint|Tono de piel|Hautton|Tom de pele
hair|Цвет волос|Hair colour|Couleur des cheveux|Color de pelo|Haarfarbe|Cor do cabelo
cut|Причёска|Hairstyle|Coiffure|Peinado|Frisur|Penteado
eyes|Глаза|Eyes|Yeux|Ojos|Augen|Olhos
brow|Брови|Eyebrows|Sourcils|Cejas|Augenbrauen|Sobrancelhas
shape|Лицо|Face|Visage|Cara|Gesicht|Rosto
mood|Эмоции|Expression|Expression|Expresión|Ausdruck|Expressão
beard|Борода|Beard|Barbe|Barba|Bart|Barba
mustache|Усы|Moustache|Moustache|Bigote|Schnurrbart|Bigode
outfit|Одежда|Outfit|Tenue|Ropa|Kleidung|Roupa
color|Цвет одежды|Outfit colour|Couleur de la tenue|Color de ropa|Kleidungsfarbe|Cor da roupa
shapes|Худое,Среднее,Полное|Slim,Medium,Full|Fin,Moyen,Rond|Delgada,Media,Redonda|Schmal,Mittel,Rund|Fino,Médio,Cheio
moods|Весёлый,Спокойный,Хмурый,Злой|Happy,Calm,Gloomy,Angry|Joyeux,Calme,Sombre,En colère|Alegre,Tranquilo,Serio,Enfadado|Fröhlich,Ruhig,Mürrisch,Wütend|Feliz,Calmo,Sério,Zangado
outfits|Пиджак,Рубашка,Куртка|Blazer,Shirt,Jacket|Veste,Chemise,Blouson|Chaqueta,Camisa,Cazadora|Sakko,Hemd,Jacke|Blazer,Camisa,Casaco
beards34|Без бороды,Щетина,Борода|Clean shaven,Stubble,Beard|Rasé,Barbe courte,Barbe|Afeitado,Barba corta,Barba|Rasiert,Stoppeln,Bart|Sem barba,Barba curta,Barba
yesno|Нет,Да|No,Yes|Non,Oui|No,Sí|Nein,Ja|Não,Sim`.split('\n').map(line=>{
  const [key,...words]=line.split('|')
  return [key,words]
})))
const terms=key=>tr(key).split(',')
const clubName=field=>esc(data.club?.[field]||(field==='stadium'?'Northbridge Arena':'Blue Lions'))
const savedLook=()=>data.club?.appearance||[0,1,0,1,1,1,0,1,0,0,0]
const avatar=slot=>`<span class="face">${portrait(1,0,true,savedLook(),slot)}</span>`
let draftLook=null
function savedNotice(){
  const toast=document.createElement('div')
  toast.className='notice'
  toast.role='status'
  toast.textContent='✓ '+tr('saved')
  document.body.append(toast)
  setTimeout(()=>toast.remove(),2200)
}
function clubField(field){
  const fans=field==='fans'
  return `<div class="clubLine">${icon(fans?18:16)}
    <div><small>${fans?tr('fans'):t(16)}</small><strong>${clubName(field)}</strong>
    <small>${fans?tr('members'):t(67)} · ${money(fans?data.office.count:data.office.capacity)}</small></div>
    <button class="editName" aria-label="${tr('edit')} — ${fans?tr('fans'):t(16)}" onclick="renameClub(this,'${field}')">
    <svg class="icon" viewBox="0 0 24 24"><path d="M4 16L17 3 21 7 8 20 3 21ZM14 6L18 10"/></svg></button></div>`
}
function renameClub(button,field){
  const line=button.parentElement
  const title=line.querySelector('small').textContent
  line.innerHTML=`<form class="rename"><label>${title}<input maxlength="36" required value="${clubName(field)}"></label><button>${tr('save')}</button><button type="button" onclick="render()">×</button></form>`
  const input=line.querySelector('input')
  input.select()
  line.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    if(input.value.trim())api('club',{field,value:input.value.trim()})
  }
}
function clubPage(){
  return `<article class="clubHome"><div class="clubGrid">
    <div class="clubIdentity"><div class="crestEdit">${badge(0)}</div><strong>Northbridge FC</strong>${copyId34(data.marketplace.clubId)}<small>${flag} ${t(27)} · ${t(28)}</small><button class="editLink" onclick="editCrest()">${tr('crest')}</button></div>
    <div class="clubInfo">
      <button class="clubLine" onclick="go(0,10)">${avatar('home')}<div><small>${t(10)}</small><strong>${esc(data.user)}</strong></div><em>›</em></button>
      ${clubField('fans')}${clubField('stadium')}
    </div></div>
    <div class="clubStats">
      <div>${tr('spirit')}<b>${data.coach.spirit.toLocaleString(locale(),{maximumFractionDigits:2})} / 10${activeGrade(0)?'<small>+'+spiritGain[activeGrade(0)].toLocaleString(locale())+' · '+terms('jobs18')[0]+'</small>':''}</b></div>
      <div>${tr('worldRank')}<b>#128</b></div>
      <div>${tr('countryRank')}<b>#${leagueData(8).table.findIndex(c=>!c.id)+1}</b></div>
    </div></article>`
}
const options=[
 ['skin',7],['hair',6],['cut',7],['eyes',4],['brow',3],null,
 ['mood',4,'moods'],['beard',3,'beards34'],['mustache',2,'yesno'],['outfit',3,'outfits'],['color',5]
]
function changeLook(index,step){
  const n=options[index][1]
  draftLook[index]=(draftLook[index]+n+step)%n
  document.querySelector('.coachImage').innerHTML=portrait(1,0,false,draftLook,'editor')
  document.getElementById('choice'+index).textContent=choiceLabel(index)
}
function choiceLabel(i){
  const [,n,key]=options[i]
  return key?terms(key)[draftLook[i]]:(draftLook[i]+1)+' / '+n
}
function managerPage(){
  draftLook??=[...savedLook()]
  return `<div class="editor">
    <div class="coach"><div class="coachImage">${portrait(1,0,false,draftLook,'editor')}</div>
    <strong>${esc(data.user)}</strong><small>Northbridge FC</small>
    <button class="saveLook" onclick="api('club',{field:'appearance',value:draftLook})">${tr('save')}</button></div>
    <div class="choices"><h3>${tr('look')}</h3>${options.map((option,i)=>!option?"":`
      <div class="choice"><span>${tr(option[0])}</span><div>
      <button aria-label="${tr(option[0])} −" onclick="changeLook(${i},-1)">‹</button>
      <b id="choice${i}">${choiceLabel(i)}</b>
      <button aria-label="${tr(option[0])} +" onclick="changeLook(${i},1)">›</button>
      </div></div>`).join('')}</div></div>`
}
