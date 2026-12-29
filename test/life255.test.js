const test=require('node:test'),assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const n=require('../nominations'),life=require('../clubLife')
function database(){
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE coaching(owner,state);CREATE TABLE clubPeople(owner,title,staff);
 CREATE TABLE offices(owner,guest);CREATE TABLE finalReports(fixture,summary);
 CREATE TABLE leagueArchive(owner,season,standings);
 CREATE TABLE leagueSeats(owner,country,slot);CREATE TABLE leagueGames(finish,score,snapshot);
 CREATE TABLE friendlies(at,host,guest,result);
 CREATE TABLE playerRef(id,owner,local,name);INSERT INTO playerRef VALUES(12,'A',1,'John');
 INSERT INTO offices VALUES('A',0);INSERT INTO clubPeople VALUES('A','United','[]')`)
 require('../matchDirectory').setup(db)
 life.setup(db);n.setup(db)
 return db
}
test('three official seasons survive coaching cleanup, cup wins include penalties',()=>{
 const db=database(),cal={number:10,breakStart:100}
 for(const s of [8,9,10]){
  const game={at:s,score:[1,1],penalties:[5,4],lineup:[1],minutes:{1:90,2:64,3:65,4:90},stars:{2:10,3:6,4:7}}
  const view={sides:[{players:{1:{role:0,name:'GK'},2:{role:3,name:'FW'},3:{role:4,name:'Wing'},4:{role:1,name:'DF'}}}],log:[{side:1,type:'shot'},{side:1,type:'shot',offside:true},{side:0,id:2,goal:true}]}
  for(const key of ['cup1','cup1','friendly1','private1'])n.record(db,'A',s+'-'+key,game,view,{name:'Coach'},{1:12,2:13,3:14})
 }
 const result=n.read(db,cal,100)
 assert.deepEqual(n.awards(db,cal,99),{})
 assert.equal(n.awards(db,cal,100)[12][0].keeper,true)
 assert.equal(n.awards(db,{...cal,number:11},101)[13][0].category,4)
 assert.equal(result.closed,true)
 assert.equal(n.read(db,cal,99).closed,false)
 assert.deepEqual(result.groups.map(g=>g[0]?.value),[3,21,18,undefined,3,3])
 assert.deepEqual(n.read(db,{...cal,number:11},101).previous,result.groups)
 assert.equal(life.honours(db,'A').counts[0],3)
})
test('top five can be from one club',()=>{
 const players=Array.from({length:7},(_,i)=>({name:'P'+i,goals:i}))
 assert.deepEqual(n.leaders([{owner:'X',match:{players,score:[0,1]}}])[4].map(p=>p.value),[6,5,4,3,2])
})
test('premium, ownership, season and stable identity on transfer',()=>{
 const db=database(),r={choice:4,player:12}
 const a=require('../auction'),old=a.readTeam
 a.readTeam=()=>new Map([[1,{}]])
 try{
  assert.equal(life.style(db,'A',false,8,r),false)
  assert.equal(life.style(db,'B',true,8,r),false)
  assert.equal(life.style(db,'A',true,8,r),true)
  r.choice=17
  assert.equal(life.style(db,'A',true,8,r),false)
  assert.equal(life.style(db,'A',true,9,r),true)
  db.exec("UPDATE playerRef SET owner='B',local=7")
  assert.deepEqual(life.styles(db,'B'),{7:{left:4,band:true}})
 }finally{a.readTeam=old}
})
test('head to head reverses scores and excludes unfinished matches',()=>{
 const db=database(),now=9000000
 db.exec(`INSERT INTO friendlies VALUES(1,'B','A','[{"score":[2,1]}]'),(8000000,'A','B','[{"score":[9,9]}]');
 INSERT INTO leagueGames VALUES(8500000,'[3,1]','{"clubs":["A","B"]}')`)
 assert.deepEqual(life.history(db,{kind:'friendly',home:'A',away:'B',kickoff:now+1},now).map(g=>g.score),[[3,1],[1,2]])
})
