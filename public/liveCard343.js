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
 const friendly=kind==='friendly'
 const fixture=friendly&&data.schedule.games.find(g=>g.live)
 const current=friendly?null:state||liveView16()
 const game=friendly?fixture?.live:current.game
 const view=friendly?game:current.view
 const side=view?.sides[team]
 const i=side?.lineup.indexOf(id)??-1
 if(!game||started!==game.started||i<0)return closeCard343()
 const p=side.players[id]
 const mine=friendly?[fixture.host,fixture.guest][team]===data.user:(game.ownSide343??(game.key?-1:0))===team
 const own=mine&&roster().find(q=>q.id===id)
 const line=MatchEngine.layout(side.formation,side.zones)[i].line
 const face=matchPortrait280(p,side,shirt45(side,line),'liveCard343')
 const stars=view.stats[team].stars[i]
 const stat=(key,v)=>key!=='total'&&v!=null?meter(key,+v):`<div><span>${tr(key)}</span><b>${v??'—'}</b></div>`
 const skills=own?skillKeys.map((key,j)=>stat(key,own.skills[j])).join(''):`<small class="lock343">${tr('restricted22')}</small>`
 const html=`<article><header><b>#${p.num} · ${esc(p.name)}</b><button aria-label="Закрыть" onclick="closeCard343()">×</button></header>
 <section><div class="face343 visitorPhoto296">${nationBackdrop296(own||p)}${face}</div><div class="bio343">${starMedal348(stars)}
 <small>${tr(skillKeys[line])}</small><small>${p.age?ageText(p.age):''}</small></div></section><div class="trait343">${specialtyBadge(p)}</div>
 <div class="stats343">${stat('total',own?.total??p.total)}${skills}</div>
 <div class="stats343 condition343">${stat('xp34',(own?.xp??p.xp??0).toFixed(2))}${stat('fitness',own?.fitness??p.fitness)}${stat('stamina',own?.stamina??p.stamina)}</div></article>`
 if(root.lastCard343!==html||root.hidden){root.innerHTML=html;root.lastCard343=html}
 root.hidden=false
}
function pick343(e){
 const target=e.target.closest?.('[data-live343]')
 if(!target||page!==22)return
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return
 e.preventDefault()
 const {live343:kind,team,player}=target.dataset
 const game=kind==='friendly'?data.schedule.games.find(g=>g.live)?.live:currentDemo()
 if(!game)return
 selected343={kind,team:+team,id:+player,started:game.started}
 refreshCard343()
}
document.addEventListener('click',pick343)
document.addEventListener('keydown',e=>e.key==='Escape'?closeCard343():pick343(e))
