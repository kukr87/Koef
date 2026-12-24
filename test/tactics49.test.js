const test=require('node:test')
const assert=require('node:assert/strict')
const engine=require('../public/engine')

function side(tactic,level,id=1){
 const t=engine.rival(id)
 t.tactic=tactic
 for(const p of Object.values(t.players))p.skills.fill(level)
 return t
}
test('Only defenders and midfielders contribute to counter passing, all starters to attacks',()=>{
 const t=side(2,10)
 for(const i of [0,9,10])t.players[t.lineup[i]].skills.fill(21)
 t.players[t.bench[0]].skills.fill(25)
 assert.equal(engine.counterLevel(t),10)
 assert.equal(engine.tacticLevel(t,3),13)
 assert.equal(engine.tacticLevel(t,4),13)
 t.players[t.lineup[1]].skills[5]=18
 assert.equal(engine.counterLevel(t),11)
 t.dismissed=[t.lineup[1]]
 assert.equal(engine.counterLevel(t),10)
})
test('Directional bonuses are symmetric percentage points at each threshold',()=>{
 for(const [i,n] of [0,3,5,7,10,12].entries()){
  const team=side(3,i*5)
  assert.equal(engine.centerPercent(team),70+n)
  team.tactic=4
  assert.equal(100-engine.centerPercent(team),70+n)
 }
})
test('Counter quotas survive the schedule, with one fewer in one quarter of matches',()=>{
 let reduced=0
 for(let seed=0;seed<10000;seed++)reduced+=Number(engine.counterQuota(25,seed)===4)
 assert.ok(Math.abs(reduced-2500)<75)
 for(let level=0;level<=25;level+=5){
  const pair=[side(2,level),side(0,5,2)]
  for(let seed=0;seed<30;seed++){
   const log=engine.simulate(pair,seed)
   const counters=log.filter(e=>e.counter)
   assert.ok(counters.every(e=>e.side===0&&e.setPiece==null&&!e.creative))
   assert.equal(counters.length,engine.counterQuota(level,seed))
   assert.ok(log.filter(e=>e.type==='shot').length<=16)
  }
 }
})
test('Pressing reduces the shared budget by 35% on average without stacking',()=>{
 const pair=[side(0,10),side(0,10,2)]
 const totals=[0,0,0]
 for(let seed=0;seed<400;seed++)for(let n=0;n<3;n++){
  pair.forEach((s,i)=>s.tactic=Number(i<n))
  const log=engine.simulate(pair,seed)
  totals[n]+=log.filter(e=>e.type==='shot'||e.appeal||e.type==='appeal').length
 }
 assert.equal(totals[1],totals[2])
 assert.ok(Math.abs(totals[1]/totals[0]-.65)<.015)
})
test('Perfect ten requires all seven skills, fitness and stamina, with fatigue after kick-off',()=>{
 const t=side(0,25)
 const p=t.players[t.lineup[1]]
 p.fitness=p.stamina=25
 assert.equal(engine.rate(t).stars[1],10)
 assert.ok(engine.rate(t,90).stars[1]<10)
 for(let i=0;i<7;i++){
  p.skills[i]--
  assert.ok(engine.rate(t).stars[1]<=9.9)
  p.skills[i]++
 }
 for(const key of ['fitness','stamina']){
  p[key]--
  assert.ok(engine.rate(t).stars[1]<=9.9)
  p[key]++
 }
 p.skills.fill(15)
 p.fitness=p.stamina=15
 assert.equal(engine.rate(t).stars[1],6)
})
test('Pressing can break up every attack of the weaker team, without a guaranteed minimum',()=>{
 const pair=[side(0,17),side(0,10,2)]
 function shots(seed,tactic){
  pair[0].tactic=tactic
  const log=engine.simulate(pair,seed)
  return [0,1].map(i=>log.filter(e=>e.side===i&&e.type==='shot').length)
 }
 for(const [seed,expected] of [[564,[6,1]],[141,[6,0]]]){
  for(const bot of [false,true]){
   pair.forEach(team=>team.bot=bot)
   assert.deepEqual(shots(seed,0),[10,3])
   assert.deepEqual(shots(seed,1),bot&&seed===141?[5,0]:expected)
  }
 }
})
