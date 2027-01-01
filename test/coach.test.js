const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {formations,slotsFor,trains,nextSession,dayMS}=require('../public/drills')
const {coach,setup}=require('../coach')
test('Positional rules for all formations',()=>{
  for(const shape of formations){
    const slots=slotsFor(shape)
    assert.equal(slots.length,11)
    assert.deepEqual([0,1,2,3,4,5,6].map(k=>slots.filter(s=>trains(s,k)).length),[1,...shape.split('-').map(Number),4,Number(shape[2])+Number(shape[4]),11])
    assert.ok(slots.filter(s=>s.line===3).every(s=>trains(s,5)))
  }
})
test('UTC sessions run once, weekly reports, stamina and formation memory',()=>{
 const db=new DatabaseSync(':memory:')
 const thu=Date.UTC(2026,0,1,12)
 assert.equal(nextSession(thu-1),thu+3*dayMS+7*3600000)
 assert.equal(nextSession(thu+4*dayMS),thu+10*dayMS+7*3600000)
 db.exec(`CREATE TABLE squad(owner,id,removed);
 CREATE TABLE orders(owner,fixture,plan);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,${thu});
 CREATE TABLE upgrades(owner,period,id,skill);
 CREATE TABLE alerts(owner PRIMARY KEY,id,skill);`)
 setup(db)
 const lineup=Array.from({length:11},(_,i)=>i+1)
 db.prepare('INSERT INTO orders VALUES(?,?,?)').run('m','league-8-13',JSON.stringify({formation:'2-5-3',lineup}))
 const check=(n,action='check',intensity=100)=>coach(db,'m',thu+n*dayMS,{action,source:'league',skill:5,intensity},false)
 assert.equal(check(-3,'schedule',101).error,1)
 assert.equal(check(-3,'schedule').reports.length,0)
 assert.equal(check(1).reports.length,0)
 const {trainingIds,autoEleven}=require('../public/drills')
 const trainingCount=trainingIds([{formation:'2-5-3',lineup}],5).length
 const state=check(4)
 assert.equal(state.experience['2-5-3'],1)
 assert.equal(state.reports[0].rows.length,trainingCount)
 for(const r of state.reports[0].rows){
   assert.equal(r.minutes,90)
   assert.equal(r.energy,r.stamina-1)
 }
 assert.deepEqual(check(4).reports,state.reports)
 check(4,'schedule',60)
 const next=check(11)
 assert.equal(next.reports[0].rows[0].energy,next.reports[0].rows[0].stamina+2)
 assert.equal(next.experience['2-5-3'],1)
 assert.ok(check(140).reports.flatMap(r=>r.rows).some(r=>r.level>r.old))
 db.close()
})
test('Age 36 stops development and applies gradual losses regardless of coach level',()=>{
 const db=new DatabaseSync(':memory:')
 const start=Date.UTC(2026,0,1,11)
 db.exec(`CREATE TABLE squad(owner,id,removed);
 CREATE TABLE orders(owner,fixture,plan);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,${start});
 CREATE TABLE upgrades(owner,period,id,skill);
 CREATE TABLE alerts(owner PRIMARY KEY,id,skill);`)
 setup(db)
 const initial=coach(db,'old',start,{action:'check'},false)
 for(const id in initial.start)initial.start[id]-=(36-initial.ages[id].age)*102*dayMS
 initial.level=5;initial.leadership=10
 db.prepare('UPDATE coaching SET state=?').run(JSON.stringify(initial))
 const state=coach(db,'old',start+35*dayMS,{action:'check'},false)
 assert.equal(db.prepare('SELECT COUNT(*) as n FROM upgrades').get().n,0)
 assert.ok(Object.keys(state.loss).length>0)
 assert.ok(state.reports.some(r=>r.rows.some(p=>p.level===p.old-1)))
 db.close()
})
test('staff bonuses follow the five levels, affect eligible sessions and keep form below 26',()=>{
 const {trainingPoints,spiritGain}=require('../public/drills')
 assert.deepEqual(spiritGain,[0,.25,.5,1,2,3])
 assert.deepEqual([1,2,3,4,5].map(level=>trainingPoints(100,level)),[73.5,77,80.5,84,87.5])
 const db=new DatabaseSync(':memory:')
 const at=Date.UTC(2026,0,1,12)
 db.exec(`CREATE TABLE squad(owner,id,removed);
 CREATE TABLE orders(owner,fixture,plan);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,${at});
 CREATE TABLE upgrades(owner,period,id,skill);
 CREATE TABLE alerts(owner PRIMARY KEY,id,skill);`)
 setup(db)
 const check=time=>coach(db,'Max',time,{},false,[0,0,5,5])
 check(at-10)
 const first=check(at+4*dayMS)
 assert.ok(Object.values(first.progress).includes(87.5))
 const month=check(at+35*dayMS)
 const {basePlayer}=require('../public/progression')
 assert.ok(Object.values(month.form).some(n=>n>=2))
 for(const [id,n] of Object.entries(month.form)){
   assert.ok(n<=15&&basePlayer(+id).fitness+n<=25)
 }
 db.close()
})
test('TRIUMPH training days, age ratio, coach, leadership and exact projection',()=>{
 const {trainingDays,workload,trainingPoints,forecastTraining}=require('../public/drills')
 assert.deepEqual([1,2,3,4,5,6].map(trainingDays),[7,7,7,7,7,7])
 for(let level=1;level<=24;level++){
   for(let age=15;age<=35;age++){
     const cost=workload(age,level)
     if(age<35)assert.ok(Math.abs(workload(age+1,level)/workload(15,level)-(1+.01*(age+1-15)))<1e-10)
     assert.ok(workload(age,level+1)>=cost)
     assert.ok(workload(age,level,5,7)<cost)
     assert.ok(workload(age,level,4,10)<cost)
   }
 }
 const db=new DatabaseSync(':memory:')
 const thu=Date.UTC(2026,0,1,12)
 db.exec(`CREATE TABLE squad(owner,id,removed);INSERT INTO squad VALUES('team',60,0);
 CREATE TABLE orders(owner,fixture,plan);CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,${thu});
 CREATE TABLE upgrades(owner,period,id,skill);CREATE TABLE alerts(owner PRIMARY KEY,id,skill);`)
 setup(db)
 const p={id:60,age:15,days:0,skills:Array(7).fill(1),role:0,fitness:15,stamina:18,total:7}
 const plan={formation:'4-4-2',lineup:[60,2,3,4,5,6,7,8,9,10,11]}
 for(const f of ['league-8-13','cup-8-64'])db.prepare('INSERT INTO orders VALUES(?,?,?)').run('team',f,JSON.stringify(plan))
 const incoming={60:structuredClone(p)}
 const run=(time,request={})=>coach(db,'team',time,request,false,[0,0,0,0],incoming)
 let state=run(thu-3*dayMS,{action:'schedule',skill:0,intensity:80})
 for(const days of [3,2,2,2]){
   const eta=forecastTraining({...p,...state.ages[p.id]},0,state,trainingPoints(80))
   let expected=state.next
   for(let i=1;i<days;i++)expected=nextSession(expected)
   assert.equal(eta,expected)
   run(eta-1)
   const count=()=>db.prepare('SELECT COUNT(*) n FROM upgrades WHERE id=60').get().n
   assert.equal(count(),p.skills[0]-1)
   state=run(eta)
   assert.equal(count(),p.skills[0])
   // Only update the forecast input. The server still uses original skills.
   p.skills[0]++
 }
 db.close()
})

