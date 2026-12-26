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
test('salary grows from age 15 through 30 with permanent skill increments',()=>{
 const {playerSalary}=require('../public/progression')
 assert.equal(playerSalary(15,0),70000)
 assert.equal(playerSalary(16,0),80500)
 assert.equal(playerSalary(15,2),72828)
 assert.equal(playerSalary(30,0),Math.round(70000*1.15**15))
 assert.equal(playerSalary(31,1),Math.round(70000*1.15**15*.9*1.02))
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
test('Stars and line contributions lose 25% less to fatigue, substitutes start fresh',()=>{
 const t=sheet()
 t.experience=3
 const base=engine.rate(t),end=engine.rate(t,90)
 const factor=1-.75*(.265-.008*20)
 assert.ok(Math.abs(end.total/base.total-factor)<1e-9)
 assert.ok(Math.abs(end.stars[0]/base.stars[0]-factor)<1e-9)
 t.players[1].age=38
 assert.ok(engine.rate(t,90).stars[0]<end.stars[0])
 t.entered={1:90}
 assert.equal(engine.rate(t,90).stars[0],base.stars[0])
})
