const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const admin=require('../admin'),market=require('../auction'),directory=require('../directory')
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE users(name TEXT COLLATE NOCASE,seen INTEGER);
 INSERT INTO users VALUES('Owner',0),('Staff',0),('Club',0);
 CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,listed INTEGER DEFAULT 0,removed INTEGER DEFAULT 0,PRIMARY KEY(owner,id));
 CREATE TABLE identity(owner TEXT PRIMARY KEY,premiumUntil INTEGER);
 CREATE TABLE clubs(owner TEXT PRIMARY KEY,stadium TEXT,fans TEXT,appearance TEXT);`)
 for(const service of [require('../premium'),require('../coach'),market,require('../office'),require('../people'),admin])service.setup(db)
 db.exec("INSERT INTO roles129 VALUES('Owner','owner')")
 for(const name of ['Owner','Staff','Club']){
  db.prepare('INSERT INTO clubPeople VALUES(?,?,?)').run(name,name,'[]')
  for(let id=26;id<=35;id++)db.prepare('INSERT INTO squad(owner,id,num,removed) VALUES(?,?,?,1)').run(name,id,id)
 }
 directory.backfill(db,market.readTeam)
 const act=(op,fields={},by='Owner')=>admin.handle(db,by,{op,manager:'Club',reason:'test action',...fields},()=>true)
 return {db,act}
}
test('roles, scoped bans, staff premium, maintenance and audit',()=>{
 const {db,act}=fixture()
 assert.throws(()=>act('view',{},'Club'))
 assert.throws(()=>act('role',{manager:'Owner',role:'user'}))
 const grant=act('role',{manager:'Staff',role:'moderator'})
 assert.ok(grant.club.premiumUntil>Date.now()+27*86400000)
 admin.renew(db,grant.club.premiumUntil)
 assert.ok(act('view',{manager:'Staff'}).club.premiumUntil>grant.club.premiumUntil)
 assert.equal(act('view',{},'Staff').club.players,undefined)
 for(const op of ['premium','role','maintenance','cash','delete'])assert.throws(()=>act(op,{},'Staff'))
 assert.throws(()=>act('ban',{scope:'game',amount:1},'Staff'))
 act('ban',{scope:'forum',amount:1},'Staff')
 assert.ok(admin.restriction(db,'Club','respond','').denied)
 assert.ok(admin.restriction(db,'Club','post','#league').denied)
 assert.equal(admin.restriction(db,'Club','post','Staff'),undefined)
 act('ban',{scope:'mail',amount:-1},'Staff')
 assert.ok(admin.restriction(db,'Club','post','Staff').denied)
 act('ban',{scope:'mail',amount:0},'Staff')
 assert.equal(admin.restriction(db,'Club','post','Staff'),undefined)
 act('role',{manager:'Staff',role:'admin'})
 act('ban',{scope:'game',amount:7},'Staff')
 assert.ok(admin.restriction(db,'Club','check','').stop)
 assert.throws(()=>act('ban',{manager:'Owner',scope:'game',amount:7},'Staff'))
 act('maintenance',{active:true})
 assert.ok(admin.restriction(db,'Staff','check','').stop)
 assert.ok(admin.restriction(db,null,'register','').stop)
 assert.equal(admin.restriction(db,'Owner','check',''),undefined)
 act('maintenance',{active:false})
 act('role',{manager:'Staff',role:'user'})
 assert.throws(()=>act('view',{},'Staff'))
 assert.equal(act('premium',{amount:-1}).club.premiumUntil,253402300799000)
 assert.ok(act('view').logs.length>=10)
 db.close()
})
test('budget, squad edits and transfer rollback preserve player and both balances',()=>{
 const {db,act}=fixture()
 const c=act('view').club
 assert.equal(act('cash',{amount:2000}).club.balance,c.balance+2000)
 assert.throws(()=>act('cash',{amount:-2e9}))
 const skills=[3,8,1,1,1,1,1]
 act('player',{id:2,skills,player:'Alex Brown'})
 assert.deepEqual(market.readTeam(db,'Club',Date.now()).get(2).skills,skills)
 const now=Date.now(),before=act('view').club.balance
 const buyer=act('view',{manager:'Staff'}).club.balance
 market.act(db,'Club',{action:'list',id:2,amount:40000},now,before)
 market.act(db,'Staff',{action:'raise',id:1,amount:40000},now,buyer)
 market.settle(db,now+market.duration)
 assert.equal(act('view').club.balance,before+38000)
 const result=act('reverse',{id:1})
 assert.equal(result.club.balance,before)
 assert.equal(result.club.players.find(p=>p.id===2).name,'Alex Brown')
 assert.equal(act('view',{manager:'Staff'}).club.balance,buyer)
 assert.throws(()=>act('reverse',{id:1}))
 assert.ok(!act('delete',{id:2}).club.players.some(p=>p.id===2))
 db.close()
})
test('Complaints expose only reported posts to staff and close for all reviewers',()=>{
 const {db,act}=fixture()
 db.exec(`INSERT INTO roles129 VALUES('Staff','moderator');
 CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,author TEXT,target TEXT,msg TEXT,time INTEGER);
 INSERT INTO posts VALUES(1,'Club','#t1','public',1),(2,'Club','Owner','private',2),(3,'Club','Staff','other',3)`)
 const send=(user,post)=>admin.complain(db,user,{post,reason:'Review'},4)
 assert.ok(send('Club',1).error)
 assert.ok(send('Owner',3).error)
 for(const id of [1,2,2])assert.ok(send('Owner',id).ok)
 assert.throws(()=>act('view',{},'Club'))
 const view=act('view',{},'Staff')
 assert.equal(view.pending,2)
 assert.deepEqual(view.complaints.map(c=>c.msg),['private','public'])
 act('resolve',{id:view.complaints[0].id},'Staff')
 assert.equal(act('view').pending,1)
 db.close()
})
test('Report sanctions target the original message author and channel exactly once',()=>{
 const {db,act}=fixture()
 db.exec(`INSERT INTO roles129 VALUES('Staff','moderator');
 CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,author TEXT,target TEXT,msg TEXT,time INTEGER);
 INSERT INTO posts VALUES(1,'Club','#t1','public',1),(2,'Club','Owner','private',2)`)
 for(const post of [1,2])admin.complain(db,'Owner',{post},4)
 db.exec('DELETE FROM posts')
 const ban={complaint:2,scope:'mail',amount:3}
 assert.throws(()=>act('ban',{...ban,scope:'forum'},'Staff'))
 assert.throws(()=>act('ban',{...ban,amount:8},'Staff'))
 assert.throws(()=>act('warn',{complaint:1,manager:'Staff'}))
 assert.equal(act('view').complaints[0].msg,'private')
 assert.equal(act('ban',ban,'Staff').pending,1)
 assert.ok(admin.restriction(db,'Club','post','Staff').denied)
 assert.throws(()=>act('warn',{complaint:2},'Staff'))
 assert.equal(act('warn',{complaint:1},'Staff').pending,0)
 assert.equal(act('view').club.warnings.length,1)
 db.close()
})
test('Reversing a resale restores the first club share and both trading balances',()=>{
 const {db,act}=fixture()
 const balance=manager=>act('view',{manager}).club.balance
 const clubs=['Club','Staff','Owner']
 const initial=clubs.map(balance)
 let time=Date.now()
 for(const [seller,buyer,player,lot] of [['Club','Staff',2,1],['Staff','Owner',100000001,2]]){
  market.act(db,seller,{action:'list',id:player,amount:40000},time,balance(seller))
  market.act(db,buyer,{action:'raise',id:lot,amount:40000},time,balance(buyer))
  time+=market.duration
  market.settle(db,time)
 }
 assert.equal(balance('Club'),initial[0]+38000+3200)
 act('reverse',{id:2,manager:'Staff'})
 assert.deepEqual(clubs.map(balance),[initial[0]+38000,initial[1]-40000,initial[2]])
 db.close()
})

test('Only owner can stop time, stale commands fail and resume excludes paused interval',()=>{
 const {db,act}=fixture()
 try{
  const clock=require('../gameClock')
  db.exec("INSERT INTO roles129 VALUES('Staff','admin')")
  assert.throws(()=>act('seasonClock',{paused:true,revision:0},'Staff'))
  assert.equal(act('seasonClock',{paused:true,revision:0}).clock.paused,true)
  const frozen=clock.now()
  clock.setup(db)
  assert.equal(clock.state(frozen+100000).now,frozen)
  assert.throws(()=>act('seasonClock',{paused:false,revision:0}))
  assert.ok(clock.toggle(db,false,1,frozen+100000))
  assert.equal(clock.state(frozen+101000).now,frozen+1000)
  assert.equal(act('seasonClock',{paused:true,revision:2}).clock.paused,true)
  assert.equal(act('seasonClock',{paused:false,revision:3}).clock.paused,false)
 }finally{db.close()}
})
