const test=require('node:test'),assert=require('node:assert/strict')
const {create,advance,table}=require('../champions')
test('2–200 clubs: equal games, balanced venues, no double bookings or repeated opponents from 7 teams',()=>{
 for(let n=2;n<=200;n++){
  const c=create({number:9,start:0},Array.from({length:n},(_,i)=>i))
  const booked=new Set(),pairs=new Set(),balance=Array(n).fill(0)
  for(const {home,away,round} of c.games){
   assert.notEqual(home,away)
   for(const id of [home,away]){
    assert.ok(id>=0&&id<n)
    const key=round+':'+id
    assert.ok(!booked.has(key),n+' '+key)
    booked.add(key)
   }
   const key=[home,away].sort().join(':')
   if(n>=7)assert.ok(!pairs.has(key),n+' '+key)
   pairs.add(key)
   balance[home]++;balance[away]--
  }
  assert.ok(balance.every(k=>Math.abs(k)<=1))
  for(const g of c.games)g.score=[0,0]
  const rows=table(c)
  assert.ok(rows.every(r=>r.games===rows[0].games))
  if(n>=5)assert.equal(rows[0].games,6)
  let rounds=0
  while(c.winner==null&&rounds++<8){
   for(const g of c.games.filter(g=>g.stage&&!('winner'in g))){g.score=[1,0];g.winner=g.home}
   advance(c)
  }
  assert.equal(c.winner,0)
  assert.ok(c.games.at(-1).round<=15)
  if(n===200){
   assert.equal(c.games.length,663)
   assert.equal(c.cut,64)
   assert.equal(c.games[600].away,63)
  }
 }
})
