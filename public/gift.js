Object.assign(dictionary,Object.fromEntries(`admin|Администрация TRIUMPH|TRIUMPH Team|Équipe TRIUMPH|Equipo TRIUMPH|TRIUMPH-Team|Equipa TRIUMPH
triangle|Треугольник|Triangle|Triangle|Triángulo|Dreieck|Triângulo
sign|Добавить в состав|Add to squad|Ajouter à l’effectif|Añadir a la plantilla|In den Kader aufnehmen|Adicionar ao plantel
received|Получено|Claimed|Reçu|Recibido|Erhalten|Recebido
noNumber|В составе может быть до 30 игроков с учётом лидирующих ставок|No free squad numbers|Aucun numéro disponible|No hay dorsales disponibles|Keine Nummer frei|Sem números disponíveis`.split('\n').map(line=>{
  const [key,...words]=line.split('|')
  return [key,words]
})))

function giftPlayer(g){
  const id=g.id+35
  return {...basePlayer(id),gift:true,name:playerName(id),specialty:specialtyFor(id,1)}
}
function enterSquad(id){showPlayer(id)}
function academyNote181(){
 const letter=data.academyLetter
 if(!letter||letter.chosen)return ''
 return `<article><button class="academyNote181" onclick="go(9,83)">${icon(9)}<span>Письмо из академии<small>Три воспитанника · подпишите одного бесплатно</small></span><b>→</b></button></article>`
}
function giftLetters(){
 const l=data.academyLetter
 if(!l)return ''
 if(l.chosen){
  const p=data.office.incoming[l.chosen]
  return row('Академия · '+stamp29(l.created),esc(p?.name||'Игрок')+' ✓')
 }
 return `<div class="academy181"><small>АКАДЕМИЯ　/　${stamp29(l.created)}</small><h2>Первый вызов в основу</h2>
 <p>${esc(data.user)}, тренеры ${esc(data.club.title||teams[0])} рекомендуют трёх воспитанников. Выберите одного в основной состав. Подписание бесплатное и доступно один раз. Письмо останется здесь, пока вы не сделаете выбор.</p>
 <div>${l.candidates.map((p,i)=>`<section>${miniPlayer(p,'rookie181')}<strong>${esc(p.name)}</strong><small>${position(p)} · ${ageText(p.age)}</small>
 ${row('Рейтинг',p.total)}${p.skills.map((v,k)=>row(tr(skillKeys[k]),v)).join('')}${row(tr('fitness'),p.fitness)}${row(tr('stamina'),p.stamina)}
 <button onclick="pickAcademy181(${i})">Подписать</button></section>`).join('')}</div></div>`
}
function pickAcademy181(choice){
 if(confirm('Подписать '+data.academyLetter.candidates[choice].name+'? Выбор нельзя изменить.'))api('academyPick',{choice})
}
