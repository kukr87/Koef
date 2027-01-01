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
 assert.throws(()=>act('role',{manager:'Staff',role:'admin'}))
 act('ban',{scope:'game',amount:7})
 assert.ok(admin.restriction(db,'Club','check','').stop)
 act('ban',{scope:'game',amount:0})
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
 market.act(db,'Club',{action:'list',id:2,amount:50000},now,before)
 market.act(db,'Staff',{action:'raise',id:1,amount:50000},now,buyer)
 market.settle(db,now+market.duration)
 assert.equal(act('view').club.balance,before+47500)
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
 INSERT INTO staffCountries VALUES('Staff','GB');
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
 INSERT INTO staffCountries VALUES('Staff','GB');
 CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,author TEXT,target TEXT,msg TEXT,time INTEGER);
 INSERT INTO posts VALUES(1,'Club','#t1','public',1),(2,'Club','Owner','private',2)`)
 for(const post of [1,2])admin.complain(db,'Owner',{post},4)
 db.exec('DELETE FROM posts')
 const ban={complaint:2,scope:'mail',amount:3}
 assert.throws(()=>act('ban',{...ban,scope:'forum'},'Staff'))
 assert.throws(()=>act('ban',{...ban,amount:1.5},'Staff'))
 assert.throws(()=>act('warn',{complaint:1,manager:'Staff'}))
 assert.equal(act('view').complaints[0].msg,'private')
 assert.equal(act('ban',ban,'Staff').pending,1)
 assert.ok(admin.restriction(db,'Club','post','Staff').denied)
 assert.throws(()=>act('warn',{complaint:2},'Staff'))
 assert.equal(act('warn',{complaint:1},'Staff').pending,0)
 assert.equal(act('view').club.warnings.length,2)
 db.close()
})
test('Reversing a resale restores the first club share and both trading balances',()=>{
 const {db,act}=fixture()
 const balance=manager=>act('view',{manager}).club.balance
 const clubs=['Club','Staff','Owner']
 const initial=clubs.map(balance)
 let time=Date.now()
 for(const [seller,buyer,player,lot] of [['Club','Staff',2,1],['Staff','Owner',100000001,2]]){
  if(lot===2)require('./playedFriendly.cjs')(db,seller,player,time+=8000000)
  market.act(db,seller,{action:'list',id:player,amount:50000},time,balance(seller))
  market.act(db,buyer,{action:'raise',id:lot,amount:50000},time,balance(buyer))
  time+=market.duration
  market.settle(db,time)
 }
 assert.equal(balance('Club'),initial[0]+47500+4000)
 act('reverse',{id:2,manager:'Staff'})
 assert.deepEqual(clubs.map(balance),[initial[0]+47500,initial[1]-50000,initial[2]])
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
  db.exec(`CREATE TABLE awardGames(season INTEGER);CREATE TABLE playerCareerGames(season INTEGER);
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

test('Country appointments are owner-only, unique and revoked with the staff role',()=>{
 const {db,act}=fixture()
 try{
  const assign=countries=>act('assignCountries',{manager:'Staff',countries})
  assert.throws(()=>assign(['RU']))
  act('role',{manager:'Staff',role:'moderator'})
  assign(['RU','GB','RU'])
  const assigned=()=>admin.officials(db).find(s=>s.owner==='Staff')?.countries
  assert.deepEqual(assigned(),['GB','RU'])
  assert.throws(()=>assign(['RU','XX']))
  assert.throws(()=>act('assignCountries',{manager:'Staff',countries:[]},'Staff'))
  assert.deepEqual(assigned(),['GB','RU'])
  assert.throws(()=>act('role',{manager:'Staff',role:'admin'}))
  assert.deepEqual(assigned(),['GB','RU'])
  assert.throws(()=>act('assignCountries',{manager:'Staff',countries:[]},'Staff'))
  assign([])
  assert.deepEqual(assigned(),[])
  assign(['GB'])
  act('role',{manager:'Staff',role:'user'})
  assert.equal(assigned(),undefined)
  act('role',{manager:'Staff',role:'moderator'})
  assert.deepEqual(assigned(),[])
  assert.equal(act('assignCountries',{manager:'Owner',countries:['RU']}).officials[0].countries[0],'RU')
 }finally{db.close()}
})

