const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const GoalReplay=require('../public/goalReplay')
const Justice=require('../public/justice')
function load(name,context){
 vm.runInNewContext(fs.readFileSync(require.resolve('../public/'+name),'utf8'),context)
}
test('Studio waits for confirmation and reacts to the scoring team’s fifth goal only',()=>{
 const ctx={dictionary:{},setInterval(){},GoalReplay,Justice}
 for(const name of ['broadcast','air'])load(name,ctx)
 ctx.time32=()=>0
 const reaction=(event,ms)=>ctx.reaction74({started:0},[event],ms).kind
 const shot={type:'shot',side:1,goal:true,score:[3,5],decision:{checked:true,kind:'net'}}
 const at=Justice.reviewTime(shot)+1500
 assert.equal(reaction(shot,at-1),'')
 assert.equal(reaction(shot,at),'five74')
 assert.equal(reaction({...shot,side:0},at),'goal74')
 assert.equal(reaction({...shot,offside:true},at),'')
 assert.equal(reaction(shot,at+3200),'')
 assert.equal(reaction({type:'coachCard',second:true},2900),'shake74')
 assert.equal(reaction({type:'card',dismissed:true},1500),'shake74')
 assert.equal(reaction({type:'card',yellow:true},1500),'')
 assert.equal(reaction({type:'injury'},200),'hurt74')
 assert.equal(reaction({type:'injury'},Justice.injuryLead),'')
})
test('Injury overlay shows outgoing player and weeks for the full animation',()=>{
 const ctx={dictionary:{},GoalReplay,gameNow293:()=>1200,Date:{now:()=>1200},time32:()=>0,revealDelay45:()=>0}
 load('entrance',ctx)
 Object.assign(ctx,{shirt45:()=>({color:'blue'}),playerCard45:p=>p.name,esc:s=>s,clockLabel47:String,terms:()=>[],fixtureBadge20:()=>'',tr:k=>k})
 const e={type:'injury',out:1,id:2,side:0,weeks:4,minute:12}
 const game={started:0,sides:[{lineup:[1],players:{1:{name:'Injured'},2:{name:'Replacement'}}}],events:[e,{type:'end',minute:93}]}
 const html=ctx.highlight45(game,[e])
 assert.match(html,/Injured/)
 assert.doesNotMatch(html,/Replacement/)
 assert.match(html,/4 week/)
 assert.equal(ctx.moment45(game,[e],3200),null)
 const clock=Justice.clock(game)
 assert.ok(clock[13]-clock[12]>=3200)
 assert.equal(clock.at(-1),300000)
})
test('Low and high catches keep the ball ahead of the keeper on either side',()=>{
 for(const id of [124,125,174,175]){
  const v=GoalReplay.variant(id),flight=GoalReplay.trajectory(v)
  const {P}=GoalReplay.camera(v,flight)
  for(const t of [v.contact,3.8]){
   const [x,h,z]=flight.at(t)
   assert.ok((P(x,h,.35)[0]-P(x,h,z)[0])*v.sign>30)
  }
 }
})
test('Live substitutions are grouped by side, including forced replacements',()=>{
 const ctx={dictionary:{},clockLabel47:String,miniPlayer:p=>p.name,esc:String,tr:k=>k}
 load('air',ctx)
 const sides=['North','South'].map(name=>({name,players:{1:{name:name+'Out',num:6},2:{name:name+'In',num:8}}}))
 assert.equal(ctx.substitutions75(sides,[]),'')
 const html=ctx.substitutions75(sides,[{side:1,minute:22,out:1,id:2,type:'injury',weeks:3},{side:0,minute:55,out:1,id:2,type:'sub'}])
 assert.match(html,/NorthOut[\s\S]*NorthIn[\s\S]*SouthOut[\s\S]*SouthIn[\s\S]*3 week/)
 assert.equal(html.match(/✚/g).length,1)
})
