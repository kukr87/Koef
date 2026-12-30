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

test('Owner can restart a numbered season, including the first, without replaying demo rounds',()=>{
 const {db,act}=fixture()
 try{
  const fixtures=require('../fixtures'),clock=require('../gameClock')
  for(const mod of ['community','fixtures','pyramid','matchDirectory','matchDay','champions'])require('../'+mod).setup(db)
  db.exec(`CREATE TABLE awardGames(season INTEGER);
  INSERT INTO roles129 VALUES('Staff','admin');
  INSERT INTO orders VALUES('Club','league-8-1','{}');
  INSERT INTO leagueSeats VALUES('Club','GB',1,8);
  INSERT INTO nationalTitles VALUES('GB','league',8,'Club','Club');
  INSERT INTO coaching VALUES('Club','{"played":{"8-league1":1},"appearances":{"8-league1":{"score":[1,0]}},"xp":{"1":15},"live":{},"bans":{"league":[4]}}')`)
  const start=(number,revision,by='Owner',confirm=String(number))=>act('seasonStart',{manager:'',number,revision,confirm},by)
  assert.throws(()=>start(1,0,'Staff'))
  assert.throws(()=>start(2,0,'Owner','1'))
  assert.throws(()=>start(0,0))
  assert.throws(()=>start(1.5,0))
  assert.equal(start(3,0).clock.number,10)
  assert.throws(()=>start(1,0))
  assert.equal(db.prepare('SELECT count(*) n FROM nationalTitles').get().n,1)
  assert.equal(start(1,1).clock.number,8)
  clock.setup(db)
  const cal=fixtures.calendar(db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff,clock.now())
  assert.equal(cal.number,8)
  assert.equal(require('../public/competition').currentRound26(cal),0)
  assert.ok(require('../public/competition').leagueData(8,cal,{}).table.every(r=>!r.played&&!r.pts))
  assert.ok(cal.rounds[0].at>clock.now())
  assert.equal(fixtures.calendar(db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff,cal.breakEnd).number,9)
  const s=JSON.parse(db.prepare('SELECT state FROM coaching').get().state)
  assert.deepEqual(s.appearances,{})
  assert.equal(s.live,undefined)
  assert.equal(s.xp[1],15)
  assert.equal(db.prepare('SELECT count(*) n FROM nationalTitles').get().n,0)
  assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,0)
  assert.equal(db.prepare('SELECT count(*) n FROM audit129').get().n,2)
 }finally{db.close()}
})

test('Debt threshold sticks until the last league whistle, zero saves the club and a smaller debt alone is safe',()=>{
 const {db}=fixture()
 try{
  for(const mod of ['community','fixtures','pyramid'])require('../'+mod).setup(db)
  const budget=require('../budget'), office=require('../office'),f=require('../fixtures')
  const at=budget.deadline(db,'Club',Date.now())
  db.prepare('UPDATE offices SET joined=?').run(at-60000)
  db.exec("INSERT INTO leagueSeats VALUES('Club','GB',2,8); INSERT INTO orders VALUES('Club','league-9-1','{}')")
  const pay=db.prepare("INSERT INTO ledger VALUES(?,'test',?,?)")
  const read=name=>office.office(db,name,{},at-1000)
  for(const name of ['Club','Staff','Owner']){
   assert.equal(read(name).available,10000000)
   pay.run(name,at-3000,name==='Owner'?-19999999:-20000000)
   if(name==='Owner'){assert.ok(!read(name).debt);continue}
   assert.equal(read(name).debt.deadline,at)
   pay.run(name,at-2000,name==='Club'?9999999:10000000)
   assert.ok(read(name).debt)
  }
  budget.settle(db,at-1)
  assert.equal(require('../premium').control(db,'Club',true,at-1),false)
  budget.settle(db,at)
  budget.settle(db,at+1)
  assert.equal(require('../premium').control(db,'Club',true,at+1),true)
  assert.equal(db.prepare('SELECT bankrupt FROM debtCases').get().bankrupt,-1)
  assert.equal(db.prepare('SELECT count(*) n FROM leagueSeats').get().n,0)
  assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,0)
  for(const n of ['Owner','Staff'])assert.equal(require('../premium').control(db,n,true,at+1),false)
  assert.ok(budget.deadline(db,'Staff',at)>at)
 }finally{db.close()}
})