test('Staff can lock and reopen topics, the owner can rename them and all edits are logged',()=>{
 const {db,act}=fixture(),network=require('../social')
 try{
  db.exec('CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time);CREATE TABLE friends(owner,name);CREATE TABLE releases(author,created,subject)')
  network.setup(db)
  const ask=q=>network.social(db,'Club',q,Date.now())
  const id=ask({action:'thread',branch:0,msg:'First',subject:'Topic'}).opened
  const reply=()=>ask({action:'respond',thread:id,msg:'Second'})
  act('role',{manager:'Staff',role:'moderator'})
  assert.throws(()=>act('threadTitle',{id,subject:'New'},'Staff'))
  assert.throws(()=>act('threadLock',{manager:'Owner',id,locked:true}))
  act('threadLock',{id,locked:true},'Staff')
  assert.equal(reply().error,1)
  assert.equal(ask({thread:id}).discussion.length,1)
  act('threadLock',{id,locked:false},'Staff')
  assert.equal(reply().discussion.length,2)
  assert.throws(()=>act('role',{manager:'Staff',role:'admin'}))
  act('threadTitle',{id,subject:'New'})
  assert.equal(ask({}).threads[0].subject,'New')
  assert.equal(db.prepare("SELECT count(*) n FROM audit129 WHERE op LIKE 'thread%'").get().n,3)
 }finally{db.close()}
})

test('Review follows reporter country, live moderator assignments and one penalty per decision',()=>{
 const {db,act}=fixture()
 try{
  db.exec(`CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time);
   INSERT INTO posts VALUES(1,'Club','Owner','Private',1),(2,'Club','#t1','Forum',2);
   UPDATE offices SET country='RU' WHERE owner='Owner'`)
  const paid=act('premium',{manager:'Staff',amount:1}).club.premiumUntil
  const end=act('role',{manager:'Staff',role:'moderator'}).club.premiumUntil
  assert.ok(end>paid)
  const assign=countries=>act('assignCountries',{manager:'Staff',countries})
  assign(['GB'])
  admin.complain(db,'Owner',{post:1,reason:'spam'},5)
  db.exec("UPDATE offices SET country='GB' WHERE owner='Owner'")
  admin.complain(db,'Owner',{post:2},6)
  const review=(extra={})=>admin.review(db,'Staff',{id:1,decision:'ban',amount:12,scope:'both',reason:'spam',manager:'Owner',...extra})
  assert.equal(admin.queue(db,'Club',20),undefined)
  assert.equal(admin.queue(db,'Owner').pending,2)
  assert.deepEqual(admin.queue(db,'Staff',20).items.map(x=>x.msg),['Forum'])
  assert.throws(()=>review())
  assert.throws(()=>review({decision:'resolve'}))
  assign(['RU','GB'])
  assert.equal(admin.queue(db,'Staff',20).items[1].reason,'spam')
  for(const extra of [{scope:'game'},{amount:0},{amount:-2},{amount:1.2},{reason:''}])assert.throws(()=>review(extra))
  assert.equal(admin.queue(db,'Staff').pending,2)
  assert.ok(review().ok)
  assert.throws(()=>review())
  const {blocks,warnings}=act('view').club
  assert.equal(blocks.length,2)
  assert.equal(warnings.length,1)
  assert.equal(blocks[0].until-warnings[0].stamp,12*86400000)
  assert.ok(review({id:2,scope:'mail',amount:-1}).ok)
  assert.equal(act('view').club.blocks.find(b=>b.scope==='mail').until,253402300799000)
  act('role',{manager:'Staff',role:'user'})
  admin.renew(db,end)
  assert.equal(act('view',{manager:'Staff'}).club.premiumUntil,end)
  assert.throws(()=>review())
 }finally{db.close()}
})

