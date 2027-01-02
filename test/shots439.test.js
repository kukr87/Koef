const test=require('node:test')
const assert=require('node:assert/strict')
const engine=require('../public/engine')
const replay=require('../public/goalReplay')
test('Unsuccessful shots split 40/40/10/10, including set pieces, with matching replays',()=>{
 const teams=[engine.rival(1),engine.rival(2)]
 const buckets=[[0,0,0,0],[0,0,0,0]]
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
   const kind=replay.forEvent(e).kind
   buckets[Number(e.setPiece!=null)][replay.isSave(e)?0:kind==='postOut'?2:kind==='barOut'?3:1]++
  }
 }
 assert.equal(approaches.size,3)
 for(const counts of buckets){
  const total=counts.reduce((a,b)=>a+b)
  counts.forEach((n,i)=>assert.ok(Math.abs(n/total-[.4,.4,.1,.1][i])<.045))
 }
})
test('Frame rebounds stay in view, bounce on grass and return into play',()=>{
 for(let id=0;id<100;id++){
  const v=replay.forEvent({type:'shot',variant:3,missReplayId:id})
  const f=replay.trajectory(v),camera=replay.camera(v,f)
  let ground=false,bounced=false,z=0
  for(let t=f.hit.t;t<4;t+=.005){
   const point=f.at(t),[x,y]=camera.P(...point)
   assert.ok(point[2]>z&&point[1]>=.135)
   z=point[2]
   if(point[1]<.15)ground=true
   if(ground&&point[1]>.165)bounced=true
   assert.ok(x>16&&x<944&&y>16&&y<524)
  }
  assert.ok(bounced&&z>4)
 }
})
