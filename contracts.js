const {staffWeekly386,signingPrice380,weekly383,staffTerm109,price109,release109,coachLoss382,nextLoss382}=require('./public/contracts')
const week=staffTerm109/17
const permanentEnd=Number.MAX_SAFE_INTEGER
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS staffDeals(id INTEGER PRIMARY KEY,owner TEXT,job INTEGER,level INTEGER,leader INTEGER,temper INTEGER,starts INTEGER,ends INTEGER);
 CREATE INDEX IF NOT EXISTS staffActive ON staffDeals(owner,ends);`)
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='person'))db.exec('ALTER TABLE staffDeals ADD COLUMN person TEXT')
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='shortlist'))db.exec('ALTER TABLE staffDeals ADD COLUMN shortlist TEXT')
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='released')){
  db.exec('ALTER TABLE staffDeals ADD COLUMN released INTEGER NOT NULL DEFAULT 0')
  // Older dismissals shortened the original whole-season term.
  db.prepare('UPDATE staffDeals SET released=1 WHERE ends<=starts OR (ends-starts)%?<>0').run(staffTerm109)
 }
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='rates'))db.exec('ALTER TABLE staffDeals ADD COLUMN rates TEXT')
 db.exec('CREATE INDEX IF NOT EXISTS staffRenewal386 ON staffDeals(ends) WHERE job<>5 AND released=0')
 const now=require('./gameClock').now()
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='paid')){
  db.exec('SAVEPOINT paidMigration')
  try{
   db.exec('ALTER TABLE staffDeals ADD COLUMN paid INTEGER NOT NULL DEFAULT 0')
   const update=db.prepare('UPDATE staffDeals SET paid=?, ends=? WHERE id=?')
   for(const c of db.prepare('SELECT * FROM staffDeals WHERE released=0 AND ends>?').all(now)){
    const terms=Math.max(1,Math.round((c.ends-c.starts)/staffTerm109))
    update.run(price109(c.job,c.level,c.leader)*terms,c.job===5?permanentEnd:c.ends,c.id)
   }
   db.exec('RELEASE paidMigration')
  }catch(e){db.exec('ROLLBACK TO paidMigration; RELEASE paidMigration');throw e}
 }
 if(!db.prepare('PRAGMA table_info(staffDeals)').all().some(c=>c.name==='nextPay')){
  db.exec('SAVEPOINT weeklyPay')
  try{
   db.exec('ALTER TABLE staffDeals ADD COLUMN nextPay INTEGER')
   // Previously prepaid specialists owe nothing until renewal.
   db.prepare('UPDATE staffDeals SET nextPay=ends WHERE job<>5 AND released=0 AND ends>?').run(now)
   db.exec('RELEASE weeklyPay')
  }catch(e){db.exec('ROLLBACK TO weeklyPay; RELEASE weeklyPay');throw e}
 }
 db.exec('UPDATE staffDeals SET nextPay=NULL WHERE job=5 AND nextPay IS NOT NULL AND released=0')
 db.exec('CREATE INDEX IF NOT EXISTS staffPayroll ON staffDeals(nextPay) WHERE nextPay<ends')
 for(const {owner,members,levels} of db.prepare('SELECT owner,members,levels FROM staff LEFT JOIN grades USING(owner)').all()){
  for(const job of JSON.parse(members)){
   db.prepare('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT ?,?,?,1,?,? WHERE NOT EXISTS(SELECT 1 FROM staffDeals WHERE owner=? AND job=?)').run(owner,job,JSON.parse(levels||'[]')[job]||1,now,job===5?permanentEnd:now+staffTerm109,owner,job)
  }
 }
}
function hasCoach(db,user,at){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='staffDeals'").get())return true
 return !!db.prepare('SELECT 1 FROM staffDeals WHERE owner=? AND job=5 AND starts<=? AND ends>?').get(user,at,at)
}
function vacancy(db,user,job,country,original){
 const last=db.prepare('SELECT id,person,shortlist,released,level,leader,temper FROM staffDeals WHERE owner=? AND job=? ORDER BY id DESC LIMIT 1').get(user,job)
 if(!last)return candidates(user,job,country,original)
 const former=require('./staffNames').normalize(last.person?JSON.parse(last.person):original,country)
 const previous=last.shortlist?JSON.parse(last.shortlist):[former].filter(Boolean)
 const first=p=>p.name.split(' ')[0],family=p=>p.name.split(' ').at(-1)
 const distinct=(p,q)=>p.id!==q.id&&first(p)!==first(q)&&family(p)!==family(q)&&p.look[2]!==q.look[2]
 const next=[]
 for(let n=0;n<200&&next.length<2;n++){
  const p=candidates(user+':'+last.id+':'+n,job,country)[next.length]
  if([...previous,...next].every(q=>distinct(p,q)))next.push(p)
 }
 const pair=next.length===2?next:candidates(user+':'+last.id,job,country)
 if(!last.released&&former){
  const alternate=pair.find(p=>p.look[11]!==former.look[11])||pair[1]
  return [{...former,prior:{level:last.level,leader:last.leader,temper:last.temper}},alternate]
 }
 return pair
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
  b.name=require('./staffNames').femaleName(country,b.name.split(' ').at(-1),rand)
  b.look=[b.look[0],rand(6),[5,6,10,4][rand(4)],rand(4),rand(2),1,rand(2),0,0,[0,1,3,5][rand(4)],rand(5),'female']
 }
 return [a,b]
}
const renewalWindow=3*86400000
function rates386(c){
 // Keep the agreed price for seasons signed before tiered weekly pay.
 return c.rates?JSON.parse(c.rates):Array(Math.round((c.ends-c.starts)/staffTerm109)).fill(price109(c.job,c.level,c.leader))
}
function wage386(c,rates,at){
 const i=Math.max(0,Math.floor((at-c.starts)/week))
 return weekly383(rates[Math.min(rates.length-1,Math.floor(i/17))],i%17)
}
function remind386(db,now,owner=null){
 const due=db.prepare(`SELECT d.* FROM staffDeals d JOIN identity i USING(owner)
 WHERE d.job<>5 AND d.released=0 AND d.ends>? AND d.ends<=? AND i.premiumUntil>?
 AND (? IS NULL OR d.owner=?) AND NOT EXISTS(SELECT 1 FROM transferMail m
 WHERE m.owner=d.owner AND m.kind='renew-'||d.ends AND m.deal=d.id)`).all(now,now+renewalWindow,now,owner,owner)
 for(const c of due){
  const letter={renewal:true,job:c.job,name:JSON.parse(c.person||'null')?.name,ends:c.ends}
  db.prepare('INSERT OR IGNORE INTO transferMail(owner,kind,deal,stamp,photo,loss) VALUES(?,?,?,?,?,0)').run(c.owner,'renew-'+c.ends,c.id,c.ends-renewalWindow,JSON.stringify(letter))
 }
}
function payroll(db,user,now){
 const due=db.prepare('SELECT * FROM staffDeals WHERE owner=? AND job<>5 AND nextPay<ends AND nextPay<=?').all(user,now)
 if(!due.length)return
 db.exec('SAVEPOINT staffPayroll')
 try{
  const debit=db.prepare("INSERT INTO ledger VALUES(?,'staff',?,?) ON CONFLICT(owner,kind,at) DO UPDATE SET amount=amount+excluded.amount")
  const save=db.prepare('UPDATE staffDeals SET paid=?,nextPay=? WHERE id=?')
  for(const c of due){
   const rates=rates386(c)
   while(c.nextPay<=now&&c.nextPay<c.ends){
    const sum=wage386(c,rates,c.nextPay)
    debit.run(user,c.nextPay,-sum)
    c.paid+=sum
    c.nextPay+=week
   }
   save.run(c.paid,c.nextPay,c.id)
  }
  db.exec('RELEASE staffPayroll')
 }catch(e){db.exec('ROLLBACK TO staffPayroll; RELEASE staffPayroll');throw e}
}
function active(db,user,at){
 return db.prepare('SELECT id,owner,job,level,leader,temper,starts,ends,person,paid,nextPay,rates FROM staffDeals WHERE owner=? AND starts<=? AND ends>? ORDER BY id').all(user,at,at).map(c=>{
  c.weekly=0
  if(c.job!==5){
   const rates=rates386(c)
   c.weekly=wage386(c,rates,at)
   c.totalCost=rates.reduce((a,b)=>a+b,0)
   c.renewable=c.ends-at<=renewalWindow
  }
  delete c.rates
  if(c.job===5){
   const loss=coachLoss382(c.starts,at)
   c.level=Math.max(1,c.level-loss)
   c.leader=Math.max(1,c.leader-loss)
   if(c.level>1||c.leader>1)c.nextLoss=nextLoss382(c,at)
  }
  return c
 })
}
function levels(deals){
 return Array.from({length:5},(_,job)=>deals.find(c=>c.job===job)?.level||0)
}
function change(db,user,req,now,available,deals,options){
 const {job,mode,level,leader=1,years=1,candidate=0}=req
 const invalid={error:1}
 if(!Number.isInteger(job)||job<0||job>5||!['sign','renew','release'].includes(mode))return invalid
 if(job===5&&mode==='renew')return invalid
 const current=deals.find(c=>c.job===job)
 if(mode==='sign'){
  if(![0,1].includes(candidate))return invalid
  if(req.personId!=null&&options?.[candidate]?.id!==req.personId)return {error:9}
  if(current||job!==5&&deals.filter(c=>c.job!==5).length>=3)return invalid
  if(!Number.isInteger(level)||level<1||level>5||!Number.isInteger(leader)||leader<1||leader>(job===5?10:1))return invalid
 }else if(!current||current.id!==req.deal||current.ends!==req.ends)return invalid
 if(mode!=='release'&&(![1,2,3].includes(years)||job===5&&years!==1))return invalid
 if(mode==='renew'&&(now<current.ends-renewalWindow||now>=current.ends))return invalid
 const cost=mode==='release'?release109(current):mode==='renew'?0:signingPrice380(job,level,leader,years)
 if(mode==='release'&&req.fee!=null&&req.fee!==cost)return {error:9}
 if(cost>0&&cost>available)return {error:6}
 db.exec('SAVEPOINT hiring')
 try{
  if(!current){
   const selected=options?.[candidate]
   const profile=({prior,...person})=>person
   const person=selected?JSON.stringify(profile(selected)):null
   const temper=job===5?(selected?.prior?.temper??require('node:crypto').randomInt(6)):null
   db.prepare('INSERT INTO staffDeals(owner,job,level,leader,temper,starts,ends,person,shortlist,paid,nextPay,rates) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(user,job,level,leader,temper,now,job===5?permanentEnd:now+staffTerm109*years,person,options?JSON.stringify(options.map(profile)):null,cost,job===5?null:now+week,job===5?null:JSON.stringify(Array(years).fill(cost*17)))
  }
  else if(mode==='renew'){
   const prior=db.prepare('SELECT * FROM staffDeals WHERE id=?').get(current.id)
   const rates=rates386(prior).concat(Array(years).fill(staffWeekly386(current.level,years)*17))
   db.prepare('UPDATE staffDeals SET rates=?,ends=ends+?,nextPay=coalesce(nextPay,ends) WHERE id=?').run(JSON.stringify(rates),staffTerm109*years,current.id)
  }
  else db.prepare('UPDATE staffDeals SET ends=?,released=1 WHERE id=?').run(now,current.id)
  if(cost)db.prepare("INSERT INTO ledger VALUES(?,?,?,?) ON CONFLICT(owner,kind,at) DO UPDATE SET amount=amount+excluded.amount").run(user,mode==='release'?'staffExit':'staff',now,-cost)
  db.exec('RELEASE hiring')
 }catch(e){db.exec('ROLLBACK TO hiring; RELEASE hiring');throw e}
}
module.exports={remind386,setup,payroll,active,levels,change,candidates,vacancy,hasCoach}
