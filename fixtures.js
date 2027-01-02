const {dayMS:day,autoEleven,localInstant}=require('./public/drills')
const {specialtyFor}=require('./public/progression')
const engine=require('./public/engine')
const week=7*day,playing=15*week,season=playing+2*week,duration=7200000
const zones=require('./zones.json')
function zoneOf(db,user){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='offices'").get())return 'UTC'
 const p=db.prepare('SELECT country,region FROM offices WHERE owner=?').get(user)
 return zones[p?.region]||zones[p?.country]||'UTC'
}
function setup(db){
 require("./reports").setup(db)
 require('./officials').setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS friendlies(id INTEGER PRIMARY KEY,host TEXT,guest TEXT,at INTEGER,status INTEGER DEFAULT 0,result TEXT,UNIQUE(host,guest,at));
 CREATE TABLE IF NOT EXISTS broadcasts(id INTEGER PRIMARY KEY,snapshot TEXT);
 CREATE TABLE IF NOT EXISTS pool(owner TEXT,country TEXT,preference TEXT,at INTEGER,joined INTEGER,PRIMARY KEY(owner,at));
 CREATE INDEX IF NOT EXISTS friendlyDate ON friendlies(at,status);`)
 if(!db.prepare('PRAGMA table_info(pool)').all().find(c=>c.name==='at').pk){
   db.exec(`BEGIN IMMEDIATE;
     ALTER TABLE pool RENAME TO oldPool;
     CREATE TABLE pool(owner TEXT,country TEXT,preference TEXT,at INTEGER,joined INTEGER,PRIMARY KEY(owner,at));
     INSERT INTO pool SELECT * FROM oldPool;
     DROP TABLE oldPool;
     COMMIT;`)
 }
 const row=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get()
 const d=new Date(row.kickoff)
 d.setUTCDate(d.getUTCDate()+(11-d.getUTCDay())%7)
 d.setUTCHours(14,0,0,0)
 db.prepare('UPDATE calendar SET kickoff=? WHERE season=8').run(+d)
 db.prepare('INSERT OR REPLACE INTO calendar VALUES(9,?)').run(+d+season)
}
function calendar(kickoff,time,zone="UTC"){
 const origin=kickoff-6*week-2*day
 // Start the season at UTC midnight before the first local kickoff in any country.
 const boundary=Math.floor(origin/day)*day
 const reset=require('./gameClock').origin(kickoff)
 const offset=Math.max(reset?reset.number-8:0,Math.floor((time-boundary)/season))
 const start=boundary+offset*season
 const kickoffDay=origin+offset*season
 const number=8+offset
 const ring=[13,12,11,10,9,8,7,6,5,4,3,2,1,14,15]
 const rounds=Array.from({length:30},(_,i)=>({round:i+1,opponent:ring[i%15],fixture:"league-"+number+"-"+(i+1),at:localInstant(kickoffDay+Math.floor(i/2)*week+i%2*4*day,zone)}))
 const tuesdays=Array.from({length:15},(_,i)=>({at:localInstant(kickoffDay+i*week+2*day,zone),fixture:"cup-"+number+"-"+(128>>(i-6)),cup:i>=6&&i<14?128>>(i-6):0}))
 return {zone,number,...(reset?{restart:reset.revision}:{}),start,breakStart:start+playing,breakEnd:start+season,rounds,tuesdays}
}
function freeSlot(db,user,at,kickoff,visiting=false){
 const cal=calendar(kickoff,at,zoneOf(db,user))
 const slot=cal.tuesdays.find(s=>s.at===at)
 if(!slot&&(!visiting||!cal.tuesdays.some(s=>Math.abs(s.at-at)<day)))return false
 const state=JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(user)?.state||'{}')
 if(!state.eliminated?.[cal.number])return false
 return !db.prepare('SELECT 1 FROM friendlies WHERE status=1 AND abs(at-?)<86400000 AND (host=? OR guest=?)').get(at,user,user)
}
function homeColor(db,name,at){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='identity'").get())return '#135fee'
 const profile=db.prepare('SELECT * FROM identity WHERE owner=?').get(name)
 return profile?.premiumUntil>at&&profile.kit||'#135fee'
}
function awayColor(db,name,at){
 const fallback='#f6f9ff'
 if(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name IN ('uniforms','identity')").get().n!==2)return fallback
 const row=db.prepare('SELECT colors FROM uniforms JOIN identity USING(owner) WHERE owner=? AND premiumUntil>?').get(name,at)
 if(!row)return fallback
 const kit=JSON.parse(row.colors)
 return (kit?.colors||kit)?.[2]||fallback
}
// Appearance timestamps are final whistles for both official and friendly games.
function weeklyMinutes(records,finish){
 const minutes={}
 for(const g of records){
  if(!g?.lineup||g.at>=finish||g.at<finish-week)continue
  for(const [id,n] of require('./public/drills').trainingMinutes([g],6,true))minutes[id]=(minutes[id]||0)+n
 }
 return minutes
}
function lineup(db,name,at,fixture='friendly-'+at,excluded=[]){
 const team=require('./auction').readTeam(db,name,at)
 const nations344=require("./nationality").matchNations(db,name)
 for(const id of excluded)team.delete(id)
 const styles266=db.prepare("SELECT 1 FROM sqlite_master WHERE name='seasonStyle'").get()?require("./clubLife").styles(db,name):{}
 const players=Object.fromEntries([...team].map(([id,p])=>[id,{...p,nationality:nations344[id],style255:styles266[id],specialty:p.specialty===undefined?specialtyFor(p.face,p.role):p.specialty}]))
 const order=JSON.parse(db.prepare("SELECT plan FROM orders WHERE owner=? AND fixture=?").get(name,fixture)?.plan||'null')
 const state=JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(name)?.state||'{}')
 const origin=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get()
 if(origin)require('./transferSpirit').update(db,name,state,calendar(origin.kickoff,at),at)
 const contracts=require('./contracts').active(db,name,at)
 if(fixture!=='public-rating'&&!contracts.some(c=>c.job===5))return null
 const staff=require('./contracts').levels(contracts)
 const type=fixture.split('-')[0]
 require('./suspensions').restore(db,name,state)
 require('./pyramid').previousLeague(db,name,at,state)
 const friendlies=db.prepare("SELECT 1 FROM sqlite_master WHERE name='friendlies'").get()?
   db.prepare('SELECT host,result FROM friendlies WHERE status=1 AND (host=? OR guest=?) AND result IS NOT NULL AND at<=? ORDER BY at DESC LIMIT 7').all(name,name,at-duration)
    .map(g=>JSON.parse(g.result)[g.host===name?0:1]).filter(Boolean):[]
 const previous=friendlies[0]
 const weekMinutes=weeklyMinutes([...Object.values(state.appearances||{}),...friendlies],at+duration)
 const plan=require('./selection')([...team.keys()],id=>players[id],state,type,order,at,[previous],excluded)
 if(!plan.lineup.every(Boolean))return null
 const place=db.prepare("SELECT 1 FROM sqlite_master WHERE name='clubCity'").get()&&db.prepare('SELECT city,country FROM clubCity WHERE owner=?').get(name)
 return {...place,weekMinutes,coachTemper:contracts.find(c=>c.job===5)?.temper??engine.coachTemper(name),homeColor:homeColor(db,name,at),awayColor:awayColor(db,name,at),players,moves:Array(11).fill(0),experience:state.experience?.[plan.formation]||0,spirit:Math.min(10,(state.spirit||5)+require("./public/drills").spiritGain[staff[0]]),assistant:staff[2],tactic:0,effort:0,...plan,doctor:staff[1]}
}
function settle(db,now){
 for(const game of db.prepare('SELECT * FROM friendlies WHERE status=1 AND result IS NULL AND at<=?').all(now)){
   const saved=JSON.parse(db.prepare('SELECT snapshot FROM broadcasts WHERE id=?').get(game.id)?.snapshot||'null')
   const sides=saved?.sides||[game.host,game.guest].map(name=>lineup(db,name,game.at))
   const result=[]
   if(sides.every(Boolean)){
     sides[0].awayKit=false;sides[1].awayKit=true
     const season=calendar(db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff,game.at).number
     const crew=saved?.crew||require('./officials').assign(db,game.host,'friendly:'+game.id,season,game.id)
     if(!saved)engine.setWeather(sides,game.at,engine.weatherAt(game.at,game.id))
     if(!saved)db.prepare('INSERT INTO broadcasts VALUES(?,?)').run(game.id,JSON.stringify({crew,sides}))
     if(game.at+duration>now)continue
     const log=engine.simulate(sides,game.at+game.id,crew,{noInjuries:true})
     require("./reports").save(db,"friendly:"+game.id,crew,engine.atMinute(sides,log,log.at(-1).minute))
     require('./officials').record(db,game.host,'friendly:'+game.id,season,game.id,log,crew,game.at+duration)
     sides.forEach(({formation,zones,lineup,effort},i)=>result.push({crew,formation,zones,lineup,effort,at:game.at+duration,score:log.at(-1).score,changes:log.filter(e=>e.side===i&&(e.dismissed||['injury','sub'].includes(e.type))).map(e=>({minute:e.minute,out:e.dismissed?e.id:e.out,in:e.dismissed?null:e.id}))}))
   }
   db.prepare('DELETE FROM broadcasts WHERE id=?').run(game.id)
   db.prepare('UPDATE friendlies SET result=? WHERE id=?').run(JSON.stringify(result),game.id)
 }
}
function bookFriendly(db,host,guest,at){
 db.prepare('DELETE FROM friendlies WHERE status=0 AND abs(at-?)<86400000 AND (host IN (?,?) OR guest IN (?,?))').run(at,host,guest,host,guest)
 db.prepare('DELETE FROM pool WHERE abs(at-?)<86400000 AND owner IN (?,?)').run(at,host,guest)
}
function manage(db,user,request,now,bot){
 const kickoff=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff
 const zone=zoneOf(db,user),cal=calendar(kickoff,now,zone)
 const {action,id,at}=request
 const invalid={error:10}
 if(['invite26','accept26','cancel26'].includes(action)){
   if(bot)return invalid
   if(action==='invite26'){
     const guest=db.prepare('SELECT name FROM users WHERE name=?').get(String(request.guest||''))?.name
     if(!guest||guest===user||!Number.isSafeInteger(at)||at<=now||at>now+season||!freeSlot(db,user,at,kickoff)||!freeSlot(db,guest,at,kickoff,true))return invalid
     if(!db.prepare('INSERT OR IGNORE INTO friendlies(host,guest,at) VALUES(?,?,?)').run(user,guest,at).changes)return invalid
   }else{
     const g=db.prepare('SELECT * FROM friendlies WHERE id=? AND status=0 AND at>? AND (guest=? OR host=?)').get(id,now,user,user)
     if(!g)return invalid
     if(action==='cancel26')db.prepare('DELETE FROM friendlies WHERE id=?').run(id)
     else{
       if(g.guest!==user||!freeSlot(db,g.host,g.at,kickoff)||!freeSlot(db,user,g.at,kickoff,true))return invalid
       db.prepare('UPDATE friendlies SET status=1 WHERE id=?').run(id)
       bookFriendly(db,g.host,user,g.at)
     }
   }
 }
 const dates=[...cal.tuesdays,...calendar(kickoff,cal.start+season,zone).tuesdays].filter(s=>s.at>now&&s.at<=now+season&&freeSlot(db,user,s.at,kickoff)).map(s=>s.at)
 db.prepare('DELETE FROM pool WHERE at<=?').run(now)
 if(action==='leavePool')db.prepare('DELETE FROM pool WHERE owner=? AND at=?').run(user,at??dates[0]??0)
 if(action==='pool'){
   const preference=request.preference||''
   if(bot||!dates.length||typeof preference!=='string'||preference&&!Object.hasOwn(require('./public/countries'),preference))return invalid
   const country=db.prepare('SELECT country FROM offices WHERE owner=?').get(user).country
   const at=request.at??dates[0]
   if(!dates.includes(at))return invalid
   const match=db.prepare("SELECT * FROM pool WHERE owner<>? AND (preference='' OR preference=?) AND (?='' OR country=?) ORDER BY joined,rowid").all(user,country,preference,preference).find(m=>Math.abs(m.at-at)<day&&freeSlot(db,user,m.at,kickoff,true)&&freeSlot(db,m.owner,m.at,kickoff))
   if(!match)db.prepare('INSERT INTO pool VALUES(?,?,?,?,?) ON CONFLICT(owner,at) DO UPDATE SET preference=excluded.preference,country=excluded.country,joined=excluded.joined WHERE preference<>excluded.preference OR country<>excluded.country').run(user,country,preference,at,now)
   else{
     bookFriendly(db,match.owner,user,match.at)
     db.prepare('INSERT INTO friendlies(host,guest,at,status) VALUES(?,?,?,1)').run(match.owner,user,match.at)
   }
 }
 const queues=db.prepare('SELECT * FROM pool WHERE owner=? ORDER BY at').all(user)
 const games=db.prepare('SELECT * FROM friendlies WHERE (host=? OR guest=?) AND (at>? OR (status=1 AND at>?)) ORDER BY at').all(user,user,now,now-season).map(({result,...g})=>({...g,record:JSON.parse(result||"[]")[g.host===user?0:1],score:JSON.parse(result||'[]')[0]?.score}))
 for(const g of games){
   const raw=db.prepare('SELECT snapshot FROM broadcasts WHERE id=?').get(g.id)
   if(!raw||g.at>now)continue
   const {crew,sides}=JSON.parse(raw.snapshot)
   // Only the match sheet is shared. Opponents' private skills stay on the server.
   const events=engine.simulate(sides,g.at+g.id,crew,{noInjuries:true})
   const end=events.at(-1).minute
   let minute=0
   while(minute<end&&engine.scheduledFraction(minute+1,end)*duration<=now-g.at)minute++
   const cut=events.filter(e=>e.minute<=minute)
   const view=engine.atMinute(sides,cut,minute)
   g.live={crew,started:g.at,end,events:cut,minute,stats:view.stats,score:view.score,sides:view.sides.map((side,i)=>({
     coachTemper:side.coachTemper,homeColor:side.homeColor,awayColor:side.awayColor,awayKit:i===1,lineup:side.lineup,formation:side.formation,zones:side.zones,moves:side.moves,name:i?g.guest:g.host,dismissed:side.dismissed,bookings:side.bookings,
     players:Object.fromEntries([...sides[i].lineup,...side.bench].filter(Boolean).map(id=>{
       const {face,name,num,role,specialty,age,fitness,stamina,xp,total,style255,nationality}=side.players[id]
       return [id,{id,face,name,num,role,specialty,age,fitness,stamina,xp,total,style255,nationality}]
     }))
   }))}
 }
 return {...cal,dates,games,queues,queue:queues[0],orderable:orderWindow(db,user,now,cal)}
}
module.exports={weeklyMinutes,orderWindow,freeSlot,homeColor,awayColor,lineup,zoneOf,setup,manage,settle,calendar,week,season,duration}

// Only qualified fixtures count toward the three upcoming matches.
function orderWindow(db,user,now,cal,starts={}){
 const state=JSON.parse(db.prepare('SELECT state FROM coaching WHERE owner=?').get(user)?.state||'{}')
 const games=cal.rounds.filter(g=>cal.restart||cal.number!==8||g.round>=13)
 if(!state.eliminated?.[cal.number]){
  const cup=cal.tuesdays.find(g=>g.cup&&!state.appearances?.[cal.number+'-cup'+g.cup])
  if(cup)games.push(cup)
 }
 for(const {at} of db.prepare('SELECT at FROM friendlies WHERE status=1 AND at>? AND (host=? OR guest=?)').all(now,user,user))
  games.push({at,fixture:'friendly-'+at})
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='tournamentGames'").get()){
  for(const {id,at,deadline} of db.prepare('SELECT id,at,deadline FROM tournamentGames WHERE result IS NULL AND at>? AND deadline>? AND (home=? OR away=?) ORDER BY at,id LIMIT 3').all(now,now,user,user))
   games.push({at,deadline,fixture:'private-'+id})
 }
 const champions=db.prepare("SELECT 1 FROM sqlite_master WHERE name='champions295'").get()
 if(champions)games.push(...require('./champions').upcoming(db,cal.number,user,now))
 const upcoming=games.filter(g=>g.at>now).sort((a,b)=>a.at-b.at)
 const next=[
  ...upcoming.filter(g=>g.round||g.cup).slice(0,3),
  ...upcoming.filter(g=>g.champions),
  ...upcoming.filter(g=>!g.champions&&!g.round&&!g.cup&&!(g.deadline<=now)).slice(0,3)
 ]
 const options={}
 for(const g of next){
  if(g.deadline<=now)continue
  const type=g.round?'league':g.cup?'cup':null
  starts[g.fixture]=g.at
  options[g.fixture]=type&&next.find(m=>g.round?m.round:m.cup)===g?state.bans?.[type]||[]:[]
 }
 return options
}
