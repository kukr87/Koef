const test=require('node:test'),assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const justice=require('../public/justice'),engine=require('../public/engine')
const officials=require('../public/officials'),ledger=require('../officials')
const {matchCounts}=require('../public/report')
const crew=officials.assignment('GB',1,8,2),ref=officials.member('GB',1,crew.index,0)
const call=(kind,truth,roll=0,replay=0)=>justice.decide(kind,truth,kind==='line'?1:0,ref,80,95,roll,replay)
test('Factual reviews use radio. Only a potential direct red or a penalty sends the referee to the monitor',()=>{
 const off=call('line','offside'),goal=call('line','goal')
 assert.equal(off.initial,'goal')
 assert.equal(off.final,'offside')
 assert.equal(off.monitor,false)
 assert.equal(goal.initial,'offside')
 assert.equal(goal.final,'goal')
 const penalty=call('box','penalty'),dive=call('box','dive')
 assert.equal(penalty.initial,'play')
 assert.equal(penalty.final,'penalty')
 assert.equal(dive.initial,'penalty')
 assert.equal(dive.final,'dive')
 assert.ok(penalty.monitor&&dive.monitor)
 assert.equal(call('tackle','yellow',.95).checked,false)
 const red=call('tackle','red')
 assert.equal(red.initial,'yellow')
 assert.equal(red.final,'red')
 assert.ok(red.changed&&red.monitor)
 assert.equal(call('tackle','red',0,.99).final,'yellow')
 const report=justice.inspect([red,off,penalty].map(decision=>({decision})))
 assert.equal(report.changed,3)
 assert.deepEqual(report.grades.map(r=>r.grade),[7.5,8,10])
})
test('Final decisions govern score, dismissals, attempts and five minute playback',()=>{
 const sides=[engine.rival(2),engine.rival(4)],found=new Set()
 for(let seed=1;seed<=2500;seed++){
   const events=engine.simulate(sides,seed,crew)
   const times=justice.clock({events})
   assert.equal(times.at(-1),300000)
   assert.ok(times.slice(1).every((t,i)=>t>times[i]))
   const score=[0,0],sent=[[],[]]
   for(const e of events){
     const d=e.decision
     if(d?.changed)found.add(d.final)
     if(d?.kind==='line')assert.equal(e.goal,d.final==='goal')
     if(d?.kind==='box')assert.equal(e.type==='shot',d.final==='penalty')
     if(e.dismissed){
       assert.ok(e.second||d.final==='red')
       sent[e.side].push(e.id)
     }
     if(e.goal)score[e.side]++
     assert.deepEqual(score,e.score)
     if(justice.reviewTime(e))assert.ok(times[e.minute+1]-times[e.minute]>justice.reviewTime(e))
   }
   const end=engine.atMinute(sides,events,events.at(-1).minute)
   assert.deepEqual(end.sides.map(t=>t.dismissed||[]),sent)
   assert.deepEqual(matchCounts(events).map(c=>c.goals),score)
   assert.deepEqual(end.attempts,events.reduce((a,e)=>{if(e.type==='shot'||e.type==='appeal'||e.appeal)a[e.side]++;return a},[0,0]))
 }
 for(const type of ['goal','offside','dive','penalty','red','yellow'])assert.ok(found.has(type),type)
})
function database(){
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE offices(owner,country,division);INSERT INTO offices VALUES ('A','GB',1),('B','GB',2)")
 ledger.setup(db)
 return db
}
test('An uncorrected major mistake excludes the chief for two assignments, a VAR correction does not',()=>{
 const db=database()
 const book=(n,decision)=>{
   const key='A:8-league'+n
   const c=ledger.assign(db,'A',key,8,1)
   ledger.record(db,'A',key,8,1,[{decision}],c)
   return c.index
 }
 const culprit=book(1,call('box','penalty',0,.99))
 assert.notEqual(book(2,call('box','penalty')),culprit)
 assert.notEqual(book(3,call('box','penalty')),culprit)
 assert.equal(book(4,call('box','penalty')),culprit)
 assert.deepEqual(ledger.bans(db,'GB',1,8),{})
 db.close()
})
test('Best officials take finals. Promotions exchange permanent identities once per season',()=>{
 const db=database()
 for(const tier of [1,2])for(const index of [0,1])for(let k=0;k<3;k++){
   const c={country:'GB',tier,index,season:8}
   ledger.record(db,tier===1?'A':'B',tier+':'+index+':'+k,8,k,[{decision:call('tackle','red',index?1:0)}],c)
 }
 assert.equal(ledger.assign(db,'A','A:8-cup1',8,1).index,1)
 ledger.advance(db,'GB',9)
 ledger.advance(db,'GB',9)
 assert.equal(ledger.identities(db,'GB',1,9)[0].originTier,2)
 assert.equal(ledger.identities(db,'GB',2,9)[1].originTier,1)
 ledger.advance(db,'GB',10)
 assert.equal(ledger.identities(db,'GB',1,10)[0].originIndex,1)
 db.close()
})
test('VAR targets 0–4 checks with weights 10/52/30/5/3',()=>{
 const sides=[engine.rival(2),engine.rival(4)]
 const counts=[0,0,0,0,0]
 const exact=counts.slice()
 for(let n=0;n<100;n++)exact[justice.reviewCount(n)]++
 assert.deepEqual(exact,[10,52,30,5,3])
 for(let i=1;i<=650;i++){
   const log=engine.simulate(sides,1710000000000+i*86400000,crew)
   const {checks}=justice.inspect(log)
   assert.ok(checks<=4)
   counts[checks]++
   assert.equal(checks,log.filter(e=>e.decision?.checked).length)
   for(const e of log)if(e.decision&&!e.decision.checked){
     assert.equal(e.decision.final,e.decision.initial)
     assert.ok(!e.decision.changed&&!e.decision.monitor)
     assert.equal(justice.reviewTime(e),0)
   }
 }
 assert.ok(counts[0]/650>.05&&counts[0]/650<.15)
 assert.ok(counts.every(n=>n>0))
})
