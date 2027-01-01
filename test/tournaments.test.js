const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const cup=require('../tournaments')
const {dayMS}=require('../public/drills')
const now=Date.UTC(2026,0,1,10)
function database(){
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE users(name TEXT,seen INTEGER);CREATE TABLE identity(owner,premiumUntil,kit);CREATE TABLE clubs(owner,appearance);CREATE TABLE posts(id INTEGER PRIMARY KEY,author,target,msg,time);CREATE TABLE squad(owner,id,num,listed,removed)')
 for(let i=1;i<=16;i++)db.prepare('INSERT INTO users VALUES(?,0)').run('team'+i)
 for(const mod of ['community','coach','office','premium','auction','tournaments'])require('../'+mod).setup(db)
 for(let i=1;i<=16;i++)require('../directory').club(db,'team'+i)
 db.exec('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT name,5,1,1,0,4102444800000 FROM users')
 return db
}
const create={action:'newTournament',title:'League',format:'single',size:3,date:'2026-01-01',time:'14:00',days:1}
const call=(db,n,r={},paid=n===1)=>cup.manage(db,'team'+n,paid,false,r,now)
function enroll(db,size,format,days=1){
 const {id}=call(db,1,{...create,size,format,days}).list[0]
 for(let i=2;i<=size;i++){
  assert.ok(!call(db,1,{action:'inviteTournament',id,club:i}).error)
  assert.equal(call(db,i).mail[0].state,'pending')
  assert.ok(!call(db,i,{action:'answerTournament',id,accept:true}).error)
 }
 return id
}
test('All league sizes play exactly one or two balanced legs, including byes',()=>{
 for(const n of [3,4,6,8])for(const twice of [false,true]){
  const rounds=cup.roundRobin(Array.from({length:n},(_,i)=>'T'+i),twice)
  const pairs=rounds.flat()
  assert.equal(pairs.length,n*(n-1)*(twice?1:.5))
  for(const r of rounds)assert.equal(new Set(r.flat()).size,r.length*2)
  assert.equal(new Set(pairs.map(p=>(twice?p:p.slice().sort()).join(':'))).size,pairs.length)
 }
})
test('Premium creation, time boundaries, invitation ownership and refusal',()=>{
 const db=database()
 assert.ok(call(db,2,create).error)
 for(const time of ['13:59','23:01','25:00'])assert.ok(call(db,1,{...create,time}).error)
 const id=call(db,1,{...create,time:'23:00'}).list[0].id
 assert.ok(call(db,2,{action:'inviteTournament',club:3,id}).error)
 call(db,1,{action:'inviteTournament',club:2,id})
 assert.ok(call(db,3,{action:'answerTournament',id,accept:true}).error)
 call(db,2,{action:'answerTournament',id,accept:false})
 assert.equal(call(db,1).list[0].names.length,1)
 assert.equal(call(db,1).list[0].invites[0].state,'declined')
 db.close()
})
test('Lock one hour before kickoff, private result, gradual feed, isolated red ban across a bye',()=>{
 const db=database()
 enroll(db,3,'single')
 const [first,second,third]=call(db,1).list[0].games
 const at=first.at
 assert.equal(at,now+4*3600000)
 assert.equal(first.deadline,at-3600000)
 cup.tick(db,at-3600001)
 assert.equal(db.prepare("SELECT events FROM tournamentGames WHERE id=?").get(first.id).events,null)
 assert.equal(cup.canOrder(db,first.home,first.fixture,at-cup.lock-1,[]),true)
 assert.equal(cup.canOrder(db,first.home,first.fixture,at-cup.lock,[]),false)
 cup.tick(db,at-cup.lock)
 const read=()=>db.prepare('SELECT * FROM tournamentGames WHERE id=?').get(first.id)
 assert.ok(read().events)
 assert.equal(cup.viewGame(read(),at-1).score,undefined)
 assert.equal(cup.viewGame(read(),at-1).log,undefined)
 for(const time of [at-cup.lock,at-1,at]){
  cup.tick(db,time)
  const game=cup.manage(db,'team1',true,false,{tourPage:true},time).list[0].games[0]
  assert.equal(game.locked,true)
  assert.equal(game.minute,time===at?0:undefined)
  const ticker=cup.manage(db,first.home,true,false,{tourPage:false},time).live.find(g=>g.id===first.id)
  assert.deepEqual(ticker?.score,time===at?[0,0]:undefined)
  assert.equal(ticker?.log,undefined)
  assert.deepEqual(game.score,time===at?[0,0]:undefined)
  assert.deepEqual(game.log,time===at?[]:undefined)
  assert.equal(game.done,undefined)
 }
 const half=cup.viewGame(read(),at+10*60000)
 assert.equal(half.minute,45)
 assert.ok(half.log.every(e=>e.minute<=45))
 cup.tick(db,at+20*60000-1)
 assert.equal(read().result,null)
 cup.tick(db,at+20*60000)
 assert.equal(cup.viewGame(read(),at+20*60000).done,true)
 const player=first.home===second.home||first.home===second.away?first.away:first.home
 const side=player===first.home?0:1
 const red=cup.complete({pool:0},{score:[0,0],log:[{type:'card',side,id:5,red:true,yellow:true}]})
 db.prepare('UPDATE tournamentGames SET result=? WHERE id=?').run(JSON.stringify(red),first.id)
 assert.equal(cup.canOrder(db,player,third.fixture,at,[5]),false)
 assert.equal(cup.canOrder(db,player,third.fixture,at,[6]),true)
 enroll(db,3,'double')
 assert.equal(cup.canOrder(db,player,call(db,1).list[0].games[0].fixture,now,[5]),true)
 db.close()
})
test('Group winners advance through quarters or semis with a single winner, isolated from season',()=>{
 for(const n of [8,16]){
  const db=database()
  enroll(db,n,'groups')
  const before=db.prepare('SELECT * FROM coaching').all()
  cup.tick(db,now+8*dayMS)
  const c=cup.manage(db,'team1',true,false,{},now+8*dayMS).list[0]
  assert.equal(c.games.length,n===8?15:31)
  assert.equal(c.tables.length,n/4)
  assert.ok(c.tables.flat().every(r=>r.p===3))
  const qualified=c.tables.flatMap(t=>t.slice(0,2).map(r=>r.name))
  assert.deepEqual(c.games.filter(g=>g.round===4).flatMap(g=>[g.home,g.away]).sort(),qualified.sort())
  assert.ok(c.winner&&c.games.every(g=>g.done))
  assert.deepEqual(db.prepare('SELECT * FROM coaching').all(),before)
  db.close()
 }
})
test('No tournament injuries, and dismissal expires after one actual game',()=>{
 const engine=require('../public/engine')
 const pair=[engine.rival(1),engine.rival(2)]
 pair.forEach(t=>t.bot=false)
 let cards=0
 for(let seed=1;seed<=60;seed++){
  const events=engine.simulate(pair,seed,undefined,{noInjuries:true})
  assert.ok(!events.some(e=>e.type==='injury'))
  cards+=events.filter(e=>e.type==='card').length
 }
 assert.ok(cards>0)
 const db=database()
 enroll(db,4,'double')
 const games=call(db,1).list[0].games.filter(g=>[g.home,g.away].includes('team1'))
 const save=db.prepare('UPDATE tournamentGames SET result=? WHERE id=?')
 const side=games[0].home==='team1'?0:1
 save.run(JSON.stringify(cup.complete({pool:0},{score:[1,0],log:[{type:'card',red:true,id:1,side}]})),games[0].id)
 assert.equal(cup.canOrder(db,'team1',games[1].fixture,now,[1]),false)
 assert.ok(!Object.hasOwn(require('../fixtures').lineup(db,'team1',now,games[1].fixture,[1]).players,1))
 save.run(JSON.stringify({reds:[[],[]],score:[1,0]}),games[1].id)
 assert.equal(cup.canOrder(db,'team1',games[2].fixture,now,[1]),true)
 db.close()
})
test('Three-hour rounds respect the daytime window, knockout orders and the final whistle',()=>{
 const hour=3600000
 for(const [size,format,starts] of [[4,'single',[14,17,20]],[8,'groups',[14,17,20,23,38]],[16,'groups',[14,17,20,23,38,41]]]){
  const db=database()
  enroll(db,size,format,0)
  const midnight=now-10*hour
  const read=()=>db.prepare('SELECT * FROM tournamentGames ORDER BY round,id').all()
  cup.tick(db,midnight+16*hour-1)
  const second=read().find(g=>g.round===2)
  assert.equal(second.events,null)
  assert.ok(cup.canOrder(db,second.home,'private-'+second.id,midnight+16*hour-1,[]))
  cup.tick(db,midnight+16*hour)
  assert.ok(read().find(g=>g.round===2).events)
  cup.tick(db,midnight+22*hour)
  if(size===4)assert.ok(call(db,1).list[0].winner)
  else assert.equal(read().find(g=>g.round===4).deadline,midnight+22*hour)
  cup.tick(db,midnight+44*hour)
  assert.deepEqual([...new Set(read().map(g=>(g.at-midnight)/hour))],starts)
  assert.ok(read().every(g=>g.result))
  db.close()
 }
})
test('Private tournament checks the head coach again after orders lock',()=>{
 const db=database()
 enroll(db,3,'single')
 const [first]=call(db,1).list[0].games
 cup.tick(db,first.deadline)
 db.prepare('UPDATE staffDeals SET ends=? WHERE owner=?').run(first.at-1,first.home)
 cup.tick(db,first.at)
 const sim=JSON.parse(db.prepare('SELECT events FROM tournamentGames WHERE id=?').get(first.id).events)
 assert.equal(sim.forfeit,true)
 assert.deepEqual(sim.score,[0,3])
 assert.deepEqual(sim.log,[])
 db.close()
})
