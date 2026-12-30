const {pairings48,teams}=require('./public/competition')
const fixtures=require('./fixtures')
const {rate}=require('./public/engine')
const {staffTerm109}=require('./public/contracts')
const week=604800000
function setup(db){
 db.exec('CREATE INDEX IF NOT EXISTS paperFinish ON leagueGames(finish); CREATE INDEX IF NOT EXISTS paperSign ON academyLetters(signed)')
}
function issue(db,country,now,offset){
 const monday=new Date(now)
 monday.setUTCHours(0,0,0,0)
 const start=+monday-((monday.getUTCDay()+6)%7)*86400000-offset*week
 const end=Math.min(start+week,now+1)
 const all=(sql,...args)=>db.prepare(sql).all(...args)
 const people=new Map(),slots=new Map()
 for(const c of all(`SELECT o.owner,o.country,p.title,c.appearance,s.slot,s.season FROM offices o
 JOIN clubPeople p USING(owner) JOIN clubs c USING(owner) LEFT JOIN leagueSeats s USING(owner) WHERE o.guest=0`)){
  people.set(c.owner,{owner:c.owner,title:c.title||c.owner,country:c.country,look:require('./managerLook')(db,c.owner,c.appearance)})
  slots.set([c.country,c.season,c.slot].join(),c.owner)
 }
 const club=name=>people.get(name)||{title:name}
 const games=[],young=[]
 const upcoming=[]
 if(!offset){
  const kickoff=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get()?.kickoff
  const seen=new Set()
  if(kickoff)for(const r of all('SELECT * FROM leagueSeats ORDER BY slot,country')){
   const cal=fixtures.calendar(kickoff,now,fixtures.zoneOf(db,r.owner))
   const next=cal.rounds.find(g=>g.at>=now&&(cal.restart||cal.number!==8||g.round>=13))
   if(!next||cal.number!==r.season)continue
   const base=r.slot-r.slot%16,pair=pairings48(next.round-1).find(m=>m.home===r.slot%16||m.away===r.slot%16)
   const key=[r.country,base,pair.home,next.round].join()
   if(seen.has(key))continue
   seen.add(key)
   const sides=[pair.home,pair.away].map(n=>{
    const owner=slots.get([r.country,r.season,n+base].join())
    return owner?club(owner):{title:teams[n],country:r.country}
   })
   upcoming.push({country:r.country,tier:1+Math.floor(Math.log2(1+(r.slot>>4))),round:next.round,at:next.at,sides})
  }
  upcoming.sort((a,b)=>a.tier-b.tier||a.at-b.at)
 }
 for(const r of db.prepare('SELECT * FROM leagueGames WHERE finish>=? AND finish<? AND score IS NOT NULL AND snapshot IS NOT NULL ORDER BY finish DESC, country,division,home').iterate(start,end)){
  const {sides,events,clubs}=JSON.parse(r.snapshot)
  const pair=pairings48(r.round-1).find(p=>p.home===r.home)
  if(!pair||!sides||!events)continue
  const participants=[pair.home,pair.away].map((slot,i)=>{
   const owner=clubs?clubs[i]:slots.get([r.country,r.season,r.division*16+slot].join())
   return owner&&people.has(owner)?club(owner):{title:teams[slot],country:r.country}
  })
  const score=JSON.parse(r.score),win=score[0]===score[1]?null:score[0]>score[1]?0:1
  const strength=sides.map(t=>rate(t).total)
  const surprise=win===null?0:Math.round((strength[1-win]/Math.max(1,strength[win])-1)*100)
  const game={sides:participants,score,win,surprise,round:r.round,season:r.season,tier:1+Math.floor(Math.log2(r.division+1)),country:r.country,margin:Math.abs(score[0]-score[1]),goals:score[0]+score[1],finish:r.finish}
  games.push(game)
  for(const [side,t] of sides.entries()){
   const goals=new Map()
   for(const e of events)if(e.type==='shot'&&e.goal&&e.side===side)goals.set(e.id,(goals.get(e.id)||0)+1)
   for(const [id,count] of goals){
    const p=t.players[id]
    if(!p?.name||p.bot)continue
    const star={name:p.name,face:p.face||id,num:p.num,age:p.age,goals:count,club:participants[side]}
    if(!game.star||game.star.goals<count)game.star=star
    if(p.age<=21)young.push(star)
   }
  }
 }
 const sorted=[...games].sort((a,b)=>a.tier-b.tier||b.surprise-a.surprise||b.goals-a.goals)
 const victories=games.filter(g=>g.win!=null&&g.sides[g.win].owner)
 const upsets=sorted.filter(g=>g.surprise>0).slice(0,3)
 const latest=victories.reduce((n,g)=>Math.max(n,g.season*100+g.round),0)
 const best=victories.filter(g=>g.season*100+g.round===latest).sort((a,b)=>b.margin-a.margin||b.score[b.win]-a.score[a.win]||a.tier-b.tier||b.surprise-a.surprise)[0]
 const trade=all(`SELECT a.seller,a.leader,a.playerName name,a.price,json_extract(r.profile,'$.face') face FROM auctions a LEFT JOIN recruits r ON r.id=100000000+a.id WHERE closed=1 AND ends>=? AND ends<? ORDER BY price DESC,a.id LIMIT 1`,start,end)[0]
 if(trade){trade.from=club(trade.seller);trade.to=club(trade.leader)}
 const departures=all(`SELECT d.owner,d.level,json_extract(p.staff,'$[0].name') name,json_extract(p.staff,'$[0].look') look FROM staffDeals d JOIN clubPeople p USING(owner) WHERE job=5 AND ends>=? AND ends<? AND (ends-starts)%?<>0 ORDER BY level DESC,ends DESC LIMIT 3`,start,end,staffTerm109).map(d=>({...d,look:JSON.parse(d.look||'null'),club:club(d.owner)}))
 const bans=all(`SELECT DISTINCT country,tier,json_extract(report,'$.crew') crew,json_extract(report,'$.ban') ban,json_extract(report,'$.at') at FROM refereeGames WHERE json_extract(report,'$.ban')>0 AND json_extract(report,'$.at')>=? AND json_extract(report,'$.at')<? ORDER BY tier,at DESC LIMIT 3`,start,end).map(r=>({...r,crew:JSON.parse(r.crew)}))
 const academy=all(`SELECT l.owner,json_extract(r.profile,'$.name') name,json_extract(r.profile,'$.age') age,json_extract(r.profile,'$.face') face FROM academyLetters l JOIN recruits r ON r.id=l.chosen WHERE signed>=? AND signed<? ORDER BY signed DESC LIMIT 3`,start,end).map(p=>({...p,club:club(p.owner)}))
 const arrivals=all('SELECT owner FROM offices WHERE guest=0 AND joined>=? AND joined<? ORDER BY joined DESC LIMIT 5',start,end).map(r=>club(r.owner))
 const national=sorted.filter(g=>g.country===country)
 const local=national.find(g=>g!==sorted[0])
 const countryStats={games:national.length,goals:national.reduce((a,g)=>a+g.goals,0),draws:national.filter(g=>g.win===null).length}
 const newCount=all('SELECT count(*) n FROM offices WHERE guest=0 AND country=? AND joined>=? AND joined<?',country,start,end)[0].n
 const watch=[]
 if(!offset&&!young.length&&!academy.length){
  for(const seat of all('SELECT owner FROM leagueSeats ORDER BY slot,country LIMIT 12')){
   const roster=require('./auction').readTeam(db,seat.owner,now)
   const candidate=[...roster.values()].filter(p=>p.age<=21).sort((a,b)=>b.total-a.total)[0]
   if(candidate){
    const {name,face,num,age,total}=candidate
    watch.push({name,face,num,age,total,club:club(seat.owner)})
   }
   if(watch.length===3)break
  }
 }
 return {start,offset,country,countryStats,newCount,count:games.length,world:sorted[0],local,watch,preview:upcoming[0],localPreview:upcoming.find(g=>g.country===country&&g!==upcoming[0]),arrivals,upsets,best,trade,departures,bans,
 talents:young.sort((a,b)=>b.goals-a.goals||a.age-b.age).slice(0,3),academy,
 scoring:[...games].sort((a,b)=>b.goals-a.goals)[0],defeat:[...games].filter(g=>g.margin).sort((a,b)=>b.margin-a.margin)[0]}
}
module.exports={setup,issue}
