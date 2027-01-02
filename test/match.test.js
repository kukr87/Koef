const test=require('node:test')
const assert=require('node:assert/strict')
const engine=require('../public/engine')
const {trainingIds,workload,ageAt,dayMS,slotsFor,trains}=require('../public/drills')
function sheet(){
 const players=Object.fromEntries(Array.from({length:17},(_,i)=>[i+1,{id:i+1,skills:Array(7).fill(10),stamina:20,fitness:20,specialty:i%6}]))
 return {players,formation:'4-4-2',lineup:[1,2,3,4,5,6,7,8,9,10,11],bench:[12,13,14,15,16,17],effort:0,tactic:0,moves:Array(11).fill(0),subs:[],experience:5}
}
test('Seven zones, keeper contributions, tactical moves and fatigue',()=>{
 const team=sheet()
 const first=engine.rate(team)
 const defence=z=>z[0]+z[1]+z[2]
 assert.equal(first.z.length,7)
 assert.equal(first.z[3],80)
 assert.ok(Math.abs(defence(first.z)-170)<1e-8)
 team.players[1].skills[0]+=4
 team.players[1].skills[1]+=2
 assert.ok(Math.abs(defence(engine.rate(team).z)-185)<1e-8)
 team.moves[1]=1
 assert.ok(engine.rate(team).z[3]>first.z[3])
 assert.ok(defence(engine.rate(team).z)<185)
 assert.ok(engine.rate(team,90).total<engine.rate(team).total)
 assert.equal(engine.valid(team),true)
 team.moves[0]=1
 assert.equal(engine.valid(team),false)
})
test('Reproducible match, regulation and stoppage time, balanced midfield and 15-attack ceiling',()=>{
 for(let seed=0;seed<60;seed++){
   const teams=[sheet(),sheet()]
   const log=engine.simulate(teams,seed)
   assert.deepEqual(log,engine.simulate(teams,seed))
   assert.equal(log.at(-1).minute,90+engine.stoppage(seed,teams).added)
   const end=engine.atMinute(teams,log,log.at(-1).minute)
   const [a,b]=end.attempts
   assert.ok(a+b<=15&&a+b>=10)
   if(!log.some(e=>e.dismissed||e.blunder||e.type==='injury'))assert.ok(Math.abs(a-b)<=2)
   assert.equal(end.score[0]+end.score[1],log.filter(e=>e.goal).length)
   teams[0].tactic=teams[1].tactic=1
   assert.ok(engine.simulate(teams,seed).filter(e=>e.type==='shot').length<=a+b)
 }
})
test('Conditional changes, automatic injury cover and bench validation',()=>{
 const t=sheet()
 t.subs=[{minute:1,in:17,out:11,when:2},{minute:1,in:16,out:9,when:1}]
 assert.ok(engine.valid(t))
 const teams=[t,sheet()]
 let injuries=0
 for(let seed=10;seed<100;seed++){
   const events=engine.simulate(teams,seed)
   const {sides}=engine.atMinute(teams,events,1)
   assert.equal(sides[0].lineup[10],17)
   assert.equal(sides[0].lineup[8],9)
   injuries+=events.filter(e=>e.type==='injury').length
   for(const s of engine.atMinute(teams,events,events.at(-1).minute).sides)assert.equal(new Set(s.lineup).size,11)
 }
 assert.ok(injuries)
 t.subs[1].in=17
 assert.equal(engine.valid(t),false)
 t.subs=[];t.bench[1]=2
 assert.equal(engine.valid(t),false)
})
test('Training deduplicates competitions, pass covers eight slots and older players slow down',()=>{
 const a=sheet(),b=sheet()
 b.lineup[10]=17
 assert.equal(trainingIds([a,b],5).length,7)
 assert.equal(trainingIds([a,b],6).length,12)
 assert.equal(slotsFor('5-5-3').filter(s=>trains(s,5)).length,8)
 assert.ok(workload(15,1,5,10)===87.5)
 assert.ok(workload(26,15,5,10)<workload(26,15,1,1))
 assert.ok(workload(31,15)>workload(26,15))
 assert.ok(workload(20,23)>workload(20,12))
 assert.equal(workload(36,1),Infinity)
 assert.equal(ageAt({age:33,days:101},0,dayMS).age,34)
})
test('medical staff prevent injuries and shorten recovery without changing the underlying injury',()=>{
 const teams=[sheet(),sheet()]
 let prevented=0,treated=0
 for(let seed=1;seed<350;seed++){
   const before=engine.simulate(teams,seed).find(e=>e.type==='injury')
   if(!before)continue
   const after=engine.simulate(teams.map(t=>({...t,doctor:5})),seed).find(e=>e.type==='injury')
   if(!after){prevented++;continue}
   assert.equal(after.recoveryHours,Math.ceil(before.recoveryHours*.75))
   treated++
 }
 assert.ok(prevented>0&&treated>0)
})
test('salary depends on current skills and experience independently of age and training history',()=>{
 const {playerSalary}=require('../public/progression')
 const p={skills:[0,10,0,5,0,0,0],xp:0}
 assert.equal(playerSalary({...p,age:15}),96250)
 assert.equal(playerSalary({...p,age:35,gains:9}),96250)
 assert.equal(playerSalary({...p,xp:10}),125125)
 assert.equal(playerSalary({...p,xp:25}),168438)
 assert.equal(playerSalary({...p,xp:0.5}),97694)
 assert.equal(playerSalary({...p,skills:p.skills.with(3,11)}),177850)
 assert.equal(playerSalary({...p,skills:p.skills.with(3,10)}),160000)
 assert.equal(playerSalary({...p,skills:Array(7).fill(0)}),25000)
 assert.equal(playerSalary({skills:[10,0,0,0,0,0,0]}),275000)
 assert.equal(playerSalary({skills:[0,0,0,0,10,10,10]}),122611)
})

