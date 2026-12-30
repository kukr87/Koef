const {basePlayer,playerName,playerSalary}=require('./public/progression')
const {ageAt}=require('./public/drills')
const duration=72*3600000, extension=180000, minimum=40000
const directory=require('./directory')
function setup(db,now=require('./gameClock').now()){
 require('./transferSpirit').setup(db)
 directory.setup(db)
 require('./starters').setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS auctions(
 id INTEGER PRIMARY KEY,seller TEXT,player INTEGER,price INTEGER,ends INTEGER,leader TEXT,closed INTEGER,playerName TEXT);
 CREATE TABLE IF NOT EXISTS transferShares(lot INTEGER,owner TEXT,amount INTEGER,PRIMARY KEY(lot,owner));
 CREATE INDEX IF NOT EXISTS sharesByClub ON transferShares(owner);
 CREATE UNIQUE INDEX IF NOT EXISTS selling ON auctions(seller,player) WHERE closed IS NULL;
 CREATE INDEX IF NOT EXISTS deadline ON auctions(ends) WHERE closed IS NULL;
 CREATE TABLE IF NOT EXISTS offers(lot INTEGER,bidder TEXT,amount INTEGER,stamp INTEGER,PRIMARY KEY(lot,bidder));
 CREATE TABLE IF NOT EXISTS academyStarts(owner TEXT PRIMARY KEY,seed INTEGER);
 CREATE TABLE IF NOT EXISTS recruits(owner TEXT,id INTEGER PRIMARY KEY,profile TEXT);
 `)
 // Import listings made before auctions had prices and deadlines.
 db.prepare(`INSERT OR IGNORE INTO auctions(seller,player,price,ends)
 SELECT owner,id,?,? FROM squad WHERE listed=1 AND removed=0`).run(minimum,now+duration)
}
function recruits(db,user){
 const profile=db.prepare('SELECT roster FROM starterProfiles WHERE owner=?').get(user)
 const team=profile?JSON.parse(profile.roster):{}
 if(profile)for(const {local,name,face} of db.prepare('SELECT local,name,face FROM starterIdentity WHERE owner=?').all(user)){
  Object.assign(team[local],{name,face})
 }
 for(const r of db.prepare('SELECT * FROM recruits WHERE owner=?').all(user))team[r.id]=JSON.parse(r.profile)
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='edits129'").get())
  for(const r of db.prepare('SELECT * FROM edits129 WHERE owner=?').all(user))team[r.id]=JSON.parse(r.profile)
 return team
}
// Recruits use 100000000 + purchase lot id, including purchases before fees existed.
function settleShares(db,{seller,player,price,id}){
 const prior=db.prepare('SELECT seller,player FROM auctions WHERE id=? AND leader=? AND closed=1')
 let first=seller,previous=null,cursor=id
 while(player>100000000&&player-100000000<cursor){
   cursor=player-100000000
   const purchase=prior.get(cursor,first)
   if(!purchase)break
   previous??=purchase.seller
   first=purchase.seller
   player=purchase.player
 }
 const fee=Math.round(price*5/100),last=Math.round(price*3/100)
 const amounts=new Map([[seller,-fee*2-last]])
 for(const [owner,amount] of [[first,fee],[previous??seller,last]])amounts.set(owner,(amounts.get(owner)||0)+amount)
 for(const [owner,amount] of amounts)db.prepare('INSERT INTO transferShares VALUES(?,?,?)').run(id,owner,amount)
}
function finance(db,user){
 const trades=db.prepare(`SELECT id,seller,leader,playerName,price,ends FROM auctions WHERE closed=1 AND (seller=? OR leader=?) ORDER BY ends`).all(user,user)
 const held=db.prepare('SELECT coalesce(sum(price),0) n FROM auctions WHERE closed IS NULL AND leader=?').get(user).n
 const shares=db.prepare('SELECT lot,amount,ends,playerName FROM transferShares JOIN auctions ON lot=id WHERE owner=? AND closed=1').all(user)
 return {trades,shares,held,net:shares.reduce((sum,r)=>sum+r.amount,0)+trades.reduce((sum,t)=>sum+(t.leader===user?-t.price:t.price),0)-held}
}
function readTeam(db,owner,now){
 const rows=db.prepare('SELECT * FROM squad WHERE owner=?').all(owner)
 const initial=recruits(db,owner)
 const state=JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(owner)?.state||'{}')
 const gains=db.prepare('SELECT id,skill FROM upgrades WHERE owner=?').all(owner)
 const slots=new Map(Array.from({length:35},(_,i)=>[i+1,{id:i+1,num:i+1}]))
 for(const row of rows)slots.set(row.id,row)
 const team=new Map()
 for(const {id,num,removed} of slots.values()){
   if(removed)continue
   const p=initial[id]||basePlayer(id)
   const {age,days}=ageAt(p,state.start?.[id]??now,now)
   const boosts=gains.filter(b=>b.id===id)
   const skills=p.skills.map((v,i)=>v-(state.loss?.[id+'-'+i]||0)+boosts.filter(b=>b.skill===i).length)
   const gained=(p.gains||0)+boosts.length
   team.set(id,{id,num,specialty:p.specialty===undefined?require('./public/progression').specialtyFor(p.face||id,p.role):p.specialty,face:p.face||id,name:p.name||playerName(id),age,days,role:p.role,temper:p.temper,
     xp:state.xp?.[id]??p.xp??0,fitness:Math.min(25,p.fitness+(state.form?.[id]||0)),stamina:state.stamina?.[id]??p.stamina,
     skills,total:skills.reduce((a,b)=>a+b,0),gains:gained,pay:playerSalary(age,gained)})
 }
 return team
}
function nextBid(lot){return lot.leader?Math.ceil(lot.price*108/100):lot.price}
function transact(db,fn){
 db.exec('BEGIN IMMEDIATE')
 try{const result=fn();db.exec('COMMIT');return result}
 catch(e){db.exec('ROLLBACK');throw e}
}
function settle(db,now){
 const due=db.prepare('SELECT * FROM auctions WHERE closed IS NULL AND ends<=? ORDER BY ends,id').all(now)
 if(!due.length)return
 transact(db,()=>{
   for(const lot of due){
     const {id,seller,player,leader,ends,price}=lot
     if(!db.prepare('UPDATE auctions SET closed=0 WHERE id=? AND closed IS NULL').run(id).changes)continue
     db.prepare('UPDATE squad SET listed=0 WHERE owner=? AND id=?').run(seller,player)
     if(!leader||readTeam(db,leader,ends).size>=require('./rosterLimit').limit)continue
     const p=readTeam(db,seller,ends).get(player)
     if(!p)continue
     const used=new Set([...readTeam(db,leader,ends).values()].map(p=>p.num))
     let num=1
     while(used.has(num))num++
     const newId=100000000+id
     db.prepare('UPDATE squad SET removed=1 WHERE owner=? AND id=?').run(seller,player)
     db.prepare('DELETE FROM practice WHERE owner=? AND id=?').run(seller,player)
     db.prepare('INSERT INTO squad(owner,id,num) VALUES(?,?,?)').run(leader,newId,num)
     db.prepare('INSERT INTO recruits VALUES(?,?,?)').run(leader,newId,JSON.stringify({...p,id:newId,num,purchase:price}))
     db.prepare('UPDATE playerRef SET owner=?,local=? WHERE owner=? AND local=?').run(leader,newId,seller,player)
     const coaching=JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(leader)?.state||'null')
     if(coaching){
       coaching.start??={}
       coaching.start[newId]=ends
       db.prepare('UPDATE coaching SET state=? WHERE owner=?').run(JSON.stringify(coaching),leader)
     }
     const morale=require('./transferSpirit')
     settleShares(db,lot)
     require('./transferMail').create(db,leader,'auction',id,ends,price,{...p,id:newId,face:p.face||player},num)
     morale.sold(db,seller,id,ends)
     morale.purchase(db,leader,'auction',id,ends,p.temper)
     db.prepare('UPDATE auctions SET closed=1,playerName=? WHERE id=?').run(p.name,id)
   }
 })
}
function act(db,user,request,now,available){
 const {action,id,amount}=request
 const invalid={error:9}
 if(!Number.isSafeInteger(id)||id<1)return invalid
 return transact(db,()=>{
   if(action==='list'||action==='delist'){
     const lot=db.prepare('SELECT * FROM auctions WHERE seller=? AND player=? AND closed IS NULL').get(user,id)
     if(action==='delist')return invalid
     if(lot||!Number.isSafeInteger(amount)||amount<minimum||amount>1e12||!readTeam(db,user,now).has(id))return invalid
     db.prepare('INSERT INTO squad(owner,id,num,listed) VALUES(?,?,?,1) ON CONFLICT(owner,id) DO UPDATE SET listed=1').run(user,id,id)
     db.prepare('INSERT INTO auctions(seller,player,price,ends) VALUES(?,?,?,?)').run(user,id,amount,now+duration)
     return {}
   }
   const lot=db.prepare('SELECT * FROM auctions WHERE id=? AND closed IS NULL AND ends>?').get(id,now)
   if(action!=='raise'||!lot||lot.seller===user||lot.leader===user||!Number.isSafeInteger(amount)||amount<nextBid(lot)||amount>1e12)return invalid
   if(readTeam(db,user,now).size+db.prepare('SELECT count(*) n FROM auctions WHERE leader=? AND closed IS NULL').get(user).n>=require('./rosterLimit').limit)return invalid
   if(amount>available)return {error:6}
   const ends=lot.ends+(lot.leader&&lot.ends-now<=extension?extension:0)
   db.prepare('UPDATE auctions SET leader=?,price=?,ends=? WHERE id=?').run(user,amount,ends,id)
   db.prepare('INSERT OR REPLACE INTO offers VALUES(?,?,?,?)').run(id,user,amount,now)
   return {}
 })
}
function view(db,user,manager,now){
 const cache=new Map()
 function team(name){
   if(!cache.has(name)){
     const roster=readTeam(db,name,now)
     directory.register(db,name,roster)
     cache.set(name,roster)
   }
   return cache.get(name)
 }
 const lots=db.prepare(`SELECT a.*,o.amount myBid FROM auctions a LEFT JOIN offers o ON a.id=o.lot AND o.bidder=? WHERE closed IS NULL ORDER BY ends`).all(user).map(l=>{
   const player=team(l.seller).get(l.player)
   const bidders=db.prepare('SELECT bidder FROM offers WHERE lot=? ORDER BY amount DESC').all(l.id).map(o=>o.bidder)
   return {...l,player,bidders,minimum:nextBid(l)}
 }).filter(l=>l.player)
 let visitor=null
 if(typeof manager==='string'&&manager){
   const name=db.prepare('SELECT name FROM users WHERE name=?').get(manager)?.name
   if(name){
     const styles=db.prepare("SELECT 1 FROM sqlite_master WHERE name='seasonStyle'").get()?require("./clubLife").styles(db,name):{}
     const players=[...team(name).values()].map(p=>{
       const lot=lots.find(l=>l.seller===name&&l.player.id===p.id)
       const {name:fullName,num,age,days,xp,fitness,stamina,role,face,specialty,temper,pay,total}=p
       return {style255:styles[p.id],lot:lot?.id,publicId:p.publicId,name:fullName,num,age,days,xp,fitness,stamina,role,face,specialty,temper,pay,total}
     })
     visitor={clubId:directory.club(db,name),name,players,look:require('./managerLook')(db,name,db.prepare('SELECT appearance FROM clubs WHERE owner=?').get(name)?.appearance)}
   }
 }
 const ids=Object.fromEntries([...team(user)].map(([local,p])=>[local,p.publicId]))
 return {lots,visitor,now,ids,clubId:directory.club(db,user)}
}
module.exports={readTeam,setup,settle,act,finance,view,recruits,duration,extension}
