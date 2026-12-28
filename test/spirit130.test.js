const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const s=require('../transferSpirit')
const {calendar,season,week}=require('../fixtures')
const start=Date.UTC(2026,1,3),kickoff=start+6*week+2*86400000
function simulate(){
 const db=new DatabaseSync(':memory:'),state={spirit:7}
 s.setup(db)
 return {db,state,value(at){s.update(db,'Club',state,calendar(kickoff,at),at);return state.spirit}}
}
test('Sales affect morale from the second completed deal, reversing and season reset are idempotent',()=>{
 const {db,value}=simulate()
 for(let k=1;k<=4;k++){
  s.sold(db,'Club',k,start+k)
  s.sold(db,'Club',k,start+k)
  assert.equal(value(start+k),7-.25*(k-1))
 }
 s.cancel(db,'sale',1)
 assert.equal(value(start+5),6.5)
 assert.equal(value(start+5),6.5)
 assert.equal(value(start+season),5)
 s.sold(db,'Club',5,start+season+1)
 assert.equal(value(start+season+1),5)
 s.sold(db,'Club',6,start+season+2)
 assert.equal(value(start+season+2),4.75)
})
test('Each of the six temperaments has the expected probability for either type of purchase',()=>{
 for(const kind of ['direct','auction'])for(const [temper,chance] of [10,40,10,35,15,15].entries()){
  const {db,value}=simulate()
  s.purchase(db,'Club',kind,1,start,temper,()=>chance/100)
  assert.equal(value(start),7)
  s.purchase(db,'Club',kind,2,start+1,temper,()=>chance/100-.001)
  assert.equal(value(start+1),6)
  assert.equal(value(start+2),6)
  s.cancel(db,kind,2)
  assert.equal(value(start+3),7)
  db.close()
 }
})
