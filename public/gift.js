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
 if(!letter||letter.chosen!=null)return ''
 return `<article><button class="academyNote181" onclick="go(9,83)">${icon(9)}<span>Письмо из академии<small>Три воспитанника · подпишите одного бесплатно</small></span><b>→</b></button></article>`
}
function giftLetters(){
 const l=data.academyLetter
 if(!l)return ''
 if(l.chosen===0)return row('Академия · '+stamp29(l.created),'Вы отказались от предложения')
 if(l.chosen){
  const p=data.office.incoming[l.chosen]
  return row('Академия · '+stamp29(l.created),esc(p?.name||'Игрок')+' ✓')
 }
 const cards=l.candidates.map((p,i)=>{
  const values=[...p.skills,p.fitness,p.stamina]
  const stats=[...skillKeys,'fitness','stamina'].map((k,j)=>{
   const v=values[j]
   return `<div class="stat289 ${j===p.role?'role289':''}"><span>${tr(k)}</span><b>${v}</b><i style="--fill:${Math.max(0,Math.min(100,v*4))}%"></i></div>`
  }).join('')
  return `<div class="prospect289">
   <div class="portrait289">${miniPlayer(p,'rookie181-'+i+'-')}<b title="${tr('total')}" aria-label="${tr('total')} ${p.total}">${p.total}</b></div>
   <div class="name289"><strong>${esc(p.name)}</strong><span>${position(p)} · ${ageText(p.age)}</span></div>
   <div class="stats289">${stats}</div>
   <button type="button" aria-label="Подписать ${esc(p.name)}" onclick="pickAcademy181(${i})">Подписать</button>
  </div>`
 }).join('')
 return `<div class="letter289">
 <div class="sender289">${icon(4)} Академия · ${esc(data.club.title||teams[0])}<time>${stamp29(l.created)}</time></div>
 <h3>Первый вызов в основу</h3>
 <p>${nick305(data.user)}, тренеры рекомендуют трёх воспитанников. Вы можете бесплатно подписать одного из них. После подтверждения изменить выбор нельзя.</p>
 <div class="prospects289">${cards}</div>
 <button class="more" onclick="if(confirm('Не подписывать никого из трёх? Вернуться к выбору будет нельзя.'))api('academyDecline')">Не подписывать никого</button>
 </div>`
}
function pickAcademy181(choice){
 if(confirm('Подписать '+data.academyLetter.candidates[choice].name+'? Выбор нельзя изменить.'))api('academyPick',{choice})
}
