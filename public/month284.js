let list284=false,selectedMonth284=null,calendarOwner284=''
function switch284(){
 return `<button class="mode284" onclick="list284=!list284;render()">${list284?'▦ '+tr('calendar26'):'☰ '+['Список','List','Liste','Lista','Liste','Lista'][lang]}</button>`
}
function gridDate284(at,zone){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(at)
 const get=k=>Number(parts.find(p=>p.type===k).value)
 return {month:get('year')*12+get('month')-1,day:get('day')}
}
function venue284(club,name,own){
 return (own?data.club.stadium:club?.stadium)||name+' Arena'
}
function crest284(club,name){
 if(club)return badge(club===data.club?0:1,{...club,title:club.title||name})
 const seed=Array.from(name||'?').reduce((v,c)=>(v*31+c.codePointAt(0))>>>0,0)
 return badge(1,{title:name||'?',shield:1+seed%5,letter:0})
}
function cell284(c,day,zone,next){
 const {host,rival,watch,ready,home,away,g,mark,title,id,score,penalties,action,live}=c
 const name=host?away:home
 const venue=ready&&!g.open?venue284(rival,home,host):''
 const value=score?score.join(' : '):live?'LIVE':time34(g.at,zone)
 const crest=crest284(rival,name)
 const label=g.round?t(12):g.cup?t(13):title
 const side=host?['Дом','Home','Domicile','Casa','Heim','Casa']:['Выезд','Away','Extérieur','Fuera','Auswärts','Fora']
 return `<div class="date284 game284 ${g.cup?'cup284':g.round?'league284':'friendly284'} ${next?'mine284':''}">
 <div class="time284"><b>${day}</b>${watch}<strong>${value}</strong></div>
 <div class="info284" ${id?`data-match="${id}" role="link" tabindex="0" onkeydown="if(event.key==='Enter')this.click()"`:''} title="${esc(title)}">
 ${g.open?'':ready?crest:'<b>?</b>'}
 <strong>${esc(g.open?title:ready?name:tr('waiting'))}</strong>
 <div class="kind284">${mark} ${esc(label)}${ready&&!g.open?' · '+(host?'⌂ ':'➤ ')+side[lang]:''}</div>
 ${penalties?'<small>пен. '+penalties.join(' : ')+'</small>':''}
 <small>${esc(venue)}</small></div>
 ${action?`<div class="tools284">${action}</div>`:''}</div>`
}
function month284(cards,s){
 const now=data.marketplace.now
 const key=data.user+'-'+s.number
 if(calendarOwner284!==key){selectedMonth284=null;calendarOwner284=key}
 const dates=cards.map(({g})=>gridDate284(g.at,s.zone))
 const today=gridDate284(now,s.zone)
 const min=Math.min(today.month,...dates.map(d=>d.month)),max=Math.max(today.month,...dates.map(d=>d.month))
 const m=selectedMonth284=Math.min(max,Math.max(min,selectedMonth284??today.month))
 const start=new Date(Date.UTC(Math.floor(m/12),m%12,1))
 const first=(start.getUTCDay()+6)%7
 const count=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()
 const name=start.toLocaleDateString(locale(),{timeZone:'UTC',month:'long',year:'numeric'})
 const next=cards.find(c=>c.g.at>now&&c.ready&&!c.g.open&&!c.g.invite&&!c.g.demo)
 const days=Array.from({length:Math.ceil((first+count)/7)*7},(_,i)=>{
  const day=i-first+1
  if(day<1||day>count)return '<div class="empty284 muted284"></div>'
  const events=cards.filter((c,j)=>dates[j].month===m&&dates[j].day===day)
  const current=today.month===m&&today.day===day
  return `<div class="${events.length?'slot284':'empty284 date284'} ${current?'today284':''}">${events.length?events.map(c=>cell284(c,day,s.zone,c===next)).join(''):day}</div>`
 }).join('')
 const week=Array.from({length:7},(_,i)=>'<div class="weekday284">'+new Date(Date.UTC(2024,0,i+1)).toLocaleDateString(locale(),{weekday:'short',timeZone:'UTC'})+'</div>').join('')
 return `<article class="month284"><h2>${icon(15)}${t(15)} ${switch284()}</h2>
 <div class="nav284"><button aria-label="←" onclick="selectedMonth284--;render()" ${m===min?'disabled':''}>‹</button><b>${name}</b><button aria-label="→" onclick="selectedMonth284++;render()" ${m===max?'disabled':''}>›</button></div>
 <div class="grid284">${week}${days}</div><div class="legend284">🥇 ${t(12)}　🏆 ${t(13)}　🤝 ${tr('friendly26')}</div></article>`
}
function leagueGrid284(){
 const cal=leagueSchedule170(),r=Math.min(cal.rounds.length,(leaguePage34??currentRound26(cal))+1)
 const date=cal.rounds[r-1],past=r<=currentRound26(cal),foreign=!!viewedLeague119||visitingLeague170()
 const future=date.at>data.marketplace.now
 const seat=id=>visitingLeague170()?visitorSeat170(id):viewedLeague119?groupSeat120(id):id===0?data.club:seat48(id)
 const name=id=>visitingLeague170()?visitorTeam170(id):team127(id,!!viewedLeague119)
 const team=id=>`<div>${crest284(seat(id),name(id))}<strong>${esc(name(id))}</strong></div>`
 const tiles=leagueSeason120().rounds[r-1].map(({home,away,a,b},i)=>{
  const mine=!foreign&&(home===0||away===0)
  const key=date.fixture+'-'+i,id=(!viewedLeague119||visitingLeague170())&&cal.matchIds?.[key]
  const orders=mine&&future?planButton(false,true,date.fixture):''
  const watch=foreign||past?'':watch34(date,home,away,i)
  const venue=venue284(seat(home),name(home),mine&&home===0)
  return `<div class="game284 league284 tie284 ${mine?'mine284':''}">
  <div class="time284"><span>🥇 ${t(33)} ${r}</span><strong>${time34(date.at,cal.zone)}</strong></div>
  <div class="info284" ${id?`data-match="${id}" role="link" tabindex="0" onkeydown="if(event.key==='Enter')this.click()"`:''}>
  <div class="teams284">${team(home)}<b>${past?a+' : '+b:future?'–':'LIVE'}</b>${team(away)}</div>
  <small>${esc(venue)}</small></div><div class="tools284">${watch}${orders}</div></div>`
 }).join('')
 const options=cal.rounds.map((d,i)=>`<option value="${i}" ${i===r-1?'selected':''}>${t(33)} ${i+1}</option>`).join('')
 return `<article class="month284"><h2>${icon(15)}${tr('calendar26')}${foreign||past?'':allTV48(r)}</h2>
 <div class="nav284"><button onclick="leaguePage34=${r-2};render()" ${r===1?'disabled':''}>‹</button>
 <select aria-label="${t(33)}" onchange="leaguePage34=Number(this.value);render()">${options}</select>
 <button onclick="leaguePage34=${r};render()" ${r===cal.rounds.length?'disabled':''}>›</button>
 <b>${date26(date.at,cal.zone)}</b></div><div class="games284">${tiles}</div></article>`
}
