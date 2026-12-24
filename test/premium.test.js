const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {setup,benefits,control}=require('../premium')
const {basePlayer}=require('../public/progression')
test('monthly point, training, transfers, tournament and inactivity rules',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec("CREATE TABLE users(name TEXT,seen INTEGER);CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,removed INTEGER DEFAULT 0);CREATE TABLE gifts(owner TEXT,id INTEGER,claimed INTEGER)")
  setup(db)
  const jan=Date.UTC(2026,0,1)
  const apply=(action,args={},premium=true,now=jan)=>benefits(db,'test',premium,{action,...args},now)
  const pick={id:1,skill:1}
  assert.ok(apply('boost',pick,false).error)
  assert.equal(apply('boost',pick).boosts.length,1)
  assert.ok(apply('boost',pick).error)
  assert.equal(apply('boost',pick,true,Date.UTC(2026,1,1)).boosts.length,2)
  assert.ok(apply('watch',{id:2},false).error)
  for(let id=1;id<=50;id++)assert.equal(apply('watch',{id}).watched.length,id)
  assert.equal(apply('watch',{id:51}).error,4)
  assert.equal(apply('buy',{id:1},false).balance,11450000)
  assert.ok(apply('buy',{id:1}).error)
  assert.equal(apply('check').watched.length,49)
  const training=apply('train',{...pick,intensity:100},false).training
  assert.equal(training.finish,undefined)
  const finish=apply('check').training.finish
  assert.ok(apply('check',{},false,finish).alert)
  assert.equal(apply('check',{},false,finish).boosts.length,3)
  assert.ok(apply('createCup',{title:'Cup'},false).error)
  const cup=apply('createCup',{title:'Cup'}).cups[0]
  for(const owner of ['a','b','c'])benefits(db,owner,true,{action:'joinCup',id:cup.id})
  assert.equal(apply('check').cups[0].members.length,4)
  assert.ok(benefits(db,'d',true,{action:'joinCup',id:cup.id}).error)
  for(const paid of [true,false]){
    control(db,String(paid),paid,jan)
    assert.equal(control(db,String(paid),paid,Date.UTC(2026,6,2)),!paid)
  }
  const capped=Array.from({length:35},(_,i)=>basePlayer(i+1)).find(p=>p.skills.includes(25))
  assert.ok(apply('boost',{id:capped.id,skill:capped.skills.indexOf(25)},true,Date.UTC(2026,2,1)).error)
  db.close()
})

test('bonus stops at 20, rejected requests preserve the monthly point, training can pass 20',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec('CREATE TABLE users(name TEXT,seen INTEGER);CREATE TABLE squad(owner TEXT,id INTEGER,removed INTEGER)')
  setup(db)
  const team=Array.from({length:35},(_,i)=>basePlayer(i+1))
  const pick=n=>{
    const p=team.find(p=>p.skills.includes(n))
    return {id:p.id,skill:p.skills.indexOf(n)}
  }
  const apply=(action,target,month)=>benefits(db,'coach',true,{action,...target,intensity:100},Date.UTC(2026,month,1))
  for(let n=20;n<=25;n++)assert.equal(apply('boost',pick(n),0).error,7)
  assert.equal(apply('boost',pick(19),0).boosts.length,1)
  assert.equal(apply('boost',pick(19),1).error,7)
  assert.equal(apply('boost',pick(18),1).boosts.length,2)
  assert.ok(apply('train',pick(19),1).training)
  db.close()
})
test('guest Premium follows the original session and preserves existing profiles',()=>{
  const {grantGuestPremium,sessionSeconds}=require('../premium')
  const db=new DatabaseSync(':memory:')
  db.exec(`CREATE TABLE offices(owner PRIMARY KEY,guest,joined);
    CREATE TABLE sessions(name);
    CREATE TABLE identity(owner PRIMARY KEY,premiumUntil,kit);
    INSERT INTO offices VALUES('visitor',1,100),('member',0,100),('gone',1,100),('new',1,200);
    INSERT INTO sessions VALUES('visitor'),('member'),('new');
    INSERT INTO identity VALUES('visitor',0,'blue');`)
  const profiles=()=>db.prepare('SELECT * FROM identity ORDER BY owner').all().map(r=>Object.values(r))
  grantGuestPremium(db,'new',200)
  const lifetime=sessionSeconds*1000
  assert.deepEqual(profiles(),[['new',200+lifetime,null],['visitor',0,'blue']])
  grantGuestPremium(db,null,300)
  grantGuestPremium(db,null,400)
  assert.deepEqual(profiles(),[['new',200+lifetime,null],['visitor',100+lifetime,'blue']])
  db.close()
})
