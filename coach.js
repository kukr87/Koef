const gate=require('./public/gate369')
const fixtures=require('./fixtures')
const engine=require('./public/engine')
const {basePlayer,specialtyFor,playerName}=require('./public/progression')
const {trainingPlanStart,leagueCredit,spiritGain,earnedShare,trainingPoints,formations,trainingMinutes,autoEleven,nextSession,dayMS,workload,ageAt}=require('./public/drills')
const trainingMail=require('./trainingMail')
function setup(db){
 trainingMail.setup(db)
 require('./achievements').setup(db)
 require('./transferSpirit').setup(db)
 require("./reports").setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS coaching(owner TEXT PRIMARY KEY,state TEXT);
 CREATE TABLE IF NOT EXISTS weekly(owner TEXT,week INTEGER,report TEXT,PRIMARY KEY(owner,week));
 CREATE TABLE IF NOT EXISTS uniforms(owner TEXT PRIMARY KEY,colors TEXT);`)
}
function coach(db,user,now,request,bot,staff=[0,0,0,0],incoming={}){
 const resolve=id=>incoming[id]||basePlayer(id)
 const get=(sql,...args)=>db.prepare(sql).get(user,...args)
 const all=(sql,...args)=>db.prepare(sql).all(user,...args)
 const run=(sql,...args)=>db.prepare(sql).run(user,...args)
 const {action,skill,intensity}=request
 if(action==='schedule'&&(bot||!Number.isInteger(skill)||skill<0||skill>6||!Number.isInteger(intensity)||intensity<0||intensity>100))return {error:1}
 const pyramid=require('./pyramid'),seat=pyramid.seat(db,user)
 const zone=fixtures.zoneOf(db,user)
 const stored=get('SELECT state FROM coaching WHERE owner=?')
 const state=stored?JSON.parse(stored.state):{skill:1,intensity:80,next:nextSession(now,zone),progress:{},stamina:{},week:{},played:{},experience:{}}
 if(state.zone!==zone)state.next=nextSession(Math.min(state.next-1,now),zone)
 // Move only the next unprocessed session of existing clubs from 17:00 to 19:00.
 if(stored&&!state.sunday19)state.next=nextSession(state.next-4*3600000,zone)
 state.sunday19=true
 state.zone=zone
 function activatePlan(at){
   if(state.pendingPlan?.at<=at){
     const {skill,intensity}=state.pendingPlan
     Object.assign(state,{skill,intensity})
     delete state.pendingPlan
   }
 }

 state.level??=1
 state.leadership??=1
 const hasDeals=db.prepare("SELECT 1 FROM sqlite_master WHERE name='staffDeals'").get()
 let trainer255
 function staffing(at){
   if(!hasDeals)return
   const contracts=require('./contracts')
   const roster=contracts.active(db,user,at)
   const head=roster.find(c=>c.job===5)
   trainer255=head?.person?JSON.parse(head.person):null
   state.level=head?.level||1
   state.leadership=head?.leader||1
   state.temper=head?.temper??null
   staff=contracts.levels(roster)
 }
 state.spirit??=5
 state.xp??={}
 const profile=db.prepare("SELECT 1 FROM sqlite_master WHERE name='offices'").get()?get('SELECT * FROM offices WHERE owner=?'):null
 const division=profile?.division||1
 state.fans??=300
 state.growth??=[]
 if(state.division&&state.division!==division){
   const add=Math.round(state.fans*(division<state.division?.05:-.05))
   state.fans+=add
   state.growth.unshift({date:now,add,count:state.fans})
 }
 state.division=division
 state.start??={}
 state.targets??={}
 state.maintenance??={}
 state.loss??={}
 state.formCredit??={}
 state.form??={}
 delete state.source
 const kickoff=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff
 const scheduled=!!db.prepare('SELECT 1 FROM calendar WHERE season=9').get()
 const friendly=scheduled?all('SELECT * FROM friendlies WHERE (host=? OR guest=?) AND status=1 AND result IS NOT NULL AND at>=?',user,Math.min(now,state.next)-8*dayMS).map(g=>JSON.parse(g.result)[g.host===user?0:1]).filter(Boolean):[]
 const squad=all('SELECT * FROM squad WHERE owner=?')
 const ids=[...Array.from({length:35},(_,i)=>i+1),...squad.filter(r=>r.id>35).map(r=>r.id)].filter(id=>!squad.some(r=>r.id===id&&r.removed))
 state.bans??={league:[],cup:[]}
 require('./suspensions').restore(db,user,state)
 function plan(type,fixture,at=now){
   fixture??=type==='cup'?'cup-8-64':'league-8-13'
   const order=JSON.parse(get('SELECT plan FROM orders WHERE owner=? AND fixture=?',fixture)?.plan||'null')
   if(scheduled||state.bans?.[type]?.length||engine.activeInjuries(state.appearances,at,state.live,incoming).size){
    const selected=require('./selection')(ids,resolve,state,type,order,at,friendly)
    return {...selected,order:selected}
   }
   const formation=order?.formation||'4-4-2'
   const lineup=order?.lineup.every(id=>ids.includes(id))?order.lineup:autoEleven(ids,formation,resolve)
   const subs=lineup===order?.lineup?order.subs?.filter(s=>ids.includes(s.in))||[]:[]
   return {formation,lineup,subs,order:lineup===order?.lineup?order:null}
 }

 function played(key,formation){
   if(state.played[key])return
   state.played[key]=formation
   state.experience[formation]=Math.min(8,(state.experience[formation]||0)+1)
 }

 for(const id of ids){
   state.start[id]??=now
   const shares=incoming[id]?.trainingShare
   if(!shares)continue
   shares.forEach((share,k)=>{
     const key=id+'-'+k
     if(share>0&&state.progress[key]==null){
       state.progress[key]=share
       state.targets[key]=1
     }
   })
 }
 const plans=[plan('league'),plan('cup')]
 const skillValue=(p,k)=>p.skills[k]+get('SELECT count(*) n FROM upgrades WHERE owner=? AND id=? AND skill=?',p.id,k).n-(state.loss[p.id+'-'+k]||0)
 // Freeze the actual substitution log once per scheduled fixture. Replaying
 // a local exhibition or editing next week's orders cannot change it.
 if(!state.appearances||Array.isArray(state.appearances))state.appearances={}
 state.eliminated??={}
 function snapshot(id,at,styles266,nations344){
   const p=resolve(id)
   return {...p,nationality:nations344[id],style255:styles266[id],name:p.name||playerName(id),num:squad.find(q=>q.id===id)?.num||id,...ageAt(p,state.start[id],at),xp:state.xp[id]??p.xp??0,fitness:Math.min(25,p.fitness+(state.form[id]||0)),skills:p.skills.map((_,k)=>skillValue(p,k)),stamina:state.stamina[id]??p.stamina,specialty:p.specialty===undefined?specialtyFor(p.face||id,p.role):p.specialty}
 }
 function closeWeek(at){
   const rows=Object.values(state.week)
   for(const r of rows){
     if(r.old===r.level)continue
     const p=resolve(r.id)
     r.profile={id:r.id,name:p.name||playerName(r.id),face:p.face,role:p.role,num:squad.find(q=>q.id===r.id)?.num||r.id}
   }
   let styles,nations
   const publish=at+3600000
   const increase=rows.find(r=>r.level>r.old)
   if(increase)state.trainingAlert={at:publish,id:increase.id,skill:increase.skill}
   trainingMail.deliver(db,user,publish,rows,id=>{
     styles??=db.prepare("SELECT 1 FROM sqlite_master WHERE name='seasonStyle'").get()?require('./clubLife').styles(db,user):{}
     nations??=require('./nationality').matchNations(db,user)
     const p=snapshot(id,at,styles,nations)
     if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='playerRef'").get())p.publicId=get('SELECT id FROM playerRef WHERE owner=? AND local=?',id)?.id
     p.total=p.skills.reduce((a,b)=>a+b,0)
     p.stamina=Math.round(p.stamina)
     return p
   })
   run('INSERT OR REPLACE INTO weekly VALUES(?,?,?)',publish,JSON.stringify(rows))
 }
 function finishMatch(index,at,key,opponent,number,live=false){
   if(state.played[key]&&!state.live)return
   staffing(at-fixtures.duration)
   const ready=require('./contracts').hasCoach(db,user,at-fixtures.duration)
   function walkover(score){
     if(live)return
     state.appearances[key]={at,index,opponent,score,forfeit:true,formation:'4-4-2',lineup:[],changes:[],minutes:{}}
     if(index)state.eliminated[number]=true
   }
   if(!ready&&state.live?.key!==key){
     const shared=!index&&seat&&seat.season===number&&scheduled&&pyramid.match(db,seat,Number(key.match(/\d+$/)[0]),at,null)
     return walkover(shared?.score||[0,3])
   }
   let {formation,lineup,subs,order}=state.live?.key===key?state.live:scheduled?plan(index?'cup':'league',key.replace(/^(\d+)-(league|cup)(\d+)$/,'$2-$1-$3'),at-fixtures.duration):plan(index?'cup':'league',undefined,at-fixtures.duration)
   if(!lineup.every(Boolean))return
   let summary={},publicView,attendanceInfo
   let changes=subs.filter(s=>!s.when),score=null,crew
   if(order?.bench||scheduled){
     const bench=order?.bench?.map(id=>ids.includes(id)?id:null)||ids.filter(id=>!lineup.includes(id)).slice(0,6)
     const styles266=db.prepare("SELECT 1 FROM sqlite_master WHERE name='seasonStyle'").get()?require("./clubLife").styles(db,user):{}
     const players={}
     const nations344=require("./nationality").matchNations(db,user)
     for(const id of [...lineup,...bench.filter(Boolean)]){
       players[id]=snapshot(id,at,styles266,nations344)
     }
     const side={coachTemper:state.temper??engine.coachTemper(user),homeColor:fixtures.homeColor(db,user,at-fixtures.duration),awayColor:fixtures.awayColor(db,user,at-fixtures.duration),formation,lineup,moves:Array(11).fill(0),effort:0,tactic:0,...order,players,bench,subs,experience:state.experience[formation]||0,doctor:staff[1],assistant:staff[2],spirit:Math.min(10,state.spirit+spiritGain[staff[0]])}
     const weather=engine.weatherAt(at,opponent)
     const serial=Number(key.match(/\d+$/)[0])+(index?30:0)
     if(scheduled)crew=require('./officials').assign(db,user,user+':'+key,number,serial)
     side.weekMinutes=fixtures.weeklyMinutes([...Object.values(state.appearances),...friendly],at)
     if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='clubCity'").get())Object.assign(side,db.prepare("SELECT city,country FROM clubCity WHERE owner=?").get(user))
     const shared=state.live?.key===key?state.live:!index&&seat&&seat.season===number&&scheduled?pyramid.match(db,seat,serial,at,side,crew,weather,state.fans):null
     if(shared?.forfeit)return walkover(shared.score)
     const sides=shared?.sides||[side,engine.rival(opponent)]
     if(!shared&&!index)side.awayKit=!(((serial-1)%15%2===0)!==(serial>15))
     if(!shared&&index){
       const stage=serial-30
       const {nationalSeeds,cupRounds29}=require('./public/competition')
       const cal=fixtures.calendar(kickoff,at-fixtures.duration,zone)
       const scores=Object.fromEntries(Object.entries(state.appearances).filter(([k])=>k.startsWith(number+'-')).map(([k,g])=>[k.split('-')[1],g.score]))
       const tie=cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false,cal,scores).find(r=>r.length===stage)?.find(g=>g.a?.mine||g.b?.mine)
       side.awayKit=!!tie?.b?.mine
       side.neutral=stage===1
     }
     if(!shared)sides[1].awayKit=!side.awayKit
     if(!shared)engine.setWeather(sides,at-fixtures.duration,weather)
     if(shared){
       crew=shared.crew
       formation=sides[0].formation
       lineup=sides[0].lineup
       order={...order,zones:sides[0].zones,effort:sides[0].effort}
     }
     const venue=shared?.venue||(!sides[0].awayKit&&profile?require('./matchDay').venueInfo(db,user,at-fixtures.duration,state.fans):undefined)
     if(venue)attendanceInfo={capacity:venue.capacity,crowd:venue.crowd}
     if(live){
       state.live={key,venue,formation,lineup,subs,order,sides,crew,weather:shared?.sides[0].weather??weather,at,events:shared?.events||engine.simulate(sides,at,crew,{cup:!!index})}
       return
     }
     delete state.live
     const events=shared?.events||engine.simulate(sides,at,crew,{cup:!!index})
     const end=engine.atMinute(sides,events,events.at(-1).minute)
     require('./suspensions').finish(state,index?'cup':'league',events)
     state.lastXI={at,formation,lineup,zones:sides[0].zones,bench:sides[0].bench}
     const goals=events.filter(e=>e.goal&&e.side===0)
     summary={noOrders:!!sides[0].noOrders,minutes:engine.playedMinutes({sides,events},0),goals:goals.map(e=>e.id),
       assists:goals.map(e=>e.setPiece===1?e.taker:e.provider).filter((id,i)=>id&&goals[i].id!==id),
       saves:events.filter(e=>e.type==='shot'&&e.side===1&&!e.goal&&!e.offside&&!e.variant).length,
       stars:Object.fromEntries([...end.sides[0].lineup.map((id,i)=>[id,end.stats[0].stars[i]]),...(end.stats[0].departed||[]).map(p=>[p.id,p.stars])])}

     summary.injuries=events.filter(e=>e.type==='injury'&&e.side===0).map(e=>({...engine.injuryWindow(e,events.at(-1).minute,at),name:sides[0].players[e.out].name}))
     if(scheduled)publicView=end
     if(scheduled)require('./officials').record(db,user,user+':'+key,number,serial,events,crew,at)
     score=events.at(-1).score.slice()
     if(index&&number){
       if(score[0]===score[1]){
         const series=events.at(-1).shootout??=engine.shootout(end.sides,at)
         summary.penalties=series.score
         summary.regulation=score.slice()
         score[series.score[0]>series.score[1]?0:1]++
       }
       if(score[0]<score[1])state.eliminated[number]=true
     }
     changes=events.filter(e=>e.side===0&&(e.dismissed||['injury','sub'].includes(e.type))).map(e=>({minute:e.minute,out:e.dismissed?e.id:e.out,in:e.dismissed?null:e.id}))
   }
   played(key,formation)
   state.spirit=engine.moodAfter(state.spirit,order?.effort)
   if(score){
     const bonus=index?0:Math.max(0,4-division)
     const add=score[0]>score[1]?3+bonus:score[0]===score[1]?1+Math.floor(bonus/2):-2
     state.fans=Math.max(0,state.fans+add)
     state.growth.unshift({date:at,add,count:state.fans,key})
     const round=Number(key.match(/\d+$/)[0])
     const home=index?!publicView?.sides[0].awayKit:seat&&seat.season===number?require('./public/competition').pairings48(round-1,seat.slot%16)[0].home===0:((round-1)%15%2===0)!==(round>15)
     if(home&&profile&&!publicView?.sides[0].neutral){
       const capacity=attendanceInfo?.capacity??10000+get('SELECT coalesce(sum(coalesce(seats,CASE WHEN stand%2=0 THEN 1500 ELSE 2500 END)),0) n FROM builds WHERE owner=? AND started<=?',at-fixtures.duration).n
       const attendance=attendanceInfo?.crowd??gate.attendance(capacity,state.fans-add)
       run("INSERT OR IGNORE INTO ledger VALUES(?,'tickets',?,?)",at,gate.revenue(attendance))
       summary.attendance=attendance
       attendanceInfo={capacity,crowd:attendance}
     }
   }
   if(publicView)require("./reports").save(db,JSON.stringify([user,key]),crew,publicView,attendanceInfo)
   const game={at,formation,zones:order?.zones,lineup,changes,score,index,crew,opponent,...summary}
   if(order)game.plan={formation,zones:order.zones,lineup,bench:order.bench,moves:order.moves,effort:order.effort,tactic:order.tactic,subs,captain:order.captain,taker:order.taker}
   if(publicView&&db.prepare("SELECT 1 FROM sqlite_master WHERE name='awardGames'").get()){
    const trainer=trainer255||JSON.parse(get('SELECT staff FROM clubPeople WHERE owner=?')?.staff||'[]')[0]
    const ids=Object.fromEntries(all('SELECT id,local FROM playerRef WHERE owner=?').map(p=>[p.local,p.id]))
    require('./nominations').record(db,user,key,game,publicView,trainer,ids)
   }
   const gain=engine.experienceGain(index?'cup':'league')
   for(const id of trainingMinutes([game],6).keys()){
     const xp=state.xp[id]??resolve(id).xp??0
     state.xp[id]=Math.min(25,Math.round((xp+gain)*100)/100)
   }
   require('./achievements').record(db,user,key,game,publicView)
   state.appearances[key]=game
   if(scheduled&&!bot&&!index)train([game],at)
 }
 function train(matches,at){
   const trainees=trainingMinutes(matches,state.skill)
   const actual=matches.map(g=>g.minutes||Object.fromEntries(trainingMinutes([g],6,true)))
   const training=scheduled&&matches.length===1?(matches[0].training={skill:state.skill,credits:{}}):null
   trainees.forEach((minutes,id)=>{
     if(!ids.includes(id))return
     if(state.start[id]>at)return
     const p=resolve(id),k=state.skill,key=id+'-'+k
     const old=skillValue(p,k)
     const stamina=state.stamina[id]??p.stamina
     const entry=state.week[key]??={id,skill:k,minutes:0,old,stamina}
     state.trainingLoad??={}
     const prior=state.trainingLoad[id]||0
     state.trainingLoad[id]=prior+minutes
     minutes=leagueCredit(prior,minutes)
     if(training)training.credits[id]=minutes
     if(!entry.minutes||entry.played!=null)entry.played=(entry.played||0)+actual.reduce((n,m)=>n+(m[id]||0),0)
     entry.minutes+=minutes
     entry.level??=old
     entry.energy=stamina
     // Pre-migration minutes were already applied on the match day.
     entry.unsettled=(entry.unsettled||0)+minutes
   })
 }
 function applyTraining(at){
   for(const entry of Object.values(state.week)){
     const {id,skill:k,unsettled:minutes}=entry
     delete entry.unsettled
     if(!minutes||!ids.includes(id))continue
     const p=resolve(id),key=id+'-'+k
     const {age}=ageAt(p,state.start[id],at)
     if(age>35){
       state.maintenance[id]=(state.maintenance[id]||0)+state.intensity/100*(minutes/90)
       continue
     }
     let level=skillValue(p,k)
     if(level>=25||!state.intensity)continue
     const need=()=>workload(age,level,state.level,state.leadership)
     let points=earnedShare(state,key,age,level)*need()+trainingPoints(state.intensity,staff[2])*minutes/90
     while(level<25&&points>=need()-1e-8){
       points=Math.max(0,points-need())
       entry.level=++level
       run('INSERT INTO upgrades VALUES(?,?,?,?)','group-'+at+'-'+key+'-'+level,id,k)
     }
     state.progress[key]=level===25?0:points
     state.targets[key]=level===25?0:need()
   }
 }
 const reset=require('./gameClock').origin(kickoff)
 const firstGame=fixtures.calendar(kickoff,kickoff,zone).rounds[reset?0:12].at
 let processed=state.lastFixture??Math.max(firstGame-1,(profile?.joined||0)-1,Math.min(now,state.next)-7*dayMS)
 function atTime(at){
   const active=fixtures.calendar(kickoff,at,zone)
   require('./transferSpirit').update(db,user,state,active,at,true)
   if(scheduled){
     pyramid.attach(db,seat,active,at)
     const games=[...active.rounds,...active.tuesdays.filter(g=>g.cup)].sort((a,b)=>a.at-b.at)
     for(const g of games){
       const end=g.at+fixtures.duration
       if(end<=processed||g.at>at||g.at<firstGame)continue
       if(g.cup&&state.eliminated[active.number])continue
       if(g.cup&&g.cup<128){
         const score=state.appearances[active.number+'-cup'+g.cup*2]?.score
         if(!score||score[0]<=score[1])continue
       }
       const key=active.number+'-'+(g.cup?'cup'+g.cup:'league'+g.round)
       finishMatch(g.cup?1:0,end,key,g.opponent||128+2*g.cup,active.number,end>at)
       if(end>at){
         if(state.live?.key===key&&at>=g.at+fixtures.duration/2)played(key,state.live.formation)
         continue
       }
       state.lastFixture=processed=end
     }
     for(const game of friendly)if(game.at<=at&&!state.played['friendly'+game.at]){
       played('friendly'+game.at,game.formation)
       state.spirit=engine.moodAfter(state.spirit,game.effort)
     }
     const recent=Object.values(state.appearances).filter(g=>g.index===0&&g.at<=at&&g.at>at-fixtures.week)
     if(recent.length)return recent
     return []
   }
   const selected=plans.map((plan,index)=>{
     const end=kickoff+(index?3*dayMS:0)+2*3600000
     if(at>=end)finishMatch(index,end,index?'cup64':'league13',index?256:1)
     const result=state.appearances[index?'cup64':'league13']
     return result&&at>=result.at&&at<result.at+7*dayMS?result:plan
   })
   return selected.slice(0,1)
 }
 if(state.next<=now&&!bot){
   db.exec('BEGIN')
   try{
     while(state.next<=now){
       const at=state.next
       state.next=nextSession(at,zone)
       activatePlan(at)
       const matches=atTime(at)
       staffing(at)
       if(!scheduled)train(matches,at)
       applyTraining(at)
       {
         state.spirit=Math.max(1,state.spirit*.97)
         const played=matches.map(g=>trainingMinutes([g],6))
         for(const id of ids){
           if(state.start[id]>at)continue
           const p=resolve(id),{age}=ageAt(p,state.start[id],at)
           const games=played.reduce((sum,m)=>sum+(m.get(id)||0)/90,0)
           const shock=require('./public/progression').randomFor(Math.imul(id,7919)+at/dayMS)(100)<5?2:0
           const delta=games?.6*games*(1+.05*staff[3]):-.35
           const credit=state.formCredit[id]??0
           state.formCredit[id]=Math.max(1-p.fitness,Math.min(25-p.fitness,credit+delta-shock))
           state.form[id]=Math.min(25-p.fitness,Math.floor(state.formCredit[id])+staff[3])
           const ageLoss=Math.max(0,age-33)
           const target=Math.max(1,Math.round(25*Math.min(1,(100-state.intensity)/30))-ageLoss)
           const energy=state.stamina[id]??p.stamina
           const step=target>energy?(2.5-.4*games)/(1+ageLoss):-(.6+.2*games+.2*ageLoss)
           const next=target>energy?Math.min(target,energy+step):Math.max(target,energy+step)
           state.stamina[id]=next
           const entry=state.week[id+'-'+state.skill]
           if(entry){entry.energy=Math.round(next);entry.stamina=Math.round(energy)}
         }
         // Rotate losses over the seven skills, including players outside the XI.
         for(const id of ids){
           const p=resolve(id),{age}=ageAt(p,state.start[id],at)
           if(age<=35||state.start[id]>at)continue
           state.decay??={}
           const rate=(1-.4*Math.min(1,state.maintenance[id]||0))/Math.max(1,5-(age-36))
           state.decay[id]=(state.decay[id]||0)+rate
           if(state.decay[id]<1-1e-10)continue
           state.decay[id]=Math.max(0,state.decay[id]-1)
           state.cursor??={}
           const start=state.cursor[id]??id%7
           const k=Array.from({length:7},(_,i)=>(start+i)%7).find(i=>skillValue(p,i)>1)
           if(k===undefined)continue
           state.cursor[id]=(k+1)%7
           const key=id+'-'+k,old=skillValue(p,k)
           state.loss[key]=(state.loss[key]||0)+1
           const energy=state.stamina[id]??p.stamina
           state.week[key]??={id,skill:k,old,minutes:0,stamina:energy,energy}
           state.week[key].level=old-1
         }
         closeWeek(at)
         state.week={}
         state.trainingLoad={}
         state.maintenance={}
       }
     }
     run('INSERT OR REPLACE INTO coaching VALUES(?,?)',JSON.stringify(state))
     db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
 }
 activatePlan(now)
 if(state.trainingAlert?.at<=now){
   run('INSERT OR REPLACE INTO alerts VALUES(?,?,?)',state.trainingAlert.id,state.trainingAlert.skill)
   delete state.trainingAlert
 }
 const appearances=atTime(now).map(plan=>plan.changes?plan:null)
 staffing(now)
 const seasonNumber=fixtures.calendar(kickoff,now,zone).number
 const scores=Object.fromEntries(Object.entries(state.appearances).filter(([key])=>key.startsWith(seasonNumber+'-')).map(([key,g])=>[key.split('-')[1],g.score]))
 for(const [key,g] of Object.entries(state.appearances))if(g.penalties&&key.startsWith(seasonNumber+'-'))scores['pens'+key.split('-')[1]]=g.penalties
 for(const [key,g] of Object.entries(state.appearances))if(g.at<now-fixtures.season)delete state.appearances[key]
 if(bot)state.next=nextSession(now,zone)
 const planStart=trainingPlanStart(now,zone)
 if(action==='schedule'){
   if(!planStart)Object.assign(state,{skill,intensity})
   if(planStart&&(state.skill!==skill||state.intensity!==intensity))state.pendingPlan={skill,intensity,at:planStart}
   else delete state.pendingPlan
 }
 const json=JSON.stringify(state)
 if(json!==stored?.state)run('INSERT OR REPLACE INTO coaching VALUES(?,?)',json)
 const reports=all('SELECT * FROM weekly WHERE owner=? AND week<=? ORDER BY week DESC LIMIT 52',now).map(r=>({date:r.week,rows:JSON.parse(r.report)}))
 const assignments=Object.fromEntries(Object.entries(state.appearances).filter(([key,g])=>key.startsWith(seasonNumber+'-')&&g.crew).map(([key,g])=>[key.split('-')[1],g.crew]))
 const {trainingAlert,...visible}=state
 const nextReport=now<state.next-6*dayMS?get('SELECT min(week) date FROM weekly WHERE owner=? AND week>?',now)?.date:null
 return {...visible,planStart,nextReport:nextReport||state.next+3600000,spirit:Math.min(10,state.spirit+spiritGain[staff[0]]),records:state.appearances,appearances,scores,reports,assignments,ageTick:Object.fromEntries(ids.map(id=>[id,now-(now-state.start[id])%dayMS])),ages:Object.fromEntries(ids.map(id=>[id,ageAt(resolve(id),state.start[id],now)]))}
}
module.exports={setup,coach}
