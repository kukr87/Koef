Object.assign(dictionary,Object.fromEntries(`press|Пресс-релизы|Press releases|Communiqués|Comunicados|Pressemitteilungen|Comunicados
pressFree|Комментарии и голоса|Comments and votes|Commentaires et votes|Comentarios y votos|Kommentare und Stimmen|Comentários e votos
pressPaid|Можно публиковать|Can publish|Publication possible|Puedes publicar|Veröffentlichen|Pode publicar
publish|Опубликовать|Publish|Publier|Publicar|Veröffentlichen|Publicar
newsHint|Новости клуба…|Club news…|Actualités du club…|Noticias del club…|Vereinsnews…|Notícias do clube…
replyHint|Ваш комментарий…|Your comment…|Votre commentaire…|Tu comentario…|Dein Kommentar…|Seu comentário…
premiumCup|Турнир Premium|Premium tournament|Tournoi Premium|Torneo Premium|Premium-Turnier|Torneio Premium
noEntry|Не участвует|No entry|Sans participation|No participa|Keine Teilnahme|Não participa
entry|Среди всех подписчиков (призы объявим позже)|All subscribers (prizes TBA)|Tous les abonnés (prix à venir)|Todos los suscriptores (premios por anunciar)|Alle Abonnenten (Preise folgen)|Todos os assinantes (prêmios a anunciar)
participants|Участники|Participants|Participants|Participantes|Teilnehmer|Participantes
waiting|Ожидаем участников|Waiting for entrants|En attente de participants|Esperando participantes|Warten auf Teilnehmer|Aguardando participantes
allAwards|Все награды клуба|All club honours|Tout le palmarès|Todos los trofeos|Alle Trophäen|Todos os troféus
order|Указания на матч|Match orders|Consignes de match|Instrucciones|Spielanweisungen|Instruções do jogo
replacePlayer|Выберите игрока на поле для замены|Select a player on the pitch to swap|Sélectionnez un joueur à remplacer|Elige un jugador para sustituir|Spieler zum Wechseln auswählen|Escolha um jogador para substituir
cupHistory|История игр клуба|Club match history|Matchs du club|Partidos del club|Vereinsspiele|Jogos do clube
byeSlot|Без соперника|Bye|Exempt|Pase libre|Freilos|Folga
winnerOf|Победитель пары|Winner of tie|Vainqueur du duel|Ganador del duelo|Sieger Partie|Vencedor do jogo
drawHint|Посев по дивизиону и рейтингу. Победители соседних пар играют между собой.|Seeded by division and rating. Adjacent winners meet.|Par division et classement. Les vainqueurs voisins se rencontrent.|Por división y clasificación. Se enfrentan los ganadores vecinos.|Nach Liga und Wertung. Benachbarte Sieger treffen aufeinander.|Por divisão e classificação. Vencedores vizinhos se enfrentam.
myPath|Путь клуба|Club path|Parcours du club|Ruta del club|Vereinsweg|Caminho do clube`.split('\n').map(line=>{
 const [key,...words]=line.split('|')
 return [key,words]
})))
function extraPerks(){
 return [['press',5,'pressFree','pressPaid',"go(0);document.querySelector('.press').scrollIntoView()"],['premiumCup',13,'noEntry','entry','go(1,73)'],['panel32',6,'unavailable33','full33','go(2,82)']].map(([title,i,free,paid,action])=>
 `<button class="perk extra ${title==='panel32'?'committee33':''}" ${title==='panel32'?lock33():''} onclick="${action}"><span class="perkTitle">${icon(i)}${tr(title)}</span>
 <span class="freePlan"><b>${tr('free')}</b>${tr(free)}</span><span class="paidPlan"><b>Premium</b>${tr(paid)}</span></button>`).join('')
}
function byline(p,kind){
 const look=data.faces[p.author]||[0,1,0,1,1,1,0,1,0,0,0]
 const time=new Date(p.time||p.created).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
 return `<div class="byline"><span class="face">${portrait(1,0,true,look,kind+p.id)}</span><b class="managerLink22" onclick="event.stopPropagation();visitManager22('${esc(p.author)}')">${nick305(p.author)}</b><time>${time}</time></div>`
}
function pressPage(visitor,news=false){
 const composer=data.club.premium?`<form onsubmit="submitData(event,'publish')"><input required name="subject" id="subjectDraft" maxlength="100" placeholder="${tr('subject')}"><textarea id="newsDraft" name="msg" required maxlength="900" placeholder="${tr('newsHint')}"></textarea><button>${tr('publish')}</button></form>`:
 `<button class="more" onclick="go(1)">Premium · ${tr('pressPaid')} →</button>`
 return `<article class="press">${news?'':'<h2>'+icon(5)+tr('press')+'</h2>'}${visitor||news?'':composer}${(visitor?data.visitorReleases||[]:data.releases).filter(p=>!visitor||p.author===visitor).map(p=>{
 const vote=n=>`<button aria-pressed="${p.mine===n}" onclick="api('vote',{id:${p.id},value:${n}})">${n===1?'↑':'↓'}</button>`
 return `<div class="chatPost">${byline(p,'news')}<h3>${esc(p.subject||tr('press'))}</h3><p>${esc(p.body)}</p>
 <div class="votes">${vote(1)}${p.score}${vote(-1)}${icon(5)} ${p.replies.length}</div>
 ${p.replies.map(c=>`<div class="comment">${byline(c,'reply')}<p>${esc(c.body)}</p></div>`).join('')}
 <form onsubmit="event.preventDefault();api('reply',{id:${p.id},msg:this.msg.value})"><input id="reply${p.id}" name="msg" required maxlength="400" placeholder="${tr('replyHint')}"><button>${t(49)}</button></form></div>`
 }).join('')||row(t(52))}</article>`
}
function matchDate(r){
 return date26(data.schedule.rounds[r-1].at)
}
function planButton(cup=false,label=false,key=nextKey34(cup),invalid=false){
 if(!key||!Object.hasOwn(data.schedule.orderable||{},key))return ''
 const banned=data.schedule.orderable[key]
 if(data.orders[key]&&[...data.orders[key].lineup,...(data.orders[key].bench||[])].some(id=>banned.includes(id)))invalid=true
 const clipboard='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5H3v16h18V5h-4M8 3h8v4H8zM7 16l3-4 3 3 4-5m-4 0h4v4"/></svg>'
 const order=data.orders[key]
 const done=!invalid&&order&&order.lineup.includes(order.captain)&&order.lineup.includes(order.taker)&&order.lineup.every(id=>!data.squad.some(r=>r.id===id&&r.removed))
 return `<button class="plan matchOrder232 ${done?'ordered':''}" title="${done?tr('ordered'):tr('order')}"  aria-label="${done?tr('ordered'):tr('order')}" onclick="planMatch(${cup},'${key}')">${clipboard}<span>${tr(done?'ordered':'order')}</span>${done?' <span class="check118" aria-hidden="true">✓</span>':''}</button>`
}
const roundName=n=>n===1?terms('stages')[1]:'1/'+n
let stage34=null
function cupPage(stage=page===73?0:stage34,visitor=null){
 const schedule=visitor?.calendar||data.schedule
 const premium=page===73
 const seeds=(premium?data.participants.map(name=>({name})):nationalSeeds()).map((c,i)=>({...c,seed:i+1,mine:premium?c.name===data.user:c.id===0}))
 const title=premium?t(73):t(13)
 const intro=`<div class="cupIntro"><b>${tr('participants')} · ${seeds.length}</b><p>${premium?tr('entry'):tr('drawHint')}</p></div>`
 if(seeds.length<2)return card(title,intro+row(tr('waiting')),13)
 const rounds=cupRounds29(seeds,premium,schedule,visitor?.scores||data.coach.scores)
 if(stage==null){
   const upcoming=rounds.findIndex((games,i)=>schedule.tuesdays[6+i].at>gameNow293()&&games.some(g=>g.a?.mine||g.b?.mine))
   stage=visitor&&upcoming<0?Math.max(0,rounds.findLastIndex(r=>r.some(g=>g.a?.mine||g.b?.mine))):Math.max(0,upcoming)
 }
 if(!premium)stage34=stage
 const games=rounds[stage]
 const myMatch=rounds[0].findIndex(g=>g.a?.mine||g.b?.mine)
 const path=myMatch<0?-1:Math.floor(myMatch/2**stage)
 const tabs=rounds.map((r,i)=>`<button aria-pressed="${stage===i}" onclick="document.querySelector('.center .drawBox').outerHTML=cupPage(${i}${visitor?",data.office.visitor":""})">${roundName(r.length)}</button>`).join('')
 function slot(c){
   if(!c||c.pending)return `<div class="unknown">${c?tr('winnerOf')+' №'+c.source:tr('byeSlot')}</div>`
   const seat=visitor&&c.id!=null?visitorSeat170(c.id):null
   const mark=c.id!=null?(visitor?(seat?badge(c.id,seat):botMark48()):badge(c.id)):!premium?botMark48():`<i>${esc(c.name[0])}</i>`
   return `<div class="${c.mine?'ours':''}"><small>${c.seed}</small>${mark}${esc(visitor?(c.id!=null?visitorTeam170(c.id):c.name):premium?c.name:cupName127(c))}${premium?'':'<em>D'+c.tier+'</em>'}</div>`
 }
 function tie(g,i){
   const index=+g.key.split('-')[0],date=schedule.tuesdays[6+index]
   const mine=g.a?.mine||g.b?.mine
   const ready=g.a&&g.b&&!g.a.pending&&!g.b.pending
   const controls=!visitor&&!premium&&ready&&!g.score&&date.at>gameNow293()?(mine?planButton(true,true,date.fixture):'')+watch34(date,g.a,g.b,i):''
   return `<div class="tie" data-match="${schedule.matchIds[premium?'premium-'+g.key:date.fixture+'-'+i]||''}"><b>№${i+1}</b>${slot(g.a)}${slot(g.b)}<footer class="tie37">${g.score?'<strong>'+g.score.join(' : ')+(g.penalties?' · пен. '+g.penalties.join(':'):'')+'</strong>':controls?'<div class="cup34">'+controls+'</div>':''}</footer></div>`
 }
 const groups=[]
 for(let i=0;i<games.length;i+=2){
   const mine=i===path||i+1===path
   const next=rounds[stage+1]?.[i/2]
   const html=`<section class="drawGroup ${mine?'onPath':''}">${mine?'<strong>'+(visitor?esc(visitor.title):tr('myPath'))+'</strong>':''}
   <div>${tie(games[i],i)}${next?tie(games[i+1],i+1):''}</div>
   ${next?`<div class="successor"><small>${roundName(games.length/2)}</small>${tie(next,i/2)}</div>`:''}</section>`
   if(mine)groups.unshift(html)
   else groups.push(html)
 }
 const at=schedule.tuesdays[6+stage]?.at
 const friendly=!visitor&&!premium&&schedule.dates.includes(at)?friendlySlot79(at):''
 return `<article class="drawBox"><h2>${icon(13)}${title}</h2>${friendly}${intro}${premium?'':'<div class="tools">'+roundName(games.length)+' · '+date26(at,schedule.zone)+' · '+time34(at,schedule.zone)+'</div>'}<div class="roundTabs">${tabs}</div>${groups.join('')}</article>`
}
function premiumAside(){
 return card(tr('participants'),data.participants.map((name,i)=>row(nick305(name),i+1)).join('')||row(tr('waiting')),1)
}
function cupAside(){
 if(data.schedule.restart||season48()===1){
   const matches=Object.entries(data.coach.records).filter(([key,g])=>key.startsWith(data.schedule.number+'-cup')&&g.score)
   return card(tr('cupHistory'),matches.map(([key,g])=>row(matchId37('cup-'+data.schedule.number+'-'+key.split('cup')[1])+roundName(+key.split('cup')[1]),g.score.join(' : '))).join('')||row(t(52)),15)
 }
 return card(tr('cupHistory'),seasons.map(([year,,,,stage])=>{
   const rng=randomFor(300+year)
   const opponents=Array.from({length:15},(_,i)=>i+1)
   const ties=Array.from({length:8-Math.max(1,stage)},(_,i)=>{
     const club=opponents.splice(rng(opponents.length),1)[0],goals=rng(3),high=goals+1+rng(3)
     const loss=stage>0&&!i
     return row(matchId37('history-'+year+'-'+i)+badge(club)+teams[club]+'<small>'+roundName(2**(i+Math.max(stage,1)-1))+'</small>',loss?goals+' : '+high:high+' : '+goals)
   })
   return `<details class="cupPast" ${year===7?'open':''}><summary>${t(30)} ${season48(year)} · ${terms('stages')[stage]}</summary>${ties.join('')}</details>`
 }).join(''),15)
}


