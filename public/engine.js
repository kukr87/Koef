// Pure match model. The same seed and team sheets reproduce the whole broadcast.
const MatchEngine=(()=>{
 const maxSubs=3
 const {randomFor:random}=typeof module==='undefined'?{randomFor}:require('./progression')
 const {slotsFor:slots}=typeof module==='undefined'?{slotsFor}:require('./drills')
 const {basePlayer:initialPlayer,specialtyFor:specialty}=typeof module==='undefined'?{basePlayer,specialtyFor}:require('./progression')
 // One template, no bot player rows in SQLite. IDs remain unique per club.
 function rival(n){
   const players={},ids=[],rand=random(482)
   for(let i=0;i<24;i++){
     const id=(n+1)*100+i+10000,role=Number('011112222330112230112233'[i])
     const skills=Array.from({length:7},(_,k)=>k===role?5:rand(5))
     players[id]={id,bot:true,role,skills,age:23,days:0,temper:0,num:i+1,xp:1,fitness:4,stamina:4,specialty:null,total:skills.reduce((a,b)=>a+b)}
     ids.push(id)
   }
   return {coachTemper:coachTemper('bot'+n),bot:true,players,formation:'4-4-2',lineup:ids.slice(0,11),bench:ids.slice(11,17),effort:0,tactic:0,moves:Array(11).fill(0),subs:[],experience:4,spirit:3}
 }
 function xpChance(actor,keeper){return share(actor.xp||0,keeper.xp||0)}
 function moodAfter(spirit,effort){
   return effort===1?Math.min(10,spirit+2):effort===2?Math.max(1,spirit/2):spirit
 }
 function experienceGain(kind){return {league:.05,cup:.1,europe:.2}[kind]||0}
 function specialtyPool(team,other){
   const lines=t=>layout(t.formation,t.zones).flatMap(({line},i)=>{
     const id=t.lineup[i],p=t.players[id],k=p.specialty
     return line&&p.role!==0&&!t.dismissed?.includes(id)&&Number.isInteger(k)&&k>=0&&k<5?[{id,key:line*5+k}]:[]
   })
   const own=lines(team),opp=lines(other)
   return own.flatMap(({id,key})=>Array(Math.max(0,own.filter(p=>p.key===key).length-opp.filter(p=>p.key===key).length)).fill(id))
 }
 function layout(shape,zones){
   return slots(shape,zones).map(s=>{
     const {line,x,wide}=s
     const role=line===0?0:line===1?wide?2:1:line===2?wide?4:3:5
     const moves=[0]
     if(line===3){
       moves.push(2)
       if(x)moves.push(x<0?3:4)
     }else if(line){
       moves.push(1)
       if(x||line===2)moves.push(2)
       if(x)moves.push(wide?(x<0?4:3):(x<0?3:4))
     }
     return {...s,role,moves}
   })
 }
 function valid(plan){
   const {formation,lineup,bench,moves,tactic,effort,subs}=plan
   const {zones}=plan
   if(zones!==undefined&&(!Array.isArray(zones)||zones.length!==11||!zones.every(Number.isInteger)))return false
   const positions=layout(formation,zones)
   if(positions.some(({line,x},i)=>Math.abs(x)>(line===0?0:line===3?1:2)||
     (i&&positions[i-1].line===line&&positions[i-1].x>=x)))return false
   if(!Array.isArray(bench)||bench.length!==6||new Set([...lineup,...bench.filter(Boolean)]).size!==11+bench.filter(Boolean).length)return false
   if(!Number.isInteger(tactic)||tactic<0||tactic>5||![0,1,2].includes(effort))return false
   if(!Array.isArray(moves)||moves.length!==11||!moves.every((m,i)=>positions[i].moves.includes(m)))return false
   if(!Array.isArray(subs)||subs.length>maxSubs)return false
   const used=new Set()
   return subs.every(s=>{
     if(!s||!lineup.includes(s.out)||!s.in||!bench.includes(s.in)||used.has(s.in)||used.has(s.out)||!Number.isInteger(s.minute)||s.minute<1||s.minute>90||![0,1,2,3].includes(s.when))return false
     used.add(s.in);used.add(s.out)
     return true
   })
 }
 // The same starters and skill weights are used by the order screen and simulation.
 function tacticLevel(team,tactic=team.tactic){
   const skill={2:5,3:3,4:4}[tactic]
   if(skill===undefined)return 0
   let sum=0,count=0
   layout(team.formation,team.zones).forEach(({line},i)=>{
     if(tactic===2&&line!==1&&line!==2)return
     const id=team.lineup[i],p=team.players[id]
     if(!p||team.dismissed?.includes(id))return
     sum+=matchSkills(p,team)[skill]
     count++
   })
   return count?Math.min(25,Math.round(sum/count)):0
 }
 const counterLevel=team=>tacticLevel(team,2)
 const directionBonus=level=>[0,3,5,7,10,12][Math.floor(level/5)]
 function centerPercent(team){
   if(team.tactic===3)return 70+directionBonus(tacticLevel(team))
   if(team.tactic===4)return 30-directionBonus(tacticLevel(team))
   return 35
 }
 function counterQuota(level,seed){
   const draw=random(Math.imul(seed^(seed>>>16),0x6a09e667)>>>0)
   return Math.max(0,Math.floor(level/5)-Number(draw(4)===0))
 }
 function preMatchStars(p,slot){
   const line=slot?.line??(p.role===4?2:p.role)
   return playerStars(p,line,1,p.skills,slot?.wide??(p.role===4))
 }
 function playerStars(p,line,condition=1,skills=p.skills,wide=false){
   // 50% positional skill, 20% all seven skills, 15% each fitness and stamina.
   const average=skills.reduce((a,b)=>a+b,0)/7
   // Wing skill fills up to a quarter of the gap to the positional ceiling.
   const wing=wide&&(line===1||line===2)?skills[4]*(25-skills[line])/100:0
   const score=(10*(skills[line]+wing)+4*average+3*p.fitness+3*p.stamina)/50
   // Only a perfect rating may display 10.0, even after decimal rounding.
   return Math.min(score>=10?10:9.9,score*condition)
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
 const formationChanges={35:10,46:-5,70:10}
 function formationPenalty(minute){
   return minute>=70?15:minute>=46?5:minute>=35?10:0
 }
 function rate(team,minute=0){
   if(team.frames){
     const [z,stars]=team.frames[minute]
     return {z,stars,total:z.reduce((s,n)=>s+n,0)}
   }
   const pos=layout(team.formation,team.zones),z=Array(7).fill(0),stars=[]
   const effort=[1,.89,1.11][team.effort],pace=(team.tactic===1?1.23:1)
   team.lineup.forEach((id,i)=>{
     if(team.dismissed?.includes(id)){stars.push(0);return}
     const p=team.players[id],s=pos[i],m=s.moves.includes(team.moves[i])?team.moves[i]:0
     const skills=matchSkills(p,team)
     const [g,d,h,a,w,pass]=skills
     const elapsed=Math.max(0,minute-(team.entered?.[id]||0))
     const fatigue=elapsed/90*(.265-.008*p.stamina+.018*Math.max(0,(p.age??25)-33))*pace
     // 10% slower at age 25 and fitness 20. Keep the extra cost after 33.
     const age=Math.min(33,p.age??25)
     const load=1+.001*(age-25)+.002*(20-p.fitness)
     const condition=1-.75*.90*Math.min(.5,fatigue)*load
     const scale=condition*(1+(p.fitness-20)*.012)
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
     if(team.tactic===2)v[3]*=.9
     if(team.tactic===3){v[0]*=.9;v[2]*=.9}
     if(team.tactic===4)v[1]*=.9
     function shift(from,to,fraction=.25){
       const amount=v[from]*fraction
       v[from]-=amount
       v[to]+=amount
     }
     if(m===1)shift(s.line===1?lane:3,s.line===1?3:4+lane)
     if(m===2)shift(s.line===3?4+lane:3,s.line===3?3:lane)
     if(m>=3){
       // Wide defenders tuck in. Wide midfielders support the centre.
       const from=s.wide?(s.line===1?lane:4+lane):s.line===1?1:s.line===2?3:5
       const to=s.wide?(s.line===1?1:3):(s.line===1?0:4)+(m===3?0:2)
       // Outer forwards shift weight from the centre to their wing.
       shift(from,to,.5*w/25)
     }
     v.forEach((value,k)=>z[k]+=value*scale)
     stars.push(playerStars(p,s.line,condition,skills,s.wide))
   })
   if(team.noOrders)for(let k=0;k<7;k++)z[k]*=.8
   if(team.coachOff)for(let k=0;k<7;k++)z[k]*=.9
   z[3]*=midfield(team.spirit??10)*effort
   if(team.experience<=2)for(let i=0;i<7;i++)z[i]*=1-formationPenalty(minute)/100
   return {z,total:z.reduce((a,b)=>a+b,0),stars}
 }
 function share(a,b){return a+b?a/(a+b):.5}
 function venue(teams){
   const [a,b]=teams
   if((a.awayKit==null&&b.awayKit==null&&a.home==null&&b.home==null)||a.neutral||b.neutral||(a.city!=null&&a.city!==''&&a.city===b.city&&a.country===b.country))return [1,1]
   return a.home===false||b.home===true||a.awayKit||b.awayKit===false?[.85,1.15]:[1.15,.85]
 }
 function penaltyChance(p,k){
   const xp=share(p.xp||0,k.xp||0),skill=share(p.skills[6],k.skills[6])
   return Math.max(.01,Math.min(.99,.6*xp+.4*skill))
 }
 function shootout(sides,seed){
   const rng=random(seed^0x1a2932),score=[0,0],kicks=[]
   const lists=sides.map(t=>t.lineup.filter(id=>!t.dismissed?.includes(id)).map(id=>t.players[id]))
   const keepers=lists.map((list,i)=>list.find(p=>p.id===sides[i].lineup[0])||list.reduce((a,b)=>a.skills[0]>=b.skills[0]?a:b))
   const n=Math.min(...lists.map(l=>l.length))
   const order=lists.map((l,i)=>l.slice().sort((a,b)=>Number(b.id===sides[i].taker)-Number(a.id===sides[i].taker)||penaltyChance(b,keepers[1-i])-penaltyChance(a,keepers[1-i])).slice(0,n))
   for(let r=0;;r++){
     for(let side=0;side<2;side++){
       const p=order[side][r%n],k=keepers[1-side],chance=penaltyChance(p,k)
       const goal=rng(1000000)<chance*1000000
       score[side]+=Number(goal)
       kicks.push({side,id:p.id,keeper:k.id,chance,goal})
       const left=4-r
       if(r<5&&(score[0]>score[1]+left+1-side||score[1]>score[0]+left))return {score,kicks}
     }
     if(r>=4&&score[0]!==score[1])return {score,kicks}
   }
 }
 function preview(teams,minute=0,score=[0,0]){
   const stats=teams.map((team,i)=>{
     const result=rate(team,minute)
     result.z=result.z.slice()
     result.z[3]*=venue(teams)[i]
     result.total=result.z.reduce((a,b)=>a+b,0)
     result.counter=team.tactic===2
     const lead=score[i]-score[1-i]
     if(lead>=2&&team.effort!==2&&!team.keepAttacking){
       const shift=Math.min(lead,5)*.05
       // Recompute from the current unadjusted ratings, including replay frames.
       result.z=result.z.map((value,k)=>k===3?value:value*(k<3?1+shift:1-shift))
       result.total=result.z.reduce((a,b)=>a+b,0)
     }
     return result
   })
   const possession=share(...stats.map(s=>s.z[3]**2))
   const factor=[1,.60,.45][teams.filter(t=>t.tactic===1).length]
   return {stats,possession,factor,limit:15}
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
 function injuryWindow(event,end,finish){
   const from=finish-7200000+Math.round(7200000*scheduledFraction(event.minute,end))
   return {id:event.out,from,until:from+event.recoveryHours*3600000}
 }
 function activeInjuries(records,at,live,incoming){
   const active=new Map()
   function add(id,until){
     if(until>at)active.set(id,Math.max(active.get(id)||0,until))
   }
   for(const game of Object.values(records||{})){
     if(!game)continue
     for(const r of game.injuries||[])if((r.from??game.at)<=at)add(r.id,r.until)
   }
   for(const p of Object.values(incoming||{}))if(p?.injuryUntil)add(p.id,p.injuryUntil)
   for(const e of live?.events||[]){
     if(e.type!=='injury'||e.side!==0)continue
     const r=injuryWindow(e,live.events.at(-1).minute,live.at)
     if(r.from<=at)add(r.id,r.until)
   }
   return active
 }
 // Relative to a rested 23-year-old. Each full match adds 20% before medical care.
 function injuryRisk(minutes=0,doctor=0,assistant=0,age=23){
   const ageFactor=1+.025*(Math.min(45,Math.max(15,age))-23)
   return (1+Math.min(270,minutes)/450)*(1-.05*doctor)*(1+[0,.03,.05,.07,.10,.12][assistant])*ageFactor
 }
 function playerRisk(t,id){
   return injuryRisk(t.weekMinutes?.[id],t.doctor,t.assistant,t.players[id].age)/(t.bot?botInjuryFactor:1)
 }
 function injuryCount(roll,factor=1){
   // Cumulative thresholds, so better care can only reduce the count.
   return roll<.001*factor?3:roll<.031*factor?2:roll<.081*factor?1:0
 }
 function injuryDuration(age=23,draw){
   const years=Math.max(15,Math.min(45,age))-23
   if(draw(10000)<5000-100*years)return {days:1+draw(6)}
   // Double the requested weights to keep the half-percent step integral.
   const weights=[10,8,6,4,2,1]
   if(age>=38)weights.push(.5)
   if(age>=40)weights.push(.25)
   const adjusted=weights.map((w,i)=>w*Math.exp(.018*years*i))
   let ticket=draw(1000000)/1000000*adjusted.reduce((a,b)=>a+b,0)
   return {weeks:1+adjusted.findIndex(w=>(ticket-=w)<0)}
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
 // Draw independently of the tactical random stream. Nine of ten games
 // have added time, so one goal in 18 of those games is 5% overall.
 function stoppage(seed,sides=[]){
   for(const team of sides)for(const id of team.lineup)seed=Math.imul(seed^id,16777619)>>>0
   const rng=random(Math.imul(seed^(seed>>>16),0x85ebca6b)>>>0)
   const roll=rng(100)
   const added=roll<10?0:roll<50?1:roll<80?2:roll<95?3:4
   return {added,goal:added>0&&rng(18)===0?1+rng(added):0}
 }
 // Keep halftime fixed at the midpoint of scheduled broadcasts.
 function scheduledFraction(minute,end){
   return minute<=45?minute/90:.5+.5*(minute-45)/(end-45)
 }
 function weatherAt(seed,venue=0){
   seed^=Math.imul(venue,0x27d4eb2d)
   return random(Math.imul(seed^(seed>>>16),0x27d4eb2d))(7)
 }
 function temperatureAt(start,weather){
   return [16,5,8,29,-5,-5,2][weather]+random(Math.imul(start,8153))([12,14,14,11,8,6,12][weather])
 }
 function setWeather(sides,start,weather){
   const temp=temperatureAt(start,weather)
   for(const side of sides)Object.assign(side,{weather,temp})
   return temp
 }
 // A player's natural role selects the skill, even out of position.
 function matchSkills(p,team){
   const affected=p.specialty===0&&team.temp>30||
     p.specialty===2&&team.temp<=-1||
     p.specialty===1&&team.weather===1||
     p.specialty===4&&team.weather===6
   if(!affected||!Number.isInteger(p.role))return p.skills
   const skills=p.skills.slice()
   skills[p.role]*=.9
   return skills
 }
 function redLimit(seed,teams){
   // Mix in the lineups so simultaneous kickoffs do not share the draw.
   for(const team of teams)for(const id of team.lineup)seed=Math.imul(seed^id,16777619)
   return random(Math.imul(seed^(seed>>>16),0x5341f125))(100)<3?3:2
 }
 function yellowTarget(seed){
   const roll=random(Math.imul(seed^(seed>>>16),0x45d9f3b))(100)
   return roll<20?1:roll<55?2:roll<85?3:roll<95?4:5
 }
 // Ratio compares a single attacking lane with the facing defensive lane.
 const curve=[[.30,0],[.40,.22],[.50,.52],[.60,.78],[.70,.90],[.80,.95],[.90,.98],[1,.99]]
 function conversion(ratio,actor,keeper,power=100){
   if(ratio<=.28+1e-12||power<=0)return 0
   ratio=Math.min(1,ratio)
   if(ratio>=1&&power>=100)return 1
   const delta=(actor.xp||0)-(keeper.xp||0)
   // At 30:70 only an experience lead above ten can unlock a finish.
   const rare=.125*Math.max(0,Math.min(1,(delta-10)/15))
   if(Math.abs(ratio-.30)<1e-12)return rare
   if(ratio<.30)return rare*(ratio-.28)/.02
   if(ratio<.40)return rare+(.22+.12*Math.max(-1,Math.min(1,delta/25))-rare)*(ratio-.30)/.10
   const i=curve.findIndex(([x])=>x>=ratio)
   const [a,b]=curve[i-1],[x,y]=curve[i]
   const base=ratio===1 ? .80+.002*power : ratio===x?y:b+(y-b)*(ratio-a)/(x-a)
   const gap=Math.max(-1,Math.min(1,delta/25))
   return base+gap*Math.min(.12,base*.5,(1-base)*(gap>0?.9:2))
 }
 // Draw the playing line first so adding forwards doesn't multiply their share.
 function shooter(team,lines,active,draw,corner=false,exclude=null,direct=false){
   const groups=[[],[],[],[]]
   lines.forEach(({line},i)=>{
     const id=team.lineup[i]
     if(active.includes(id)&&id!==exclude&&(corner||line&&team.players[id].role!==0))groups[line].push(id)
   })
   const weights=[corner?19:0,13,35,50]
   let ticket=draw(groups.reduce((n,g,i)=>n+(g.length?weights[i]:0),0))
   for(const [line,ids] of groups.entries()){
     if(!ids.length)continue
     if((ticket-=weights[line])>=0)continue
     if(direct){
       const best=Math.max(...ids.map(id=>team.players[id].skills[6]))
       const candidates=ids.filter(id=>team.players[id].skills[6]===best)
       return candidates[draw(candidates.length)]
     }
     const headers=corner?ids.filter(id=>team.players[id].specialty===4):[]
     const pool=headers.length?headers:ids
     return pool[draw(pool.length)]
   }
   return active.find(id=>id!==team.lineup[0]&&id!==exclude)
 }
 function coachTemper(key){
   let n=17
   for(const ch of String(key))n=(Math.imul(n,31)+ch.codePointAt(0))>>>0
   return n%5
 }
 // Bot discipline is sampled separately from attacks, officiating and medical rolls.
 const botCardFactor=3,botInjuryFactor=6
 function touchline(teams,seed){
   const rng=random(Math.imul(seed^(seed>>>16),0x6d2b79f5))
   const roll=rng(100),second=roll<5
   if(roll>=20)return null
   const candidates=[0,1].filter(i=>{
     const temper=teams[i].coachTemper??coachTemper(teams[i].name||i)
     return (temper===1||temper===3)===(roll<15)
   })
   if(!candidates.length)return null
   const side=candidates[rng(candidates.length)]
   if(teams[side].bot&&rng(botCardFactor)!==0)return null
   return {side,second,reason:rng(3)}
 }
 function upsetSide(stats,seed){
   const [a,b]=stats.map(s=>s.total)
   if(a===b)return -1
   // Simultaneous fixtures share a kickoff seed. Mix in the two ratings
   // symmetrically so swapping the home and away view keeps the same draw.
   const pair=Math.imul(Math.round(Math.max(a,b)*100),31)+Math.round(Math.min(a,b)*100)
   const key=seed^Math.imul(pair,0x9e3779b1)
   const luck=random(Math.imul(key^(key>>>16),0x85ebca77))
   return luck(500)===0?(a>b?0:1):-1
 }
 function finishingPool(seed){
   const draw=random(Math.imul(seed^(seed>>>16),0x9e3779b1))
   const balances=new Map()
   return (side,ratio,chance)=>{
     // Keep low-percentage attempts separate from clear chances.
     const key=side*11+Math.floor(ratio*10)
     if(!balances.has(key))balances.set(key,{phase:draw(1000000)/1000000,balance:0})
     const bucket=balances.get(key)
     const before=bucket.balance
     const sum=before+chance
     const finish=sum+bucket.phase>=1-1e-10
     bucket.balance=sum-Number(finish)
     return {finish,due:sum>=1-1e-10,refund:()=>{bucket.balance=sum}}
   }
 }
 function simulate(input,seed,crew,{noInjuries=false,cup=false}={}){
   const refs=typeof module==='undefined'?Officials:require('./officials')
   const justice=typeof module==='undefined'?Justice:require('./justice')
   crew??=refs.assignment('GB',1,8,seed>>>0)
   // Presentation has its own stream and never changes the result or discipline.
   const commentary=random(Math.imul(seed^(seed>>>16),0x21f0aaad))
   const saves=random(Math.imul(seed^(seed>>>16),0x731ce39b)>>>0)
   const replay=random(Math.imul(seed^(seed>>>16),0x51cf74f1)>>>0)
   const video=random(Math.imul(seed,2246822519)+73)
   // Independent match-wide quota. A review is only used for an eligible incident.
   const schedule=random(Math.imul(seed^(seed>>>16),0x7feb352d)>>>0)
   let remaining=justice.reviewCount(schedule(100))
   function review(d,minute){
     if(!d.checked)return d
     // Leave room for later disputed calls instead of always checking the first goal.
     if(remaining&&((d.monitor||d.changed||minute>=45)||schedule(100)<65)){
       remaining--
       return d
     }
     return {...d,final:d.initial,checked:false,monitor:false,changed:false}
   }
   function call(kind,truth,minute,role=0,clear=false){
     const ref=refs.member(crew.country,crew.originTier??crew.tier,crew.originIndex??crew.index,role)
     return review(justice.decide(kind,truth,role,ref,minute,video(100),clear?1:video(10000)/10000,video(10000)/10000),minute)
   }
   const rand=random(seed),teams=structuredClone(input),events=[],score=[0,0],attempts=[0,0]
   const {factor,limit:shotLimit,stats:initial}=preview(teams)
   const positions=teams.map(t=>layout(t.formation,t.zones))
   const finishDraw=random(Math.imul(seed^(seed>>>16),0x62ab3915))
   const unlucky=upsetSide(initial,seed),convert=finishingPool(seed)
   const creativity=teams.filter(t=>t.tactic===5).length
   const forecast=random(Math.imul(seed^(seed>>>16),0x98764321))
   const riskGame=forecast(100)<10
   const setTarget=[2,2,2,2,2,3,3,3,3,4][forecast(10)]
   const target=creativity?3+2*creativity+rand(2):[1,2,2,2,2,2,3,3,3,4][rand(10)]
   const specialTarget=teams.some((t,i)=>specialtyPool(t,teams[1-i]).length)?target:0
   // Reserve additional counterattacks before allocating normal chances within the cap.
   const quotas=teams.map(t=>t.tactic===2?counterQuota(counterLevel(t),seed):0)
   const budget=random(Math.imul(seed^(seed>>>16),0x6a09e667)>>>0)
   const base=[10,11,12,13,13,14,14][budget(7)]
   const count=Math.min(shotLimit,Math.max(base,specialTarget+setTarget+1)+quotas[0]+quotas[1])
   const free=count-quotas[0]-quotas[1]
   const standards=Math.min(free-1,setTarget)
   const specials=Math.min(free-standards-1,specialTarget)
   const slotsLeft=Array.from({length:count},(_,i)=>i)
   function pick(n){return new Set(Array.from({length:n},()=>slotsLeft.splice(rand(slotsLeft.length),1)[0]))}
   const deadBall=pick(standards),special=pick(specials)
   const risky=teams.flatMap((t,side)=>layout(t.formation,t.zones).flatMap(({line},i)=>{
     const id=t.lineup[i],p=t.players[id]
     return (line===1||line===2)&&p.specialty===3&&p.skills[5]<10?[{id,side}]:[]
   }))
   const mistake=riskGame&&risky.length?risky[forecast(risky.length)]:null
   // Reserve enough time for the commentary before a break or the next shot.
   const chances=Array.from({length:count},(_,i)=>{
     const slot=2+Math.floor((i+rand(55)/100)*85/count)
     return slot===44?43:slot===45?47:slot===46?48:slot
   })
   const late=stoppage(seed,input)
   // Pressing cancels individual chances after midfield has allocated them.
   // Preserve the reserved stoppage goal while keeping the same expected total.
   const press=random(Math.imul(seed^(seed>>>16),0x510e527f)>>>0)
   const reserved=Number(!!late.goal)
   const keep=(factor*count-reserved)/(count-reserved)
   // The last chance is reserved, not an extra attack. Keep set pieces
   // and special events in regulation whenever an ordinary slot is free.
   if(late.goal){
     const last=count-1
     for(const group of [deadBall,special])if(group.has(last)&&slotsLeft.length){
       group.delete(last)
       group.add(slotsLeft.shift())
     }
     chances[last]=89+late.goal
   }
   const counterSlots=new Map()
   for(const [side,n] of quotas.entries()){
     for(const index of pick(n))counterSlots.set(index,side)
   }
   const cards=random(Math.imul(seed,1597334677))
   const disciplineRoll=random(Math.imul(seed^(seed>>>16),0x3c6ef373))
   const avoidsCard=t=>t.bot&&disciplineRoll(botCardFactor)!==0
   const medical=random(Math.imul(seed,2654435761))
   const severity=random(Math.imul(seed^(seed>>>16),0x4a39b70d))
   // Keep the original reserved stop so existing referee schedules stay deterministic.
   const reservedStop=2+medical(87)
   // Reserve two extra incidents for fouls, VAR reversals and direct reds.
   let warningsLeft=yellowTarget(seed)
   const blocked=new Set([35,45,46,70,reservedStop,...teams.flatMap(t=>t.subs.map(s=>s.minute))])
   const stops=Array.from({length:85},(_,i)=>i+4).filter(m=>!blocked.has(m)&&!chances.includes(m)&&!chances.includes(m-1))
   const sanctions=new Set(Array.from({length:warningsLeft+2},()=>stops.splice(cards(stops.length),1)[0]))
   const conduct=touchline(teams,seed)
   const coachStops=new Map()
   if(conduct){
     const minutes=stops.filter(m=>m>7&&m<85&&!chances.includes(m+1))
     const pick=cards(minutes.length)
     if(conduct.second){
       const first=minutes[cards(Math.floor(minutes.length/2))]
       const last=minutes[minutes.length-1-cards(Math.floor(minutes.length/3))]
       coachStops.set(first,{...conduct,reason:0,second:false})
       coachStops.set(last,{...conduct,reason:1+conduct.reason%2})
     }else coachStops.set(minutes[pick],conduct)
   }
   // Count a scheduled coach dismissal before distributing player cards.
   const limit=redLimit(seed,teams)
   let redsLeft=limit-Number(!!conduct?.second)
   // Reserve enough incidents for the rare three-dismissal match.
   const triple=limit===3
   if(triple){
     const available=stops.filter(m=>!coachStops.has(m))
     for(let i=0;i<redsLeft;i++)sanctions.add(available.splice(cards(available.length),1)[0])
   }
   const used=[new Set(),new Set()]
   const injuryMinutes=new Set()
   if(!noInjuries){
     const factor=teams.reduce((sum,t)=>sum+t.lineup.reduce((n,id)=>n+playerRisk(t,id),0),0)/22
     const count=injuryCount(medical(1000000)/1000000,factor)
     const freeMinutes=stops.filter(m=>!coachStops.has(m)&&!sanctions.has(m))
     for(let n=0;n<count&&freeMinutes.length;n++)injuryMinutes.add(freeMinutes.splice(medical(freeMinutes.length),1)[0])
   }
   function injuryTarget(){
     // Sample only current players who can be replaced at this minute.
     const pool=teams.flatMap((t,side)=>{
       if(used[side].size>=maxSubs||!t.bench.some(id=>id&&!used[side].has(id)))return []
       return t.lineup.filter(id=>!t.dismissed?.includes(id)).map(id=>({side,id,weight:playerRisk(t,id)}))
     })
     let ticket=medical(1000000)/1000000*pool.reduce((n,p)=>n+p.weight,0)
     return pool.find(p=>(ticket-=p.weight)<0)
   }
   const record=(minute,type,fields={})=>events.push({minute,type,...fields,score:[...score]})
   // Round the cumulative live midfield share, including set pieces.
   // At parity a twelve-chance game can swing one chance either way.
   const swing=free===12?(budget(2)?1:-1):0
   let homeTarget=.1+budget(8000)/10000,regularHome=0,freeLeft=free
   record(0,'kick')
   for(let minute=1;minute<=Math.max(90,89+late.added);minute++){
     if(minute===46)record(minute,'resume')
     if(formationChanges[minute])teams.forEach((t,side)=>{
       if(t.experience<=2)record(minute,'confusion',{side,loss:formationChanges[minute],penalty:formationPenalty(minute)})
     })
     const hurt=injuryMinutes.has(minute)?injuryTarget():null
     teams.forEach((t,side)=>{
       const available=id=>id&&!used[side].has(id)
       function change(out,id,reason){
         const i=t.lineup.indexOf(out)
         if(used[side].size>=maxSubs||i<0||!available(id)||t.dismissed?.includes(out))return
         used[side].add(id)
         t.lineup[i]=id
         if(t.taker===out)t.taker=id
         t.entered??={};t.entered[id]=minute
         const extra={}
         if(reason==='injury'){
           Object.assign(extra,injuryDuration(t.players[out].age,severity))
           extra.recoveryHours=recoveryHours(extra.weeks||extra.days/7,t.doctor)
           extra.priorMinutes=t.weekMinutes?.[out]||0
         }
         record(minute,reason,{side,out,id,i,...extra})
       }
       if(hurt?.side===side){
         const i=t.lineup.indexOf(hurt.id),role=layout(t.formation,t.zones)[i].role
         const reserve=[t.bench[role],...t.bench].find(available)
         if(reserve)change(t.lineup[i],reserve,'injury')
       }
       for(const s of t.subs){
         const delta=score[side]-score[1-side]
         if(minute===s.minute&&[true,delta>0,delta===0,delta<0][s.when])change(s.out,s.in,'sub')
       }
     })
     if(coachStops.has(minute)){
       const incident=coachStops.get(minute)
       if(incident.second)teams[incident.side].coachOff=true
       record(minute,'coachCard',incident)
     }
     if(sanctions.delete(minute)){
       const side=cards(2),t=teams[side]
       const eligible=t.lineup.filter(id=>!t.dismissed?.includes(id)&&(redsLeft||!t.bookings?.[id]))
       const id=eligible[cards(eligible.length)]
       const force=cards(100)
       // Use unambiguous incidents at either boundary. Otherwise the referee
       // and VAR can still change the sanction, including a straight red.
       const required=warningsLeft>sanctions.size
       const mustSendOff=triple&&redsLeft>0&&warningsLeft+redsLeft>sanctions.size
       const truth=mustSendOff?'red':required?'yellow':redsLeft&&force<7?'red':warningsLeft&&force<75?'yellow':force<96?'foul':'play'
       // Drop the incident instead of assigning the warning to the other club.
       if(!mustSendOff&&avoidsCard(t)){
         if(truth==='yellow')warningsLeft--
         continue
       }
       const decision=call('tackle',truth,minute,0,mustSendOff||required||!warningsLeft||!redsLeft)
       if(!['yellow','red'].includes(decision.final)){
         record(minute,'foul',{side,id,decision})
         continue
       }
       const yellow=decision.final==='yellow'
       if(yellow)warningsLeft--
       const second=yellow&&!!t.bookings?.[id]
       const event={side,id,decision,yellow,second,dismissed:!yellow||second}
       if(event.dismissed)redsLeft--
       discipline(t,event)
       record(minute,'card',event)
     }
     if(minute===90&&late.added)record(90,'stoppage',{added:late.added})
     if(chances.includes(minute)){
       const {stats,possession}=preview(teams,minute,score)
       let side=0
       const index=chances.indexOf(minute),dead=minute<90&&deadBall.has(index),specialPlay=minute<90&&special.has(index)
       const error=!dead&&mistake&&index===slotsLeft[0]&&minute<90&&!teams[mistake.side].dismissed?.includes(mistake.id)?mistake:null
       const pools=specialPlay?teams.map((t,i)=>specialtyPool(t,teams[1-i])):[[],[]]
       const counter=counterSlots.has(index)
       // Use an existing set piece for the upset if the underdog has not
       // scored. This keeps the open-play threshold and shot budget intact.
       const luckyKick=dead&&unlucky>=0&&!score[1-unlucky]
       if(counter)side=counterSlots.get(index)
       else{
         const shareNow=possession+swing*4*possession*(1-possession)/free
         homeTarget+=shareNow
         freeLeft--
         side=regularHome<Math.floor(homeTarget)?0:1
         if(luckyKick)side=1-unlucky
         else if(error)side=1-error.side
         else if(specialPlay&&!pools[side].length&&pools[1-side].length){
           // Borrow a later chance for a specialist only if that team has
           // one left. Creative tactics have a separate guaranteed quota.
           const homeLeft=Math.floor(homeTarget+freeLeft*shareNow)-regularHome
           if(creativity||(side?homeLeft>0:homeLeft<=freeLeft))side=1-side
         }
         if(!side)regularHome++
       }
       const t=teams[side],laneRoll=rand(100)
       const central=centerPercent(t)
       const lane=laneRoll<central?1:rand(2)*2
       const power=stats[side].z[4+lane],def=stats[1-side].z[2-lane]
       const opponent=teams[1-side]
       const fallback=slotsLeft.find(n=>n>index&&chances[n]<90&&!deadBall.has(n))
       const setPiece=luckyKick?0:dead?(rand(10)<2&&fallback!==undefined?2:rand(2)):null
       const creative=specialPlay&&pools[side].length>0
       const active=t.lineup.filter(id=>!t.dismissed?.includes(id))
       const defenders=opponent.lineup.filter(id=>!opponent.dismissed?.includes(id))
       const forwards=t.lineup.slice(11-Number(t.formation.at(-1))).filter(id=>active.includes(id))
       if(!forwards.length)forwards.push(active.at(-1))
       const provider=creative?pools[side][rand(pools[side].length)]:null
       const taker=active.includes(t.taker)?t.taker:shooter(t,positions[side],active,finishDraw,false,null,true)
       const id=setPiece===null?shooter(t,positions[side],active,finishDraw):setPiece===1?shooter(t,positions[side],active,finishDraw,true,taker):taker
       const keeper=opponent.players[defenders[0]]
       const ratio=share(power,def)
       const ordinary=setPiece===null
       const chance=luckyKick?1:ordinary?conversion(ratio,t.players[id],keeper,power):
         setPiece===1?xpChance(t.players[id],keeper):Number(standard(t.players[taker],keeper))
       const roll=minute<90?rand(10000):0
       if(!luckyKick&&minute<90&&factor<1&&press(1000000)>=keep*1000000)continue
       const pool=ordinary&&chance>0&&chance<1?convert(side,ratio,chance):null
       let finish=ordinary?chance===1||!!pool&&(minute>=90&&ratio>.30||pool.finish):roll<chance*10000
       if(unlucky===side&&!(ordinary&&chance===1))finish=false
       else if(unlucky>=0&&!score[side]&&chance>0&&(!ordinary||ratio>.30))finish=true
       attempts[side]++
       let decision
       if(setPiece===2){
         const incident=video(100)
         decision=call('box',incident<68?'penalty':warningsLeft&&incident<86&&!avoidsCard(t)?'dive':'play',minute)
         if(decision.final!=='penalty')deadBall.add(fallback)
         if(decision.final==='dive'){
           warningsLeft--
           const unbooked=id=>!t.bookings?.[id]
           const actor=redsLeft?forwards[0]:forwards.find(unbooked)??active.find(unbooked)
           const second=!!t.bookings?.[actor]
           if(second)redsLeft--
           const warning={side,id:actor,yellow:true,second,dismissed:second,decision,appeal:true}
           discipline(t,warning)
           record(minute,'card',warning)
           continue
         }
         if(decision.final!=='penalty'){
           record(minute,'appeal',{side,id:forwards[0],lane,decision})
           continue
         }
       }else if(setPiece===null&&finish&&minute<90&&!creative&&!error){
         // Once a full goal has accrued, use a clean onside chance.
         const clear=ratio<=.30||chance>=.75||pool?.due||unlucky>=0
         const off=video(100)<19&&!clear
         decision=call('line',off?'offside':'goal',minute,1+(side+(minute>45?1:0))%2,clear)
       }
       // A direct free kick or a header straight from a corner is not
       // reviewed as an offside on a through ball.
       if(finish&&setPiece!==null&&setPiece!==2){
         decision=review({kind:'net',truth:'goal',initial:'goal',final:'goal',role:0,checked:true,monitor:false,changed:false},minute)
       }

       const offside=decision?.final==='offside'
       if(offside&&pool?.finish)pool.refund()
       const goal=finish&&!offside
       if(goal)score[side]++
       // Keep the match random stream independent of the save/miss split.
       const style=setPiece!=null&&!goal?0:rand(4)
       // Ten equal buckets: four saves, two over, two wide, one post, one bar.
       const outcome=goal||offside?null:saves(10)
       const variant=outcome===null?style:outcome<4?0:outcome<6?1:outcome<8?2:3
       const clip=goal?{replayId:replay(100)}:!offside&&variant===0?{saveReplayId:saves(100)}:{}
       const callId=commentary(1000000)
       if(creative&&provider===id&&t.players[provider].specialty===4)clip.header=true
       if(setPiece==null&&!creative&&!offside){
         const approach=['volley','drive','break'][callId%8]
         if(approach)clip.approach=approach
       }
       if(goal&&callId%100<2)clip.nutmeg=true
       if(outcome!==null&&variant!==0){
         const angle=commentary(100)
         // Retain the even post / odd crossbar convention of archived shots.
         clip.missReplayId=variant===3?angle-angle%2+(outcome-8):angle
       }
       record(minute,'shot',{...clip,callId,...(minute>=90?{addedMinute:minute-89,addedTotal:late.added}:{}),side,id,line:positions[side][t.lineup.indexOf(id)].line,lane,decision,counter:counter&&setPiece===null,creative,blunder:error?.id,provider,setPiece,taker,goal,offside,variant,chance})
     }
     if(minute===45)record(minute,'half')
   }
   // Confirm existing incidents first. Never change the score or award a
   // second yellow to meet a review target.
   const confirm=events.filter(e=>e.goal&&!e.decision||
     !e.second&&e.decision?.kind==='tackle'&&!e.decision.checked&&e.decision.truth===e.decision.final)
   while(remaining&&confirm.length){
     const e=confirm.splice(schedule(confirm.length),1)[0]
     e.decision={...(e.decision||{kind:'net',truth:'goal',initial:'goal',final:'goal',role:0,changed:false}),checked:true,monitor:false}
     remaining--
   }
   // A contact in the box can be cleared by VAR without becoming a shot.
   const open=remaining?stops.filter(m=>!events.some(e=>e.minute===m)):[]
   while(remaining&&open.length){
     const minute=open.splice(schedule(open.length),1)[0],side=schedule(2)
     const index=events.findIndex(e=>e.minute>minute),at=index<0?events.length:index
     const lineup=input[side].lineup.slice(),out=new Set()
     for(const e of events.slice(0,at))if(e.side===side){
       if(e.dismissed)out.add(e.id)
       if(e.type==='sub'||e.type==='injury')lineup[e.i]=e.id
     }
     const id=lineup.slice().reverse().find(n=>!out.has(n))
     events.splice(at,0,{minute,side,id,type:'foul',score:events[at-1].score.slice(),
       decision:{kind:'box',role:0,truth:'play',initial:'play',final:'play',checked:true,changed:false,monitor:false}})
     remaining--
   }
   record(90+late.added,'end',{added:late.added,upset:unlucky>=0&&score[unlucky]<score[1-unlucky]})
   if(cup&&score[0]===score[1])events.at(-1).shootout=shootout(teams,seed)
   return events
 }
 function atMinute(input,events,minute){
   const sides=input.map(t=>({...t,lineup:t.lineup.slice(),entered:{}}))
   const log=events.filter(e=>e.minute<=minute),attempts=[0,0]
   const finished=log.at(-1)?.type==='end',departed=[[],[]]
   for(const e of log){
     if(finished&&(e.dismissed||e.type==='sub'||e.type==='injury')){
       const t=sides[e.side],id=e.dismissed?e.id:e.out
       const slot=t.lineup.indexOf(id)
       if(slot>=0)departed[e.side].push({id,stars:rate(t,e.minute).stars[slot]})
     }
     if(e.type==='coachCard'&&e.second)sides[e.side].coachOff=true
     if(e.type==='card')discipline(sides[e.side],e)
     if(e.type==='shot'||e.type==='appeal'||e.appeal)attempts[e.side]++
     if(e.type==='sub'||e.type==='injury'){
       sides[e.side].lineup[e.i]=e.id
       sides[e.side].entered[e.id]=e.minute
       for(const role of ['captain','taker'])if(sides[e.side][role]===e.out)sides[e.side][role]=e.id
     }
   }
   const summary=preview(sides,minute,log.at(-1)?.score)
   if(finished)summary.stats.forEach((s,i)=>s.departed=departed[i])
   return {sides,log,score:log.at(-1).score,attempts,...summary}
 }
 return {maxSubs,venue,penaltyChance,shootout,conversion,coachTemper,touchline,upsetSide,finishingPool,yellowTarget,specialtyPool,xpChance,moodAfter,experienceGain,scheduledFraction,weatherAt,temperatureAt,setWeather,matchSkills,redLimit,stoppage,counterLevel,tacticLevel,centerPercent,directionBonus,counterQuota,preMatchStars,playerStars,midfield,standard,rival,playedMinutes,injuryWindow,activeInjuries,injuryRisk,injuryCount,injuryDuration,recoveryHours,layout,valid,rate,preview,simulate,atMinute,share}
})()
if(typeof module!=='undefined')module.exports=MatchEngine