test('Review keeps full mail and forum evidence, author profile and links after post deletion',()=>{
 const {db,act}=fixture()
 try{
  db.exec(`ALTER TABLE identity ADD COLUMN shield INTEGER;
   ALTER TABLE identity ADD COLUMN letter INTEGER;
   CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time);
   UPDATE offices SET country='RU',division=2 WHERE owner='Club'`)
  act('role',{manager:'Staff',role:'moderator'})
  act('assignCountries',{manager:'Staff',countries:['GB']})
  const id=directory.club(db,'Club')
  const text=n=>'[club:'+id+']\n'+'я'.repeat(n-('[club:'+id+']\n').length)
  for(const [post,target,length] of [[1,'#t9',1000],[2,'Owner',500]]){
   db.prepare("INSERT INTO posts VALUES(?,'Club',?,?,1)").run(post,target,text(length))
   assert.ok(admin.complain(db,'Owner',{post,reason:'Check '+post},2).ok)
  }
  db.exec('DELETE FROM posts')
  const {items}=admin.queue(db,'Staff',20)
  const social={discussion:[]}
  directory.decorate(db,social,items)
  assert.deepEqual(items.map(c=>[c.msg,c.reason]),[[text(500),'Check 2'],[text(1000),'Check 1']])
  assert.equal(social.profiles.Club.id,id)
  assert.equal(social.profiles.Club.country,'RU')
  assert.equal(social.profiles.Club.division,2)
  assert.equal(social.links['club:'+id].owner,'Club')
 }finally{db.close()}
})

test('Complaint decisions send a single private notice and resolving without measures sends none',()=>{
 const {db,act}=fixture()
 try{
  act('role',{manager:'Staff',role:'moderator'})
  act('assignCountries',{manager:'Staff',countries:['GB']})
  db.exec("CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time)")
  for(const id of [1,2,3]){
   db.prepare("INSERT INTO posts VALUES(?,'Club','Owner','message',1)").run(id)
   admin.complain(db,'Owner',{post:id,reason:'private details'},2)
  }
  const review=(id,decision)=>admin.review(db,'Staff',{id,decision,scope:'both',amount:6,reason:'Moderator text'})
  review(1,'resolve')
  assert.equal(admin.notices(db,'Club',false).unread,0)
  assert.equal(act('view').club.warnings.length,0)
  review(2,'warn')
  assert.throws(()=>review(2,'ban'))
  assert.equal(act('view').club.blocks.length,0)
  review(3,'ban')
  assert.equal(admin.notices(db,'Owner',false).unread,0)
  assert.equal(admin.notices(db,'Club',false).unread,2)
  const {items}=admin.notices(db,'Club',true)
  assert.deepEqual(items.map(i=>[i.scope,i.days,i.reason]),[['both',6,'Moderator text'],[null,null,'Moderator text']])
  assert.doesNotMatch(JSON.stringify(items),/private details|Owner|Staff/)
  assert.equal(admin.notices(db,'Club',false).unread,0)
  assert.equal(act('view').club.warnings.length,2)
 }finally{db.close()}
})

