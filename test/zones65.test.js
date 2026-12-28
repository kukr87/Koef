const test=require('node:test'),assert=require('node:assert/strict')
const engine=require('../public/engine')
const {trainingMinutes,formations}=require('../public/drills')
test('Two central defenders leave both wings empty in ratings, substitutions and training',()=>{
 const t={...engine.rival(1),formation:'2-5-3'}
 const wide=engine.rate(t).z
 t.zones=[0,-1,1,-2,-1,0,1,2,-1,0,1]
 assert.ok(engine.valid(t))
 assert.ok(engine.rate(t).z[1]>wide[1])
 assert.equal(engine.layout(t.formation,t.zones)[1].role,1)
 t.subs=[{out:t.lineup[3],in:t.bench[0],minute:50,when:0}]
 assert.deepEqual([...trainingMinutes([t],4)],[[t.lineup[3],50],[t.bench[0],40],[t.lineup[7],90]])
 for(const x of [-1,-2,3,1.5,null])assert.equal(engine.valid({...t,zones:t.zones.with(2,x)}),false)
})
test('Arrows depend on actual zone, including a single wide forward',()=>{
 const t={...engine.rival(1),formation:'5-4-1',zones:[0,-2,-1,0,1,2,-2,-1,0,2,1]}
 const moves=engine.layout(t.formation,t.zones).map(s=>s.moves)
 assert.deepEqual(moves.slice(0,6),[[0],[0,1,2,4],[0,1,2,3],[0,1],[0,1,2,4],[0,1,2,3]])
 assert.deepEqual(moves[7],[0,1,2,3])
 assert.deepEqual(moves[8],[0,1,2])
 assert.equal(engine.valid({...t,moves:t.moves.with(8,2)}),true)
 assert.equal(engine.valid({...t,moves:t.moves.with(7,4)}),false)
 assert.deepEqual(moves[10],[0,2,4])
 assert.equal(engine.valid({...t,moves:t.moves.with(1,3)}),false)
 for(const formation of formations){
   const team={...engine.rival(1),formation}
   assert.ok(engine.valid(team))
   assert.ok(Number.isFinite(engine.rate(team).total))
 }
})
