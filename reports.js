// A public final whistle snapshot contains no private ratings or player skills.
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS finalReports(fixture TEXT PRIMARY KEY, summary TEXT NOT NULL)')
}
function save(db,fixture,crew,view,attendance){
 const {score,log,stats,attempts,possession}=view
 const starFrames=[]
 const timeline=Array.from({length:log.at(-1).minute+1},(_,minute)=>{
  const start=view.sides.map(s=>({...s,coachOff:false,lineup:s.lineup.slice(),dismissed:[],bookings:{},entered:{}}))
  for(const e of [...log].reverse())if(e.type==='sub'||e.type==='injury')start[e.side].lineup[e.i]=e.out
  const frame=require('./public/engine').atMinute(start,log,minute)
  starFrames.push(frame.stats.map(s=>s.stars.map(n=>+n.toFixed(2))))
  return frame.stats.map(s=>s.z.map(n=>+n.toFixed(2)))
 })
 const sides=view.sides.map(s=>{
  const {lineup,moves,bookings,dismissed,formation}=s
  const players=Object.fromEntries(Object.entries(s.players).map(([key,p])=>{
   const {id,name,num,face,role,specialty,age,bot,style255}=p
   return [key,{id,name,num,face,role,specialty,age,bot,style255}]
  }))
  return {weather:s.weather,temp:s.temp,tactic:s.tactic,captain:s.captain,coachTemper:s.coachTemper,bot:s.bot,zones:s.zones,lineup,moves,bookings,dismissed,formation,players}
 })
 db.prepare('INSERT OR IGNORE INTO finalReports VALUES(?,?)').run(fixture,JSON.stringify({crew,attendance,view:{timeline,starFrames,score,log,stats,attempts,possession,sides}}))
}
function read(db,id){
 const ref=db.prepare('SELECT * FROM matchRef WHERE id=?').get(id)
 if(!ref?.result)return
 let key=ref.fixture
 if(ref.manager){
  if(ref.home!=='Northbridge'&&ref.away!=='Northbridge')return
  key=JSON.stringify([ref.manager,ref.season+'-'+ref.kind+ref.stage])
 }else if(ref.kind!=='friendly')return
 const result=db.prepare('SELECT summary FROM finalReports WHERE fixture=?').get(key)
 if(result)return JSON.parse(result.summary)
}
module.exports={setup,save,read}

// Ship only public ratings and faces to the broadcast, including for substitutes.
function broadcast(live){
 const engine=require('./public/engine')
 const {sides,at,crew}=live
 const events=live.events||engine.simulate(sides,at,crew)
 const frames=Array.from({length:events.at(-1).minute+1},(_,m)=>{
  const view=engine.atMinute(sides,events,m)
  return view.sides.map(s=>{
   const {stars,z}=engine.rate(s,m)
   return [z,stars].map(values=>values.map(x=>+x.toFixed(4)))
  })
 })
 return {...live,events,sides:sides.map((s,i)=>({
   captain:s.captain,neutral:s.neutral||engine.venue(sides)[0]===1,awayKit:s.awayKit,coachTemper:s.coachTemper,homeColor:s.homeColor,awayColor:s.awayColor,formation:s.formation,zones:s.zones,lineup:s.lineup,moves:s.moves,bot:s.bot,tactic:s.tactic,
  keepAttacking:s.effort===2,frames:frames.map(f=>f[i]),
  players:Object.fromEntries(Object.values(s.players).map(({id,num,age,name,face,role,specialty,bot,style255,nationality,fitness,stamina,xp,total,skills})=>[id,{id,num,age,name,face,role,specialty,bot,style255,nationality,fitness,stamina,xp,total:skills?.reduce((s,v)=>s+v,0)??total}]))
 }))}
}
module.exports.broadcast=broadcast

const rankingCache=new WeakMap()
function rankings(db,user,cal,seat,now){
 const {currentRound26,teamStars107,cupEvents107}=require('./public/competition')
 const round=currentRound26(cal),stars={},cup={}
 if(!rankingCache.has(db)||rankingCache.get(db).restart!==cal.restart){
  rankingCache.set(db,Object.assign(new Map(),{restart:cal.restart}))
 }
 const cache=rankingCache.get(db)
 function cached(key,load){
  if(cache.size>2048)cache.clear()
  if(!cache.has(key))cache.set(key,load())
  return cache.get(key)
 }
 if(round&&seat&&seat.season===cal.number){
  const args=[seat.country,seat.slot>>4,cal.number,round]
  for(const {home} of db.prepare('SELECT home FROM leagueGames WHERE country=? AND division=? AND season=? AND round=? AND finish<=? AND snapshot IS NOT NULL').all(...args,now)){
   stars[home]=cached(JSON.stringify([...args,home]),()=>{
    const {sides,events}=JSON.parse(db.prepare('SELECT snapshot FROM leagueGames WHERE country=? AND division=? AND season=? AND round=? AND home=?').get(...args,home).snapshot)
    return teamStars107(require('./public/engine').atMinute(sides,events,events.at(-1).minute))
   })
  }
 }
 const read=db.prepare('SELECT summary FROM finalReports WHERE fixture=?')
 function summary(key){
  const fixture=JSON.stringify([user,cal.number+'-'+key])
  if(cache.has(fixture))return cache.get(fixture)
  const row=read.get(fixture)
  if(!row)return
  return cached(fixture,()=>{
   const {view}=JSON.parse(row.summary)
   if(key.startsWith('league'))return teamStars107(view)
   const sides=view.sides.map(s=>({...s,lineup:s.lineup.slice()}))
   for(const e of [...view.log].reverse())if(e.type==='sub'||e.type==='injury')sides[e.side].lineup[e.i]=e.out
   return cupEvents107(sides,view.log)
  })
 }
 for(const g of cal.tuesdays)if(g.cup&&g.at+7200000<=now)cup[g.cup]=summary('cup'+g.cup)
 const own=round&&cal.rounds[round-1].at+7200000<=now?summary('league'+round):null
 return {round,stars,own,cup}
}
module.exports.rankings=rankings