test('Moderator complaints are private to the owner across inbox and admin actions',()=>{
 const {db,act}=fixture()
 try{
  db.exec(`INSERT INTO roles129 VALUES ('Staff','moderator'),('Club','moderator');
   INSERT INTO staffCountries VALUES ('Staff','GB');
   CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time);
   INSERT INTO posts VALUES(1,'Owner','#t1','a',1),(2,'Club','#t1','b',1),(3,'Owner','Club','c',1),(4,'Staff','#t1','d',1)`)
  for(const post of [1,2,3,4])assert.ok(admin.complain(db,post===2?'Owner':'Club',{post},2).ok)
  const review=(id,decision,scope='both')=>admin.review(db,'Staff',{id,decision,scope,amount:2,reason:'test'})
  assert.throws(()=>review(1,'ban','game'))
  assert.throws(()=>act('ban',{manager:'Owner',amount:2,scope:'mail'},'Staff'))
  assert.ok(review(1,'resolve').ok)
  for(const decision of ['resolve','warn','ban'])assert.throws(()=>review(2,decision))
  assert.throws(()=>act('resolve',{id:2},'Staff'))
  assert.deepEqual(admin.queue(db,'Staff',20,0,'moderators').items.map(c=>c.id),[3])
  const q=admin.queue(db,'Owner',20,0,'moderators')
  assert.deepEqual(q.counts,{managers:1,moderators:2})
  assert.deepEqual(q.items.map(c=>c.id),[4,2])
  assert.deepEqual(admin.queue(db,'Owner',20,0,'managers').items.map(c=>c.id),[3])
  assert.ok(admin.review(db,'Owner',{id:2,decision:'warn',reason:'test'}).ok)
  assert.ok(review(3,'ban').ok)
  assert.equal(admin.notices(db,'Owner',false).unread,1)
  for(const target of ['Club','#league'])assert.ok(admin.restriction(db,'Owner','post',target).denied)
  assert.equal(admin.restriction(db,'Owner','desk',''),undefined)
  assert.equal(admin.role(db,'Owner'),'owner')
  for(const decision of ['resolve','warn','ban'])assert.throws(()=>review(4,decision))
  assert.equal(admin.queue(db,'Staff').pending,0)
  assert.equal(admin.queue(db,'Owner').pending,1)
 }finally{db.close()}
})
test('Owner mail supports one recipient or a snapshot of registered human managers',()=>{
 const {db,act}=fixture()
 const msg={scope:'single',subject:'News',body:'Hello'}
 assert.throws(()=>act('announce',{...msg,manager:'unknown'}))
 assert.throws(()=>act('announce',msg,'Staff'))
 assert.equal(act('announce',msg).sent,1)
 assert.equal(admin.notices(db,'Club',false).unread,1)
 assert.equal(admin.notices(db,'Owner',false).unread,0)
 assert.equal(admin.notices(db,'Club',true).items[0].body,'Hello')
 assert.equal(admin.notices(db,'Club',false).unread,0)
 db.exec("UPDATE offices SET guest=1 WHERE owner='Staff'")
 assert.equal(act('announce',{...msg,manager:'',scope:'all'}).sent,2)
 assert.equal(admin.notices(db,'Staff',false).unread,0)
 assert.equal(admin.notices(db,'Owner',false).unread,1)
 db.close()
})
test('Private reports stay private after role changes and count in both owner inbox views',()=>{
 const {db,act}=fixture()
 try{
  db.exec(`INSERT INTO roles129 VALUES ('Staff','moderator');
   INSERT INTO staffCountries VALUES ('Staff','GB');
   CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time);
   INSERT INTO posts VALUES(1,'Club','Owner','private',1),(2,'Club','#t1','forum',2)`)
  admin.complain(db,'Owner',{post:1},3)
  assert.equal(admin.queue(db,'Staff').pending,1)
  act('role',{role:'moderator'})
  admin.complain(db,'Owner',{post:2},4)
  act('role',{role:'user'})
  assert.equal(admin.queue(db,'Staff').pending,0)
  assert.equal(admin.queue(db,'Owner',20,0,'managers').total,2)
  assert.deepEqual(admin.queue(db,'Owner',20,0,'moderators').items.map(c=>c.msg),['forum','private'])
 }finally{db.close()}
})
test('Permanent profile game ban respects assignments, rank, login and active sessions',()=>{
 const {db,act}=fixture()
 try{
  db.exec("INSERT INTO roles129 VALUES ('Staff','moderator')")
  const ban=(actor,target,reason='abuse')=>admin.permanentGameBan(db,actor,target,reason)
  assert.throws(()=>ban('Staff','Club'))
  act('assignCountries',{manager:'Staff',countries:['GB']})
  assert.throws(()=>ban('Staff','Staff'))
  assert.throws(()=>ban('Staff','Owner'))
  assert.throws(()=>ban('Club','Staff'))
  assert.throws(()=>ban('Staff','Club',' '))
  assert.ok(ban('Staff','Club').ok)
  assert.equal(admin.gameBanAccess(db,'Staff','Club'),'blocked')
  assert.throws(()=>ban('Staff','Club'))
  for(const action of ['login','check'])assert.equal(admin.restriction(db,'Club',action).until,253402300799000)
  act('ban',{scope:'game',amount:0})
  assert.equal(admin.restriction(db,'Club','login'),undefined)
  assert.ok(ban('Owner','Staff').ok)
 }finally{db.close()}
})
