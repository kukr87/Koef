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
 require("../achievements").setup(db)
 life.setup(db);n.setup(db)
 return db
}
test('three official seasons survive coaching cleanup, cup wins include penalties',()=>{
 const db=database(),cal={number:10,breakStart:Date.UTC(2026,0,6)}
 for(const s of [8,9,10]){
  const game={at:s,score:[1,1],penalties:[5,4],lineup:[1],minutes:{1:90,2:64,3:65,4:90},stars:{2:10,3:6,4:7}}
  const view={sides:[{players:{1:{role:0,name:'GK'},2:{role:3,name:'FW'},3:{role:4,name:'Wing'},4:{role:1,name:'DF'}}}],log:[{side:1,type:'shot'},{side:1,type:'shot',offside:true},{side:0,id:2,goal:true}]}
  for(const key of ['cup1','cup1','friendly1','private1'])n.record(db,'A',s+'-'+key,game,view,{name:'Coach'},{1:12,2:13,3:14})
 }
 const end=Date.UTC(2026,0,11,14)
 const hidden=n.read(db,cal,end-1)
 assert.equal(hidden.end,end)
 assert.equal(hidden.closed,false)
 assert.deepEqual(Object.keys(hidden.groups[0][0]).sort(),['face','look','name','title'])
 assert.deepEqual(n.awards(db,cal,end-1),{})
 const result=n.read(db,cal,end)
 assert.deepEqual(n.awards(db,cal,99),{})
 assert.equal(n.awards(db,cal,end)[12][0].keeper,true)
 assert.equal(n.awards(db,{...cal,number:11},end+14*86400000)[13][0].category,4)
 assert.equal(result.closed,true)
 assert.equal(n.read(db,cal,99).closed,false)
 assert.deepEqual(result.groups.map(g=>g[0]?.value),[3,21,18,undefined,3,3])
 assert.deepEqual(n.read(db,{...cal,number:11},end+14*86400000).previous,result.groups)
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
  r.choice=2101
  assert.equal(life.style(db,'A',true,8,r),false)
  assert.equal(life.style(db,'A',true,9,r),true)
  db.exec("UPDATE playerRef SET owner='B',local=7")
  assert.deepEqual(life.styles(db,'B'),{7:{left:4,neck:1}})
 }finally{a.readTeam=old}
})
test('head to head reverses scores and excludes unfinished matches',()=>{
 const db=database(),now=9000000
 db.exec(`INSERT INTO friendlies VALUES(1,'B','A','[{"score":[2,1]}]'),(8000000,'A','B','[{"score":[9,9]}]');
 INSERT INTO leagueGames VALUES(8500000,'[3,1]','{"clubs":["A","B"]}')`)
 assert.deepEqual(life.history(db,{kind:'friendly',home:'A',away:'B',kickoff:now+1},now).map(g=>g.score),[[3,1],[1,2]])
})
test('Sleeves validate all combinations and persist alongside legacy accessories',()=>{
 const codec=require('../public/sleeveCode')
 const db=database(),a=require('../auction'),old=a.readTeam
 for(const side of ['left','right'])for(let top=0;top<24;top++)for(let join=0;join<4;join++)for(let bottom=0;bottom<=24;bottom++)
  assert.deepEqual(codec.decode(codec.encode(side,top,join,bottom)),{side,top,join,bottom})
 const save=(season,choice)=>life.style(db,'A',true,season,{player:12,choice})
 a.readTeam=()=>new Map([[1,{}]])
 try{
  for(const n of [0,1266,18.1,null,'18'])assert.equal(save(8,n),false)
  const code=codec.encode('right',3,2,5)
  assert.ok(save(8,3)&&!save(9,17)&&save(10,code))
  assert.equal(save(10,18),false)
  assert.equal(save(11,code),false)
  assert.deepEqual(life.styles(db,'A')[1],{left:3,right:code})
  assert.ok(save(11,18))
  assert.deepEqual(life.styles(db,'A')[1],{left:18,right:code})
  assert.equal(save(12,2003),true)
  assert.equal(save(12,2112),true)
  assert.equal(save(12,2101),false)
  assert.equal(save(14,2173),false)
  assert.equal(save(14,2013),false)
  assert.deepEqual(life.styles(db,"A")[1],{left:18,right:code,armband:3,neck:12})
  assert.equal(save(14,2209),false)
  assert.equal(save(14,2208),false)
  assert.equal(save(15,17),false)
  assert.equal(save(15,2125),true)
  assert.equal(life.styles(db,"A")[1].neck,25)
  assert.equal(save(16,2172),true)
  const fresh=codec.encode("right",23,3,24)
  assert.equal(save(17,fresh),true)
  assert.deepEqual(life.styles(db,"A")[1],{left:18,right:fresh,armband:3,neck:72})
 }finally{a.readTeam=old;db.close()}
})
test('Only the latest armband in each club is worn, even after transfers',()=>{
 const db=database(),a=require('../auction'),old=a.readTeam
 db.exec("INSERT INTO playerRef VALUES(13,'A',2,'Roy')")
 a.readTeam=()=>new Map([[1,{}],[2,{}]])
 try{
  assert.ok(life.style(db,'A',true,8,{player:12,choice:2011}))
  assert.equal(life.styles(db,'A')[1].armband,11)
  assert.ok(life.style(db,'A',true,9,{player:13,choice:2012}))
  assert.deepEqual(life.styles(db,'A'),{2:{armband:12}})
  db.exec("UPDATE playerRef SET owner='B' WHERE id=13")
  assert.deepEqual(life.styles(db,'B'),{})
  assert.deepEqual(life.styles(db,'A'),{})
 }finally{a.readTeam=old;db.close()}
})
test('Interseason equipment retains colours and cannot be duplicated',()=>{
 const db=database(),a=require('../auction'),old=a.readTeam
 db.exec("INSERT INTO playerRef VALUES(13,'A',2,'Roy')")
 a.readTeam=()=>new Map([[1,{}],[2,{}]])
 try{
 for(const [season,choice] of [[10,2011],[10,2101]]){
  assert.ok(life.style(db,'A',true,season,{player:12,choice}))
 }
 for(const choice of [2011]){
  const move=(player,remove,at=10,premium=true)=>life.moveBand(db,'A',premium,{breakStart:10,breakEnd:20},at,{player,remove,choice})
  assert.ok(!move(12,true,9)&&!move(12,true,20)&&!move(12,true,10,false))
  assert.ok(move(12,true))
  assert.deepEqual(life.storedBands(db,'A'),[choice])
  assert.ok(move(13,false)&&!move(12,false))
 }
 assert.deepEqual(life.styles(db,'A'),{1:{neck:1},2:{armband:11}})
 assert.deepEqual(life.storedBands(db,'A'),[])
 }finally{a.readTeam=old;db.close()}
})
test('Existing tattoos survive migration and leave a captain slot each season',()=>{
 const db=database(),a=require('../auction'),old=a.readTeam
 db.exec(`DROP TABLE seasonStyle;
 CREATE TABLE seasonStyle(owner TEXT,season INTEGER,player INTEGER,choice INTEGER,PRIMARY KEY(owner,season));
 INSERT INTO seasonStyle VALUES('A',8,12,2101);
 INSERT INTO playerRef VALUES(13,'A',2,'Roy')`)
 life.setup(db)
 life.setup(db)
 a.readTeam=()=>new Map([[1,{}],[2,{}]])
 try{
  const save=(season,player,choice)=>life.style(db,'A',true,season,{player,choice})
  assert.ok(!save(8,13,2102)&&save(8,13,2004)&&!save(8,12,2003))
  assert.deepEqual(life.styles(db,'A'),{1:{neck:1},2:{armband:4}})
  assert.ok(save(9,12,2003)&&save(9,13,2102))
  assert.deepEqual(life.styles(db,'A'),{1:{neck:1,armband:3},2:{neck:2}})
 }finally{a.readTeam=old;db.close()}
})
test('public careers follow player ids, backfill and exclude future results',()=>{
 const db=database(),career=require('../playerCareer')
 const visitor={players:[{publicId:12},{publicId:13}]}
 const view={sides:[{players:{1:{name:'John'},2:{name:'Lee'}}}],log:[{side:0,type:'shot',goal:true,id:2,provider:1}]}
 const game={at:100,minutes:{1:90,2:50},score:[1,0],lineup:[1]}
 db.prepare('INSERT INTO finalReports VALUES(?,?)').run(JSON.stringify(['A','8-league1']),JSON.stringify({view}))
 n.record(db,'A','8-league1',game,view,null,{1:12,2:13})
 db.exec('DROP TABLE playerCareerGames')
 assert.doesNotThrow(()=>db.prepare('SELECT metrics FROM careerGames').all())
 career.setup(db)
 n.record(db,'B','9-cup2',{...game,at:200},view,null,{1:13,2:12})
 career.attach(db,visitor,150)
 assert.equal(visitor.players[0].career.length,1)
 assert.equal(visitor.players[0].career[0].assists,1)
 career.attach(db,visitor,250)
 assert.deepEqual(visitor.players[0].career.map(r=>[r.club,r.goals,r.minutes]),[['B',1,50],['United',0,90]])
})

