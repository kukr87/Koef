const test=require('node:test')
const assert=require('node:assert/strict')
const engine=require('../public/engine')
const replay=require('../public/goalReplay')
test('Unsuccessful shots split evenly, including set pieces, with matching replays',()=>{
 const teams=[engine.rival(1),engine.rival(2)]
 const buckets=[[0,0],[0,0]]
 const approaches=new Set()
 for(let seed=1;seed<=600;seed++){
  for(const e of engine.simulate(teams,1710000000000+seed*86400000)){
   if(e.type!=='shot'||e.offside)continue
   if(e.approach){
    approaches.add(e.approach)
    assert.equal(replay.forEvent(e).distance,{drive:23,volley:10,break:8}[e.approach])
   }
   if(e.goal)continue
   assert.ok(replay.eligible(e))
   buckets[Number(e.setPiece!=null)][Number(replay.isSave(e))]++
  }
 }
 assert.equal(approaches.size,3)
 for(const [miss,save] of buckets)assert.ok(Math.abs(save/(miss+save)-.5)<.06)
})
