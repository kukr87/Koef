const TransferValue328=require('./public/transferValue328')
const {basePlayer,playerName,playerSalary}=require('./public/progression')
const {ageAt,earnedShare}=require('./public/drills')
const duration=72*3600000, extension=180000, minimum=TransferValue328.minimum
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
 CREATE INDEX IF NOT EXISTS saleHistory325 ON auctions(ends DESC,id DESC) WHERE closed=1;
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
function readTeam(db,owner,now,training=false){
 const rows=db.prepare('SELECT * FROM squad WHERE owner=?').all(owner)
 const initial=recruits(db,owner)
 const state=JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(owner)?.state||'{}')
 const injured=require('./public/engine').activeInjuries(state.appearances,now,state.live,initial)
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
   // A player's local ID changes on transfer. Carry completed training as fractions,
   // independent of the seller's coach speed and of uncredited match minutes.
   const trainingShare=training?skills.map((level,k)=>{
       const key=id+'-'+k
       if(level>=25)return 0
       if(state.progress?.[key]==null)return p.trainingShare?.[k]||0
       return earnedShare(state,key,age,level)
     }):null
   const gained=(p.gains||0)+boosts.length
   const xp=state.xp?.[id]??p.xp??0
   team.set(id,{id,num,suspensions:require('./suspensions').status(state,id),injured:injured.has(id),injuryUntil:injured.get(id),specialty:p.specialty===undefined?require('./public/progression').specialtyFor(p.face||id,p.role):p.specialty,face:p.face||id,name:p.name||playerName(id),age,days,role:p.role,temper:p.temper,
     ...(training?{trainingShare}:{}),xp,fitness:Math.min(25,p.fitness+(state.form?.[id]||0)),stamina:state.stamina?.[id]??p.stamina,
     skills,total:skills.reduce((a,b)=>a+b,0),gains:gained,pay:playerSalary({skills,xp})})
 }
 return team
}
function nextBid(lot){return lot.leader?Math.ceil(lot.price*108/100):lot.price}
function transact(db,fn){
 db.exec('BEGIN IMMEDIATE')
 try{const result=fn();db.exec('COMMIT');return result}
 catch(e){db.exec('ROLLBACK');throw e}
}
// Match simulation must finish against the old roster, even for offline clubs.
// Keep the bidding deadline unchanged until the transfer actually settles.
function officialEnd(db,owner,deadline,now,kickoff){
 const fixtures=require('./fixtures')
 const cal=fixtures.calendar(kickoff,deadline,fixtures.zoneOf(db,owner))
 const game=[...cal.rounds,...cal.tuesdays.filter(g=>g.cup)].find(g=>g.at<=deadline&&deadline<=g.at+fixtures.duration)
 if(!game)return deadline
 const end=game.at+fixtures.duration
 const key=cal.number+'-'+(game.cup?'cup'+game.cup:'league'+game.round)
 const state=()=>JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(owner)?.state||'{}')
 const before=state()
 if(before.appearances?.[key])return end
 if(game.cup&&before.eliminated?.[cal.number])return deadline
 if(before.lastFixture>=end)return deadline
 if(before.live?.key===key&&now<end)return end
 const at=Math.min(now,end)
 const staff=require('./office').staffLevels(db,owner,at)
 require('./coach').coach(db,owner,at,{},false,staff,recruits(db,owner))
 const after=state()
 return after.live?.key===key||after.appearances?.[key]?end:deadline
}
function settle(db,now){
 const due=db.prepare('SELECT * FROM auctions WHERE closed IS NULL AND ends<=? ORDER BY ends,id').all(now)
 if(!due.length)return
 const scheduled=db.prepare("SELECT 1 FROM sqlite_master WHERE name='calendar'").get()&&db.prepare('SELECT kickoff FROM calendar WHERE season=8 AND EXISTS(SELECT 1 FROM calendar WHERE season=9)').get()
 if(scheduled){
   for(const lot of due){
     if(!lot.leader||lot.seller===lot.leader)continue
     lot.ends=Math.max(...[lot.seller,lot.leader].map(owner=>officialEnd(db,owner,lot.ends,now,scheduled.kickoff)))
   }
   due.sort((a,b)=>a.ends-b.ends||a.id-b.id)
 }
 transact(db,()=>{
   for(const lot of due){
     const {id,seller,player,leader,ends,price}=lot
     if(ends>now)continue
     if(!db.prepare('UPDATE auctions SET closed=0 WHERE id=? AND closed IS NULL').run(id).changes)continue
     db.prepare('DELETE FROM tracked WHERE id=?').run(id)
     db.prepare('UPDATE squad SET listed=0 WHERE owner=? AND id=?').run(seller,player)
     if(!leader||leader===seller||readTeam(db,leader,ends).size>=require('./rosterLimit').limit)continue
     const p=readTeam(db,seller,ends,true).get(player)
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
     db.prepare('UPDATE auctions SET closed=1,playerName=?,ends=? WHERE id=?').run(p.name,ends,id)
   }
 })
}
// Purchase lot IDs identify a single spell at a club, even on a return transfer.
function listingLimits(db,user,now){
 const limits={}
 const purchases=db.prepare(`SELECT r.id,a.ends,pr.id uid,
   (SELECT count(*) FROM auctions x WHERE x.seller=r.owner AND x.player=r.id) used
   FROM recruits r JOIN auctions a ON a.id=r.id-100000000 AND a.closed=1 AND a.leader=r.owner
   LEFT JOIN playerRef pr ON pr.owner=r.owner AND pr.local=r.id
   JOIN squad s ON s.owner=r.owner AND s.id=r.id AND s.removed=0 WHERE r.owner=?`).all(user)
 if(!purchases.length)return limits
 const exists=name=>db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(name)
 const official=exists('playerCareerGames')&&db.prepare('SELECT count(*) n FROM playerCareerGames WHERE uid=? AND owner=? AND at>? AND at<=? AND minutes>=1')
 for(const {id,uid,ends,used} of purchases){
   const games=official?official.get(uid,user,ends,now).n:0
   limits[id]={games,used}
 }
 if(exists('friendlies')){
   const games=db.prepare('SELECT host,result FROM friendlies WHERE (host=? OR guest=?) AND status=1 AND result IS NOT NULL AND at>=? AND at<=?')
   for(const row of games.iterate(user,user,Math.min(...purchases.map(p=>p.ends)),now)){
     const side=JSON.parse(row.result)[row.host===user?0:1]
     if(!side?.lineup||side.at>now)continue
     for(const [id,minutes] of require('./public/drills').trainingMinutes([side],6,true)){
       if(limits[id]&&minutes>=1)limits[id].games++
     }
   }
 }
 for(const entry of Object.values(limits))entry.remaining=Math.max(0,entry.games-entry.used)
 return limits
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
     if(listingLimits(db,user,now)[id]?.remaining===0)return invalid
     db.prepare('INSERT INTO squad(owner,id,num,listed) VALUES(?,?,?,1) ON CONFLICT(owner,id) DO UPDATE SET listed=1').run(user,id,id)
     db.prepare('INSERT INTO auctions(seller,player,price,ends) VALUES(?,?,?,?)').run(user,id,amount,now+duration)
     return {}
   }
   const lot=db.prepare('SELECT * FROM auctions WHERE id=? AND closed IS NULL AND ends>?').get(id,now)
   if(action!=='raise'||!lot||(lot.seller===user&&!lot.leader)||lot.leader===user||!Number.isSafeInteger(amount)||amount<nextBid(lot)||amount>1e12)return invalid
   if(lot.seller!==user&&readTeam(db,user,now).size+db.prepare('SELECT count(*) n FROM auctions WHERE leader=? AND seller<>leader AND closed IS NULL').get(user).n>=require('./rosterLimit').limit)return invalid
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
     const roster=readTeam(db,name,now,true)
     directory.register(db,name,roster)
     cache.set(name,roster)
   }
   return cache.get(name)
 }
 const lots=db.prepare(`SELECT a.*,o.amount myBid FROM auctions a LEFT JOIN offers o ON a.id=o.lot AND o.bidder=? WHERE closed IS NULL ORDER BY ends`).all(user).map(l=>{
   const player=team(l.seller).get(l.player)
   const bidders=db.prepare('SELECT bidder FROM offers WHERE lot=? ORDER BY amount DESC').all(l.id).map(o=>o.bidder)
   return {...l,pendingMatch:l.ends<=now,player,bidders,minimum:nextBid(l)}
 }).filter(l=>l.player)
 let visitor=null
 if(typeof manager==='string'&&manager){
   const name=db.prepare('SELECT name FROM users WHERE name=?').get(manager)?.name
   if(name){
     const styles=db.prepare("SELECT 1 FROM sqlite_master WHERE name='seasonStyle'").get()?require("./clubLife").styles(db,name):{}
     const players=[...team(name).values()].map(p=>{
       const lot=lots.find(l=>l.seller===name&&l.player.id===p.id)
       const {name:fullName,num,age,days,xp,fitness,stamina,role,face,specialty,temper,pay,total}=p
       return {estimatedValue:TransferValue328.estimate(p),preStars:+require('./public/engine').preMatchStars(p).toFixed(1),suspensions:p.suspensions,injured:p.injured,injuryUntil:p.injuryUntil,style255:styles[p.id],lot:lot?.id,publicId:p.publicId,name:fullName,num,age,days,xp,fitness,stamina,role,face,specialty,temper,pay,total}
     })
     visitor={clubId:directory.club(db,name),name,players,look:require('./managerLook')(db,name,db.prepare('SELECT appearance FROM clubs WHERE owner=?').get(name)?.appearance)}
   }
 }
 const ids=Object.fromEntries([...team(user)].map(([local,p])=>[local,p.publicId]))
 return {lots,visitor,now,ids,listingLimits:listingLimits(db,user,now),clubId:directory.club(db,user)}
}
// recruits.profile is the immutable snapshot taken when the auction settled.
function similarSales(db,owner,player,now){
 if(!Number.isSafeInteger(player))return []
 const target=readTeam(db,owner,now).get(player)
 if(!target)return []
 const main=TransferValue328.primary(target)
 const sold=[],skip=new Set()
 if(player>100000000)skip.add(player-100000000)
 const history=db.prepare(`SELECT a.id,a.player,a.price,a.ends,r.profile,
    coalesce(nullif(s.title,''),a.seller) seller,coalesce(nullif(b.title,''),a.leader) buyer
   FROM auctions a JOIN recruits r ON r.id=100000000+a.id AND r.owner=a.leader
   LEFT JOIN clubPeople s ON s.owner=a.seller LEFT JOIN clubPeople b ON b.owner=a.leader
   WHERE a.closed=1 AND a.ends<=? ORDER BY a.ends DESC,a.id DESC`)
 for(const sale of history.iterate(now)){
  // A resale points to the previous purchase. Count each player only once.
  if(sale.player>100000000)skip.add(sale.player-100000000)
  if(skip.has(sale.id))continue
  const q=JSON.parse(sale.profile)
  if(!Number.isFinite(q.age)||Math.abs(q.age-target.age)>2)continue
  if(!Array.isArray(q.skills)||q.skills.length!==7||!q.skills.every(Number.isFinite))continue
  if(TransferValue328.primary(q)!==main)continue
  const gaps=q.skills.map((v,i)=>Math.abs(v-target.skills[i]))
  if(Math.max(...gaps)>4||gaps.reduce((a,b)=>a+b,0)>14)continue
  sold.push({name:q.name,age:q.age,total:q.skills.reduce((a,b)=>a+b,0),estimate:TransferValue328.estimate(q),fee:sale.price,at:sale.ends,from:sale.seller,to:sale.buyer})
  if(sold.length===10)break
 }
 return sold
}
module.exports={similarSales,readTeam,setup,settle,act,finance,view,recruits,duration,extension}
