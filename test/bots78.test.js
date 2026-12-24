const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('../public/engine')

test('Bot cards, coach sanctions and injuries remain possible but rarer on either side',()=>{
 const sides=[E.rival(3),E.rival(5)]
 for(const s of sides)s.coachTemper=1
 const counts=['yellow','dismissal','coach','injury'].map(()=>[0,0])
 for(let seed=1;seed<=2000;seed++){
  sides[0].bot=seed%2===0
  sides[1].bot=!sides[0].bot
  const log=E.simulate(sides,seed)
  let reds=0
  for(const e of log){
   if(e.side==null)continue
   const i=Number(sides[e.side].bot)
   if(e.yellow)counts[0][i]++
   if(e.dismissed){counts[1][i]++;reds++}
   if(e.type==='coachCard'){counts[2][i]++;if(e.second)reds++}
   if(e.type==='injury')counts[3][i]++
  }
  assert.ok(reds<=3)
  assert.equal(reds===3,E.redLimit(seed,sides)===3)
 }
 counts.forEach(([human,bot],i)=>{
  assert.ok(bot>0)
  assert.ok(bot*(i===3?4:2)<human,JSON.stringify(counts))
 })
})
