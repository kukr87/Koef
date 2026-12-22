// Pure match model. The same seed and team sheets reproduce the whole broadcast.
const MatchEngine=(()=>{
 const {randomFor:random}=typeof module==='undefined'?{randomFor}:require('./progression')
 const {slotsFor:slots}=typeof module==='undefined'?{slotsFor}:require('./drills')
 const {basePlayer:initialPlayer,specialtyFor:specialty}=typeof module==='undefined'?{basePlayer,specialtyFor}:require('./progression')
 function rival(n){
  const seed=n+1,rand=random(8103*seed)
  const shape=['4-3-3','4-4-2','3-5-2','5-3-2'][n%4]
  const players={}
  const lineup=layout(shape).map((s,i)=>{
    const id=seed*100+i+10000
    const p=initialPlayer(i+1),role=s.wide&&s.line===2?4:s.line
    const skills=p.skills.map((_,k)=>k===role?18+rand(8):k===0?2+rand(4):6+rand(14))
    players[id]={...p,skills,role,id,num:i+1,specialty:specialty(id,role)}
    return id
  })
  const bench=[0,1,1,2,4,3].map((role,i)=>{
    const id=seed*100+i+10050
    players[id]={...initialPlayer([1,2,3,6,12,9][i]),role,id,num:12+i,specialty:specialty(id,role)}
    return id
  })
  return {players,formation:shape,lineup,bench,effort:0,tactic:n%7,moves:Array(11).fill(0),subs:[{minute:67,out:lineup[10],in:bench[5],when:0}],experience:5}
 }
 function layout(shape){
   const counts=[1,...shape.split('-').map(Number)],seen=[0,0,0,0]
   return slots(shape).map(s=>{
     const n=counts[s.line],x=seen[s.line]++-(n-1)/2
     const role=s.line===0?0:s.line===1?s.wide?2:1:s.line===2?s.wide?4:3:5
     const moves=[0]
     if(s.line&&s.line<3)moves.push(1)
     if(s.line)moves.push(2)
     if(s.line&&!s.wide){
       if(x<=0)moves.push(3)
       if(x>=0)moves.push(4)
     }
     return {...s,x,role,moves}
   })
 }
 function valid(plan){
   const {formation,lineup,bench,moves,tactic,effort,subs}=plan
   const positions=layout(formation)
   if(!Array.isArray(bench)||bench.length!==6||new Set([...lineup,...bench.filter(Boolean)]).size!==11+bench.filter(Boolean).length)return false
   if(!Number.isInteger(tactic)||tactic<0||tactic>6||![0,1,2].includes(effort))return false
   if(!Array.isArray(moves)||moves.length!==11||!moves.every((m,i)=>positions[i].moves.includes(m)))return false
   if(!Array.isArray(subs)||subs.length>5)return false
   const used=new Set()
   return subs.every(s=>{
     if(!s||!lineup.includes(s.out)||!s.in||!bench.includes(s.in)||used.has(s.in)||used.has(s.out)||!Number.isInteger(s.minute)||s.minute<1||s.minute>90||![0,1,2,3].includes(s.when))return false
     used.add(s.in);used.add(s.out)
     return true
   })
 }
 function counterLevel(t){
   let sum=0
   layout(t.formation).forEach(({line},i)=>{
     const id=t.lineup[i],p=t.players[id]
     if(!p||t.dismissed?.includes(id))return
     if(line===1)sum+=.12*p.skills[5]+.04*p.skills[1]
     if(line===2)sum+=.04*p.skills[5]
   })
   return Math.min(25,Math.round(sum))
 }
 function midfield(spirit){
   const penalty=[22,22,19,18,15,12,10,7,5,3,0],x=Math.min(10,Math.max(1,spirit))
   return 1-(penalty[Math.floor(x)]*(1-x%1)+penalty[Math.ceil(x)]*(x%1))/100
 }
 function standard(taker,keeper){
   const attack=taker.skills[6]
   const exp=taker.xp||0
   return (attack-keeper.skills[6])/Math.max(1,attack)>( (keeper.xp||0)-exp)/Math.max(1,exp)+1e-9
 }
 function rate(team,minute=0){
   const pos=layout(team.formation),z=Array(7).fill(0),stars=[]
   const effort=[1,.88,1.11][team.effort],pace=[1,.65,1.35][team.effort]*(team.tactic===1?1.23:1)
   team.lineup.forEach((id,i)=>{
     if(team.dismissed?.includes(id)){stars.push(0);return}
     const p=team.players[id],s=pos[i],m=team.moves[i]
     const [g,d,h,a,w,pass]=p.skills
     const elapsed=Math.max(0,minute-(team.entered?.[id]||0))
     const condition=Math.max(.5,1-elapsed/90*(.265-.008*p.stamina+.018*Math.max(0,(p.age??25)-33))*pace)
     const climate=team.weather
     const weatherMod=climate===1?(p.specialty===1?1.05:[0,7].includes(p.specialty)?.95:1):
       climate===3?([0,1].includes(p.specialty)?.95:p.specialty===7?1.05:1):1
     const scale=condition*effort*(1+(p.fitness-20)*.012)*weatherMod
     // Each player has a separate seven-zone budget. Apply tactical
     // multipliers first, then redistribute only that player's contribution.
     const v=Array(7).fill(0)
     const lane=s.wide||s.line===3?1+Math.sign(s.x):1
     function wings(offset,amount){
       if(s.x<=0)v[offset]+=s.x===0?amount/2:amount
       if(s.x>=0)v[offset+2]+=s.x===0?amount/2:amount
     }
     if(s.line===0)v.fill(g+d*.5,0,3)
     if(s.line===1){
       v[lane]=d
       v[3]=h*.5+pass*.25
       wings(0,w*(s.wide ? .75 : .5))
     }
     if(s.line===2){
       v.fill(d*.5,0,3)
       v[3]=h
       v.fill(pass*.5,4)
       v[4+lane]+=a
       wings(4,w*(s.wide ? .75 : .5))
     }
     if(s.line===3){
       v[3]=h*.5
       v[4+lane]=a;v[5]+=pass*.5
       wings(4,w*.5)
     }
     if(team.tactic===3){v[0]*=.9;v[2]*=.9}
     if(team.tactic===4)v[1]*=.9
     if(team.tactic===6){v[3]*=1.05;v[5]*=.94}
     function shift(from,to,fraction=.25){
       const amount=v[from]*fraction
       v[from]-=amount
       v[to]+=amount
     }
     if(m===1)shift(s.line===1?lane:3,s.line===1?3:4+lane)
     if(m===2)shift(s.line===3?4+lane:3,s.line===3?3:lane)
     if(m>=3){
       const from=s.line===1?1:s.line===2?3:5
       const to=(s.line===1?0:4)+(m===3?0:2)
       // Outer forwards shift weight from the centre to their wing.
       shift(from,to,.5*w/25)
     }
     v.forEach((value,k)=>z[k]+=value*scale)
     stars.push(Math.min(10,(p.skills[s.line]*.34+p.fitness*.06)*scale))
   })
   z[3]*=midfield(team.spirit??10)
   if(team.experience<=2&&minute>=35)for(let i=0;i<7;i++)z[i]*=minute>=80?.75:.85
   return {z,total:z.reduce((a,b)=>a+b,0),stars}
 }
 function share(a,b){return a+b?a/(a+b):.5}
 function preview(teams,minute=0){
   const stats=teams.map(t=>rate(t,minute))
   teams.forEach((t,i)=>{stats[i].counter=t.tactic===2&&stats[i].z[3]<stats[1-i].z[3]})
   teams.forEach((t,i)=>{
     if(t.tactic===2&&!stats[i].counter){
       stats[i].z=stats[i].z.map(x=>x*.9)
       stats[i].total*=.9
     }
   })
   const attackWeight=teams.map((t,i)=>stats[i].z[3]*(t.tactic===1?.85:1)*(teams[1-i].tactic===1?.6:1))
   const possession=share(...attackWeight)
   const pressure=teams.filter(t=>t.tactic===1).length
   return {stats,possession,limit:pressure===2?8:pressure?10:14}
 }
 // Reconstruct minutes from actual substitutions, including injuries.
 function playedMinutes(game,side,until=90){
   const on=new Map(game.sides[side].lineup.map(id=>[id,0])),minutes={}
   for(const e of game.events){
     if(e.minute>until)break
     if(e.side!==side||(!e.dismissed&&!['injury','sub'].includes(e.type)))continue
     const out=e.dismissed?e.id:e.out
     minutes[out]=e.minute-on.get(out)
     on.delete(out)
     if(!e.dismissed)on.set(e.id,e.minute)
   }
   for(const [id,start] of on)minutes[id]=until-start
   return minutes
 }
 function injuryRisk(minutes,doctor=0,assistant=0){
   // One randomly sampled team and position per match. A full prior game
   // adds 20% relative risk. Cap fatigue at three games in a rolling week.
   return (1+Math.min(270,minutes)/450)*(1-.05*doctor)*(1+[0,.03,.05,.07,.10,.12][assistant])/3
 }
 function recoveryHours(weeks,doctor=0){
   return Math.ceil(weeks*168*(100-5*doctor)/100)
 }
 function discipline(t,event){
   t.bookings??={}
   if(event.yellow)t.bookings[event.id]=(t.bookings[event.id]||0)+1
   if(!event.dismissed)return
   t.dismissed??=[]
   t.dismissed.push(event.id)
   for(const role of ['taker','captain'])if(t[role]===event.id)t[role]=null
 }
 function simulate(input,seed,crew){
   const refs=typeof module==='undefined'?Officials:require('./officials')
   const justice=typeof module==='undefined'?Justice:require('./justice')
   crew??=refs.assignment('GB',1,8,seed>>>0)
   const video=random(Math.imul(seed,2246822519)+73)
   // Independent match-wide quota. A review is only used for an eligible incident.
   const schedule=random(Math.imul(seed^(seed>>>16),0x7feb352d)>>>0)
   let remaining=schedule(100)<82?1+schedule(2):0
   function review(d,minute){
     if(!d.checked)return d
     // Leave room for later disputed calls instead of always checking the first goal.
     if(remaining&&((d.monitor||d.changed||minute>=45)||schedule(100)<65)){
       remaining--
       return d
     }
     return {...d,final:d.initial,checked:false,monitor:false,changed:false}
   }
   function call(kind,truth,minute,role=0){
     const ref=refs.member(crew.country,crew.originTier??crew.tier,crew.originIndex??crew.index,role)
     return review(justice.decide(kind,truth,role,ref,minute,video(100),video(10000)/10000,video(10000)/10000),minute)
   }
   const rand=random(seed),teams=structuredClone(input),events=[],score=[0,0],attempts=[0,0]
   const {limit}=preview(teams)
   const creativity=teams.filter(t=>t.tactic===5).length
   const specials=creativity?3+2*creativity+rand(2):[1,2,2,2,2,2,2,3,3,3,3,4][rand(12)]
   const standards=[1,1,1,1,2,2,2,2,2,2,3,3,3,4][rand(14)]
   const count=Math.max(standards+specials,limit)
   const slotsLeft=Array.from({length:count},(_,i)=>i)
   function pick(n){return new Set(Array.from({length:n},()=>slotsLeft.splice(rand(slotsLeft.length),1)[0]))}
   const deadBall=pick(standards),special=pick(specials)
   const created=[0,0],counters=[0,0]
   let awarded=0
   function weight(t){
     const groups={}
     layout(t.formation).forEach((p,i)=>{
       const id=t.lineup[i],k=t.players[id].specialty
       if(!p.line||t.dismissed?.includes(id)||!Number.isInteger(k))return
       const key=p.line+'-'+k
       groups[key]=(groups[key]||0)+1
     })
     return Object.values(groups).reduce((a,b)=>a+b*b,0)
   }
   // Reserve enough time for the commentary before a break or the next shot.
   const chances=Array.from({length:count},(_,i)=>{
     const slot=2+Math.floor((i+rand(55)/100)*85/count)
     return slot>=44&&slot<=46?47:slot
   })
   const cards=random(Math.imul(seed,1597334677))
   const stops=Array.from({length:85},(_,i)=>i+4).filter(m=>![45,46].includes(m)&&!chances.includes(m)&&!chances.includes(m-1))
   const sanctions=new Set(Array.from({length:2+cards(5)},()=>stops.splice(cards(stops.length),1)[0]))
   const medical=random(Math.imul(seed,2654435761))
   const injury=2+medical(87),hurtSide=medical(2),hurtSlot=medical(11)
   const riskRoll=medical(1000000)/1000000
   const used=[new Set(),new Set()]
   const record=(minute,type,fields={})=>events.push({minute,type,...fields,score:[...score]})
   // Integrate changing midfield shares with a random phase. Equal teams split
   // even totals evenly and the odd chance goes to either team with equal odds.
   let homeTarget=.1+rand(8000)/10000
   record(0,'kick')
   for(let minute=1;minute<=90;minute++){
     if(minute===35||minute===80)teams.forEach((t,side)=>{if(t.experience<=2)record(minute,'confusion',{side,loss:minute===35?15:25})})
     if(minute===46)record(minute,'resume')
     teams.forEach((t,side)=>{
       const available=id=>id&&!used[side].has(id)
       function change(out,id,reason){
         const i=t.lineup.indexOf(out)
         if(i<0||!available(id)||t.dismissed?.includes(out))return
         used[side].add(id)
         t.lineup[i]=id
         if(t.taker===out)t.taker=id
         t.entered??={};t.entered[id]=minute
         const extra={}
         if(reason==='injury'){
           extra.weeks=1+medical(6)
           extra.recoveryHours=recoveryHours(extra.weeks,t.doctor)
           extra.priorMinutes=t.weekMinutes?.[out]||0
         }
         record(minute,reason,{side,out,id,i,...extra})
       }
       if(minute===injury&&hurtSide===side&&riskRoll<injuryRisk(t.weekMinutes?.[t.lineup[hurtSlot]]||0,t.doctor,t.assistant)*(t.players[t.lineup[hurtSlot]].specialty===9?.8:1)){
         const i=hurtSlot,role=layout(t.formation)[i].role
         const reserve=[t.bench[role],...t.bench].find(available)
         if(reserve)change(t.lineup[i],reserve,'injury')
       }
       for(const s of t.subs){
         const delta=score[side]-score[1-side]
         if(minute===s.minute&&[true,delta>0,delta===0,delta<0][s.when])change(s.out,s.in,'sub')
       }
     })
     if(sanctions.has(minute)&&events.at(-1).minute!==minute){
       const side=cards(2),t=teams[side]
       const eligible=t.lineup.filter(id=>!t.dismissed?.includes(id))
       const id=eligible[cards(eligible.length)]
       const force=cards(100)
       const decision=call('tackle',force<7?'red':force<75?'yellow':force<96?'foul':'play',minute)
       if(!['yellow','red'].includes(decision.final)){
         record(minute,'foul',{side,id,decision})
         continue
       }
       const yellow=decision.final==='yellow'
       const second=yellow&&!!t.bookings?.[id]
       const event={side,id,decision,yellow,second,dismissed:!yellow||second}
       discipline(t,event)
       record(minute,'card',event)
     }
     if(chances.includes(minute)){
       const {stats,possession}=preview(teams,minute)
       homeTarget+=possession
       let side=attempts[0]<Math.floor(homeTarget)?0:1
       const index=chances.indexOf(minute),dead=deadBall.has(index),specialPlay=special.has(index)
       const previous=events.findLast(e=>e.type==='shot')
       const reply=previous?1-previous.side:0
       const counter=!!(!dead&&!specialPlay&&previous&&!previous.goal&&stats[reply].counter&&counters[reply]<Math.floor(counterLevel(teams[reply])/5))
       if(counter){
         side=reply
         counters[side]++
         // A counter consumes a slot but leaves the distribution of normal chances intact.
         homeTarget+=Number(side===0)-possession
       }
       else if(dead||specialPlay){
         const weights=teams.map((t,i)=>stats[i].z[3]*(dead?4+created[i]:weight(t)))
         if(count-index>1&&weights[0]!==weights[1])side=rand(10000)<share(...weights)*10000?0:1
         if(specialPlay&&!weight(teams[side])&&weight(teams[1-side]))side=1-side
       }
       const t=teams[side],laneRoll=rand(100)
       const central=[35,35,35,70,0,35,55][t.tactic]
       const lane=laneRoll<central?1:rand(2)*2
       const power=stats[side].z[4+lane],def=stats[1-side].z[2-lane]
       const opponent=teams[1-side]
       const lastSet=dead&&![...deadBall].some(n=>n>index)
       const setPiece=dead?(rand(10)<2&&(!lastSet||awarded)?2:rand(2)):null
       const creative=specialPlay&&weight(t)>0
       if(creative)created[side]++
       const active=t.lineup.filter(id=>!t.dismissed?.includes(id))
       const defenders=opponent.lineup.filter(id=>!opponent.dismissed?.includes(id))
       const forwards=t.lineup.slice(-Number(t.formation.at(-1))).filter(id=>active.includes(id))
       if(!forwards.length)forwards.push(active.at(-1))
       const taker=active.includes(t.taker)?t.taker:active.reduce((best,id)=>t.players[id].skills[6]>t.players[best].skills[6]?id:best)
       const specialistSkill=[4,3,5,3,2,6,3,4,5,2,5]
       const candidates=active.slice(1).filter(id=>Number.isInteger(t.players[id].specialty))
       const positions=layout(t.formation)
       const weighted=candidates.flatMap(id=>{
         const key=t.players[id].specialty,line=positions[t.lineup.indexOf(id)].line
         const count=candidates.filter(q=>t.players[q].specialty===key&&positions[t.lineup.indexOf(q)].line===line).length
         return Array(count).fill(id)
       })
       const provider=creative&&weighted.length?weighted[rand(weighted.length)]:null
       const play=t.players[provider]
       const headers=active.filter(id=>t.players[id].specialty===6)
       const id=setPiece!==null&&setPiece!==1?taker:setPiece===1&&headers.length?headers[0]:
         play&&[0,1,3,6,7,8].includes(play.specialty)?provider:forwards[rand(forwards.length)]
       const keeper=opponent.players[defenders[0]]
       const marked=play&&defenders.slice(1,6).some(id=>opponent.players[id].specialty===play.specialty)
       const bonus=play?(.035+.004*(play.xp||0)+.006*play.skills[specialistSkill[play.specialty]??3])*(marked?.5:1):0
       const open=share(power**1.45,def**1.45)*.59+bonus+(counter?.03+.009*t.experience:0)
       const chance=setPiece===null?Math.min(.9,open):Number(standard(t.players[taker],keeper))
       const finish=rand(10000)<chance*10000
       attempts[side]++
       let decision
       if(setPiece===2){
         const incident=video(100)
         decision=call('box',incident<68?'penalty':incident<86?'dive':'play',minute)
         if(decision.final==='dive'){
           const actor=forwards[0],second=!!t.bookings?.[actor]
           const warning={side,id:actor,yellow:true,second,dismissed:second,decision,appeal:true}
           discipline(t,warning)
           record(minute,'card',warning)
           continue
         }
         if(decision.final!=='penalty'){
           record(minute,'appeal',{side,id:forwards[0],lane,decision})
           continue
         }
       }else if(setPiece===null&&finish){
         decision=call('line',video(100)<19?'offside':'goal',minute,1+(side+(minute>45?1:0))%2)
       }
       // A direct free kick or a header straight from a corner is not
       // reviewed as an offside on a through ball.
       if(finish&&setPiece!==null&&setPiece!==2){
         decision=review({kind:'net',truth:'goal',initial:'goal',final:'goal',role:0,checked:true,monitor:false,changed:false},minute)
       }
       if(setPiece!==null)awarded++
       const offside=decision?.final==='offside'
       const goal=finish&&!offside
       if(goal)score[side]++
       record(minute,'shot',{side,id,lane,decision,counter:counter&&setPiece===null,creative,provider,setPiece,taker,goal,offside,variant:setPiece!=null&&!goal?0:rand(4),chance})
     }
     if(minute===45)record(minute,'half')
   }
   record(90,'end')
   return events
 }
 function atMinute(input,events,minute){
   const sides=input.map(t=>({...t,lineup:t.lineup.slice(),entered:{}}))
   const log=events.filter(e=>e.minute<=minute),attempts=[0,0]
   for(const e of log){
     if(e.type==='card')discipline(sides[e.side],e)
     if(e.type==='shot'||e.type==='appeal'||e.appeal)attempts[e.side]++
     if(e.type==='sub'||e.type==='injury'){
       sides[e.side].lineup[e.i]=e.id
       sides[e.side].entered[e.id]=e.minute
       for(const role of ['captain','taker'])if(sides[e.side][role]===e.out)sides[e.side][role]=e.id
     }
   }
   return {sides,log,score:log.at(-1).score,attempts,...preview(sides,minute)}
 }
 return {counterLevel,midfield,standard,rival,playedMinutes,injuryRisk,recoveryHours,layout,valid,rate,preview,simulate,atMinute,share}
})()
if(typeof module!=='undefined')module.exports=MatchEngine
