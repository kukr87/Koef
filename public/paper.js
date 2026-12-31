let paperWeek181=0
function issue181(change){
 paperWeek181=Math.min(52,Math.max(0,paperWeek181+change))
 render()
 refreshPanel126()
 window.scrollTo(0,0)
}
const rubrics181=['Главное в мире','Новости страны','Сенсации тура','Трансфер недели','Громкие увольнения','Молодые таланты','Менеджер тура','Судейский комитет','Рекорды и антирекорды']
function paperAside181(){
 return card('В номере',rubrics181.map((s,i)=>`<button class="option" onclick="document.getElementById('press181-${i}')?.scrollIntoView({behavior:'smooth'})"><b>${String(i+1).padStart(2,'0')}</b>${s}<em>›</em></button>`).join(''),84)+card('Редакция',`<div class="box18">Выпуск обновляется с понедельника по воскресенье по UTC. В обзорах лиги учитываются завершённые матчи, сохранённые движком. Приоритет у высших дивизионов. Рекорды относятся к неделе выпуска.</div>`,6)
}
function newspaper181(){
 const p=data.paper
 if(!p||p.offset!==paperWeek181)return card('Газета',row('Собираем выпуск…'),84)
 const date=at=>new Date(at).toLocaleDateString('ru',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 const title=c=>esc(c.title)
 const link=c=>c.owner?`<button data-owner="${esc(c.owner)}" onclick="visitManager22(this.dataset.owner)">${title(c)}</button>`:title(c)
 const photo=(c,key,ref=false)=>{
  const kit=data.office.seats.find(s=>s.owner===(c.club||c.to)?.owner)
  return `<figure>${portrait(c.face||1,c.num||'',false,c.look||null,(ref?'ref27':'paper')+key,null,{visitorKit:{...kit,kit:kit?.kit||'#234777',brand:''}})}<figcaption>${esc(c.name||c.owner)}</figcaption></figure>`
 }
 const clip=(i,body,empty)=>`<section class="clip181" id="press181-${i}"><strong>0${i+1}　/　${rubrics181[i]}</strong>${body||'<p class="quiet181">'+empty+'</p>'}</section>`
 const match=(g,key,lead=false)=>{
  if(!g)return ''
  const [a,b]=g.sides,[x,y]=g.score
  const winner=g.win===null?null:g.sides[g.win]
  return `<div class="cut181"><div><small>${nationFlag(g.country)}${nationName(g.country)} · ${division(g.tier)} · Тур ${g.round}</small>
  <h3>${lead?(winner?title(winner)+' берёт три очка':title(a)+' и '+title(b)+' делят очки'):title(a)+' — '+title(b)}</h3>
  <div class="score181">${link(a)} <b>${x}:${y}</b> ${link(b)}</div>
  ${key==='local'?'<p>'+(winner?'Разница в счёте — '+g.margin+'.':'Команды разошлись миром.')+'</p>':''}
  ${lead&&g.star?'<p>'+esc(g.star.name)+' · '+title(g.star.club)+' · голов в этом матче — '+g.star.goals+'.</p>':''}
  ${key.startsWith('shock')?'<p>На старте соперник был сильнее на '+g.surprise+'% по сумме семи зон. Победа осталась за '+title(winner)+'.</p>':''}</div>
  ${lead&&g.star?photo(g.star,key):lead&&winner?.look?photo(winner,key):''}</div>`
 }
 const debut=(c,key)=>`<div class="cut181"><div><h3>${link(c)} выходит на поле</h3><p>${nationFlag(c.country)} ${nationName(c.country)} · Менеджер ${nick305(c.owner)} зарегистрировал команду на этой неделе.</p></div>${photo(c,key)}</div>`
 const t=p.trade,g=p.best,m=g?.sides[g.win]
 const prospects=p.talents.length?p.talents:p.academy.length?p.academy:p.watch
 const preview=(g,key)=>{
  if(!g)return ''
  const manager=g.sides.find(c=>c.look)
  const time=new Date(g.at).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})
  return `<div class="cut181"><div><small>${nationFlag(g.country)} АНОНС · ${division(g.tier)} · Тур ${g.round}</small><h3>${link(g.sides[0])} — ${link(g.sides[1])}</h3><p>${time} · ${nationName(g.country)}</p>${manager?'<p>Команду '+title(manager)+' на матч выведет '+nick305(manager.owner)+'.</p>':''}</div>${manager?photo(manager,key):''}</div>`
 }
 const home=p.countryStats
 const national='<h4>'+nationFlag(p.country)+' '+nationName(p.country)+'</h4>'+(match(p.local,'local')||preview(p.localPreview,'localPreview'))+
   '<div class="summary181">'+[[home.games,'Матчи'],[home.goals,'Голы'],[home.draws,'Ничьи'],[p.newCount,'Новые клубы']].map(([value,label])=>'<span><b>'+value+'</b>'+label+'</span>').join('')+'</div>'
 const big=match(p.world,'world',true)||preview(p.preview,'head')||p.arrivals.slice(0,2).map((c,i)=>debut(c,'arrival'+i)).join('')
 return `<article class="paper181"><div class="editions181"><button onclick="issue181(1)" ${p.offset>=52?'disabled':''}>‹ Ранее</button><b>${p.offset?'Архив':'Текущий выпуск'} · ${date(p.start)} — ${date(p.start+518400000)}</b><button onclick="issue181(-1)" ${!p.offset?'disabled':''}>Позже ›</button></div>
 <div class="mast181"><span>ФУТБОЛЬНЫЙ ЕЖЕНЕДЕЛЬНИК</span><div>TRIUMPH <i>SPORT</i></div><b>МАТЧИ ЛИГИ　·　${p.count}　 /　 ${nationName(p.country)}</b></div>
 ${clip(0,big,'В этом выпуске пока нет завершённых матчей лиги или дебютов клубов.')}
 ${clip(1,national)}
 ${clip(2,p.upsets.map((x,i)=>match(x,'shock'+i)).join(''),'Побед над более сильным соперником на этой неделе пока нет.')}
 <div class="columns181">
 ${clip(3,t&&`<div class="cut181"><div><h3>${esc(t.name)}</h3><b class="cash181">${priceT(t.price)}</b><p>${link(t.from)} → ${link(t.to)}</p></div>${t.face?photo(t,'deal'):''}</div>`,'Закрытых сделок между клубами пока нет.')}
 ${clip(4,p.departures.map((d,i)=>`<div class="cut181"><div><h3>${link(d.club)} меняет тренера</h3><p>Клуб досрочно расстался с главным тренером уровня ${d.level}.</p></div>${photo(d,'coach'+i)}</div>`).join(''),'Досрочных увольнений главных тренеров не зарегистрировано.')}
 </div>
 ${clip(5,prospects.length?`${p.watch.length?'<h4>На радаре · игроки до 21 года</h4>':''}<div class="prospects181">${prospects.map((x,i)=>`<div>${photo(x,'talent'+i)}${link(x.club)}<p>${ageText(x.age)} · ${x.goals?'Голы в матче — '+x.goals:x.total?'Рейтинг '+x.total:'Из академии в основу'}</p></div>`).join('')}</div>`:'','Ждём первых голов игроков до 21 года включительно или подписаний из стартового выпуска академии.')}
 ${clip(6,m&&`<div class="cut181"><div><h3>${nick305(m.owner)} · ${link(m)}</h3><p>Тур ${g.round} · ${nationName(m.country)}. Победа над ${title(g.sides[1-g.win])} со счётом ${g.score[g.win]}:${g.score[1-g.win]}.</p><p class="quiet181">Выбор редакции по разнице мячей в последнем туре с победами менеджеров. При равенстве учитываем забитые мячи, дивизион и силу соперника.</p></div>${photo(m,'boss')}</div>`,'Пока нет побед команд менеджеров.')}
 ${clip(7,p.bans.map(({crew,ban,country},i)=>{
 const ref=ref31(crew,crew.index,0)
 return `<div class="cut181"><div><h3>${esc(ref.name)} отстранён</h3><p>${nationName(country)} · ${division(crew.tier)}. Комитет зафиксировал серьёзную неисправленную ошибку. Пропуск матчей — ${ban}.</p></div>${photo({...ref,face:ref.seed},'ref'+i,true)}</div>`
 }).join(''),'Новых отстранений за существенные ошибки нет.')}
 ${clip(8,p.scoring&&`<h4>Самый результативный матч · голов — ${p.scoring.goals}</h4>${match(p.scoring,'goals')}${p.defeat?'<h4>Самое крупное поражение · '+title(p.defeat.sides[1-p.defeat.win])+' · −'+p.defeat.margin+'</h4>'+(p.defeat.finish===p.scoring.finish&&p.defeat.sides[0].title===p.scoring.sides[0].title?'<p>Самый результативный матч недели принёс и самое крупное поражение.</p>':match(p.defeat,'loss')):''}`,'Для сравнения нужны завершённые встречи.')}
 </article>`
}
