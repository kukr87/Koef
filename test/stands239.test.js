const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const stands=vm.runInNewContext(fs.readFileSync('public/arenaCamera.js','utf8')+'\nstands239',{randomFor:require('../public/progression').randomFor})
test('Match spectators cover the requested proportion of each tier and stay seated across replays',()=>{
 for(const rows of [14,22,36,46])for(const ratio of [0,.325,.5,.999,1]){
  const seats=stands(rows,ratio,0,1800000000000)
  assert.equal(seats.reduce((a,b)=>a+b,0),Math.round(rows*190*ratio))
  assert.deepEqual(seats,stands(rows,ratio,0,1800000000000))
  if(ratio===.5)assert.notDeepEqual(seats,stands(rows,ratio,1,1800000000000))
 }
})
test('Touchlines fill before goal ends and match seats never display the club lettering',()=>{
 const {standFill246,seatLetters224}=vm.runInNewContext(fs.readFileSync('public/arenaCamera.js','utf8')+'\n;({standFill246,seatLetters224})')
 for(const n of [0,5,11,17]){
  const builds=Array.from({length:n*4},(_,i)=>({stand:i%4,seats:(i%2?2500:1500)+(i>=40&&i<44||i>=64?500:0)}))
  const plan=require('../stadiumPlan')(builds)
  const limit=plan.sectorSeats[1]+plan.sectorSeats[3]
  for(const crowd of [0,1,limit-1,limit,limit+1,plan.capacity]){
   const ratios=standFill246({...plan,crowd})
   assert.equal(ratios[1],Math.min(1,crowd/limit))
   assert.equal(ratios[0],Math.max(0,crowd-limit)/(plan.capacity-limit))
   assert.deepEqual(ratios,standFill246({levels:plan.levels,capacity:plan.capacity,crowd}))
   assert.equal(seatLetters224({crowd,title:'TRIUMPH',decor:{seats:3}},1,14),undefined)
  }
 }
})
