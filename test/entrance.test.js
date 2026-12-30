const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const context={GoalReplay:require("../public/goalReplay"),dictionary:{},headCoach45:name=>({name}),MatchEngine:require('../public/engine'),tr:key=>key}
vm.runInNewContext(fs.readFileSync(require.resolve('../public/entrance'),'utf8'),context)
const sides=['5-3-2','3-5-2'].map((formation,i)=>{
 const players=Array.from({length:11},(_,n)=>({name:'Player '+(11*i+n)}))
 return {name:'Club '+i,formation,players,lineup:players.map((_,n)=>10-n)}
})
for(const scheduled of [true,false]){
 test('Starting elevens follow formation and broadcast clock, scheduled='+scheduled,()=>{
   const game={sides,key:scheduled?'league':undefined,started:scheduled?0:54000}
   const at=t=>context.entrance41(game,t)
   assert.equal(at(9999).index,-2)
   assert.equal(at(10000).index,-1)
   assert.equal(at(13999).index,-1)
   const segments=Array.from({length:10},(_,i)=>at(14000+i*4000))
   assert.deepEqual(segments.map((s,i)=>s.coach?i:null).filter(i=>i!=null),[4,9])
   const lines=segments.filter(s=>s.players)
   assert.deepEqual(lines.map(l=>l.players.length),[1,5,3,2,1,3,5,2])
   assert.deepEqual(lines.flatMap(l=>l.players),sides.flatMap(s=>s.lineup.map(id=>s.players[id])))
   assert.equal(at(53999).elapsed,3999)
   assert.equal(at(54000),null)
 })
}

test('goal and booking highlights respect reviews, side, scorer and elapsed time',()=>{
 const game={started:0}
 context.time32=(_,m)=>m*10000
 context.revealDelay45=(_,e)=>e.wait||0
 const goal={minute:1,type:'shot',goal:true,id:4,side:0}
 const log=[goal,{...goal,side:1},{...goal,id:5},{...goal,offside:true},{...goal,minute:2,wait:5800}]
 assert.equal(context.moment45(game,log,29799),null)
 assert.equal(context.moment45(game,log,29800).goals,2)
 assert.equal(context.moment45(game,log,33000),null)
 log.push({minute:3,type:'card',yellow:true,side:1,id:2})
 assert.equal(context.moment45(game,log,30000).e.id,2)
})
test('Final awards include replaced players and ignore the empty slot of a dismissed player',()=>{
 const view={sides:[{players:{1:{},2:{},3:{}},lineup:[1,2],dismissed:[2]},{players:{4:{}},lineup:[4]}],
 stats:[{stars:[4,0],departed:[{id:2,stars:3},{id:3,stars:9}]},{stars:[8]}]}
 assert.deepEqual(Array.from(context.podium47(view),r=>r.id),[2,3])
})

test('Pre-match camera travels 150 degrees in ten seconds without late-load acceleration',()=>{
 const sandbox=context
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../public/matchDay.js'),'utf8'),sandbox)
 for(const ms of [0,2000,6000,8000,10000,11000]){
  const degrees=sandbox.flightAngle263(ms)*180/Math.PI
  assert.ok(Math.abs(degrees-(30+Math.min(ms,10000)*.015))<1e-8)
 }
})
test('Premium starts with the same ten-second stadium orbit',()=>{
 const ctx={...context,data:{club:{premium:true}}}
 vm.runInNewContext(fs.readFileSync(require.resolve('../public/entrance'),'utf8'),ctx)
 for(const game of [{sides,started:54000},{sides,started:0,key:'league'}]){
  assert.equal(ctx.entrance41(game,0).index,-2)
  assert.equal(ctx.entrance41(game,9999).index,-2)
  assert.equal(ctx.entrance41(game,10000).index,-1)
  assert.equal(ctx.entrance41(game,14000).index,0)
 }
})
