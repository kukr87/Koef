const test=require('node:test')
const assert=require('node:assert/strict')
const sponsors=require('../public/sponsors315')
const {contract}=require('../office')
test('Eight tiers have ten separate sponsor marks each',()=>{
 const names=sponsors.tiers.flat()
 assert.equal(sponsors.tiers.length,8)
 assert.equal(new Set(names).size,80)
 assert.equal(new Set(names.map(n=>sponsors.mark(n).match(/ d="([^"]+)"/)[1])).size,80)
 sponsors.tiers.forEach((row,i)=>{
  assert.equal(row.length,10)
  const profile={country:'GB',division:i+1,place:3,cup:1,owner:'City'}
  const first=contract(profile)
  assert.ok(row.includes(first.brand))
  assert.equal(contract({...profile,place:2}).brand,first.brand)
  assert.equal(contract({...profile,owner:'United'}).weekly,first.weekly)
 })
})
test('Weekly base drops 20 percent per division; both bonuses use the same base',()=>{
 assert.deepEqual(Array.from({length:8},(_,i)=>sponsors.payment(i+1,0,0).base),[12000000,9600000,7680000,6144000,4915200,3932160,3145728,2516582])
 assert.equal(sponsors.payment(1,1,10).weekly,15600000)
 assert.equal(sponsors.payment(1,1,8).weekly,15360000)
 assert.equal(sponsors.payment(2,1,2).weekly,11712000)
 assert.equal(sponsors.payment(3,0,0).weekly,7680000)
})
test('A single ticket price and a club-local Monday boundary for home receipts',()=>{
 const gate=require('../public/gate369')
 assert.equal(gate.revenue(gate.attendance(10000,3000)),2500000)
 assert.equal(gate.revenue(gate.attendance(10000,300)),812500)
 const start=Date.UTC(2026,2,29,23)
 const entry=(at,kind='tickets')=>({at,kind,amount:2500000})
 const week=gate.weekly([entry(start-1),entry(start),entry(start+1,'other'),entry(start+2),entry(start+5)],start+4,'Europe/London')
 assert.equal(week.total,5000000)
 assert.equal(week.games.length,2)
})
test('All league places use the new scale independently of cup wins',()=>{
 const rates=[20,17,15,12,10,8,6,4,2,1,0,0,0,0,0,0]
 for(const [index,rate] of rates.entries()){
  const pay=sponsors.payment(2,index+1,3)
  assert.equal(pay.weekly,9600000+96000*(rate+3))
 }
})
test('Backlogged weekly grants use the prior season only and the new division after promotion',()=>{
 const db=new (require('node:sqlite').DatabaseSync)(':memory:')
 const kickoff=Date.UTC(2026,0,1,14)
 const first=require('../fixtures').calendar(kickoff,kickoff)
 const week=require('../office').week
 db.exec(`CREATE TABLE calendar(season,kickoff);
 INSERT INTO calendar VALUES(8,${kickoff});
 CREATE TABLE leagueArchive(owner,season,standings);
 INSERT INTO leagueArchive VALUES('A',8,'[{"id":0,"tier":2}]');
 CREATE TABLE awardGames(owner,season,fixture,facts);
 INSERT INTO awardGames VALUES('A',8,'8-cup128','{"score":[2,1]}'),
 ('A',8,'8-cup64','{"score":[4,3]}'),('A',8,'8-cup32','{"score":[0,1]}'),
 ('A',8,'8-league1','{"score":[2,1]}'),('A',9,'9-cup128','{"score":[2,1]}');`)
 const payment=require('../office').seasonContracts(db,{owner:'A',country:'GB',division:1,place:2,cup:5})
 assert.equal(payment(first.breakEnd-1).weekly,9600000)
 for(let n=0;n<17;n++)assert.equal(payment(first.breakEnd+n*week).weekly,14640000)
 assert.equal(payment(first.breakEnd+17*week).weekly,12120000)
 db.close()
})
