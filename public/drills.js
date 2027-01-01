if(typeof module!=="undefined"){var {basePlayer}=require("./progression")}
const formations=['5-4-1','5-3-2','5-2-3','4-5-1','4-4-2','4-3-3','3-5-2','3-4-3','2-5-3','5-5-0']
// X coordinates are ordered left to right within each line. Old orders
// without coordinates retain their original symmetrical positions.
function slotsFor(formation,zones){
 const defaults=[[],[0],[-2,2],[-2,0,2],[-2,-1,1,2],[-2,-1,0,1,2]]
 let index=0
 return [1,...formation.split('-').map(Number)].flatMap((count,line)=>
   defaults[count].map(base=>{
     const x=zones?.[index++]??(line===3?base/2:base)
     return {line,x,pass:line>=2,wide:(line===1||line===2)&&Math.abs(x)===2}
   }))
}
// Substitutes inherit the slot. A completed event log takes precedence over
// planned changes, including conditional substitutions and injury cover.
function trainingMinutes(plans,skill,raw=false){
 const totals=new Map()
 for(const {formation,zones,lineup,subs=[],changes} of plans){
   const slots=slotsFor(formation,zones)
   const replacements=changes??subs.filter(s=>!s.when)
   function add(id,minutes){
     if(id&&minutes>0)totals.set(id,Math.min(90,(totals.get(id)||0)+minutes))
   }
   lineup.forEach((id,i)=>{
     if(!id||!trains(slots[i],skill))return
     let start=0
     for(const s of replacements){
       if(s.out!==id)continue
       add(id,s.minute-start)
       id=s.in
       start=s.minute
     }
     add(id,90-start)
   })
 }
 if(!raw)for(const [id,n] of totals)totals.set(id,creditedMinutes(n))
 return totals
}
function minutePair133(credit,played){
 return credit+'′'+(played==null?'':' ('+played+'′)')
}
function trainingIds(plans,skill){
 return [...trainingMinutes(plans,skill).keys()]
}
function trains(slot,skill){
 return skill===6||slot.line===skill||skill===4&&slot.wide||skill===5&&slot.pass
}
function autoEleven(ids,formation,resolve=basePlayer){
 const pool=ids.map(resolve).sort((a,b)=>b.total-a.total||a.id-b.id)
 return slotsFor(formation).map(({line})=>{
   const index=pool.findIndex(p=>(p.role===4?2:p.role)===line)
   return pool.splice(Math.max(0,index),1)[0]?.id||null
 })
}
const dayMS=86400000
function nextSession(after,zone="UTC"){
 if(!Number.isFinite(after))throw new RangeError('Invalid session time')
 let at=Math.floor(after/dayMS)*dayMS+19*3600000
 at-=dayMS
 while(new Date(at).getUTCDay()!==0)at+=dayMS
 const next=localInstant(at,zone)
 return next>after?next:localInstant(at+7*dayMS,zone)
}
// A zero start means the manager may edit the active pair of league games.
function trainingPlanStart(now,zone='UTC'){
 const day=new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short',hour:'2-digit',hourCycle:'h23'}).formatToParts(now)
 const weekday=day.find(p=>p.type==='weekday').value
 const hour=Number(day.find(p=>p.type==='hour').value)
 if(weekday==='Mon'||weekday==='Sun'&&hour>=20)return 0
 return nextSession(now-3600000,zone)+3600000
}
const zoneFormats=new Map()
function localInstant(wall,zone='UTC'){
 if(zone==='UTC')return wall
 if(!zoneFormats.has(zone))zoneFormats.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'longOffset'}))
 const fmt=zoneFormats.get(zone)
 function convert(at){
   const offset=fmt.formatToParts(at).find(p=>p.type==='timeZoneName').value.slice(3)
   return offset?Date.parse(new Date(wall).toISOString().slice(0,-1)+offset):wall
 }
 return convert(convert(wall))
}
const spiritGain=[0,.25,.5,1,2,3]
const formLimit=[0,1,2,3,4,5]
function leagueCredit(prior,minutes){
 return minutes-.5*Math.min(minutes,Math.max(0,prior+minutes-90))
}
function creditedMinutes(n){return n>0?Math.min(90,Math.max(5,n)):0}
function trainingPoints(intensity,assistant=0,minutes=90){
 return Math.min(70,intensity)*(100+5*assistant)/100*(creditedMinutes(minutes)/90)
}
// Weekly units. The best staff at 70% and 90 minutes earn 87.5 points.
const sessionsNeeded=[1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,5]
function trainingDays(level){return 7*sessionsNeeded[level]}
function workload(age,level,trainer=4,leadership=7){
 if(age>35||level>=25)return Infinity
 const coachSpeed=(120+15*trainer+5*leadership)/245
 return trainingPoints(70,5)*sessionsNeeded[level]*(1+.01*(age-15))/coachSpeed
}
function earnedShare(state,key,age,level){
 const points=state.progress[key]||0
 if(!points)return 0
 const n=level-1
 const legacy=Math.round((200+35*n+4*n*n)*(1+Math.max(0,age-20)**2/52)/(.6+.075*state.level+.025*state.leadership))
 return Math.min(1,points/(state.targets?.[key]||legacy))
}
function weeklyCredits(minutes,saturday){
 const tue=creditedMinutes(minutes),sat=creditedMinutes(saturday)
 return [tue,leagueCredit(tue,sat)]
}
function projectGrowth({age,days,level,target,minutes,saturday,coachDecline=()=>0,prior=0,banked=0,now=0,trainer,leader,assistant,intensity,next,tick,zone="UTC",progress=0}){
 const credits=weeklyCredits(minutes,saturday)
 const full=trainingPoints(intensity,assistant)
 const gains=[]
 if(!full||(!banked&&!credits.some(Boolean))||age>=36)return gains
 const cutoff=tick+((36-age)*102-days)*dayMS
 let sessions=0
 // Both match credits become player progress at the Sunday session.
 for(let at=next;at<cutoff&&level<target;at=nextSession(at,zone)){
   sessions++
   const current=ageAt({age,days},tick,at)
   let minutesThisWeek=credits[0]+credits[1]
   if(sessions===1){
     const wall=at+(at-localInstant(at,zone))
     const tue=localInstant(wall-5*dayMS-3*3600000,zone)
     const sat=localInstant(wall-dayMS-3*3600000,zone)
     minutesThisWeek=banked+(now<=tue?credits[0]:0)+(now<=sat?leagueCredit(now<=tue?credits[0]:prior,creditedMinutes(saturday)):0)
   }
   const loss=coachDecline(at)
   const required=()=>workload(current.age,level,Math.max(1,trainer-loss),Math.max(1,leader-loss))
   let points=progress*required()+full*minutesThisWeek/90
   while(level<target){
     const need=required()
     if(points<need-1e-8)break
     points=Math.max(0,points-need)
     level++
     gains.push({level,at,sessions,...current})
   }
   progress=points/required()
 }
 return gains
}
function forecastTraining(p,skill,state,points){
 const level=p.skills[skill]
 if(!points||level>=25||p.age>35)return null
 let fraction=earnedShare(state,p.id+'-'+skill,p.age,level)
 const tick=state.ageTick?.[p.id]??Date.now()
 const cutoff=tick+((36-p.age)*102-p.days)*dayMS
 for(let at=state.next;at<cutoff;at=nextSession(at,state.zone)){
   const {age}=ageAt(p,tick,at)
   const earned=typeof points==='function'?points(at):points
   fraction+=earned/workload(age,level,state.level,state.leadership)
   if(fraction>=1-1e-10)return at
 }
 return null
}
function ageAt(p,born,at){
 const days=p.days+Math.max(0,Math.floor((at-born)/dayMS))
 return {age:p.age+Math.floor(days/102),days:days%102}
}
if(typeof module!=='undefined')module.exports={trainingPlanStart,weeklyCredits,leagueCredit,localInstant,projectGrowth,creditedMinutes,trainingDays,earnedShare,forecastTraining,spiritGain,formLimit,trainingPoints,formations,slotsFor,trains,autoEleven,nextSession,dayMS,workload,trainingMinutes,trainingIds,ageAt}

// Wall-clock calendar in the host's zone. Zero days selects the three-hour format.
function tournamentWall95(wall,days,round){
 if(days)return wall+(round-1)*days*dayMS
 const hour=3600000
 for(let i=1;i<round;i++){
  const midnight=Math.floor(wall/dayMS)*dayMS
  wall=wall+3*hour<=midnight+23*hour?wall+3*hour:midnight+dayMS+14*hour
 }
 return wall
}
if(typeof module!=='undefined')module.exports.tournamentWall95=tournamentWall95
