let selected343=null
function closeCard343(){
 selected343=null
 const root=document.getElementById('liveCard343')
 if(root){root.replaceChildren();root.hidden=true}
}
function refreshCard343(state){
 const root=document.getElementById('liveCard343')
 if(!root||!selected343)return
 const {kind,team,id,started}=selected343
 const context=cardContext343(kind,state)
 const {game,view,ref}=context||{}
 const side=view?.sides[team]
 const p=side?.players[id]
 if(!p||game?.started!==started||game!==selected343.game&&kind==='final'&&page===85)return closeCard343()
 const slot=side.lineup.indexOf(id)
 const change=slot<0&&view.log?.find(e=>e.side===team&&e.out===id&&['sub','injury'].includes(e.type))
 if(slot<0&&!change)return closeCard343()
 const i=slot<0?change.i:slot
 const mine=kind==='friendly'?context.mine===team:ref&&game.ownSide343==null?
   ref.manager===data.user&&[ref.home,ref.away][team]===teams[0]:(game.ownSide343??(game.key?-1:0))===team
 const own=mine&&roster().find(q=>q.id===id)
 const line=MatchEngine.layout(side.formation,side.zones)[i]?.line??p.role
 const face=matchPortrait280(p,side,shirt45(side,line),'liveCard343')
 const stats=view.stats[team]
 const stars=stats.departed?.find(q=>q.id===id)?.stars??(slot>=0?stats.stars[slot]:null)
 const stat=(key,v)=>key!=='total'&&v!=null?meter(key,+v):`<div><span>${tr(key)}</span><b>${v??'—'}</b></div>`
 const skills=own?skillKeys.map((key,j)=>stat(key,own.skills[j])).join(''):`<small class="lock343">${tr('restricted22')}</small>`
 const injury=view.log?.find(e=>e.type==='injury'&&e.side===team&&e.out===id)
 const until=injury?.recoveryHours?(game.key||game.report38?MatchEngine.injuryWindow(injury,game.events.at(-1).minute,game.started+7200000).until:game.started+time32(game,injury.minute)+injury.recoveryHours*3600000):0
 const recovery=injuryLabel425(until)
 const html=`<article><header><b>#${p.num} · ${esc(p.name)}${statusIcons437(recovery,own?cardStatus436(id):[])}</b><button aria-label="Закрыть" onclick="closeCard343()">×</button></header>
 <section><div class="face343 visitorPhoto296">${nationBackdrop296(own||p)}${face}</div><div class="bio343">${starMedal348(stars)}
 <small>${tr(skillKeys[line])}</small><small>${p.age?ageText(p.age):''}</small></div></section>${recovery}${own?disciplineRows436(cardStatus436(id)):''}<div class="trait343">${specialtyBadge(p)}</div>
 <div class="stats343">${stat('total',own?.total??p.total)}${skills}</div>
 <div class="stats343 condition343">${stat('xp34',own?.xp??p.xp)}${stat('fitness',own?.fitness??p.fitness)}${stat('stamina',own?.stamina??p.stamina)}</div></article>`
 if(root.lastCard343!==html||root.hidden){root.innerHTML=html;root.lastCard343=html}
 root.hidden=false
}
function cardContext343(kind,state){
 if(page===85)return kind==='final'?report38:null
 if(page!==22)return null
 if(kind==='friendly'){
  const fixture=data.schedule.games.find(g=>g.live)
  if(fixture)return {game:fixture.live,view:fixture.live,mine:[fixture.host,fixture.guest].indexOf(data.user)}
  return null
 }
 if(kind==='final'){
  const game=screenGame440()
  if(game&&finished47(game))return {game,view:MatchEngine.atMinute(game.sides,game.events,fullTime47(game))}
  return null
 }
 return state||liveView16()
}
function pick343(e){
 const target=e.target.closest?.('[data-live343]')
 if(!target)return
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return
 e.preventDefault()
 const {live343:kind,team,player}=target.dataset
 const game=cardContext343(kind)?.game
 if(!game)return
 selected343={kind,game,team:+team,id:+player,started:game.started}
 refreshCard343()
 const card=document.getElementById("liveCard343")
 if(kind==="final"&&card&&!card.hidden)card.scrollIntoView({block:"nearest"})
}
document.addEventListener('click',pick343)
document.addEventListener('keydown',e=>e.key==='Escape'?closeCard343():pick343(e))