test('A striker adds one point per attack and half a point per wing skill',()=>{
 const t=sheet()
 for(const p of Object.values(t.players))p.skills.fill(0)
 t.players[10].skills=[0,0,0,15,12,0,0]
 assert.deepEqual(engine.rate(t).z,[0,0,0,0,21,0,0])
})
test('Every allowed arrow conserves points for all formations and tactics',()=>{
 for(const formation of require('../public/drills').formations){
   for(let tactic=0;tactic<=5;tactic++){
     const t={...sheet(),formation,tactic}
     const base=engine.rate(t,45)
     engine.layout(formation).forEach(({moves},i)=>{
       for(const move of moves){
         t.moves[i]=move
         const rating=engine.rate(t,45)
         assert.ok(rating.z.every(n=>n>=0))
         assert.ok(Math.abs(rating.total-base.total)<1e-8)
       }
       t.moves[i]=0
     })
   }
 }
})
test('Rolling match load counts only minutes on the pitch and changes injury risk',()=>{
 const game={sides:[sheet(),sheet()],events:[{side:0,type:'sub',minute:30,out:2,id:12},{side:0,type:'injury',minute:65,out:12,id:13}]}
 const played=engine.playedMinutes(game,0)
 assert.equal(played[2],30)
 assert.equal(played[12],35)
 assert.equal(played[13],25)
 assert.equal(played[1],90)
 assert.equal(engine.playedMinutes(game,0,40)[12],10)
 assert.equal(engine.recoveryHours(4,5),21*24)
 for(let level=0;level<=5;level++){
   assert.ok(Math.abs(engine.injuryRisk(90,level)/engine.injuryRisk(0,0)-1.2*(1-level*.05))<1e-9)
 }
 assert.equal(engine.injuryRisk(270),engine.injuryRisk(900))
})
test('Direct reds and second yellows stop minutes and remove the player rating',()=>{
 const sides=[sheet(),sheet()],seen=new Set()
 for(let seed=1;seed<=200&&seen.size<2;seed++){
   const events=engine.simulate(sides,seed)
   for(const e of events.filter(x=>x.dismissed)){
     seen.add(e.second)
     const team=engine.atMinute(sides,events,e.minute).sides[e.side]
     assert.ok(team.dismissed.includes(e.id))
     assert.equal(engine.rate(team).stars[team.lineup.indexOf(e.id)],0)
     assert.equal(team.bookings[e.id]===2,e.second)
     assert.equal(e.yellow,e.second)
     const entry=events.find(x=>x.side===e.side&&x.id===e.id&&['injury','sub'].includes(x.type))
     assert.equal(engine.playedMinutes({sides,events},e.side)[e.id],e.minute-(entry?.minute||0))
   }
 }
 assert.equal(seen.size,2)
})
test('Stoppage distribution, late scorer and match budget',()=>{
 const bins=[0,0,0,0,0]
 let goals=0
 for(let seed=0;seed<100000;seed++){
   const {added,goal}=engine.stoppage(seed)
   bins[added]++
   assert.ok(goal>=0&&goal<=added)
   if(goal)goals++
 }
 bins.forEach((n,i)=>assert.ok(Math.abs(n/100000-[.1,.4,.3,.15,.05][i])<.003))
 assert.ok(Math.abs(goals/100000-.05)<.002)
 for(let seed=0;seed<100;seed++){
   const sides=[sheet(),sheet()]
   const events=engine.simulate(sides,seed)
   const late=engine.stoppage(seed,sides)
   const addedGoals=events.filter(e=>e.minute>=90&&e.goal)
   assert.equal(addedGoals.length,Number(!!late.goal))
   assert.equal(addedGoals[0]?.addedMinute||0,late.goal)
   assert.ok(events.filter(e=>e.type==='shot').length<=15)
   assert.equal(events.at(-1).minute,90+late.added)
 }
})