test('Only eligible minutes count, including real conditional and injury substitutions',()=>{
 const {trainingMinutes,trainingPoints}=require('../public/drills')
 const lineup=Array.from({length:11},(_,i)=>i+1)
 const league={formation:'4-4-2',lineup,subs:[{out:2,in:12,minute:50,when:0}]}
 const cup={formation:'4-4-2',lineup:[1,11,3,4,5,6,7,8,9,10,2]}
 const load=trainingMinutes([league,cup],1)
 assert.equal(load.get(2),50)
 assert.equal(load.get(12),40)
 assert.equal(load.get(3),90)
 assert.equal(trainingPoints(80,5,45),43.75)
 assert.equal(trainingMinutes([league,league],1).get(2),90)
 assert.equal(trainingMinutes([league,league],1).get(12),80)
 const actual={...league,changes:[{out:2,in:12,minute:15},{out:12,in:13,minute:60}]}
 const wing=trainingMinutes([actual],4)
 assert.equal(wing.get(2),15)
 assert.equal(wing.get(12),45)
 assert.equal(wing.get(13),30)
 assert.equal(trainingMinutes([{...league,changes:[]}],1).get(2),90)
 assert.equal(trainingMinutes([{...league,changes:[{out:2,in:12,minute:90}]}],1).has(12),false)
})
test('Server records the minutes of a played match once and splits the credit',()=>{
 const db=new DatabaseSync(':memory:')
 const thu=Date.UTC(2026,0,1,12)
 db.exec(`CREATE TABLE squad(owner,id,removed);CREATE TABLE orders(owner,fixture,plan);
 CREATE TABLE calendar(season,kickoff);INSERT INTO calendar VALUES(8,${thu-3*3600000});
 CREATE TABLE upgrades(owner,period,id,skill);CREATE TABLE alerts(owner PRIMARY KEY,id,skill);`)
 setup(db)
 const lineup=Array.from({length:11},(_,i)=>i+1)
 const league={formation:'4-4-2',lineup,subs:[{out:2,in:12,minute:45,when:0}],bench:[13,12,14,15,16,17],moves:Array(11).fill(0),tactic:0,effort:0}
 const insert=db.prepare("INSERT INTO orders VALUES('club',?,?)")
 insert.run('league-8-13',JSON.stringify(league))
 insert.run('cup-8-64',JSON.stringify({formation:'4-4-2',lineup:[1,11,3,4,5,6,7,8,9,10,2]}))
 const check=time=>coach(db,'club',time,{},false,[0,0,5,0])
 check(thu-4*3600000)
 const first=check(thu+4*dayMS)
 assert.equal(first.xp[2],.15)
 assert.equal(first.xp[12],.05)
 assert.deepEqual(check(thu+4*dayMS).xp,first.xp)
 assert.equal(first.progress['2-1'],43.75)
 assert.equal(first.progress['12-1'],43.75)
 db.exec("DELETE FROM orders WHERE fixture='league-8-13'")
 const report=check(thu+4*dayMS).reports[0].rows
 assert.equal(report.find(r=>r.id===2).minutes,45)
 assert.equal(report.find(r=>r.id===12).minutes,45)
 db.close()
})
