const test=require('node:test'),assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {dayMS,nextSession,workload,trainingPoints,projectGrowth,forecastTraining}=require('../public/drills')
const {recoveryHours,injuryRisk}=require('../public/engine')
const refs=require('../public/officials'),registry=require('../officials')
const tick=Date.UTC(2026,0,4,17),next=nextSession(tick)
const best={age:15,days:0,level:0,target:3,minutes:90,trainer:5,leader:10,assistant:5,intensity:70,next,tick}
test('Weekly growth follows target level, 70% ceiling, staff, minutes and linear age penalty',()=>{
 assert.equal(next-tick,7*dayMS)
 const plan=o=>projectGrowth({...best,...o}).map(g=>g.sessions)
 assert.deepEqual(plan({}),[1,2,3])
 assert.deepEqual(plan({intensity:100}),[1,2,3])
 assert.deepEqual(plan({minutes:45}),[2,4,6])
 assert.deepEqual(plan({intensity:35}),[2,4,6])
 assert.deepEqual(plan({minutes:0}),[])
 assert.deepEqual(plan({age:36}),[])
 for(let level=0;level<25;level++){
   const weeks=workload(15,level,5,10)/trainingPoints(70,5)
   assert.equal(weeks,[1,1,1,1,1,1,2,2,2,2,3,3,3,3,3,3,3,4,4,4,5,5,5,6,7][level])
   assert.deepEqual(plan({level,target:level+1}),[weeks])
   for(let age=15;age<=35;age++)assert.ok(Math.abs(workload(age,level,5,10)/87.5-weeks*(1+.01*(age-15)))<1e-10)
   assert.ok(workload(15,level,4,10)>workload(15,level,5,10))
   assert.ok(workload(15,level,5,9)>workload(15,level,5,10))
 }
 for(let n=1;n<=5;n++)assert.ok(trainingPoints(70,n)>trainingPoints(70,n-1))
 const p={id:1,age:15,days:101,skills:[0]}
 assert.equal(forecastTraining(p,0,{next,level:5,leadership:10,progress:{},ageTick:{1:tick}},87.5),next+7*dayMS)
})
test('Medical panel shares recovery hours and risk calculation with the match',()=>{
 for(let d=0;d<=5;d++){
   assert.equal(recoveryHours(4,d),Math.ceil(672*(100-5*d)/100))
   assert.ok(Math.abs(injuryRisk(90,d)/injuryRisk(90,0)-(1-.05*d))<1e-10)
 }
 assert.equal(recoveryHours(4,5),504)
})
test('Officials have disjoint permanent roles and national tiers, and rotate',()=>{
 const ids=new Set()
 for(const country of ['RU','GB'])for(const [i,n] of [30,40,50,70,130,260,320,380].entries()){
   assert.equal(refs.size(i+1),n)
   for(let j=0;j<n;j++){
     const c=refs.assignment(country,i+1,8,j)
     assert.deepEqual(c,refs.assignment(country,i+1,8,j+n))
     for(let role=0;role<3;role++){
       const {uid}=refs.member(country,c.tier,c.index,role)
       assert.ok(!ids.has(uid))
       ids.add(uid)
     }
   }
 }
})
test('Season reviews are reproducible, count second yellows, stay isolated and do not double count',()=>{
 const db=new DatabaseSync(':memory:')
 registry.setup(db)
 db.exec("CREATE TABLE offices(owner,country,division); INSERT INTO offices VALUES('test','RU',1)")
 const events=[{type:'card',yellow:true,minute:2},{type:'card',yellow:true,dismissed:true,minute:83},{type:'shot',minute:84,side:1,offside:true}]
 const c=registry.record(db,'test','test:league',8,1,events)
 const a=refs.review(c,events)
 assert.deepEqual(a,refs.review(c,events))
 assert.deepEqual([a.yellow,a.red,a.offside],[2,1,1])
 assert.ok(a.grades[0].grade<refs.review(c,[events[0]]).grades[0].grade)
 registry.record(db,'test','test:league',8,1,events)
 registry.record(db,'test','test:cup',8,31,[events[0]])
 assert.deepEqual(registry.seasonStats(db,'GB',1,8),[])
 assert.deepEqual(registry.seasonStats(db,'RU',2,8),[])
 assert.deepEqual(registry.seasonStats(db,'RU',1,9),[])
 const board=refs.standings(1,[],0,registry.seasonStats(db,'RU',1,8))
 assert.equal(board[0].games,2)
 assert.equal(board[0].yellow/board[0].games,1.5)
 assert.equal(board[0].red/board[0].games,.5)
 assert.equal(board[0].rank,1)
 assert.equal(board[1].rank,null)
 db.close()
})
