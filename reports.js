// A public final whistle snapshot contains no private ratings or player skills.
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS finalReports(fixture TEXT PRIMARY KEY, summary TEXT NOT NULL)')
}
function save(db,fixture,crew,view,attendance){
 const {score,log,stats,attempts,possession}=view
 const timeline=Array.from({length:log.at(-1).minute+1},(_,minute)=>{
  const start=view.sides.map(s=>({...s,coachOff:false,lineup:s.lineup.slice(),dismissed:[],bookings:{},entered:{}}))
  for(const e of [...log].reverse())if(e.type==='sub'||e.type==='injury')start[e.side].lineup[e.i]=e.out
  return require('./public/engine').atMinute(start,log,minute).stats.map(s=>s.z.map(n=>+n.toFixed(2)))
 })
 const sides=view.sides.map(s=>{
  const {lineup,moves,bookings,dismissed,formation}=s
  const players=Object.fromEntries(Object.entries(s.players).map(([key,p])=>{
   const {id,name,num,face,role,specialty,age,bot}=p
   return [key,{id,name,num,face,role,specialty,age,bot}]
  }))
  return {coachTemper:s.coachTemper,bot:s.bot,zones:s.zones,lineup,moves,bookings,dismissed,formation,players}
 })
 db.prepare('INSERT OR IGNORE INTO finalReports VALUES(?,?)').run(fixture,JSON.stringify({crew,attendance,view:{timeline,score,log,stats,attempts,possession,sides}}))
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
  coachTemper:s.coachTemper,homeColor:s.homeColor,awayColor:s.awayColor,formation:s.formation,zones:s.zones,lineup:s.lineup,moves:s.moves,bot:s.bot,tactic:s.tactic,
  frames:frames.map(f=>f[i]),
  players:Object.fromEntries(Object.values(s.players).map(({id,num,age,name,face,role,specialty,bot})=>[id,{id,num,age,name,face,role,specialty,bot}]))
 }))}
}
module.exports.broadcast=broadcast
