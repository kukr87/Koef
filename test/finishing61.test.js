const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('../public/engine')
test('Open chances accumulate by side, respect the threshold and reflect experience',()=>{
 const p={xp:10},senior={xp:23}
 assert.equal(E.conversion(.279,senior,p),0)
 assert.equal(E.conversion(.28,p,p),0)
 assert.equal(E.conversion(.3,p,p),0)
 assert.equal(E.conversion(.4,p,p),.22)
 assert.ok(E.conversion(.5,senior,p)>.5)
 assert.ok(E.conversion(.5,p,senior)<.5)
 for(let seed=0;seed<250;seed++){
  const roll=E.finishingPool(seed)
  for(const [ratio,n,count] of [[.5,25,13],[.8,20,19]]){
   const chance=E.conversion(ratio,p,p)
   const shots=Array.from({length:n},()=>roll(0,ratio,chance).finish)
   assert.equal(shots.filter(Boolean).length,count)
   if(ratio===.5)assert.ok([1,2].includes(shots.slice(0,3).filter(Boolean).length))
  }
 }
})
test('Coach sanctions and unlucky matches have separate match-wide frequencies',()=>{
 const teams=[{coachTemper:1},{coachTemper:2}],stats=[{total:108},{total:100}]
 const bins=[0,0,0,0]
 for(let i=0;i<100000;i++){
  const e=E.touchline(teams,i)
  if(e)bins[e.second?0:e.side?2:1]++
  if(E.upsetSide(stats,i)===0)bins[3]++
 }
 ;[5000,10000,5000,200].forEach((goal,i)=>assert.ok(Math.abs(goal-bins[i])<(i===3?25:100)))
 assert.equal(E.upsetSide([{total:100},{total:100}],1),-1)
})
test('Second coach warning cuts all seven zones only from the incident onwards',()=>{
 const teams=[E.rival(1),E.rival(2)]
 teams[0].coachTemper=3;teams[1].coachTemper=0
 let seed=0
 while(!E.touchline(teams,seed)?.second)seed++
 const events=E.simulate(teams,seed)
 const warnings=events.filter(e=>e.type==='coachCard')
 assert.deepEqual(warnings.map(e=>e.second),[false,true])
 const m=warnings[1].minute
 const view=E.atMinute(teams,events,m)
 assert.ok(!E.atMinute(teams,events,m-1).sides[0].coachOff)
 assert.equal(view.sides[0].coachOff,true)
 const before=E.preview([{...view.sides[0],coachOff:false},view.sides[1]],m,view.score).stats[0]
 before.z.forEach((z,i)=>assert.ok(Math.abs(view.stats[0].z[i]-.9*z)<1e-8))
 assert.ok(!view.sides[1].coachOff)
})
test('Replay of a public broadcast applies the touchline penalty once',()=>{
 const {broadcast}=require('../reports')
 const sides=[E.rival(2),E.rival(3)]
 sides[0].coachTemper=1;sides[1].coachTemper=4
 const events=[{type:'kick',minute:0,score:[0,0]},{type:'coachCard',minute:14,side:0,reason:0,second:false,score:[0,0]},{type:'coachCard',minute:62,side:0,reason:1,second:true,score:[0,0]},{type:'end',minute:90,score:[0,0]}]
 const live=broadcast({sides,events})
 for(const minute of [13,14,61,62,90]){
  const view=E.atMinute(live.sides,events,minute)
  const expected=E.rate(sides[0],minute)
  expected.z.forEach((z,i)=>assert.ok(Math.abs(view.stats[0].z[i]-z*(minute<62?1:.9))<.0001))
 }
})
test('A surprise loss works on either side even for a large favourite and is announced only at full time',()=>{
 const ctx={dictionary:{},setInterval:()=>{},terms:()=>['','','','Обычный финал'],tr:key=>ctx.dictionary[key][0]}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../public/broadcast'),'utf8'),ctx)
 const sides=[E.rival(1),E.rival(2)]
 sides[0].name='Northbridge'
 sides[1].name='Redchester'
 for(const p of Object.values(sides[0].players))p.skills.fill(25)
 const stats=E.preview(sides).stats
 let seed=0
 while(E.upsetSide(stats,seed)<0&&seed<10000)seed++
 assert.ok(seed<10000)
 for(const pair of [sides,sides.slice().reverse()]){
  const log=E.simulate(pair,seed)
  const end=log.at(-1),fav=pair.indexOf(sides[0])
  assert.ok(end.upset)
  assert.ok(end.score[fav]<end.score[1-fav])
  assert.ok(!log.slice(0,-1).some(e=>e.upset))
  assert.match(ctx.call16(end,pair),/сенсация.*Northbridge/)
  assert.equal(ctx.call16({...end,upset:false},pair),'Обычный финал')
 }
})
test('Lane conversion anchors and rare finishes near the 28% cutoff',()=>{
 const low={xp:0},high={xp:25}
 for(const [ratio,chance] of [[.5,.52],[.6,.78],[.7,.9],[.9,.98]])assert.equal(E.conversion(ratio,low,low),chance)
 assert.equal(E.conversion(1,low,high,100),1)
 assert.ok(Math.abs(E.conversion(1,low,low,90)-.98)<1e-10)
 assert.equal(E.conversion(.28,high,low),0)
 assert.equal(E.conversion(.3,{xp:10},low),0)
 assert.equal(E.conversion(.3,high,low),.125)
 assert.equal(E.conversion(.5,high,low,0),0)
 for(let seed=0;seed<100;seed++){
   const draw=E.finishingPool(seed)
   assert.equal(Array.from({length:8},()=>draw(0,.30,.125).finish).filter(Boolean).length,1)
 }
})
test('Open play compares each lane to the opposite defence and never uses the keeper',()=>{
 const sides=[E.rival(1),E.rival(2)],seen=new Set()
 for(const t of sides)t.effort=2 // isolate lane conversion from score-dependent tactics
 for(const t of sides)t.frames=Array(100).fill([[0,40,72,50,28,60,100],Array(11).fill(1)])
 for(let seed=0;seed<100;seed++){
  for(const e of E.simulate(sides,seed,{...require('../public/officials').assignment('GB',1,8,seed)},{noInjuries:true})){
   if(e.type!=='shot'||e.setPiece!==null)continue
   seen.add(e.lane)
   assert.notEqual(e.line,0)
   assert.equal(e.chance,[0,.78,1][e.lane])
   if(e.lane!==1)assert.equal(e.goal,e.lane===2)
  }
 }
 assert.equal(seen.size,3)
})
