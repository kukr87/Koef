const {staffTerm109,price109,release109}=require('./public/contracts')
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS staffDeals(id INTEGER PRIMARY KEY,owner TEXT,job INTEGER,level INTEGER,leader INTEGER,temper INTEGER,starts INTEGER,ends INTEGER);
 CREATE INDEX IF NOT EXISTS staffActive ON staffDeals(owner,ends);`)
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='person'))db.exec('ALTER TABLE staffDeals ADD COLUMN person TEXT')
 const now=require('./gameClock').now()
 for(const {owner,members,levels} of db.prepare('SELECT owner,members,levels FROM staff LEFT JOIN grades USING(owner)').all()){
  for(const job of JSON.parse(members)){
   db.prepare('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT ?,?,?,1,?,? WHERE NOT EXISTS(SELECT 1 FROM staffDeals WHERE owner=? AND job=?)').run(owner,job,JSON.parse(levels||'[]')[job]||1,now,now+staffTerm109,owner,job)
  }
 }
}
function candidates(user,job,country,original){
 const {randomFor}=require('./public/progression')
 const pools=require('./people').pools
 const [first,last]=pools.get(country)||pools.get('GB')
 const seed=Array.from(user).reduce((n,ch)=>Math.imul(n,31)+ch.codePointAt(0)|0,job+31)
 const rand=randomFor(seed)
 function make(){
  const id=100000+rand(900000000)
  return {id,name:first[rand(first.length)]+' '+last[rand(last.length)],look:[rand(7),rand(6),rand(7),rand(4),rand(3),1,rand(4),rand(3),rand(2),rand(3),rand(5)]}
 }
 const a=original||make(),b=make()
 if(a.name===b.name)b.name=first[(first.indexOf(b.name.split(' ')[0])+1)%first.length]+' '+b.name.split(' ').pop()
 if(a.look[2]===b.look[2])b.look[2]=(b.look[2]+1)%7
 if([0,1,3,4].includes(job)){
  const names=({RU:'Anna Elena Alina Daria Irina Marina Kira Olga',UA:'Olena Sofia Daria Kateryna Oksana Yana',BY:'Alina Hanna Vera Maryna Yana',ES:'Lucia Alba Sofia Carmen Elena Marta',FR:'Camille Lea Clara Manon Elise Ines',DE:'Lena Marie Greta Ida Hannah Emma',IT:'Giulia Alice Sara Sofia Emma Chiara',BR:'Ana Julia Beatriz Luiza Clara Lara',JP:'Yui Hana Aoi Mei Yuna Sakura',CN:'Li Mei Lin Xin Yan Jia'})[country]||'Emma Olivia Mia Sofia Maya Anna Eva Nora Lara Sara Amelia Ella'
  const pool=names.split(' ')
  let family=b.name.split(' ').slice(1).join(' ')
  if(['RU','BY','UA'].includes(country))family=family.replace(/(ov|ev|in)$/i,'$1a').replace(/skiy$/i,'skaya')
  b.name=pool[rand(pool.length)]+' '+family
  b.look=[b.look[0],rand(6),[5,6,10,4][rand(4)],rand(4),rand(2),1,rand(2),0,0,[0,1,3,5][rand(4)],rand(5),'female']
 }
 return [a,b]
}
function active(db,user,at){
 return db.prepare('SELECT * FROM staffDeals WHERE owner=? AND starts<=? AND ends>? ORDER BY id').all(user,at,at)
}
function levels(deals){
 return Array.from({length:5},(_,job)=>deals.find(c=>c.job===job)?.level||0)
}
function change(db,user,req,now,available,deals,options){
 const {job,mode,level,leader=1,years,candidate=0}=req
 const invalid={error:1}
 if(!Number.isInteger(job)||job<0||job>5||!['sign','release'].includes(mode))return invalid
 const current=deals.find(c=>c.job===job)
 if(mode==='sign'){
  if(![0,1].includes(candidate))return invalid
  if(current||job!==5&&deals.filter(c=>c.job!==5).length>=3)return invalid
  if(!Number.isInteger(level)||level<1||level>5||!Number.isInteger(leader)||leader<1||leader>(job===5?10:1))return invalid
 }else if(!current||current.id!==req.deal||current.ends!==req.ends)return invalid
 if(mode!=='release'&&![1,2,3].includes(years))return invalid
 const cost=mode==='release'?release109(current,now):price109(job,level,leader)*years
 if(cost>available)return {error:6}
 db.exec('SAVEPOINT hiring')
 try{
  if(!current){
   const person=req.candidate===undefined?null:JSON.stringify(options[candidate])
   db.prepare('INSERT INTO staffDeals(owner,job,level,leader,temper,starts,ends,person) VALUES(?,?,?,?,?,?,?,?)').run(user,job,level,leader,job===5?require('node:crypto').randomInt(6):null,now,now+staffTerm109*years,person)
  }
  else db.prepare('UPDATE staffDeals SET ends=? WHERE id=?').run(now,current.id)
  db.prepare("INSERT INTO ledger VALUES(?,'staff',?,?) ON CONFLICT(owner,kind,at) DO UPDATE SET amount=amount+excluded.amount").run(user,now,-cost)
  db.exec('RELEASE hiring')
 }catch(e){db.exec('ROLLBACK TO hiring; RELEASE hiring');throw e}
}
module.exports={setup,active,levels,change,candidates}
