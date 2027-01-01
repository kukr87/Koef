const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {coach,setup}=require('../coach')
const mail=require('../trainingMail')
const {basePlayer}=require('../public/progression')
const {dayMS}=require('../public/drills')
test('Weekly staff letters freeze actual skill changes, including aging, once for Premium only',()=>{
 const db=new DatabaseSync(':memory:')
 const thu=Date.UTC(2026,0,1,12)
 db.exec(`CREATE TABLE squad(owner,id,removed);
 CREATE TABLE orders(owner,fixture,plan);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,${thu});
 CREATE TABLE upgrades(owner,period,id,skill);
 CREATE TABLE alerts(owner PRIMARY KEY,id,skill);
 CREATE TABLE identity(owner,premiumUntil);
 INSERT INTO identity VALUES('m',${thu+100*dayMS}),('free',${thu});`)
 setup(db)
 const incoming={35:{...basePlayer(35),age:41,name:'Old Player'}}
 const check=(name,n)=>coach(db,name,thu+n*dayMS,n===-1?{action:'schedule',skill:6,intensity:80}:{action:'check'},false,undefined,incoming)
 for(const name of ['m','free']){
   check(name,-1)
   const result=check(name,42)
   check(name,42)
   const expected=result.reports.flatMap(r=>r.rows.filter(x=>x.old!==x.level))
   const list=db.prepare('SELECT * FROM trainingMail WHERE owner=?').all(name)
   assert.equal(list.length,name==='m'?expected.length:0)
   if(name==='free')continue
   assert.ok(list.some(x=>x.level>x.previous))
   assert.ok(list.some(x=>x.player===35&&x.level<x.previous))
   for(const x of list)assert.equal(JSON.parse(x.snapshot).skills[x.skill],x.level)
   const social={unread:2}
   mail.inbox(db,name,{trainingInbox:true},social)
   assert.equal(social.unread,2+list.length)
   assert.equal(social.trainingLetters.length,Math.min(10,list.length))
 }
 db.close()
})
test('Saved league orders include substitutes, halve excess credit, reset next week and prefer played minutes',()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 const source=fs.readFileSync(require.resolve('../public/season34.js'),'utf8')
 const code=source.slice(source.indexOf('function trainingSchedule365'),source.indexOf('function trainingWeek34'))
 const tue=Date.UTC(2026,0,6,14),drills=require('../public/drills')
 const rounds=[0,4,7].map((n,i)=>({fixture:'league-8-'+(i+1),at:tue+n*dayMS}))
 const plan={formation:'4-4-2',lineup:Array.from({length:11},(_,i)=>i+1),subs:[{out:2,in:12,minute:60,when:0}]}
 const data={coach:{next:drills.nextSession(tue),records:{}},schedule:{rounds,zone:'UTC'},orders:Object.fromEntries(rounds.map(g=>[g.fixture,plan]))}
 const run=()=>vm.runInNewContext(code+';trainingSchedule365(1)',{data,...drills})
 const [a,b]=run()
 assert.equal(a.totals.get(2).planned,105)
 assert.equal(a.totals.get(12).planned,60)
 assert.equal(a.totals.get(3).planned,135)
 assert.equal(b.totals.get(2).planned,60)
 data.coach.records['8-league1']={...plan,changes:[],training:{skill:1,credits:{2:90,3:90,4:90,5:90}}}
 const first=run()[0]
 assert.equal(first.totals.get(2).actual,90)
 assert.equal(first.totals.get(2).planned,30)
 assert.equal(first.totals.get(12).planned,30)
})
test('Player tables only include actual results of managers in the selected competition',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE leagueSeats(owner,country,season,slot);
 CREATE TABLE playerCareerGames(uid,owner,season,at,fixture,minutes,goals,saves);
 CREATE TABLE playerRef(id,name);CREATE TABLE clubPeople(owner,title);CREATE TABLE clubControl(owner,bot);
 INSERT INTO leagueSeats VALUES ('a','GB',8,2),('b','GB',8,5),('c','GB',8,17);
 INSERT INTO clubControl VALUES('b',1);
 INSERT INTO playerRef VALUES(1,'One'),(2,'Two'),(3,'Three');
 INSERT INTO playerCareerGames VALUES(1,'a',8,100,'8-league1',90,1,2),(1,'a',8,110,'8-league2',90,4,2),
 (2,'b',8,50,'8-league1',90,99,99),(3,'c',8,99,'8-league1',90,12,15),
 (3,'c',8,99,'8-cup128',90,3,5),(2,'b',8,99,'8-cup128',90,9,6);`)
 const leaders=require('../playerCareer').leaders
 const league=leaders(db,8,100,'GB',0)
 assert.deepEqual(league.goals.map(p=>p.name),['One'])
 assert.equal(league.saves[0].saves,2)
 assert.deepEqual(leaders(db,8,100,'GB').goals.map(p=>p.name),['Three'])
 db.close()
})
