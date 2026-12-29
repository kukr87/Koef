const test=require('node:test'),assert=require('node:assert/strict'),e=require('../public/engine')
test('Home and away midfield, neutral ground and local derby',()=>{
 const teams=[e.rival(0),e.rival(1)]
 const base=e.preview(teams).stats.map(s=>s.z[3])
 teams[0].awayKit=false;teams[1].awayKit=true
 assert.deepEqual(e.preview(teams).stats.map(s=>s.z[3]),[base[0]*1.15,base[1]*.85])
 assert.deepEqual(e.venue([...teams].reverse()),[.85,1.15])
 teams[0].neutral=true;assert.deepEqual(e.venue(teams),[1,1])
 teams.forEach(s=>Object.assign(s,{country:'GB',city:0,neutral:false}))
 assert.deepEqual(e.venue(teams),[1,1])
})
test('Shootout weights, repeatable winner and dismissed players excluded',()=>{
 const teams=[e.rival(1),e.rival(2)]
 const player=(xp,k)=>({xp,skills:Array(7).fill(k)})
 assert.equal(e.penaltyChance(player(0,0),player(0,0)),.5)
 assert.ok(Math.abs(e.penaltyChance(player(15,5),player(5,15))-.55)<1e-8)
 for(const s of teams)s.dismissed=s.lineup.slice(0,2)
 for(let i=0;i<100;i++){
  const result=e.shootout(teams,i)
  assert.deepEqual(result,e.shootout(teams,i))
  assert.notEqual(...result.score)
  for(const k of result.kicks){
   assert.ok(!teams[k.side].dismissed.includes(k.id))
   assert.ok(!teams[1-k.side].dismissed.includes(k.keeper))
  }
 }
})
