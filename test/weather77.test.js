const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('../public/engine')

test('Match climate changes only the natural skill, including temperature boundaries',()=>{
 for(const [specialty,weather,temp,loss] of [
  [0,3,30,false],[0,3,31,true],[2,4,0,false],[2,4,-1,true],[2,5,-4,true],
  [1,1,13,true],[1,5,-3,false],[4,6,6,true],[4,2,6,false],[3,6,7,false],
  [null,1,8,false],[0,1,7,false],[2,3,35,false]
 ]){
  const p={specialty,role:4,skills:[1,14,24,8,15,12,4]}
  const expected=p.skills.slice()
  if(loss)expected[4]=13.5
  assert.deepEqual(E.matchSkills(p,{weather,temp}),expected)
  assert.equal(p.skills[4],15)
 }
})
test('Weather affects match ratings without changing the saved player or compounding',()=>{
 const sides=[E.rival(1),E.rival(2)]
 const team=sides[0],player=team.players[team.lineup[1]]
 player.specialty=1
 const original=structuredClone(player)
 const base=E.rate(team)
 E.setWeather(sides,123,1)
 assert.equal(team.temp,sides[1].temp)
 const wet=E.rate(team)
 assert.ok(wet.total<base.total&&wet.stars[1]<base.stars[1])
 E.simulate(sides,123)
 assert.deepEqual(E.rate(team),wet)
 assert.deepEqual(player,original)
 E.setWeather(sides,124,2)
 assert.deepEqual(E.rate(team),base)
 const climates=new Set()
 for(let n=0;n<1000;n++){
  const w=E.weatherAt(n)
  climates.add(w)
  assert.ok(Number.isInteger(E.temperatureAt(n,w)))
 }
 assert.equal(climates.size,7)
})
test('One dismissal budget covers both benches, direct reds and second bookings',()=>{
 const sides=[E.rival(3),E.rival(5)]
 sides[0].coachTemper=1
 sides[1].coachTemper=0
 let triple=0,coach=false
 for(let seed=1;seed<=100000;seed++){
  const limit=E.redLimit(seed,sides)
  if(limit===3)triple++
  if(seed>1000&&!(limit===3&&!coach&&E.touchline(sides,seed)?.second))continue
  const log=E.simulate(sides,seed)
  const sent=log.filter(e=>e.dismissed||e.type==='coachCard'&&e.second)
  assert.ok(sent.length<=limit)
  if(limit===3){
   assert.equal(sent.length,3)
   if(sent.some(e=>e.type==='coachCard'))coach=true
  }
  assert.equal(log.filter(e=>e.type==='card'&&e.yellow).length,E.yellowTarget(seed))
 }
 assert.ok(coach)
 assert.ok(Math.abs(triple-3000)<200)
})