test('Yellow cards follow the match-wide distribution, including dives and second bookings',()=>{
 const bins=[0,0,0,0,0]
 for(let seed=0;seed<100000;seed++)bins[engine.yellowTarget(seed)-1]++
 for(const [i,expected] of [20,35,30,10,5].entries())assert.ok(Math.abs(bins[i]/1000-expected)<.5)
 const teams=[sheet(),sheet()]
 for(let seed=1;seed<=400;seed++){
  const events=engine.simulate(teams,seed)
  const warnings=events.filter(e=>e.type==='card'&&e.yellow)
  assert.equal(warnings.length,engine.yellowTarget(seed),'seed '+seed)
 }
})

test('Removed tactic cannot be submitted',()=>assert.equal(engine.valid({...sheet(),tactic:6}),false))
test('Stars and line contributions lose 10% less than the previous fatigue model, substitutes start fresh',()=>{
 const t=sheet()
 t.experience=3
 const base=engine.rate(t),end=engine.rate(t,90)
 const factor=1-.75*.9*(.265-.008*20)
 assert.ok(Math.abs(end.total/base.total-factor)<1e-9)
 assert.ok(Math.abs(end.stars[0]/base.stars[0]-factor)<1e-9)
 t.players[1].age=38
 assert.ok(engine.rate(t,90).stars[0]<end.stars[0])
 t.entered={1:90}
 assert.equal(engine.rate(t,90).stars[0],base.stars[0])
})

test('Relative fatigue rises with age and falls with form and stamina',()=>{
 function loss(age,fitness,stamina){
  const side=sheet()
  Object.assign(side.players[1],{age,fitness,stamina})
  return 1-engine.rate(side,90).stars[0]/engine.rate(side).stars[0]
 }
 const normal=loss(25,20,20)
 assert.ok(loss(18,20,20)<normal && normal<loss(31,20,20))
 assert.ok(loss(38,20,20)>loss(33,20,20))
 assert.ok(loss(25,10,20)>normal && normal>loss(25,25,20))
 assert.ok(loss(25,20,10)>normal && normal>loss(25,20,25))
})
test('Only the leader drops back, with a reversible 25% cap and no change in season matches',()=>{
 for(const effort of [0,1,2])for(const leader of [0,1]){
  const sides=[sheet(),sheet()]
  sides[leader].effort=effort
  const base=engine.preview(sides,72)
  for(const lead of [0,1,2,3,4,5,7,3,1]){
   const score=[1,1];score[leader]+=lead
   const view=engine.atMinute(sides,[{minute:72,score}],72)
   const shift=effort===2||lead<2?0:Math.min(25,lead*5)/100
   assert.deepEqual(view.stats[1-leader],base.stats[1-leader])
   assert.equal(view.possession,base.possession)
   const cur=view.stats[leader],old=base.stats[leader]
   assert.deepEqual(cur.stars,old.stars)
   cur.z.forEach((v,k)=>assert.ok(Math.abs(v-old.z[k]*(k===3?1:k<3?1+shift:1-shift))<1e-9))
   assert.equal(cur.total,cur.z.reduce((a,b)=>a+b,0))
  }
 }
})
test('Live frames apply the lead once and preserve the season-match exception',()=>{
 for(const effort of [0,1,2]){
  const sides=[sheet(),sheet()]
  sides[0].effort=effort
  const events=[{minute:0,score:[0,0]},{minute:3,score:[3,0]}]
  const live=require('../reports').broadcast({sides,events})
  const full=engine.atMinute(sides,events,3)
  for(let i=0;i<2;i++){
   const replay=engine.atMinute(live.sides,events,3)
   replay.stats[0].z.forEach((v,k)=>assert.ok(Math.abs(v-full.stats[0].z[k])<.001))
  }
 }
})
test('Simulation uses the lead before each shot, for both attacking and defending',()=>{
 const sides=[engine.rival(1),engine.rival(2)]
 for(const team of sides)team.frames=Array(110).fill([[40,40,40,50,60,60,60],Array(11).fill(1)])
 const checked=new Set()
 for(let seed=1;seed<=40;seed++){
  for(const e of engine.simulate(sides,seed)){
   if(e.type!=='shot'||e.setPiece!==null)continue
   const lead=e.score[e.side]-(e.goal?1:0)-e.score[1-e.side]
   if(Math.abs(lead)<2)continue
   const shift=Math.min(5,Math.abs(lead))*.05
   const attack=lead>0?60*(1-shift):60,defence=lead<0?40*(1+shift):40
   const expected=engine.conversion(attack/(attack+defence),{xp:1},{xp:1},attack)
   assert.ok(Math.abs(e.chance-expected)<1e-9)
   checked.add(Math.sign(lead))
  }
 }
 assert.equal(checked.size,2)
})
test('Counterattacks cost ten percent of midfield before player instructions',()=>{
 const a=sheet(),base=engine.rate(a)
 const changed=engine.rate({...a,tactic:2})
 base.z.forEach((v,i)=>assert.ok(Math.abs(changed.z[i]-v*(i===3?.9:1))<1e-8))
})

