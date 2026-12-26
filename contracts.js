const {staffTerm109,price109,release109}=require('./public/contracts')
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS staffDeals(id INTEGER PRIMARY KEY,owner TEXT,job INTEGER,level INTEGER,leader INTEGER,temper INTEGER,starts INTEGER,ends INTEGER);
 CREATE INDEX IF NOT EXISTS staffActive ON staffDeals(owner,ends);`)
 const now=Date.now()
 for(const {owner,members,levels} of db.prepare('SELECT owner,members,levels FROM staff LEFT JOIN grades USING(owner)').all()){
  for(const job of JSON.parse(members)){
   db.prepare('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT ?,?,?,1,?,? WHERE NOT EXISTS(SELECT 1 FROM staffDeals WHERE owner=? AND job=?)').run(owner,job,JSON.parse(levels||'[]')[job]||1,now,now+staffTerm109,owner,job)
  }
 }
}
function active(db,user,at){
 return db.prepare('SELECT * FROM staffDeals WHERE owner=? AND starts<=? AND ends>? ORDER BY id').all(user,at,at)
}
function levels(deals){
 return Array.from({length:5},(_,job)=>deals.find(c=>c.job===job)?.level||0)
}
function change(db,user,req,now,available,deals){
 const {job,mode,level,leader=1,years}=req
 const invalid={error:1}
 if(!Number.isInteger(job)||job<0||job>5||!['sign','renew','release'].includes(mode))return invalid
 const current=deals.find(c=>c.job===job)
 if(mode==='sign'){
  if(current||job!==5&&deals.filter(c=>c.job!==5).length>=3)return invalid
  if(!Number.isInteger(level)||level<1||level>5||!Number.isInteger(leader)||leader<1||leader>(job===5?10:1))return invalid
 }else if(!current||current.id!==req.deal||current.ends!==req.ends)return invalid
 if(mode!=='release'&&![1,2,3].includes(years))return invalid
 const cost=mode==='release'?release109(current,now):price109(job,current?.level??level,current?.leader??leader)*years
 if(cost>available)return {error:6}
 db.exec('SAVEPOINT hiring')
 try{
  if(!current)db.prepare('INSERT INTO staffDeals(owner,job,level,leader,temper,starts,ends) VALUES(?,?,?,?,?,?,?)').run(user,job,level,leader,job===5?require('node:crypto').randomInt(6):null,now,now+staffTerm109*years)
  else db.prepare('UPDATE staffDeals SET ends=? WHERE id=?').run(mode==='release'?now:current.ends+staffTerm109*years,current.id)
  db.prepare("INSERT INTO ledger VALUES(?,'staff',?,?) ON CONFLICT(owner,kind,at) DO UPDATE SET amount=amount+excluded.amount").run(user,now,-cost)
  db.exec('RELEASE hiring')
 }catch(e){db.exec('ROLLBACK TO hiring; RELEASE hiring');throw e}
}
module.exports={setup,active,levels,change}
