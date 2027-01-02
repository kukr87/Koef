const test=require('node:test')
const assert=require('node:assert/strict')
const replay=require('../public/goalReplay')
const calls=require('../public/commentary433')
const justice=require('../public/justice')
const engine=require('../public/engine')
const side={name:'North',players:{1:{name:'Fred'},2:{name:'Joe'}}}
const base={minute:20,type:'shot',side:0,id:1,taker:2,lane:1,score:[1,0],variant:0}

test('Miss replays stay out of goal and correctly identify the frame or direction',()=>{
 const kinds=new Set()
 for(let id=0;id<100;id++)for(const variant of [1,2,3]){
  const e={...base,missReplayId:id,variant,callId:id}
  const v=replay.forEvent(e),f=replay.trajectory(v)
  kinds.add(v.kind)
  const [intro,result]=calls.shot(e,side,replay)
  assert.ok(intro.includes(['влево','по центру','вправо'][1+v.side]))
  assert.match(result,{barOut:/перекладин/i,postOut:/штанг|стойк/i,wide:/мимо|рядом|сторону|створ/i,over:/выше|высоко|перекладин/i}[v.kind])
  for(let frame=0;frame<121;frame++){
   const [x,h,z]=f.at(frame/30)
   if(z<=0&&z>=-1.8)assert.ok(h>2.575||Math.abs(x)>3.795)
  }
 }
 assert.equal(kinds.size,4)
})
test('Shots use the flank, set piece and nutmeg geometry saved with the commentary',()=>{
 for(const lane of [0,1,2]){
  const e={...base,lane,replayId:25,nutmeg:true,goal:true}
  const v=replay.forEvent(e),f=replay.trajectory(v)
  assert.equal(v.kind,'nutmeg')
  assert.deepEqual(f.at(1.72).slice(0,2),[0,.135])
  assert.ok(f.at(1.94)[2]<0)
  assert.match(calls.shot(e,side,replay)[1],/между ног/i)
  if(lane!==1)assert.equal(Math.sign(v.origin),lane-1)
  assert.equal(replay.forEvent({...e,setPiece:2}).distance,11)
  assert.equal(replay.forEvent({...e,setPiece:1}).startHeight,1.82)
 }
})
test('All Russian shot calls are deterministic, with no premature goal or save during the pause',()=>{
 const teams=[engine.rival(2),engine.rival(4)]
 for(const t of teams)for(const p of Object.values(t.players))p.name='Player '+p.id
 const phrases=new Set()
 for(let seed=1;seed<=100;seed++){
  const events=engine.simulate(teams,seed),clock=justice.clock({events})
  for(const e of events.filter(e=>e.type==='shot')){
   const text=calls.shot(e,teams[e.side],replay)
   assert.deepEqual(text,calls.shot(e,teams[e.side],replay))
   assert.doesNotMatch(text.join(''),/undefined|NaN/)
   assert.doesNotMatch(text[0],/Гол!|отбивает|отменён/)
   assert.equal(text[1].includes(e.score.join(' : ')),e.goal)
   assert.ok(clock[e.minute+1]-clock[e.minute]>=justice.shotResultTime(e)+1500+(replay.eligible(e)?replay.duration:0))
   phrases.add(text[0])
  }
 }
 assert.ok(phrases.size>200)
})
