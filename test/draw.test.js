const test=require('node:test')
const assert=require('node:assert/strict')
const draw=require('../public/draw')
test('128 teams meet in complementary seed pairs every round if favourites win',()=>{
  const teams=Array.from({length:128},(_,i)=>({seed:i+1}))
  const scores={}
  for(let i=0;i<7;i++){
    const round=draw(teams,scores)[i]
    assert.equal(round.length,64>>i)
    for(const {a,b,key} of round){
      assert.equal(a.seed+b.seed,round.length*2+1)
      scores[key]=a.seed<b.seed?[1,0]:[0,1]
    }
  }
  assert.equal(draw(teams,scores).at(-1)[0].winner.seed,1)
})
test('unfilled slots give byes, winners advance from the correct match',()=>{
 const clubs=Array.from({length:91},(_,i)=>({seed:i+1}))
 const rounds=draw(clubs)
 assert.equal(rounds[0].filter(g=>!g.a||!g.b).length,37)
 assert.equal(rounds[1][0].a.seed,1)
 assert.equal(rounds[1][0].b.source,2)
 assert.equal(draw(clubs,{'0-1':[0,2]})[1][0].b.seed,65)
})
