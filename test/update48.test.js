const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const league=require('../pyramid')
const {pairings48}=require('../public/competition')
const {academySquad48}=require('../public/progression')
const engine=require('../public/engine')
const {broadcast}=require('../reports')

test('A new squad has three complete elevens, three spares and balanced traits',()=>{
 const team=Object.values(academySquad48(17))
 assert.deepEqual([0,1,2,3].map(r=>team.filter(p=>p.role===r).length),[3,13,13,7])
 assert.equal(team.filter(p=>p.specialty===null).length,13)
 for(const p of team){
  assert.equal(p.skills[p.role],8)
  assert.equal(p.skills.filter(n=>n===8).length,1)
  if(!p.role)assert.equal(p.specialty,null)
 }
 for(let i=0;i<5;i++)assert.ok([4,5].includes(team.filter(p=>p.specialty===i).length))
 assert.notEqual(team[0].face,academySquad48(18)[1].face)
 const bot=engine.rival(12)
 assert.equal(Object.keys(bot.players).length,24)
 assert.deepEqual([bot.formation,bot.experience,bot.spirit],['4-4-2',4,3])
 for(const p of Object.values(bot.players)){
  assert.equal(p.stamina,4)
  assert.equal(p.fitness,4)
  assert.equal(Math.max(...p.skills),5)
  assert.equal(p.skills.filter(n=>n===5).length,1)
 }
})
test('Seat assignment skips guests and replaces the first available robot per country',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE offices(owner,country,guest,joined,division,place);CREATE TABLE clubControl(owner,bot)')
 league.setup(db)
 const add=db.prepare("INSERT INTO offices VALUES(?,?,?, ?,1,1)")
 add.run('guest','GB',1,0)
 for(let i=0;i<48;i++)add.run('A'+i,'GB',0,i)
 add.run('b','FR',0,52)
 const seats=league.arrange(db,8)
 assert.equal(seats.length,49)
 assert.equal(league.seat(db,'A16').slot,16)
 assert.equal(league.seat(db,'b').slot,0)
 db.exec("INSERT INTO clubControl VALUES('A4',1)")
 add.run('new','GB',0,60)
 league.arrange(db,8)
 assert.equal(league.seat(db,'new').slot,4)
 for(let depth=2;depth<=4;depth++){
  const n=(2**depth-1)*16
  const slots=new Set(Array.from({length:n},(_,i)=>league.movement(i,i%16+1,depth)))
  assert.equal(slots.size,n)
  assert.equal(Math.max(...slots),n-1)
 }
 db.close()
})
test('All managers see the same pairings from their local slot zero',()=>{
 for(let i=0;i<16;i++){
  const opponents=[]
  for(let r=0;r<30;r++){
   const g=pairings48(r,i)[0],original=pairings48(r).find(m=>m.home===i||m.away===i)
   const undo=v=>v===0?i:v===i?0:v
   assert.deepEqual([undo(g.home),undo(g.away)],[original.home,original.away])
   opponents.push(g.home||g.away)
  }
  assert.equal(new Set(opponents.slice(0,15)).size,15)
 }
})
test('Minute frames preserve zone ratings without publishing player skills',()=>{
 const sides=[engine.rival(0),engine.rival(1)]
 const live=broadcast({sides,at:39484})
 for(const s of live.sides)for(const p of Object.values(s.players))assert.equal(p.skills,undefined)
 for(const m of [0,35,45,80,90]){
  const publicView=engine.atMinute(live.sides,live.events,m)
  const full=engine.atMinute(sides,live.events,m)
  for(let i=0;i<2;i++)assert.ok(Math.abs(full.stats[i].total-publicView.stats[i].total)<.001)
 }
})
test('Experience odds, attitude and regulation limits',()=>{
 assert.equal(engine.xpChance({xp:3},{xp:7}),.3)
 assert.equal(engine.xpChance({xp:0},{xp:0}),.5)
 assert.equal(engine.moodAfter(5,1),7)
 assert.equal(engine.moodAfter(8,2),4)
 assert.deepEqual(['league','cup','europe'].map(engine.experienceGain),[.05,.1,.2])
 const team=engine.rival(1),base=engine.rate(team)
 const full=engine.rate({...team,effort:2})
 assert.ok(full.z[3]>base.z[3])
 for(const k of [0,1,2,4,5,6])assert.equal(full.z[k],base.z[k])
 assert.deepEqual(engine.layout('4-3-3')[9].moves,[0,2])
 for(let seed=0;seed<100;seed++){
  const events=engine.simulate([team,engine.rival(2)],seed)
  const dead=events.filter(e=>e.setPiece!=null)
  assert.ok(dead.length>=2&&dead.length<=4)
  assert.ok(events.filter(e=>e.type==='shot').length<=15)
 }
})
test('Two managers replay one frozen match and a spectator sees the same score',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE leagueSeats(owner TEXT PRIMARY KEY,country,slot,season);INSERT INTO leagueSeats VALUES('A','GB',0,8)")
 league.setup(db)
 const opponent=pairings48(0)[0].away
 const first=league.match(db,league.seat(db,'A'),1,7200000,engine.rival(42),undefined,3)
 db.prepare("INSERT INTO leagueSeats VALUES('B','GB',?,8)").run(opponent)
 const other=league.match(db,league.seat(db,'B'),1,7200000,engine.rival(23),undefined,0)
 assert.deepEqual(first.events.at(-1).score,other.events.at(-1).score.slice().reverse())
 assert.equal(first.sides[0].lineup[0],other.sides[1].lineup[0])
 const streams=league.streams(db,{slot:1,country:'GB',season:8},{rounds:[{round:1,at:0,fixture:'league-8-1'}]},100)
 const [game]=Object.values(streams)
 assert.deepEqual(game.events.at(-1).score,first.events.at(-1).score)
 assert.equal(game.sides[0].players[game.sides[0].lineup[0]].skills,undefined)
 db.close()
})

