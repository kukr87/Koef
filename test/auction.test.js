const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const market=require('../auction')
const now=Date.now(), end=now+72*3600000
function trim(db,owner,size){
 for(let i=size+1;i<=35;i++)db.prepare('INSERT INTO squad(owner,id,num,removed) VALUES(?,?,?,1)').run(owner,i,i)
}
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE users(name TEXT,seen INTEGER);
 INSERT INTO users VALUES('A',1),('B',1),('C',1);
 CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,listed INTEGER DEFAULT 0,removed INTEGER DEFAULT 0,PRIMARY KEY(owner,id));
 CREATE TABLE clubs(owner TEXT,appearance TEXT);`)
 for(const service of [require('../premium'),require('../coach'),market])service.setup(db)
 const act=(user,action,id,amount,time=now)=>market.act(db,user,{action,id,amount},time,100000+market.finance(db,user).net)
 const view=(owner='A')=>market.view(db,'B',owner,now)
 return {db,act,view}
}
test('No bids at 72 hours restores privacy and leaves player at seller',()=>{
 const {db,act,view}=fixture()
 assert.ok(act('A','list',7,39999).error)
 assert.deepEqual(act('A','list',7,40000),{})
 assert.equal(view().lots[0].ends,end)
 assert.ok(view().lots[0].player.skills)
 assert.ok(view().visitor.players.every(p=>!p.skills))
 market.settle(db,end-1)
 assert.equal(view().lots.length,1)
 assert.ok(act('B','raise',1,40000,end).error)
 market.settle(db,end)
 market.setup(db)
 assert.equal(view().lots.length,0)
 assert.equal(view().visitor.players.length,35)
 assert.ok(view().visitor.players.every(p=>p.publicId&&!p.skills&&Number.isFinite(p.total)&&[p.xp,p.fitness,p.stamina].every(Number.isFinite)))
 assert.deepEqual(act('A','list',7,50000,end),{})
 db.close()
})
test('Outbids release funds, extend repeatedly and settle once, including resale',()=>{
 const {db,act,view}=fixture()
 trim(db,'B',25);trim(db,'C',25)
 act('A','list',10,40000)
 const original=view().lots[0].player
 assert.ok(act('A','raise',1,40000).error)
 assert.deepEqual(act('B','raise',1,40000),{})
 assert.equal(market.finance(db,'B').held,40000)
 assert.ok(act('A','delist',10).error)
 assert.ok(act('C','raise',1,43199).error)
 assert.ok(act('C','raise',1,100001).error)
 assert.deepEqual(act('C','raise',1,43200,end-180000),{})
 assert.equal(view().lots[0].minimum,46656)
 assert.equal(market.finance(db,'B').held,0)
 assert.deepEqual(act('B','raise',1,50000,end+1),{})
 assert.equal(view().lots[0].ends,end+360000)
 market.settle(db,end+360000)
 market.settle(db,end+360001)
 assert.equal(market.finance(db,'A').net,47500)
 assert.equal(market.finance(db,'B').net,-50000)
 assert.equal(market.finance(db,'B').held,0)
 assert.equal(market.finance(db,'C').net,0)
 assert.equal(view().visitor.players.length,34)
 assert.equal(view('B').visitor.players.length,26)
 const p=Object.values(market.recruits(db,'B'))[0]
 assert.equal(p.face,original.face)
 assert.deepEqual(p.skills,original.skills)
 assert.deepEqual(act('B','list',p.id,60000,end+360001),{})
 assert.equal(view().lots[0].player.name,original.name)
 db.close()
})
test('Public IDs distinguish all squads, follow two transfers and ignore shirt numbers',()=>{
 const {db,act}=fixture()
 const {resolve}=require('../directory')
 const team=name=>market.view(db,name,'',now)
 const teams=['A','B','C'].map(team)
 assert.equal(new Set(teams.map(m=>m.clubId)).size,3)
 assert.equal(new Set(teams.flatMap(m=>Object.values(m.ids))).size,105)
 const id=teams[0].ids[10]
 assert.deepEqual(teams.map(m=>m.clubId),[1,2,3])
 assert.deepEqual(teams.flatMap(m=>Object.values(m.ids)),Array.from({length:105},(_,i)=>i+1))
 db.exec("INSERT INTO squad(owner,id,num) VALUES('A',10,98)")
 assert.equal(team('A').ids[10],id)
 trim(db,'B',25);trim(db,'C',25)
 let local=10,time=now
 for(const [seller,buyer] of [['A','B'],['B','C']]){
   assert.deepEqual(act(seller,'list',local,40000,time),{})
   const [lot]=team(buyer).lots
   assert.equal(lot.player.publicId,id)
   assert.deepEqual(act(buyer,'raise',lot.id,40000,time),{})
   time+=market.duration
   market.settle(db,time)
   const ref=resolve(db,'player',id)
   local=ref.local
   assert.equal(ref.owner,buyer)
   assert.equal(team(buyer).ids[local],id)
   assert.equal(team(seller).ids[local],undefined)
   const visitor=market.view(db,seller,buyer,time).visitor
   assert.ok(visitor.players.some(p=>p.publicId===id&&!p.skills))
 }
 db.prepare('UPDATE squad SET removed=1 WHERE owner=? AND id=?').run('C',local)
 assert.equal(resolve(db,'player',id),undefined)
 assert.equal(resolve(db,'club',teams[1].clubId).owner,'B')
 db.close()
})
test('Old links resolve after backfill and enrollment is independent of viewing order',()=>{
 const {db}=fixture()
 const dir=require('../directory')
 db.exec("INSERT INTO playerRef VALUES(100001,'A',8,'First')")
 market.setup(db)
 dir.backfill(db,market.readTeam)
 dir.backfill(db,market.readTeam)
 assert.equal(dir.resolve(db,'legacyPlayer',100001).id,1)
 assert.equal(dir.resolve(db,'player',1).local,8)
 assert.equal(dir.resolve(db,'club',3).owner,'C')
 assert.equal(market.view(db,'C','',now).ids[1],71)
 assert.equal(db.prepare('SELECT count(*) n FROM playerRef').get().n,105)
 db.close()
})
test('A leading bid reserves the final slot at 30',()=>{
 const {db,act}=fixture()
 trim(db,'B',29)
 act('A','list',1,40000)
 act('A','list',2,40000)
 assert.deepEqual(act('B','raise',1,40000),{})
 assert.ok(act('B','raise',2,40000).error)
 market.settle(db,end)
 assert.equal(market.readTeam(db,'B',end).size,30)
 db.close()
})
test('Legacy players are archived once, protected selections stay active and restoration requires space',()=>{
 const {db}=fixture(),cap=require('../rosterLimit')
 db.exec("CREATE TABLE offices(owner);INSERT INTO offices VALUES('A');CREATE TABLE orders(owner,plan);INSERT INTO orders VALUES('A','{\"lineup\":[35]}')")
 cap.migrate(db,market.readTeam)
 cap.migrate(db,market.readTeam)
 const current=()=>market.readTeam(db,'A',now)
 assert.equal(current().size,30)
 assert.ok(current().has(35))
 const rows=db.prepare('SELECT id FROM squad WHERE removed=2').all()
 assert.equal(rows.length,5)
 assert.equal(cap.restore(db,'A',rows[0].id,current()),false)
 db.exec("INSERT INTO squad(owner,id,num,removed) VALUES('A',35,35,1)")
 assert.ok(cap.restore(db,'A',rows[0].id,current()))
 assert.equal(current().size,30)
 assert.ok(current().has(rows[0].id))
 db.close()
})
test('Sale shares follow first and previous club, combine and return to the seller',()=>{
 const {db,act}=fixture()
 for(const name of ['A','B','C'])trim(db,name,25)
 let time=now,player=10,id=0
 for(const [seller,buyer,split] of [['A','B',{A:-2000}],['B','C',{A:3200,B:-5200}],['C','A',{A:2000,B:1200,C:-5200}],['A','B',{A:-3200,C:1200}]]){
   assert.deepEqual(act(seller,'list',player,40000,time),{})
   assert.deepEqual(act(buyer,'raise',++id,40000,time),{})
   time+=market.duration
   market.settle(db,time)
   assert.deepEqual(Object.fromEntries(db.prepare('SELECT owner,amount FROM transferShares WHERE lot=?').all(id).map(s=>[s.owner,s.amount])),split)
   player=100000000+id
 }
 assert.equal(['A','B','C'].reduce((s,c)=>s+market.finance(db,c).net,0),-8000)
 db.close()
})

test('Two auctions give their winner separate letters, each with its own morale outcome',()=>{
 const {db,act}=fixture()
 trim(db,'B',25)
 for(const i of [1,2]){
  assert.deepEqual(act('A','list',9+i,40000),{})
  assert.deepEqual(act('B','raise',i,40000+i*2000),{})
 }
 market.settle(db,end)
 market.settle(db,end)
 db.exec("UPDATE spiritDeals SET loss=(deal=2) WHERE owner='B'")
 const morale=require('../transferSpirit')
 const clock={number:8,start:now}
 morale.update(db,'B',{spirit:5},clock,end,true)
 const inbox=owner=>{
  const social={unread:0}
  require('../transferMail').inbox(db,owner,{mailPage:true},social)
  return social
 }
 assert.equal(inbox('A').unread,0)
 const {unread,transfers}=inbox('B')
 assert.equal(unread,2)
 assert.deepEqual(transfers.map(r=>[r.price,r.loss]),[[44000,1],[42000,0]])
 assert.ok(transfers.every(r=>r.name&&r.num))
 db.exec('UPDATE transferMail SET loss=NULL')
 morale.update(db,'B',{spirit:1},clock,end,true)
 assert.ok(inbox('B').transfers.every(r=>r.loss===0))
 morale.cancel(db,'auction',1)
 assert.equal(inbox('B').unread,1)
})
