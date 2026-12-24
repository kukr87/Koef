const test=require('node:test'),assert=require('node:assert/strict')
const Replay=require('../public/goalReplay')
const engine=require('../public/engine'),Justice=require('../public/justice')
const vm=require('node:vm'),fs=require('node:fs')
test('100 unique goals with balanced heights and mirrored left/right targets',()=>{
 const totals=[0,0,0,0,0,0],paths=new Set(),contacts=new Set()
 for(let id=0;id<100;id++){
   const v=Replay.variant(id),flight=Replay.trajectory(v)
   totals[3*Number(v.high)+v.side+1]++
   contacts.add(v.kind)
   paths.add(JSON.stringify(flight.points))
   const [direction,finish]=Replay.words({replayId:id},0)
   assert.match(direction,v.high?/верхом/:/низом/)
   assert.ok(direction.includes(['левый','центру','правый'][1+v.side]))
   assert.ok(finish.includes({clean:'сетке',post:'штанги',bar:'перекладины',glove:'Вратарь'}[v.kind]))
   const touch=flight.points[1]
   if(v.kind==='post')assert.equal(Math.abs(touch.x),3.49)
   if(v.kind==='bar')assert.ok(v.high&&touch.h===2.27)
   if(v.kind==='glove')assert.ok(touch.z>0&&touch.x!==flight.hit.x)
   for(const p of flight.points)assert.deepEqual(flight.at(p.t).map(n=>n.toFixed(4)),[p.x,p.h,p.z].map(n=>n.toFixed(4)))
   for(let i=0;i<400;i++){
     const [x,h,z]=flight.at(i/100)
     assert.ok(Number.isFinite(x+h+z)&&h>=.134)
     if(z<=0)assert.ok(Math.abs(x)<3.66&&h<2.44)
   }
   assert.ok(v.high?flight.hit.h>1:flight.hit.h<.5)
 }
 assert.deepEqual(totals,[17,16,17,17,16,17])
 assert.equal(paths.size,100)
 assert.equal(contacts.size,4)
})
test('After commentary and review, show the net before the scorer and never replay offside',()=>{
 const ctx={dictionary:{},time32:()=>0,Justice}
 for(const name of ['goalReplay','air','entrance']){
   vm.runInNewContext(fs.readFileSync(require.resolve('../public/'+name),'utf8'),ctx)
 }
 const e={type:'shot',goal:true,minute:10,id:2,replayId:41,side:0}
 const game={started:0}
 for(const decision of [null,{checked:true,kind:'line'},{checked:true,kind:'box',monitor:true}]){
   e.decision=decision
   const wait=ctx.revealDelay45(game,e)
   const stage=vm.runInNewContext('GoalReplay.stage',ctx)
   assert.equal(stage(game,e,wait-1),null)
   assert.equal(stage(game,e,wait).id,41)
   assert.equal(stage(game,{...e,offside:true},wait),null)
   assert.equal(stage(game,{...e,goal:false},wait),null)
   assert.equal(ctx.moment45(game,[e],wait+3999),null)
   assert.equal(stage(game,e,wait+4000),null)
   assert.equal(ctx.moment45(game,[e],wait+4000).goals,1)
 }
})
test('Simulated goals give both viewers the same replay and fit within the demo',()=>{
 const sides=[engine.rival(1),engine.rival(2)]
 for(let seed=1;seed<=30;seed++){
   const events=engine.simulate(sides,seed),clock=Justice.clock({events})
   const ids=events=>events.filter(Replay.valid).map(e=>e.replayId)
   assert.deepEqual(ids(events),ids(engine.simulate(sides,seed)))
   for(const e of events.filter(Replay.valid)){
     assert.ok(Number.isInteger(e.replayId)&&e.replayId>=0&&e.replayId<100)
     assert.ok(clock[e.minute+1]-clock[e.minute]>=11849+Justice.reviewTime(e))
   }
   assert.equal(clock.at(-1),300000)
 }
})
test('Oblique camera keeps the ball in frame through the dive, impact and bounce for every replay',()=>{
 for(let id=0;id<100;id++){
   const v=Replay.variant(id),flight=Replay.trajectory(v)
   const {P,scaleAt,sample}=Replay.camera(v,flight)
   assert.ok(Math.abs(P(-3.66,0,0)[1]-P(3.66,0,0)[1])>70)
   for(let frame=21;frame<120;frame++){
     const point=sample(frame/30),[x,y]=P(...point),radius=.135*scaleAt(...point)
     assert.ok(x>=radius&&x<=960-radius&&y>=radius&&y<=540-radius,'shot '+id+' at frame '+frame)
   }
   for(const {t} of flight.points.slice(1))assert.deepEqual(sample(t),flight.at(t))
 }
})
test('100 saves reach the gloves and stay out of the goal from both camera angles',()=>{
 const paths=new Set(),counts=[0,0,0,0,0,0],kinds=new Set()
 for(let i=0;i<100;i++){
   const e={type:'shot',goal:false,variant:0,saveReplayId:i}
   const v=Replay.forEvent(e),f=Replay.trajectory(v),camera=Replay.camera(v,f)
   const [direction,outcome]=Replay.words(e,0)
   assert.ok(Replay.isSave(e)&&Replay.eligible(e)&&!Replay.valid(e))
   assert.match(direction,v.high?/верхом/:/низом/)
   assert.match(outcome,{parry:/отбивает/,tip:/перекладиной/,catch:/ловит/}[v.kind])
   counts[Number(v.high)*3+v.side+1]++
   paths.add(JSON.stringify(f.points))
   kinds.add(v.kind)
   assert.ok(f.hit.z>0)
   assert.ok(v.high?f.hit.h>1.9:f.hit.h<.3)
   for(let j=70;j<=400;j++){
     const t=j/100,pt=camera.sample(t),[x,y]=camera.P(...pt)
     const radius=.135*camera.scaleAt(...pt)
     if(t<=v.contact)assert.ok(x>=radius&&x<=960-radius&&y>=radius&&y<=540-radius)
     assert.ok(pt[1]>=.134)
     if(pt[2]<=0&&pt[2]>=-1.8)assert.ok(v.kind==='tip'&&pt[1]>2.44+.135)
   }
 }
 assert.deepEqual(counts,[17,16,17,17,16,17])
 assert.equal(paths.size,100)
 assert.equal(kinds.size,3)
})
test('Only saves from match statistics play a save clip, after the call and without a goal card',()=>{
 const ctx={dictionary:{},time32:()=>0,Justice}
 for(const name of ['goalReplay','air','entrance'])vm.runInNewContext(fs.readFileSync(require.resolve('../public/'+name),'utf8'),ctx)
 const stage=vm.runInNewContext('GoalReplay.stage',ctx)
 const e={type:'shot',variant:0,goal:false,minute:3,id:1,side:0,saveReplayId:74}
 for(const change of [{},{decision:{kind:'box',checked:true,monitor:true}}]){
   const shot={...e,...change},game={started:0,events:[shot,{type:'end',minute:90}]}
   const wait=ctx.revealDelay45(game,shot)
   assert.ok(wait>=3950)
   assert.equal(stage(game,shot,wait-1),null)
   assert.equal(stage(game,shot,wait).id,174)
   assert.equal(stage(game,shot,wait+4000),null)
   assert.equal(ctx.moment45(game,[shot],wait+4000),null)
   const clock=Justice.clock(game)
   assert.ok(clock[4]-clock[3]>=wait+4000)
   assert.equal(clock.at(-1),300000)
 }
 for(const change of [{offside:true},{variant:1},{variant:2},{variant:3},{type:'card'}])
   assert.ok(!Replay.eligible({...e,...change}))
})