function cupLeaders107(){
 const seeds=nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0}))
 const counts={goal:new Map(),save:new Map()},bots=new Map()
 for(const [r,round] of cupRounds29(seeds,false).entries()){
  const at=data.schedule.tuesdays[6+r].at
  if(at+7200000>data.marketplace.now)break
  for(const match of round){
   if(!match.score)continue
   const clubs=[match.a,match.b]
   const ids=clubs.map(c=>c.id??128+c.seed)
   const actual=clubs.some(c=>c.mine)&&data.schedule.rankings?.cup[round.length]
   const events=actual||neutralGame34(ids[0],ids[1],at).leaders
   for(const [side,id,type,player] of events){
    const index=actual&&match.b.mine?1-side:side
    const club=clubs[index],key=club.seed+'-'+id
    const list=counts[type]
    if(!list.has(key)){
     if(!player&&!bots.has(ids[index]))bots.set(ids[index],Object.values(rivalSheet(ids[index]).players))
     const name=player||bots.get(ids[index])[id%100]?.name||'BOT'
     list.set(key,{name,team:club.name,n:0})
    }
    list.get(key).n++
   }
  }
 }
 return ['goal','save'].map(k=>card(tr(k==='goal'?'scorers':'saves34')+' · TOP 5',
  [...counts[k].values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name)).slice(0,5).map((p,i)=>
  `<div class="scorer"><span>${i+1}</span><div>${esc(p.name)}<small>${esc(p.team)}</small></div><b>${p.n}</b></div>`).join('')||row(t(52)),null)).join('')
}
