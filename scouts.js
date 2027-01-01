const {randomFor}=require('./public/progression')
const cost=500000
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS scoutJobs(id INTEGER PRIMARY KEY,owner TEXT,scout INTEGER,country TEXT,region TEXT,person TEXT,next INTEGER);
 CREATE UNIQUE INDEX IF NOT EXISTS activeScout ON scoutJobs(owner,scout) WHERE next IS NOT NULL;
 CREATE INDEX IF NOT EXISTS scoutDue ON scoutJobs(next)`)
 if(!db.prepare('PRAGMA table_info(scouting)').all().some(c=>c.name==='agent'))db.exec('ALTER TABLE scouting ADD COLUMN agent TEXT')
}
function options(user,country,slot,version){
 const [first,last]=require('./people').pools.get(country)||require('./people').pools.get('GB')
 let seed=17
 for(const c of [user,country,slot,version].join('|'))seed=Math.imul(seed,31)+c.charCodeAt(0)
 const rand=randomFor(seed),pick=a=>a[rand(a.length)]
 const make=()=>({id:10000+rand(900000),name:pick(first)+' '+pick(last)})
 const a=make(),b=make()
 if(a.name===b.name)b.name=first.find(n=>!a.name.startsWith(n+' '))+' '+pick(last)
 return [a,b]
}
function trip(db,user,slot,country,region,at,name){
 db.prepare('INSERT INTO scouting(owner,scout,country,region,started,cost,agent) VALUES(?,?,?,?,?,?,?)').run(user,slot,country,region,at,cost,name)
}
function settle(db,user,now,week){
 const active=db.prepare('SELECT * FROM scoutJobs WHERE owner=? AND next IS NOT NULL').all(user)
 for(const j of active){
  j.person=JSON.parse(j.person)
  if(j.next>now)continue
  db.exec('SAVEPOINT scoutWeek')
  try{
   while(j.next<=now){
    trip(db,user,j.scout,j.country,j.region,j.next,j.person.name)
    j.next+=week
   }
   db.prepare('UPDATE scoutJobs SET next=? WHERE id=?').run(j.next,j.id)
   db.exec('RELEASE scoutWeek')
  }catch(e){db.exec('ROLLBACK TO scoutWeek; RELEASE scoutWeek');throw e}
 }
 return active
}
module.exports={cost,setup,options,trip,settle}
