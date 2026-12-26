const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const fixtures=require('../fixtures')
const {dayMS,ageAt,trainingMinutes,trainingPoints,workload,projectGrowth}=require('../public/drills')
const engine=require('../public/engine')
const thu=Date.UTC(2026,0,1,14)
test('Five-minute minimum, linear age difference and 102-day birthday',()=>{
 const lineup=Array.from({length:11},(_,i)=>i+1)
 const calc=m=>trainingMinutes([{formation:'4-4-2',lineup,subs:[{out:2,in:12,minute:m}]}],1).get(12)||0
 assert.deepEqual([90,89,85,84,45].map(calc),[0,5,5,6,45])
 assert.equal(trainingPoints(70,0,5),70*5/90)
 assert.equal(trainingPoints(90,0,0),0)
 assert.deepEqual(ageAt({age:15,days:101},thu,thu+dayMS),{age:16,days:0})
 for(const age of [16,17,18,35])assert.ok(Math.abs(workload(age,3)/workload(15,3)-(1+.01*(age-15)))<1e-9)
 const target=projectGrowth({age:15,days:0,level:1,target:5,minutes:90,trainer:4,leader:7,assistant:0,intensity:80,next:thu+3*dayMS+3*3600000,tick:thu-dayMS})
 assert.deepEqual(target.map(g=>g.sessions),[2,3,5,6])
})
test('15 weeks with 30 league rounds and one confirmed friendly per free Thursday',()=>{
 const cal=fixtures.calendar(thu,thu)
 assert.equal(cal.rounds.length,30)
 assert.equal(new Set(cal.rounds.map(g=>g.opponent)).size,15)
 assert.ok(cal.rounds.every((g,i)=>new Date(g.at).getUTCDay()===(i%2?6:2)))
 assert.equal(fixtures.calendar(thu,cal.start+fixtures.season).number,9)
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE users(name TEXT,seen INTEGER); INSERT INTO users VALUES('a',0),('b',0),('c',0);
 CREATE TABLE squad(owner,id,num,listed,removed);`)
 for(const mod of ['community','coach','office','premium','auction'])require('../'+mod).setup(db)
 db.prepare('UPDATE calendar SET kickoff=?').run(thu)
 fixtures.setup(db)
 const now=thu-5*dayMS,at=thu
 const act=(user,action,more={})=>fixtures.manage(db,user,{action,...more},now,false)
 assert.ok(act('a','invite26',{guest:'b',at:thu+5*dayMS}).error)
 for(const name of ["a","b"])require("../coach").coach(db,name,now,{},false)
 db.exec("UPDATE coaching SET state=json_set(state,'$.eliminated.8',1)")
 const id=act('a','invite26',{guest:'b',at}).games[0].id
 assert.ok(act('c','accept26',{id}).error)
 assert.equal(act('b','accept26',{id}).games[0].status,1)
 assert.ok(act('c','invite26',{guest:'a',at}).error)
 fixtures.settle(db,thu+fixtures.duration)
 const result=JSON.parse(db.prepare('SELECT result FROM friendlies').get().result)
 assert.equal(result.length,2)
 assert.deepEqual(result[0].score,result[1].score)
 assert.ok(!require('../coach').coach(db,'a',thu+fixtures.duration,{},false).appearances.some(g=>g?.at===at+fixtures.duration))
 db.close()
})
test('Specialists, set pieces and open play share the match budget',()=>{
 const a=engine.rival(7),b=engine.rival(14)
 for(const p of Object.values(a.players))if(p.role)p.specialty=0
 a.taker=a.lineup[4]
 const log=engine.simulate([a,b],4423).filter(e=>e.type==='shot')
 assert.ok(log.length<=15&&log.length>=10)
 assert.ok(log.some(e=>e.creative))
 assert.ok(log.some(e=>e.setPiece!=null))
 assert.ok(log.every(e=>!e.creative||e.setPiece==null))
 const before=engine.rate(a).total
 a.players[a.lineup[1]].fitness-=3
 assert.ok(engine.rate(a).total<before)
})
test('Season rotates after the 30th league match and all matches stay within the seven-day credit window',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE squad(owner,id,removed);CREATE TABLE orders(owner,fixture,plan);
 CREATE TABLE calendar(season INTEGER PRIMARY KEY,kickoff);INSERT INTO calendar VALUES(8,${thu});
 CREATE TABLE upgrades(owner,period,id,skill);CREATE TABLE alerts(owner PRIMARY KEY,id,skill);`)
 const coaching=require('../coach')
 coaching.setup(db)
 fixtures.setup(db)
 const read=now=>coaching.coach(db,'A',now,{},false)
 read(thu-dayMS)
 const end=fixtures.calendar(thu,thu).rounds.at(-1).at+fixtures.duration
 const state=read(end)
 assert.equal(Object.keys(state.scores).filter(k=>k.startsWith('league')).length,18)
 assert.ok(state.scores.cup128)
 assert.ok(state.appearances.every(g=>g.at>end-fixtures.week))
 const next=read(end+5*dayMS)
 assert.ok(next.scores.league1)
 assert.equal(next.scores.league30,undefined)
 db.close()
})