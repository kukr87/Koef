const test=require('node:test'),assert=require('node:assert/strict')
const {stadiumGrowth150}=require('../public/arenaCamera')
const plan=require('../stadiumPlan')
test('Only the purchased stand grows and all sectors must finish each round',()=>{
 const builds=[]
 for(let n=1;n<=17;n++){
  for(const stand of [2,1,3,0]){
   const state=plan(builds),before=stadiumGrowth150(state)
   assert.ok(state.allowed[stand])
   builds.push({stand,seats:state.increments[stand]})
   const next=plan(builds),after=stadiumGrowth150(next)
   assert.equal(next.sectorSeats.reduce((a,b)=>a+b),next.capacity)
   next.sectorSeats.forEach((v,i)=>assert.equal(v,state.sectorSeats[i]+(i===stand?state.increments[i]:0)))
   assert.equal(next.allowed[stand],stand===0&&n<17)
   for(let i=0;i<4;i++)assert.ok(i===stand?after[i]>before[i]:after[i]===before[i])
   if(stand!==0)assert.notEqual(next.capacity%50000,0)
  }
  const result=plan(builds)
  assert.equal(new Set(stadiumGrowth150(result)).size,1)
  if([5,11,17].includes(n))assert.equal(result.capacity,({5:50000,11:100000,17:150000})[n])
 }
 assert.ok(plan(builds).allowed.every(x=>!x))
})
test('Legacy seats survive redistribution and subsequent purchases',()=>{
 const builds=[...Array(20).fill(0),1,1,1,2,3].map(stand=>({stand}))
 const legacy=plan(builds)
 assert.equal(legacy.capacity,51500)
 assert.deepEqual(legacy.levels,[6,5,5,5])
 assert.equal(new Set(stadiumGrowth150({...legacy,roof:true})).size,1)
 assert.equal(plan([...builds,{stand:1,seats:2500}]).capacity,54000)
})
test('Camera finishes one 36-second lap at its original position and stays still',()=>{
 const vm=require('node:vm')
 let next
 const ctx=vm.createContext({window:{},performance:{now:()=>0},
  requestAnimationFrame:f=>{next=f},cancelAnimationFrame:()=>{next=null}})
 vm.runInContext(require('node:fs').readFileSync(require.resolve('../public/arenaCamera'),'utf8'),ctx)
 const frames=[],canvas={setPointerCapture(){},clientWidth:400,clientHeight:236}
 const stop=ctx.orbit150({isConnected:true},canvas,null,(...args)=>frames.push(args))
 for(const t of [9000,18000,27000,36000]){
  const f=next
  next=null
  f(t)
 }
 assert.equal(next,null)
 assert.deepEqual(frames[4],frames[0])
 assert.ok(Math.abs(frames[2][0]-frames[0][0]-Math.PI)<1e-8)
 assert.equal(frames[2][2],.87)
 const event={isPrimary:true,button:0,pointerId:1,clientX:10,clientY:10}
 canvas.onpointerdown(event)
 canvas.onpointermove({...event,clientX:100})
 canvas.onpointerup(event)
 assert.notEqual(frames.at(-1)[0],frames[0][0])
 assert.equal(next,null)
 stop()
})

test('Stands meet at the pitch corners and share a square outer edge',()=>{
 const {standPoint154}=require('../public/arenaCamera')
 assert.deepEqual(standPoint154(56,2,1),[56,37])
 for(const radius of [56,59,70.5,80,95,107])for(let side=0;side<4;side++){
  const corner=standPoint154(radius,side,1)
  assert.deepEqual(corner,standPoint154(radius,(side+1)%4,0))
  if(radius>=70.5)assert.equal(Math.abs(corner[0]),Math.abs(corner[1]))
 }
})