test('Public career resolves the player by permanent id and only returns recorded public events',()=>{
 const db=database(),career=require('../playerCareer')
 db.exec(`CREATE TABLE squad(owner,id,removed);
 CREATE TABLE auctions(id,player,seller,leader,ends,price,closed);
 INSERT INTO auctions VALUES(1,1,'A','B',10,50000,1),(2,100000001,'B','C',20,60000,1);
 UPDATE playerRef SET owner='C',local=100000002 WHERE id=12`)
 const game={at:100,minutes:{1:60,2:30},score:[2,0],lineup:[1]}
 const view={sides:[{players:{1:{name:'John'},2:{name:'Bob'}}}],log:[{side:0,type:'injury',out:1,recoveryHours:72}]}
 db.prepare('INSERT INTO finalReports VALUES(?,?)').run(JSON.stringify(['A','8-league1']),JSON.stringify({view}))
 n.record(db,'A','8-league1',game,view,null,{1:12,2:13})
 assert.equal(career.details(db,13,1,101),null)
 assert.equal(career.details(db,12,3,101),null)
 const [summary]=career.details(db,12,0,101)
 assert.equal(summary.games,1)
 assert.equal(summary.owner,'A')
 assert.equal(summary.minutes,60)
 assert.equal(summary.skills,undefined)
 assert.deepEqual(career.details(db,12,1,99),[])
 const [match]=career.details(db,12,1,101)
 assert.deepEqual(match.score,[2,0])
 assert.equal(match.minutes,60)
 assert.equal(match.club,'United')
 assert.equal(match.skills,undefined)
 assert.equal(career.details(db,12,4,101)[0].recoveryHours,72)
 assert.deepEqual(career.details(db,12,2,101).map(s=>s.fee),[60000,50000])
 db.close()
})
test('Hall of fame permanently retires own players and preserves their kit, stats and earned titles',()=>{
 const db=database(),hall=require('../hall')
 try{
  hall.setup(db)
  db.exec(`CREATE TABLE squad(owner,id,num,removed,listed,PRIMARY KEY(owner,id));
   CREATE TABLE starterProfiles(owner,roster);
   CREATE TABLE recruits(owner,id,profile);
   INSERT INTO squad VALUES('A',1,9,1,0),('A',2,10,0,0),('A',3,3,2,0),('A',4,4,1,0);
   INSERT INTO playerRef VALUES(13,'A',2,'Active'),(14,'A',3,'Reserve'),(15,'B',4,'Sold');
   INSERT INTO playerCareerGames VALUES(12,'A','1-league1',1,20,90,2,1,0,0,0,0,5),
    (12,'B','league',1,10,40,1,0,0,0,0,0,4),(12,'A','2-cup1',2,50,90,3,0,0,0,0,0,5)`)
  db.exec(`INSERT INTO playerRef VALUES(16,'A',5,'Starter'),(17,'A',6,'Listed');
   INSERT INTO squad VALUES('A',6,6,0,1)`)
  const kit={color:'#0000aa',pattern:2,crest228:{title:'United'}}
  const retire=id=>hall.retire(db,'A',30,id,kit,[[1,2],[1,0],[2,0]],[{keeper:true}])
  assert.deepEqual(hall.read(db,'A',30).candidates.map(c=>c.uid),[13,16,12,14])
  for(const id of [15,17,'12'])assert.equal(retire(id),false)
  for(const id of [13,14,16,12])assert.ok(retire(id))
  assert.equal(retire(12),false)
  assert.equal(db.prepare("SELECT count(*) n FROM squad WHERE owner='A' AND id IN (1,2,3,5) AND removed=1").get().n,4)
  assert.equal(require('../rosterLimit').restore(db,'A',3,new Map()),false)
  kit.color='#000000'
  db.exec('DELETE FROM playerCareerGames')
  assert.equal(hall.read(db,'A',40).members.find(m=>m.uid===13).kit.color,'#0000aa')
  const p=hall.read(db,'A',30).members[0]
  assert.deepEqual([p.num,p.games,p.goals,p.assists,p.minutes],[9,1,2,1,90])
  assert.deepEqual(p.awards,[[1,2]])
  assert.deepEqual(p.medals,[{keeper:true}])
  assert.deepEqual(p.played.map(r=>[r.season,r.competition]),[[1,'league']])
 }finally{db.close()}
})
