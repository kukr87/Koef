Object.assign(dictionary,Object.fromEntries(`admin|Администрация TRIUMPH|TRIUMPH Team|Équipe TRIUMPH|Equipo TRIUMPH|TRIUMPH-Team|Equipa TRIUMPH
triangle|Треугольник|Triangle|Triangle|Triángulo|Dreieck|Triângulo
monthly|Ежемесячный подарок Premium|Monthly Premium gift|Cadeau Premium mensuel|Regalo mensual Premium|Monatliches Premium-Geschenk|Presente mensal Premium
trialGift|Пробный подарок|Trial gift|Cadeau découverte|Regalo de prueba|Probegeschenk|Presente de demonstração
helloCoach|Вам пришла карточка игрока. С подпиской Premium такие подарки приходят каждый месяц.|You received a player card. Premium members get one every month.|Vous avez reçu une carte joueur. Les abonnés Premium en reçoivent une par mois.|Recibiste una carta de jugador. Con Premium recibes una al mes.|Du hast eine Spielerkarte erhalten. Mit Premium bekommst du jeden Monat eine.|Recebeste uma carta de jogador. Com Premium recebes uma todos os meses.
flip|Открыть карточку|Reveal player|Révéler le joueur|Revelar jugador|Karte aufdecken|Revelar jogador
sign|Добавить в состав|Add to squad|Ajouter à l’effectif|Añadir a la plantilla|In den Kader aufnehmen|Adicionar ao plantel
received|Получено|Claimed|Reçu|Recibido|Erhalten|Recebido
noNumber|В составе может быть до 36 игроков с учётом лидирующих ставок|No free squad numbers|Aucun numéro disponible|No hay dorsales disponibles|Keine Nummer frei|Sem números disponíveis`.split('\n').map(line=>{
  const [key,...words]=line.split('|')
  return [key,words]
})))

let flippingGift=null
function giftPlayer(g){
  const id=g.id+35
  return {...basePlayer(id),gift:true,name:playerName(id),specialty:specialtyFor(id,1)}
}
function giftCount(){
  const n=data.gifts.filter(g=>!g.claimed).length
  return n?`<b class="giftCount">${n}</b>`:''
}
function giftLetters(){
  return data.gifts.map(g=>{
    const date=new Date(g.created).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'})
    const label=tr(g.period==='demo'?'trialGift':'monthly')
    const author=`<div class="giftAuthor"><img src="${document.querySelector('link[rel=icon]').href}" alt=""><div><strong>${tr('admin')}</strong><small>${label} · ${date}</small></div></div>`
    const p=giftPlayer(g)
    const back=`<span class="giftBack"><strong>${tr('triangle')}</strong><span>${tr('flip')} →</span></span>`
    const front=g.opened?`<span class="giftFront">
        <strong>${tr('triangle')}</strong>
        <span class="newPortrait">${portrait(p.id,'')}</span>
        <span class="recruit"><b>${p.name}</b><span>${position(p)} · ${ageText(p.age)}</span></span>
        <span class="highlightSkill">${tr('def')} <b>20</b> / 25</span>
      </span>`:''
    if(g.claimed){
      const current=roster().find(r=>r.id===p.id)
      return `<details class="giftArchive"><summary>${author}<b>✓ ${tr('received')}</b></summary>
        <div class="giftStage"><button class="giftCard sealed replay" onclick="replayGift(this)" aria-label="${tr('flip')}">${back}${front}</button></div><div>${tr('triangle')} · ${p.name}${current?`<button onclick="enterSquad(${p.id})">${tr('open')} →</button>`:''}</div></details>`
    }
    return `<div class="adminGift">${author}
      <p>${tr('helloCoach')}</p>
      <div class="giftStage">
        ${g.opened?`<div class="giftCard revealed ${flippingGift===g.id?'turn':''}">${back}${front}</div>`:
          `<button class="giftCard sealed" onclick="api('openGift',{giftId:${g.id}})">${back}</button>`}
      </div>
      ${g.opened?`<button class="signPlayer" onclick="api('claimGift',{giftId:${g.id}})">＋ ${tr('sign')}</button>`:''}
    </div>`
  }).join('')
}
function enterSquad(id){
  showPlayer(id)

}

function replayGift(button){
  const open=button.classList.toggle('revealed')
  button.classList.toggle('sealed',!open)
  button.classList.toggle('turn',open)
}
