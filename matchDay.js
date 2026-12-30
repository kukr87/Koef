const {teams,leagueData}=require('./public/competition')
const fixtures=require('./fixtures'),engine=require('./public/engine')
const {tier}=require('./pyramid')
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS interviews235(game TEXT,owner TEXT,message TEXT,PRIMARY KEY(game,owner))')
}
function news(db,cal,code,group,now){
 const rows={},items=[]
 for(const {owner,state,title} of db.prepare(`SELECT l.owner,state,title FROM leagueSeats l LEFT JOIN coaching USING(owner)
 LEFT JOIN clubPeople USING(owner) WHERE country=? AND slot BETWEEN ? AND ?`).all(code,16*group,16*group+15)){
  const s=JSON.parse(state||'{}'),injured=new Set(),label=title||owner
  const values=rows[owner]=[new Set(s.bans?.league||[]).size,0,0,0]
  for(const [key,g] of Object.entries(s.appearances||{})){
   if(g.at>now)continue
   let injuries=g.injuries
   if(!injuries&&g.at>=Math.min(cal.start,now-90*86400000)&&g.changes?.length){
    const report=db.prepare("SELECT json_extract(summary,'$.view.log') log,json_extract(summary,'$.view.sides[0].players') players FROM finalReports WHERE fixture=?").get(JSON.stringify([owner,key]))
    if(report){
     const players=JSON.parse(report.players)
     injuries=JSON.parse(report.log).filter(e=>e.type==='injury'&&e.side===0).map(e=>({id:e.out,name:players[e.out]?.name,until:g.at+e.recoveryHours*3600000}))
    }
   }
   for(const p of injuries||[]){
    if(p.until>now)injured.add(p.id)
    if(g.at>=cal.start)items.push({at:g.at,text:label+' · Травма — '+p.name,type:1})
   }
   if(key.startsWith(cal.number+'-cup')&&g.score?.[0]<g.score?.[1]){
    const stage=+key.split('cup')[1]
    items.push({at:g.at,text:label+' · Выбыл из кубка · '+(stage===1?'Финал':'1/'+stage),type:4})
   }
  }
  values[1]=injured.size
  for(const t of db.prepare('SELECT leader,ends,playerName,price FROM auctions WHERE closed=1 AND ends BETWEEN ? AND ? AND (leader=? OR seller=?)').all(cal.start,now,owner,owner)){
   const buy=t.leader===owner
   values[buy?2:3]++
   items.push({at:t.ends,type:buy?2:3,text:label+(buy?' · Покупка — ':' · Продажа — ')+t.playerName+' · '+t.price.toLocaleString('ru')})
  }
 }
 return {code,group,rows,items:items.sort((a,b)=>b.at-a.at).slice(0,15)}
}
function venueInfo(db,owner,now,fans){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='arenaDecor'").get())return
 if(!owner||!db.prepare("SELECT 1 FROM offices WHERE owner=?").get(owner))return
 const {levels,capacity,sectorSeats}=require('./stadiumPlan')(db.prepare('SELECT * FROM builds WHERE owner=? AND started<=? ORDER BY started').all(owner,now))
 const roof=db.prepare("SELECT kind FROM ledger WHERE owner=? AND kind IN ('roof','demolition') AND at<=? ORDER BY at DESC LIMIT 1").get(owner,now)?.kind==='roof'
 const info=db.prepare("SELECT stadium,title,json_extract(state,'$.fans') fans FROM offices LEFT JOIN clubs USING(owner) LEFT JOIN clubPeople USING(owner) LEFT JOIN coaching USING(owner) WHERE owner=?").get(owner)
 const decor=JSON.parse(db.prepare('SELECT config FROM arenaDecor JOIN identity USING(owner) WHERE owner=? AND premiumUntil>?').get(owner,now)?.config||'null')
 return {levels,capacity,sectorSeats,roof,decor,title:info?.title||'Northbridge FC',stadium:info?.stadium||(info?.title||'Northbridge FC')+' Arena',crowd:Math.min(capacity,Math.round((fans??info?.fans??300)*2.5+capacity*.25)),color:fixtures.homeColor(db,owner,now)}
}
function resolveOwners(db,ref){
 if(ref.kind==='friendly')return [ref.home,ref.away]
 const seat=db.prepare('SELECT country,slot FROM leagueSeats WHERE owner=?').get(ref.manager)
 return [ref.home,ref.away].map(name=>{
  const i=teams.indexOf(name)
  if(i===0)return ref.manager
  if(!seat||i<0)return null
  const slot=seat.slot-seat.slot%16+(i===seat.slot%16?0:i)
  return db.prepare('SELECT owner FROM leagueSeats WHERE country=? AND slot=?').get(seat.country,slot)?.owner||null
 })
}
function preview(db,ref,user,now,message){
 if(!ref||ref.result||!ref.home||!ref.away||!(ref.kickoff>now)||!['league','cup','friendly'].includes(ref.kind))return
 const owners=resolveOwners(db,ref)
 const key=JSON.stringify([ref.kind,ref.season,ref.stage,ref.kind==='friendly'?ref.kickoff:null,...owners.map((o,i)=>o||'bot:'+[ref.home,ref.away][i])])
 if(message!==undefined){
  if(!owners.includes(user)||typeof message!=='string'||!message.trim()||message.length>180)return
  db.prepare('INSERT OR REPLACE INTO interviews235 VALUES(?,?,?)').run(key,user,message.trim())
 }
 return owners.map((owner,i)=>{
  const name=[ref.home,ref.away][i]
  if(!owner)return {title:name,bot:true}
  const x=db.prepare(`SELECT title,staff,appearance,joined,l.slot,l.country,design,shield,letter,state FROM offices o
    LEFT JOIN leagueSeats l USING(owner) LEFT JOIN clubPeople USING(owner) LEFT JOIN clubs USING(owner)
    LEFT JOIN crests USING(owner) LEFT JOIN identity USING(owner) LEFT JOIN coaching USING(owner) WHERE o.owner=?`).get(owner)
  if(!x)return {title:name,bot:true}
  const state=JSON.parse(x.state||'{}')
  const c=require('./contracts').active(db,owner,now).find(d=>d.job===5)
  const roster=require('./auction').readTeam(db,owner,now)
  const cal=fixtures.calendar(db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff,now,fixtures.zoneOf(db,owner))
  const seat=require('./pyramid').seat(db,owner)
  require('./pyramid').attach(db,seat,cal,now)
  const place=seat?leagueData(8,cal,{}).table.findIndex(t=>t.id===0)+1:null
  const team=engine.rival(0)
  const starters=[...roster.values()].sort((a,b)=>b.total-a.total)
  for(const id of team.lineup){
   const j=starters.findIndex(p=>p.role===team.players[id].role)
   if(starters.length)team.players[id]={...starters.splice(Math.max(0,j),1)[0],id}
  }
  return {owner,title:x.title||'Northbridge FC',look:require('./managerLook')(db,owner,x.appearance),joined:x.joined,place,tier:tier(x.slot||0),group:(x.slot||0)>>4,
   shield:x.shield,letter:x.letter,design:JSON.parse(x.design||'null'),rating:Math.round(engine.rate(team).total),
   coach:JSON.parse(c?.person||'null')||JSON.parse(x.staff||'[]')[0],level:c?.level||1,leader:c?.leader||1,temper:c?.temper??engine.coachTemper(owner),
   message:db.prepare('SELECT message FROM interviews235 WHERE game=? AND owner=?').get(key,owner)?.message}
 })
}
module.exports={resolveOwners,setup,news,venueInfo,preview}
