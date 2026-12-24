// First generate what happened. Officials see a noisy observation, the inspector sees both.
const Justice=(()=>{
 function decide(kind,truth,role,ref,minute,obstruction,roll,replay){
   const fatigue=Math.max(0,minute-55)/700
   const skill=(ref.position*.45+ref.focus*.55)/50
   const pressure=obstruction/100
   const risk=.025+(1-skill)*.34+fatigue+pressure*.16
   const strict=(ref.strict-41)/250
   let initial=truth
   if(kind==='line'){
     if(roll<risk)initial=truth==='goal'?'offside':'goal'
   }else if(kind==='box'){
     if(roll<risk+(truth==='penalty'?-strict:strict))initial=truth==='penalty'?'play':'penalty'
   }else if(kind==='tackle'){
     if(roll<risk){
       if(truth==='yellow')initial=roll<risk*(.25+strict)?'red':'foul'
       else initial=truth==='red'?'yellow':truth==='foul'?(roll<risk/2?'play':'yellow'):'foul'
     }
   }
   const factual=kind==='line'
   const eligible=factual||kind==='box'||truth==='red'||initial==='red'
   const monitor=eligible&&!factual&&(initial!==truth?replay<.92:replay<.28&&pressure>.5)
   // A close but correct subjective call normally stands. Only clear evidence overturns it.
   const final=factual||monitor?truth:initial
   return {kind,truth,role,initial,final,monitor,checked:eligible,changed:initial!==final}
 }
 function assess(d){
   if(d.initial===d.truth)return 0
   if(d.kind==='line')return d.initial==='goal'?2:.5
   if(d.kind==='box')return 1
   if([d.initial,d.truth].includes('red'))return 1.5
   if([d.initial,d.truth].includes('yellow'))return .3
   return .1
 }
 function inspect(log){
   const grades=[0,1,2].map(()=>({calls:0,errors:0,grade:10}))
   const cases=[]
   let yellow=0,red=0,offside=0,checks=0,changed=0
   for(const e of log){
     if(e.yellow)yellow++
     if(e.dismissed)red++
     if(e.offside)offside++
     const d=e.decision
     if(!d)continue
     const ref=grades[d.role],loss=assess(d)
     ref.calls++
     if(loss){
       ref.errors++
       ref.grade=Math.max(0,Math.round((ref.grade-loss)*10)/10)
     }
     if(d.checked)checks++
     if(d.changed)changed++
     cases.push({...d,minute:e.minute,loss})
   }
   return {yellow,red,offside,grades,cases,checks,changed}
 }
 function reviewTime(e){
   const d=e?.decision
   if(!d?.checked)return 0
   if(d.monitor)return 9500
   if(d.kind==='box'||d.kind==='line'||d.checked)return 5800
   return 0
 }
 // Give the referee time on screen without extending the five-minute broadcast.
 function clock(game){
   let extra=0
   const end=game.events.at(-1).minute
   const times=Array(end+1).fill(0)
   // A goal needs the call (3150 + 1500), net replay and scorer card.
   const replay=typeof module==='undefined'?GoalReplay:require('./goalReplay')
   const saveTime=3150+1500+replay.duration
   const goalTime=saveTime+3200
   for(const e of game.events)times[e.minute]+=reviewTime(e)+(e.goal?goalTime:replay.isSave(e)?saveTime:e.type==='coachCard'?5700:e.type==='card'?3500:e.type==='injury'?3200:0)
   const step=(300000-times.reduce((s,n)=>s+n,0))/end
   return times.map((n,i)=>{const t=step*i+extra;extra+=n;return i===end?300000:t})
 }
 return {decide,inspect,reviewTime,clock}
})()
if(typeof module!=='undefined')module.exports=Justice
