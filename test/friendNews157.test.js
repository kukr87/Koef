const test=require('node:test'),assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {news,currentStream}=require('../friendNews')
const {calendar,duration}=require('../fixtures')
const {pairings48}=require('../public/competition')
test('Friend news follows their division, cup exit and actual live fixture',t=>{
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 require('../pyramid').setup(db)
 const kickoff=Date.UTC(2026,11,29,14)
 db.exec(`CREATE TABLE calendar(season,kickoff); INSERT INTO calendar VALUES(8,${kickoff});
 CREATE TABLE clubPeople(owner,title); INSERT INTO clubPeople VALUES('R','River Town');
 INSERT INTO leagueSeats VALUES('R','GB',17,8);
 CREATE TABLE coaching(owner,state); INSERT INTO coaching VALUES('R','{"appearances":{"8-cup128":{"score":[0,2]}}}');
 CREATE TABLE friendlies(host,guest,at,status,result);
 CREATE TABLE broadcasts(id,snapshot)`)
 const cal=calendar(kickoff,kickoff),cup=cal.tuesdays[6]
 let now=cal.rounds[12].at-1000
 t.mock.method(Date,'now',()=>now)
 const first=news(db,'R',now)
 assert.equal(first.standings.length,3)
 assert.equal(first.standings.find(r=>r.friend).name,'River Town')
 assert.equal(first.cup.status,'in')
 assert.equal(first.next.score,undefined)
 const engine=require('../public/engine'),sides=[engine.rival(1),engine.rival(2)]
 const crew=require('../public/officials').assignment('GB',2,8,1)
 const events=engine.simulate(sides,first.next.at+duration,crew)
 db.prepare('INSERT INTO leagueGames VALUES(?,?,?,?,?,?,?,?)').run('GB',1,8,13,pairings48(12,1)[0].canonical,'[2,1]',JSON.stringify({sides,crew,events}),first.next.at+duration)
 assert.equal(currentStream(db,'R',now),undefined)
 now=first.next.at+1
 const live=currentStream(db,'R',now)
 assert.equal(live.key,first.next.key)
 assert.deepEqual(live.stream.events.at(-1).score,events.at(-1).score)
 now=cup.at+duration+1
 const final=news(db,'R',now)
 assert.equal(final.cup.status,'out')
 assert.equal(final.cup.stage,128)
 assert.equal(final.last.score[final.last.pair.findIndex(c=>c.name==='River Town')],0)
})