test('World tables start empty, track live managers by group and publish only finished games',()=>{
 const db=new DatabaseSync(':memory:')
 league.setup(db)
 db.exec(`CREATE TABLE users(name,seen);
 INSERT INTO users VALUES ('a',60000),('b',50000),('c',10000),('guest',60000);
 INSERT INTO leagueSeats VALUES ('a','GB',16,8),('b','GB',32,8),('c','GB',48,8)`)
 const cal={number:8}
 assert.deepEqual(league.worldStats(db,cal,60000).rows,[])
 const pair=pairings48(0)[0]
 db.prepare('INSERT INTO leagueGames(country,division,season,round,home,score,finish) VALUES(?,?,?,?,?,?,?)').run('GB',2,8,1,pair.home,'[3,1]',65000)
 const live=league.worldStats(db,cal,60000)
 assert.deepEqual(live.online,['a','b'])
 assert.deepEqual(live.rows,[])
 const result=league.worldStats(db,cal,65000)
 assert.deepEqual(result.rows.map(r=>[r.slot,r.won,r.gf,r.ga]),[[32+pair.home,1,3,1],[32+pair.away,0,1,3]])
 assert.deepEqual(league.worldStats(db,{number:9},65000).rows,[])
 db.close()
})

test('League history preserves the final 16 places before the next season starts',()=>{
 const db=new DatabaseSync(':memory:')
 league.setup(db)
 db.exec(`CREATE TABLE offices(owner,country,guest,joined,division,place);
 CREATE TABLE clubControl(owner,bot);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,1600000000000);
 INSERT INTO offices VALUES('A','GB',0,1,1,1),('B','GB',0,2,1,2)`)
 league.arrange(db,8)
 league.arrange(db,9)
 league.arrange(db,9)
 const rows=db.prepare('SELECT * FROM leagueArchive ORDER BY owner').all()
 assert.equal(rows.length,2)
 const [a,b]=rows.map(r=>JSON.parse(r.standings))
 assert.equal(a.length,16)
 assert.equal(rows[0].season,8)
 assert.ok(a.every((c,i)=>c.played===30&&c.pts===b[i].pts&&(!i||a[i-1].pts>=c.pts)))
 assert.equal(a.findIndex(c=>c.id===1),b.findIndex(c=>c.id===0))
 db.close()
})

