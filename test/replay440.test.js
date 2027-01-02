const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const MatchEngine=require('../public/engine'),Justice=require('../public/justice')
test('Official replay restores the XI and clock without modifying the archived report',()=>{
 const ctx={dictionary:{},setInterval(){},structuredClone,MatchEngine,Justice}
 for(const file of ['broadcast','entrance'])vm.runInNewContext(fs.readFileSync(require.resolve('../public/'+file),'utf8'),ctx)
 const sides=[MatchEngine.rival(1),MatchEngine.rival(2)]
 const events=MatchEngine.simulate(sides,12345),end=events.at(-1).minute
 const final=MatchEngine.atMinute(sides,events,end)
 let view
 require('../reports').save({prepare:()=>({run:(_,json)=>{view=JSON.parse(json).view}})},'fixture',{},final)
 const report={view,game:{key:'league-8-1-0',started:12345,sides:view.sides,events:view.log}}
 const before=JSON.stringify(report)
 for(const now of [100000,200000]){
  const game=ctx.recording440(report,now)
  assert.equal(ctx.entrance41(game,now).index,-2)
  assert.equal(ctx.entrance41(game,now+54000),null)
  assert.equal(ctx.time32(game,end),300000)
  assert.deepEqual(game.sides.map(s=>s.lineup),sides.map(s=>s.lineup))
  const outcome=MatchEngine.atMinute(game.sides,game.events,end)
  assert.deepEqual(outcome.score,final.score)
  assert.deepEqual(outcome.sides.map(s=>s.lineup),final.sides.map(s=>s.lineup))
  assert.deepEqual(outcome.stats.map(s=>s.z),view.timeline[end])
  assert.equal(JSON.stringify(report),before)
 }
})
