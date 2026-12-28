const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {rival}=require('../public/engine')
const {pairings48}=require('../public/competition')
const paper=require('../paper')
test('Weekly edition respects kickoff privacy, ranks divisions and reports actual events',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE offices(owner,country,guest,joined);
 CREATE TABLE clubs(owner,appearance);
 CREATE TABLE clubPeople(owner,title,staff);
 CREATE TABLE leagueSeats(owner,country,season,slot);
 CREATE TABLE leagueGames(country,season,division,round,home,snapshot,score,finish);
 CREATE TABLE auctions(id,seller,leader,playerName,price,ends,closed);
 CREATE TABLE recruits(id,profile);
 CREATE TABLE staffDeals(owner,job,level,starts,ends);
 CREATE TABLE refereeGames(country,tier,report);
 CREATE TABLE academyLetters(signed,chosen,owner);
 CREATE TABLE calendar(season,kickoff);
 INSERT INTO offices VALUES ('Alex','GB',0,1);
 INSERT INTO clubs VALUES ('Alex','[]');
 INSERT INTO clubPeople VALUES ('Alex','Blue City','[{"name":"Oliver Kane"}]');`)
 paper.setup(db)
 const monday=Date.UTC(2026,1,2),now=monday+50000
 const insert=(country,division,finish,win)=>{
  const sides=[rival(0),rival(1)]
  const id=sides[0].lineup[10]
  Object.assign(sides[0].players[id],{age:18,name:'Joe Gray',face:82,bot:false})
  sides[1].players[sides[1].lineup[0]].skills[0]=25
  const snapshot=JSON.stringify({sides,clubs:['Alex',null],events:[{type:'shot',side:0,id,goal:true}]})
  db.prepare('INSERT INTO leagueGames VALUES(?,8,?,1,?,?,?,?)').run(country,division,pairings48(0)[0].home,snapshot,JSON.stringify([win,0]),finish)
 }
 insert('GB',1,monday,4)
 insert('FR',0,monday+1,2)
 insert('FR',0,now+1,9)
 insert('GB',0,monday-1,5)
 db.prepare('INSERT INTO refereeGames VALUES(?,?,?)').run('GB',1,JSON.stringify({at:now,ban:2,crew:{index:1,tier:1,country:'GB'}}))
 db.prepare('INSERT INTO staffDeals VALUES(?,5,4,?,?)').run('Alex',monday-300,now)
 db.prepare("INSERT INTO auctions VALUES(1,'Alex','Tom','Harry',50000,?,1),(2,'Alex','Tom','Bob',60000,?,0)").run(now,now)
 const p=paper.issue(db,'GB',now,0)
 assert.equal(p.count,2)
 assert.equal(p.upsets[0].tier,1)
 assert.equal(p.countryStats.goals,4)
 assert.equal(p.trade.name,'Harry')
 assert.equal(p.departures[0].name,'Oliver Kane')
 assert.equal(p.bans[0].ban,2)
 assert.equal(p.best.margin,4)
 assert.equal(p.talents[0].name,'Joe Gray')
 assert.equal(p.scoring.goals,4)
 assert.equal(p.defeat.margin,4)
 assert.equal(paper.issue(db,'GB',now,1).count,1)
 assert.ok(!JSON.stringify(p).includes('skills'))
 db.close()
})