test('Public division summaries isolate groups and never return a pending score or raw snapshot',()=>{
 const db=new DatabaseSync(':memory:')
 league.setup(db)
 const cal={number:8,rounds:[{at:0}]}
 const add=db.prepare('INSERT INTO leagueGames(country,division,season,round,home,score,finish) VALUES(?,?,8,1,0,?,?)')
 add.run('GB',14,'[2,3]',7200000)
 add.run('GB',13,'[4,0]',7200000)
 const read=now=>league.groupSummary(db,cal,now,'GB',14,[]).games
 assert.deepEqual(read(7199999),{})
 assert.deepEqual(read(7200000),{'0-0':{score:[2,3]}})
 db.close()
})

test('League cup badges follow finished ties, including elimination and the final',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE calendar(season,kickoff);CREATE TABLE coaching(owner,state)')
 const start=Date.UTC(2026,0,1,14)
 db.prepare('INSERT INTO calendar VALUES(8,?)').run(start)
 const {calendar,duration}=require('../fixtures')
 const rounds=calendar(start,start).tuesdays.filter(g=>g.cup)
 const seats=[{owner:'winner'},{owner:'loser'},{owner:'late'}]
 const insert=db.prepare('INSERT INTO coaching VALUES(?,?)')
 for(const [owner,score] of [['winner',[3,1]],['loser',[0,1]]])
  insert.run(owner,JSON.stringify({appearances:{'8-cup128':{score}}}))
 const flags=at=>{league.cupFlags(db,seats,at);return seats.map(s=>s.inCup)}
 assert.deepEqual(flags(rounds[0].at+duration-1),[true,true,true])
 assert.deepEqual(flags(rounds[0].at+duration),[true,false,false])
 assert.deepEqual(flags(rounds.at(-1).at+duration),[false,false,false])
 db.close()
})
test('Promotion and league player prizes are credited once before old seats are replaced',()=>{
 const db=new DatabaseSync(':memory:')
 league.setup(db)
 db.exec(`CREATE TABLE offices(owner,country,guest,joined,division,place);
 CREATE TABLE clubControl(owner,bot);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,1600000000000);
 CREATE TABLE ledger(owner,kind,at,amount,PRIMARY KEY(owner,kind,at));
 CREATE TABLE playerCareerGames(uid,owner,season,at,fixture,minutes,goals,saves);
 CREATE TABLE playerRef(id,name);
 CREATE TABLE clubPeople(owner,title);
 INSERT INTO playerRef VALUES(1,'One'),(2,'Two');
 INSERT INTO playerCareerGames VALUES(1,'C0',8,1600000000000,'8-league1',90,3,0),
 (2,'C0',8,1600000000000,'8-league1',90,0,8),
 (2,'C1',8,1600000000000,'8-cup1',90,10,10);`)
 const add=db.prepare("INSERT INTO leagueGames(country,division,season,round,home,score) VALUES('GB',?,8,?,?,?)")
 const amounts=[15,12,10,7,5,3,2,1]
 for(let i=0;i<8;i++){
   const group=2**(i+1)-1
   db.prepare("INSERT INTO offices VALUES(?,'GB',0,1,?,1)").run('C'+i,i+2)
   db.prepare("INSERT INTO leagueSeats VALUES(?,'GB',?,8)").run('C'+i,group*16)
   for(let r=0;r<30;r++)for(const {home,away} of pairings48(r))
     add.run(group,r+1,home,home===0?'[2,0]':away===0?'[0,2]':'[0,0]')
 }
 league.arrange(db,9)
 league.arrange(db,9)
 const payments=db.prepare('SELECT owner,kind,amount FROM ledger ORDER BY owner,kind').all()
 assert.equal(payments.length,10)
 assert.deepEqual(payments.filter(r=>r.kind==='promotion').map(r=>r.amount),amounts.map(n=>n*1000000))
 assert.deepEqual(payments.filter(r=>r.kind!=='promotion').map(r=>[r.owner,r.kind,r.amount]),[['C0','topKeeper',500000],['C0','topScorer',500000]])
 db.close()
})
