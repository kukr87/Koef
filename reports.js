// A public final whistle snapshot contains no private ratings or player skills.
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS finalReports(fixture TEXT PRIMARY KEY, summary TEXT NOT NULL)')
}
function save(db,fixture,crew,view,attendance){
 const {score,log,stats,attempts,possession}=view
 const sides=view.sides.map(s=>{
  const {lineup,moves,bookings,dismissed,formation}=s
  const players=Object.fromEntries(Object.entries(s.players).map(([key,p])=>{
   const {id,name,num,face,role,specialty}=p
   return [key,{id,name,num,face,role,specialty}]
  }))
  return {lineup,moves,bookings,dismissed,formation,players}
 })
 db.prepare('INSERT OR IGNORE INTO finalReports VALUES(?,?)').run(fixture,JSON.stringify({crew,attendance,view:{score,log,stats,attempts,possession,sides}}))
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
