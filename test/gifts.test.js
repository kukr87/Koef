const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const giftMailbox=require('../gifts')
test('Premium monthly grant, ownership, reveal and unique claim',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(`CREATE TABLE gifts(id INTEGER PRIMARY KEY,owner TEXT,period TEXT,created INTEGER,opened INTEGER DEFAULT 0,claimed INTEGER DEFAULT 0,UNIQUE(owner,period));
    CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,removed INTEGER DEFAULT 0,PRIMARY KEY(owner,id));
    INSERT INTO squad VALUES ('A',1,36,0);`)
  const jan=Date.UTC(2026,0,31,23,59)
  const feb=jan+60000
  const call=(action='check',request={},date=jan,owner='A',premium=true)=>giftMailbox(db,owner,premium,action,request,date)
  assert.equal(call('check',{},jan,'A',false).gifts.length,0)
  const giftId=call().gifts[0].id
  assert.equal(call().gifts.length,1)
  assert.equal(call('claimGift',{giftId}).error,1)
  assert.equal(call('openGift',{giftId},jan,'B').error,1)
  call('openGift',{giftId})
  call('claimGift',{giftId})
  call('claimGift',{giftId})
  assert.deepEqual(db.prepare('SELECT num FROM squad ORDER BY num').all().map(x=>x.num),[1,36])
  assert.equal(call('check',{},feb,'A',false).gifts.length,1)
  assert.equal(call('check',{},feb).gifts.length,2)
  assert.equal(call('check',{},feb).gifts.length,2)
  db.close()
})
