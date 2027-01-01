const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const engine=require('../public/engine')
const {nextSession,dayMS,projectGrowth}=require('../public/drills')
const fixtures=require('../fixtures'),coach=require('../coach'),office=require('../office'),community=require('../community')
const thu=Date.UTC(2026,0,1,14)
function database(){
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE users(name TEXT,seen INTEGER);CREATE TABLE identity(owner,premiumUntil);CREATE TABLE clubs(owner,appearance);CREATE TABLE posts(id,author,target,msg,time);INSERT INTO users VALUES('a',0),('b',0),('c',0);CREATE TABLE squad(owner,id,num,listed,removed);")
 for(const mod of ['community','coach','office','premium','auction'])require('../'+mod).setup(db)
 db.prepare('UPDATE calendar SET kickoff=?').run(thu)
 db.prepare('UPDATE offices SET joined=?').run(thu-6*dayMS)
 fixtures.setup(db)
 db.exec('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT name,5,1,1,0,4102444800000 FROM users')
 return db
}
test('Local 14:00 games and Sunday 19:00 training even over DST',()=>{
 for(const zone of ['Europe/London','Europe/Moscow','Asia/Kamchatka','America/New_York','Asia/Kathmandu']){
   const cal=fixtures.calendar(thu,thu,zone)
   const clock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'})
   assert.deepEqual(cal.tuesdays.filter(x=>x.cup).map(x=>x.cup),[128,64,32,16,8,4,2,1])
   for(const g of [...cal.rounds,...cal.tuesdays]){
     assert.equal(clock.format(g.at),'14:00')
     const report=nextSession(g.at,zone)
     assert.equal(clock.format(report),'19:00')
     assert.equal(new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short'}).format(report),'Sun')
   }
 }
 const plan=projectGrowth({age:15,days:0,level:0,target:25,minutes:90,trainer:5,leader:10,assistant:5,intensity:70,next:nextSession(thu),tick:thu})
 assert.equal(plan.at(-1).sessions,57)
 assert.equal(plan.at(-1).level,25)
})
test('Experience affects every zone across both halves, morale affects midfield only',()=>{
 const a=engine.rival(7),b={...a,experience:2}
 for(const [min,factor] of [[34,1],[35,.9],[45,.9],[46,.95],[69,.95],[70,.85],[90,.85]]){
   const base=engine.rate(a,min)
   engine.rate(b,min).z.forEach((n,i)=>assert.ok(Math.abs(n-base.z[i]*factor)<1e-8))
 }
 assert.deepEqual(engine.simulate([a,b],317).filter(e=>e.type==='confusion').map(e=>[e.minute,e.loss,e.penalty]),[[35,10,10],[46,-5,5],[70,10,15]])
 for(const [i,loss] of [22,19,18,15,12,10,7,5,3,0].entries())assert.equal(engine.midfield(i+1),1-loss/100)
 const counter={...a,tactic:2}
 assert.equal(engine.preview([a,counter]).stats[1].counter,true)
 assert.ok(engine.preview([a,{...counter,spirit:2}]).stats[1].counter)
 assert.equal(engine.standard({skills:Array(7).fill(10),xp:10},{skills:Array(7).fill(8),xp:12}),false)
 assert.equal(engine.standard({skills:Array(7).fill(10),xp:10},{skills:Array(7).fill(8),xp:10}),true)
})
test('Creative tactics share a joint quota. Set pieces never exceed four',()=>{
 for(const [a,b,min,max] of [[0,0,1,4],[5,0,5,6],[5,5,7,8]])for(let seed=1;seed<=30;seed++){
   const sides=[engine.rival(1),engine.rival(2)]
   sides[0].tactic=a;sides[1].tactic=b
   for(const p of Object.values(sides[0].players))if(p.role)p.specialty=2
   const log=engine.simulate(sides,seed)
   const n=log.filter(e=>e.creative).length
   assert.ok(n>=min&&n<=max)
   const dead=log.filter(e=>e.setPiece!=null).length
   assert.ok(dead>=2&&dead<=4)
 }
})
test('Three independent orders, live sheets, Sunday report, growth and spirit are idempotent',()=>{
 const db=database()
 const now=thu-4*dayMS
 const read=at=>coach.coach(db,'a',at,{},false)
 read(now)
 const lineup=Array.from({length:11},(_,i)=>i+1)
 const templates=['league-8-13','cup-8-128','league-8-14']
 const shapes=['5-4-1','4-4-2','3-4-3']
 templates.forEach((fixture,i)=>{
   const req={action:'order',fixture,formation:shapes[i],lineup,captain:2,taker:8,effort:1,tactic:0,subs:[],moves:Array(11).fill(0),bench:[12,13,14,15,16,17]}
   assert.ok(!community.community(db,'a',false,false,req,now).error)
   assert.ok(community.community(db,'a',false,false,req,thu+4*dayMS).error)
 })
 const before=read(thu-2*dayMS)
 assert.equal(before.live.formation,shapes[0])
 assert.equal(read(thu-2*dayMS+3600000).experience[shapes[0]],1)
 const after=read(thu+4*dayMS)
 assert.deepEqual(Object.values(after.records).map(r=>r.formation),shapes)
 assert.equal(after.growth.length,3)
 assert.equal(after.experience[shapes[0]],1)
 assert.equal(after.reports.at(0).date,thu+3*dayMS+6*3600000)
 assert.ok(after.reports[0].rows.every(r=>r.minutes<=135))
 assert.deepEqual(read(thu+4*dayMS).growth,after.growth)
 assert.ok(Math.abs(after.spirit-9.7)<.001)
 db.close()
})
test('Friendly queue pairs the oldest eligible manager, once and only after elimination',()=>{
 const db=database(),now=thu-dayMS
 const join=(owner,preference='')=>fixtures.manage(db,owner,{action:'pool',preference},now,false)
 assert.equal(join('a').error,10)
 for(const name of ['a','b','c'])coach.coach(db,name,now,{},false)
 db.exec("UPDATE coaching SET state=json_set(state,'$.eliminated.8',1)")
 assert.ok(join('a','RU').queue)
 assert.ok(join('b').queue)
 assert.equal(join('c').games[0].host,'b')
 assert.equal(db.prepare('SELECT count(*) n FROM pool').get().n,1)
 const kickoff=db.prepare('SELECT at FROM friendlies').get().at
 fixtures.settle(db,kickoff-1)
 const waiting=fixtures.manage(db,'b',{},kickoff-1,false).games[0]
 assert.equal(waiting.live,undefined)
 assert.equal(waiting.score,undefined)
 assert.equal(db.prepare('SELECT count(*) n FROM broadcasts').get().n,0)
 fixtures.settle(db,kickoff)
 assert.equal(fixtures.manage(db,'b',{},kickoff,false).games[0].live.minute,0)
 fixtures.settle(db,kickoff+3600000)
 const live=fixtures.manage(db,'b',{},kickoff+3600000,false).games[0].live
 assert.equal(live.minute,45)
 assert.equal(live.sides[1].players[live.sides[1].lineup[0]].skills,undefined)
 fixtures.settle(db,kickoff+7200000)
 assert.equal(fixtures.manage(db,'b',{},kickoff+7200000,false).games[0].score.length,2)
 db.close()
})
test('Stadium, roof and weekly financier reserve use one ledger',()=>{
 const db=database()
 db.prepare("INSERT INTO ledger VALUES('a','preview',0,?)").run(1200000000)
 const act=(action,fields={})=>office.office(db,'a',{action,...fields},thu)
 assert.equal(act('roof').error,1)
 assert.equal(act('hire',{mode:'sign',job:4,level:5,years:1}).available,1e9-Math.round(1250000/17))
 assert.equal(act('withdraw').available,1050000000-Math.round(1250000/17))
 assert.equal(act('withdraw').error,1)
 for(let j=0;j<17;j++)for(let i=0;i<4;i++)assert.ok(!act('build',{stand:i}).error)
 assert.equal(act().capacity,150000)
 assert.equal(act('build',{stand:1}).error,1)
 assert.ok(act('roof').roof)
 assert.equal(act('roof').error,1)
 db.close()
})

test('Dated queues preserve seniority and clear only conflicting requests',()=>{
 const db=database(),now=thu-dayMS
 for(const name of ['a','b','c'])coach.coach(db,name,now,{},false)
 db.exec("UPDATE coaching SET state=json_set(state,'$.eliminated.8',1)")
 const call=(user,action,at,extra={},delta=0)=>fixtures.manage(db,user,{action,at,...extra},now+delta,false)
 const [first,second]=call('a','check').dates
 assert.ok(second)
 assert.equal(call('a','pool',second+1).error,10)
 call('a','pool',first)
 call('a','pool',second)
 assert.equal(call('a','pool',second,{},200).queues[1].joined,now)
 call('a','invite26',second,{guest:'b'})
 call('c','invite26',second,{guest:'b'})
 const games=call('b','pool',second).games
 assert.equal(games.length,1)
 assert.equal(games[0].status,1)
 assert.equal(games[0].host,'a')
 assert.equal(call('a','check').queue.at,first)
 const invite=call('c','invite26',first,{guest:'a'}).games[0]
 assert.equal(call('a','accept26',first,{id:invite.id}).queue,undefined)
 db.close()
})

test('League training is credited on each match day, with half credit above 90 and none for cup',()=>{
 const db=database(),now=thu-4*dayMS
 const read=at=>coach.coach(db,'a',at,{},false)
 coach.coach(db,'a',now,{action:'schedule',skill:6,intensity:70},false)
 const first=read(thu-2*dayMS+fixtures.duration)
 assert.ok(Object.values(first.week).some(r=>r.minutes===90))
 const cup=read(thu+fixtures.duration)
 assert.deepEqual(cup.week,first.week)
 const sat=read(thu+2*dayMS+fixtures.duration)
 const full=Object.values(sat.week).find(r=>r.minutes===135)
 assert.equal(full.played,180)
 assert.equal(Object.values(sat.records).at(-1).training.credits[full.id],45)
 assert.deepEqual(read(thu+2*dayMS+fixtures.duration).week,sat.week)
 assert.deepEqual(read(thu+4*dayMS).reports[0].rows.map(r=>r.minutes),Object.values(sat.week).map(r=>r.minutes))
 db.close()
})
test('Order window excludes unearned cup ties and fourth match, bans only next match of same competition',()=>{
 const db=database(),now=thu-4*dayMS
 coach.coach(db,'a',now,{},false)
 db.exec("UPDATE coaching SET state=json_set(state,'$.bans',json('{\"league\":[1],\"cup\":[2]}'))")
 const window=fixtures.orderWindow(db,'a',now,fixtures.calendar(thu,now))
 assert.deepEqual(window,{'league-8-13':[1],'cup-8-128':[2],'league-8-14':[]})
 const end=coach.coach(db,'a',thu+2*dayMS+fixtures.duration,{},false)
 assert.ok(!end.records['8-league13'].lineup.includes(1))
 assert.ok(!end.records['8-cup128'].lineup.includes(2))
 assert.ok(end.records['8-league14'].noOrders)
 db.close()
})
test('Missing orders reuse XI and reduce all seven sectors once',()=>{
 const side=engine.rival(3),normal=engine.rate(side)
 const select=require('../selection')
 const state={lastXI:{...side,at:100},bans:{cup:[side.lineup[0]]}}
 const plan=select(Object.keys(side.players).map(Number),id=>side.players[id],state,'league',null,101)
 assert.deepEqual(plan.lineup,side.lineup)
 const reduced=engine.rate({...side,...plan})
 normal.z.forEach((v,i)=>assert.ok(Math.abs(reduced.z[i]-.8*v)<1e-8))
 assert.deepEqual(engine.rate(side),normal)
})

test('Private games and friendlies leave three official order slots available',()=>{
 const db=database(),now=thu-4*dayMS
 coach.coach(db,'a',now,{},false)
 db.prepare("INSERT INTO friendlies(host,guest,at,status) VALUES('a','b',?,1)").run(now+dayMS)
 db.exec('CREATE TABLE tournamentGames(id,home,away,at,deadline,result)')
 const add=db.prepare("INSERT INTO tournamentGames VALUES(?,'a','c',?,?,NULL)")
 add.run(1,now+1000,now)
 add.run(2,now+dayMS,now+1000)
 const allowed=fixtures.orderWindow(db,'a',now,fixtures.calendar(thu,now))
 assert.deepEqual(Object.keys(allowed),['league-8-13','cup-8-128','league-8-14','friendly-'+(now+dayMS),'private-2'])
 db.close()
})
test('One league plan, Sunday 19 training, 20 reports and next-plan activation',()=>{
 const db=database(),hour=3600000
 const sun=thu+3*dayMS+5*hour
 const check=(now,skill)=>coach.coach(db,'a',now,skill==null?{}:{action:'schedule',skill,intensity:skill===6?70:60},false)
 const initial=check(thu-3*dayMS,6)
 assert.equal(initial.skill,6)
 assert.equal(initial.next,sun)
 db.prepare('INSERT INTO identity VALUES(?,?)').run('a',sun+dayMS)
 const wed=check(thu-dayMS,3)
 assert.equal(wed.skill,6)
 assert.equal(wed.pendingPlan.skill,3)
 assert.equal(wed.pendingPlan.at,sun+hour)
 const sat=check(sun-1)
 assert.equal(sat.records['8-league13'].training.skill,6)
 assert.equal(sat.records['8-league14'].training.skill,6)
 assert.deepEqual(sat.progress,{})
 const r=Object.values(sat.week).find(x=>x.minutes===135&&x.old<24)
 const stored=JSON.parse(db.prepare("SELECT state FROM coaching WHERE owner='a'").get().state)
 stored.progress[r.id+'-6']=99
 stored.targets[r.id+'-6']=100
 db.prepare("UPDATE coaching SET state=? WHERE owner='a'").run(JSON.stringify(stored))
 const trained=check(sun)
 assert.ok(db.prepare('SELECT COUNT(*) n FROM upgrades').get().n>0)
 assert.equal(trained.nextReport,sun+hour)
 assert.equal(trained.reports.length,0)
 const inbox=at=>{
  const social={unread:0}
  require('../trainingMail').inbox(db,'a',{trainingInbox:true},social,at)
  return social
 }
 assert.equal(inbox(sun+hour-1).unread,0)
 const last=check(sun+hour-1,4)
 assert.equal(last.pendingPlan.skill,4)
 assert.equal(last.skill,6)
 assert.equal(db.prepare('SELECT count(*) n FROM alerts').get().n,0)
 const published=check(sun+hour)
 assert.equal(published.reports.length,1)
 assert.equal(published.skill,4)
 assert.equal(published.intensity,60)
 assert.equal(published.pendingPlan,undefined)
 assert.ok(inbox(sun+hour).unread>0)
 assert.equal(db.prepare('SELECT count(*) n FROM alerts').get().n,1)
 assert.equal(check(sun+hour,2).skill,2)
 assert.equal(check(sun+5*hour,1).skill,1)
 assert.equal(check(sun+29*hour,3).skill,1)
 assert.equal(check(sun+29*hour).pendingPlan.skill,3)
 db.close()
})
test('Sunday 20 and Monday use local club time, including daylight saving and half-hour zones',()=>{
 const {trainingPlanStart,localInstant}=require('../public/drills')
 for(const zone of ['Europe/London','Europe/Moscow','America/New_York','Asia/Kathmandu','Pacific/Auckland']){
   const at=(d,h)=>localInstant(Date.UTC(2026,2,29+d,h),zone)
   assert.equal(trainingPlanStart(at(0,20)-1,zone),at(0,20))
   assert.equal(trainingPlanStart(at(0,20),zone),0)
   assert.equal(trainingPlanStart(at(2,0)-1,zone),0)
   for(let d=2;d<=7;d++)assert.equal(trainingPlanStart(at(d,12),zone),at(7,20))
 }
})
test('Home ticket receipts use actual attendance once and away league matches pay nothing',()=>{
 const db=database()
 coach.coach(db,'a',thu-3*dayMS,{},false)
 const at=thu+2*dayMS+fixtures.duration
 const games=coach.coach(db,'a',at,{},false).records
 const home=games['8-league13'],away=games['8-league14']
 assert.ok(home.attendance>0)
 assert.equal(away.attendance,undefined)
 coach.coach(db,'a',at,{},false)
 const rows=db.prepare("SELECT at,amount FROM ledger WHERE owner='a' AND kind='tickets' AND at IN (?,?)").all(home.at,away.at)
 assert.equal(rows.length,1)
 assert.equal(rows[0].at,home.at)
 assert.equal(rows[0].amount,250*home.attendance)
 db.close()
})

test('Orders require a coach through kickoff and a later dismissal prevents play',()=>{
 const db=database(),now=thu-4*dayMS,kickoff=thu-2*dayMS
 const read=at=>coach.coach(db,'a',at,{},false)
 read(now)
 const lineup=Array.from({length:11},(_,i)=>i+1)
 const order=()=>community.community(db,'a',false,false,{action:'order',fixture:'league-8-13',formation:'4-4-2',lineup,captain:1,taker:9},now)
 const end=db.prepare("UPDATE staffDeals SET ends=? WHERE owner='a' AND job=5")
 end.run(kickoff)
 assert.equal(order().error,12)
 end.run(kickoff+dayMS)
 assert.ok(!order().error)
 end.run(now)
 assert.equal(order().error,12)
 assert.ok(!read(kickoff+60000).live)
 const record=read(kickoff+fixtures.duration).records['8-league13']
 assert.deepEqual(record.score,[0,3])
 assert.deepEqual(record.lineup,[])
 assert.ok(record.forfeit)
 db.close()
})