test('Injury blocks starters and reserves until kickoff at recovery, without changing the saved plan',()=>{
 const select=require('../selection')
 const order={...sheet(),captain:1,subs:[{out:3,in:12}]}
 const state={appearances:{a:{at:100,injuries:[1,12].map(id=>({id,until:200}))}}}
 const at=time=>select(Object.values(order.players).map(p=>p.id),id=>order.players[id],state,'league',order,time)
 assert.deepEqual(at(99).lineup,order.lineup)
 const plan=at(100)
 for(const id of [1,12])assert.ok(![...plan.lineup,...plan.bench].includes(id))
 assert.equal(plan.captain,null)
 assert.deepEqual(plan.subs,[])
 assert.equal(at(200).lineup[0],1)
 assert.equal(at(200).bench[0],12)
})
test('Both day and week injuries use the medical recovery clock',()=>{
 const durations=new Set()
 for(let seed=1;seed<=5000&&durations.size<12;seed++){
  const e=engine.simulate([sheet(),sheet()],seed).find(x=>x.type==='injury')
  if(!e)continue
  assert.equal(e.recoveryHours,24*(e.days||7*e.weeks))
  durations.add(e.recoveryHours)
 }
 assert.deepEqual(durations,new Set([24,48,72,96,120,144,168,336,504,672,840,1008]))
})

test('Base injury counts, age ceilings, weekly load and medical levels',()=>{
 const counts=[0,0,0,0]
 for(let n=0;n<10000;n++)counts[engine.injuryCount(n/10000)]++
 assert.deepEqual(counts,[9190,500,300,10])
 for(const [age,max] of [[18,6],[37,6],[38,7],[39,7],[40,8],[46,8]]){
  assert.equal(engine.injuryDuration(age,n=>n-1).weeks,max)
 }
 assert.ok(engine.injuryRisk(90,0,0,40)>engine.injuryRisk(90,0,0,18))
 for(const n of [0,90,180])assert.ok(engine.injuryRisk(n)<engine.injuryRisk(n+90))
 const minutes=require('../fixtures').weeklyMinutes([{formation:'4-4-2',at:10,lineup:[1],changes:[{minute:2,out:1,in:3}]}],12)
 assert.deepEqual(minutes,{1:2,3:88})
})
test('Injuries start only at the incident and survive full time, reload and transfer',()=>{
 const event={type:'injury',minute:45,out:7,side:0,recoveryHours:24}
 const live={at:7200000,events:[event,{minute:90,type:'end'}]}
 const r=engine.injuryWindow(event,90,live.at)
 assert.equal(engine.activeInjuries({},3599999,live).size,0)
 assert.equal(engine.activeInjuries({},3600000,live).get(7),r.until)
 const records=JSON.parse(JSON.stringify({g:{at:live.at,injuries:[r]}}))
 assert.equal(engine.activeInjuries(records,live.at).get(7),r.until)
 assert.equal(engine.activeInjuries(records,r.until).size,0)
 assert.equal(engine.activeInjuries({},live.at,null,{9:{id:9,injuryUntil:r.until}}).get(9),r.until)
})
