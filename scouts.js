const {randomFor}=require('./public/progression')
const cost=500000,foreignCost=700000
const {randomInt}=require('node:crypto')
// 400,000 equally likely tickets. Split the remaining 15,940 equally across levels 1–4.
const tickets=[123985,103985,83985,83985,2000,400,1200,200,120,80,40,20]
const otherMax=[0,1,2,2,2,3,4,5,5,5,5,5]
function youthLevel(ticket){
 for(let i=0;i<tickets.length;i++){
  if(ticket<tickets[i])return i+1
  ticket-=tickets[i]
 }
 throw new RangeError('Invalid youth ticket')
}
function youthPair(){
 const pair=[]
 for(let i=0;i<2;i++){
  const level=youthLevel(randomInt(400000))
  const skills=Array.from({length:7},()=>randomInt(otherMax[level-1]+1))
  let main=randomInt(7)
  skills[main]=level
  if(i&&skills.every((v,k)=>v===pair[0].skills[k])){
   const next=(main+1+randomInt(6))%7
   skills[main]=skills[next]
   skills[next]=level
   main=next
  }
  const best=Math.max(...skills.slice(0,5))
  const roles=[0,1,2,3,4].filter(k=>skills[k]===best)
  pair.push({skills,role:main<5?main:roles[randomInt(roles.length)],total:skills.reduce((a,b)=>a+b,0)})
 }
 return pair
}
function reportSkills(db,m){
 if(m.cost!==cost)return
 if(!m.skillPair){
  db.prepare('UPDATE scouting SET skillPair=? WHERE id=? AND skillPair IS NULL').run(JSON.stringify(youthPair()),m.id)
  m.skillPair=db.prepare('SELECT skillPair FROM scouting WHERE id=?').get(m.id).skillPair
 }
 return JSON.parse(m.skillPair)
}
function setup(db){
 if(!db.prepare('PRAGMA table_info(scouting)').all().some(c=>c.name==='skillPair'))db.exec('ALTER TABLE scouting ADD COLUMN skillPair TEXT')
 if(!db.prepare("PRAGMA table_info(scouting)").all().some(c=>c.name==="singlePerson"))db.exec("ALTER TABLE scouting ADD COLUMN singlePerson TEXT")
 db.exec(`CREATE TABLE IF NOT EXISTS scoutJobs(id INTEGER PRIMARY KEY,owner TEXT,scout INTEGER,country TEXT,region TEXT,person TEXT,next INTEGER);
 CREATE UNIQUE INDEX IF NOT EXISTS activeScout ON scoutJobs(owner,scout) WHERE next IS NOT NULL;
 CREATE INDEX IF NOT EXISTS scoutDue ON scoutJobs(next)`)
 if(!db.prepare("PRAGMA table_info(scoutJobs)").all().some(c=>c.name==="fee"))db.exec(`ALTER TABLE scoutJobs ADD COLUMN fee INTEGER NOT NULL DEFAULT ${cost}`)
 db.prepare("UPDATE scoutJobs SET fee=? WHERE next IS NOT NULL AND fee=800000").run(foreignCost)
 if(!db.prepare('PRAGMA table_info(scouting)').all().some(c=>c.name==='agent'))db.exec('ALTER TABLE scouting ADD COLUMN agent TEXT')
}
function options(user,country,slot,version,exclude=[]){
 const [first,last]=require('./people').pools.get(country)||require('./people').pools.get('GB')
 let seed=17
 for(const c of [user,country,slot,version].join('|'))seed=Math.imul(seed,31)+c.charCodeAt(0)
 const rand=randomFor(seed),pick=a=>a[rand(a.length)]
 const given=new Set(exclude.map(p=>p.name.split(' ')[0]))
 const family=new Set(exclude.map(p=>p.name.split(' ').at(-1)))
 const faces=new Set(exclude.map(p=>p.id))
 function fresh(pool,used){
  const value=pick(pool.filter(n=>!used.has(n)))
  used.add(value)
  return value
 }
 return Array.from({length:2},()=>{
  let id=10000+rand(900000)
  while(faces.has(id))id++
  faces.add(id)
  return {id,name:fresh(first,given)+' '+fresh(last,family)}
 })
}
function youthNames(mission){
 const [first,last]=require('./people').pools.get(mission.country)
 const rand=randomFor(Math.imul(mission.id,104729))
 const pick=pool=>pool[rand(pool.length)]
 const a=pick(first),b=pick(last)
 return [a+' '+b,pick(first.filter(n=>n!==a))+' '+pick(last.filter(n=>n!==b))]
}
function trip(db,user,slot,country,region,at,name,fee){
 return db.prepare('INSERT INTO scouting(owner,scout,country,region,started,cost,agent) VALUES(?,?,?,?,?,?,?)').run(user,slot,country,region,at,fee,name)
}
function settle(db,user,now,week){
 const active=db.prepare('SELECT * FROM scoutJobs WHERE owner=? AND next IS NOT NULL').all(user)
 for(const j of active){
  j.person=JSON.parse(j.person)
  if(j.next>now)continue
  db.exec('SAVEPOINT scoutWeek')
  try{
   while(j.next<=now){
    trip(db,user,j.scout,j.country,j.region,j.next,j.person.name,j.fee)
    j.next+=week
   }
   db.prepare('UPDATE scoutJobs SET next=? WHERE id=?').run(j.next,j.id)
   db.exec('RELEASE scoutWeek')
  }catch(e){db.exec('ROLLBACK TO scoutWeek; RELEASE scoutWeek');throw e}
 }
 return active
}
const youthOdds=tickets.map((n,i)=>[n/4000,otherMax[i]])
module.exports={youthOdds,youthLevel,youthPair,reportSkills,youthNames,cost,foreignCost,setup,options,trip,settle}
