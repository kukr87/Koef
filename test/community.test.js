const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {setup,community}=require('../community')

test('Premium releases, shared replies and a single reversible vote per manager',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(`CREATE TABLE identity(owner,premiumUntil);
    INSERT INTO identity VALUES('Manager',201),('Reader',99);
    CREATE TABLE posts(id,author,msg,time,target);
    CREATE TABLE clubs(owner,appearance);
    CREATE TABLE squad(owner,id,removed);
    INSERT INTO squad VALUES('Reader',2,1);`)
  setup(db)
  const send=(action,fields={},user='Reader')=>community(db,user,user==='Manager',false,{action,...fields},100)
  assert.ok(send('publish',{subject:'Club',msg:'News'}).error)
  const news=send('publish',{subject:'Club',msg:'News'},'Manager')
  assert.deepEqual(news.participants,['Manager'])
  const id=news.releases[0].id
  assert.equal(send('reply',{id,msg:'Hi'}).releases[0].replies[0].author,'Reader')
  for(const [value,score] of [[1,1],[-1,-1],[-1,0]])
    assert.equal(send('vote',{id,value}).releases[0].score,score)
  const plan={formation:'4-4-2',lineup:[1,2,3,4,5,6,7,8,9,10,11]}
  assert.ok(send('order',plan).error)
  plan.lineup[1]=3
  assert.ok(send('order',plan).error)
  plan.lineup[1]=12
  assert.equal(send('order',plan).error,8)
  plan.captain=1
  assert.equal(send('order',plan).error,8)
  plan.taker=22
  assert.equal(send('order',plan).error,8)
  plan.taker=12
  assert.deepEqual(send('order',plan).order,plan)
  const cup={...plan,cup:true,captain:3}
  assert.equal(send('order',cup).cupOrder.captain,3)
  assert.equal(send('check').order.captain,1)
  assert.equal(send('order',{...plan,captain:35}).error,8)
  assert.deepEqual(send('check').order,plan)
  assert.equal(send('check',{},'Manager').order,null)
  const custom={...plan,zones:[0,-2,-1,0,1,-1,0,1,2,-1,0],bench:[13,14,15,16,17,18],moves:Array(11).fill(0),effort:0,tactic:0,subs:[]}
  assert.deepEqual(send('order',custom).order,custom)
  assert.ok(send('order',{...custom,zones:custom.zones.with(1,-1)}).error)
  assert.deepEqual(send('check').order,custom)
  db.close()
})
