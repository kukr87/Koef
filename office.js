const scouts=require('./scouts')
const sponsors=require("./public/sponsors315")
const budget=require('./budget')
const deals=require('./contracts')
const countries=require('./public/countries')
const {randomFor}=require('./public/progression')
const day=86400000,week=7*day
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS ledger(owner TEXT,kind TEXT,at INTEGER,amount INTEGER,PRIMARY KEY(owner,kind,at));
 CREATE TABLE IF NOT EXISTS offices(owner TEXT PRIMARY KEY, country TEXT,region TEXT,guest INTEGER,joined INTEGER,division INTEGER DEFAULT 1,place INTEGER DEFAULT 2,cup INTEGER DEFAULT 2);
`)
 budget.setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS clubCity(owner TEXT PRIMARY KEY,country TEXT,city INTEGER);
 CREATE TABLE IF NOT EXISTS scouting(id INTEGER PRIMARY KEY,owner TEXT,scout INTEGER,country TEXT,region TEXT,started INTEGER,cost INTEGER,chosen INTEGER);
 CREATE TABLE IF NOT EXISTS grades(owner TEXT PRIMARY KEY,levels TEXT);
 CREATE TABLE IF NOT EXISTS staff(owner TEXT PRIMARY KEY,members TEXT);
 CREATE TABLE IF NOT EXISTS builds(owner TEXT,stand INTEGER,cost INTEGER,started INTEGER,finish INTEGER,PRIMARY KEY(owner,started));
 UPDATE builds SET finish=started WHERE finish>unixepoch()*1000;
 CREATE TABLE IF NOT EXISTS grants(owner TEXT,paid INTEGER,amount INTEGER,brand TEXT,PRIMARY KEY(owner,paid));
 CREATE TABLE IF NOT EXISTS bids(owner TEXT,id INTEGER,amount INTEGER,PRIMARY KEY(owner,id));
 CREATE TABLE IF NOT EXISTS receipts(owner TEXT,id INTEGER,paid INTEGER,PRIMARY KEY(owner,id));
 INSERT OR IGNORE INTO offices(owner,country,guest,joined)
 SELECT name,'GB',CASE WHEN name='AlexPro' OR name GLOB 'Alex[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]' THEN 1 ELSE 0 END,unixepoch()*1000 FROM users;`)
 if(!db.prepare('PRAGMA table_info(builds)').all().some(c=>c.name==='seats'))db.exec('ALTER TABLE builds ADD COLUMN seats INTEGER')
 db.exec('CREATE TABLE IF NOT EXISTS recruits(owner TEXT,id INTEGER PRIMARY KEY,profile TEXT)')
 scouts.setup(db)
 if(!db.prepare('PRAGMA table_info(scouting)').all().some(c=>c.name==='declined'))db.exec('ALTER TABLE scouting ADD COLUMN declined INTEGER DEFAULT 0')
 deals.setup(db)
}
function staffLevels(db,user,at=require('./gameClock').now()){
 return deals.levels(deals.active(db,user,at))
}
function contract({country,division,place,cup,owner}){
 const brand=sponsors.partner(country,division,owner)
 return {brand,...sponsors.payment(division,place,cup),place,cup,division}
}
// Select the completed season relative to each payment date, including offline weeks.
function seasonContracts(db,profile){
 const cache=new Map()
 const ready=db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name IN ('calendar','leagueArchive','awardGames')").get().n===3
 const kickoff=ready?db.prepare('SELECT kickoff FROM calendar WHERE season=8').get()?.kickoff:null
 const archive=ready&&db.prepare('SELECT standings FROM leagueArchive WHERE owner=? AND season=?')
 const wins=ready&&db.prepare(`SELECT count(*) n FROM awardGames
   WHERE owner=? AND season=? AND fixture GLOB '*-cup[0-9]*'
   AND json_extract(facts,'$.score[0]')>json_extract(facts,'$.score[1]')`)
 return at=>{
   const season=kickoff==null?null:require('./fixtures').calendar(kickoff,at).number
   if(!cache.has(season)){
     const table=y=>JSON.parse(archive.get(profile.owner,y)?.standings||'[]')
     const previous=season==null?[]:table(season-1)
     const place=previous.findIndex(r=>r.id===0)+1
     const cup=season==null?0:wins.get(profile.owner,season-1).n
     const division=season==null?profile.division:table(season)[0]?.tier||profile.division
     cache.set(season,{...contract({...profile,division,place,cup}),season})
   }
   return cache.get(season)
 }
}
function office(db,user,request,now,bot=false,account={net:0,held:0,trades:[]}){
 const {action,stand,members,id,amount,country,region}=request
 const run=(sql,...args)=>db.prepare(sql).run(user,...args)
 const get=(sql,...args)=>db.prepare(sql).get(user,...args)
 const all=(sql,...args)=>db.prepare(sql).all(user,...args)
 const invalid={error:1}
 if(bot&&['build','hire','bid','location','scout','signYouth','declineYouth'].includes(action))return invalid
 const profile=get('SELECT * FROM offices WHERE owner=?')
 const grants=all('SELECT * FROM grants WHERE owner=? ORDER BY paid')
 let paymentAt=seasonContracts(db,profile)
 let next=(grants.at(-1)?.paid||profile.joined)+week
 while(next<=now){
   const sponsor=paymentAt(next)
   run('INSERT INTO grants VALUES(?,?,?,?)',next,sponsor.weekly,sponsor.brand)
   grants.push({paid:next,amount:sponsor.weekly,brand:sponsor.brand})
   next+=week
 }
 if(action==='location'){
   if(!Object.hasOwn(countries,country)||!Object.hasOwn(countries[country].regions,region))return invalid
   if(request.city!=null&&!require('./world').cityExists(country,request.city))return invalid
   if(request.city!=null)run('INSERT OR REPLACE INTO clubCity VALUES(?,?,?)',country,request.city)
   else if(country!==profile.country||request.city===null)run('DELETE FROM clubCity WHERE owner=?')
   db.prepare('UPDATE offices SET country=?,region=? WHERE owner=?').run(country,region,user)
   profile.country=country;profile.region=region
   paymentAt=seasonContracts(db,profile)
 }
 deals.payroll(db,user,now)
 const contracts=deals.active(db,user,now)
 const grades=deals.levels(contracts).map(n=>n||1)
 const builds=all('SELECT * FROM builds WHERE owner=? ORDER BY started')
 const {levels,capacity,increments,allowed,sectorSeats}=require('./stadiumPlan')(builds)
 const costs=levels.map((n,i)=>(i%2?2400000:1500000)+n*300000)
 const scoutJobs=scouts.settle(db,user,now,week)
 const scoutOptions=[0,1,2].map(i=>{
   if(scoutJobs.some(j=>j.scout===i))return null
   const last=get('SELECT id,person FROM scoutJobs WHERE owner=? AND scout=? ORDER BY id DESC LIMIT 1',i)
   const exclude=scoutJobs.map(j=>j.person)
   if(last)exclude.push(JSON.parse(last.person))
   return scouts.options(user,profile.country,i,last?.id||0,exclude)
 })
 const missions=all('SELECT * FROM scouting WHERE owner=? ORDER BY started DESC')
 const welcome=db.prepare("SELECT 1 FROM sqlite_master WHERE name='academyLetters'").get()&&get('SELECT 1 FROM academyLetters WHERE owner=?')
 const trial=welcome||missions.some(m=>m.scout===-1||m.started+week<=now)?[]:[2000008,2000001]
 const scoutFees=Array(3).fill(scouts.cost)
 const history=all('SELECT * FROM ledger WHERE owner=? ORDER BY at')
 const lastRoof=history.findLast(r=>r.kind==='roof'||r.kind==='demolition')
 const roof=lastRoof?.kind==='roof'
 const demolition=roof&&capacity<150000?-lastRoof.amount/5:0
 const roofTime=Math.max(now,(lastRoof?.at??0)+1)
 const adjustment=()=>account.net+history.reduce((sum,r)=>sum+r.amount,0)-missions.reduce((n,m)=>n+m.cost,0)+grants.reduce((n,g)=>n+g.amount,0)-builds.reduce((n,b)=>n+b.cost,0)
 let available=budget.opening+adjustment()-get('SELECT coalesce(sum(price),0) n FROM purchases WHERE owner=?').n
 const spending=available+budget.limit
 const released=history.findLast(r=>r.kind==='reserve'&&r.amount>0&&now-r.at<week)
 const excess=available-1e9-(released?.amount||0)
 if(excess>0){
   run("INSERT INTO ledger VALUES(?,'reserve',?,?)",now,-excess)
   history.push({kind:'reserve',at:now,amount:-excess})
   available-=excess
 }
 const reserve=-history.filter(r=>r.kind==='reserve').reduce((sum,r)=>sum+r.amount,0)
 if(action==='hire'){
   const job=request.job
   const options=request.mode==='sign'&&request.candidate!==undefined
    ?deals.vacancy(db,user,job,profile.country,require('./people').account(db,user).staff?.[job===5?0:job+4]):null
   const failure=deals.change(db,user,request,now,spending,contracts,options)
   return failure||office(db,user,{},now,bot,account)
 }
 if(action==='scout'){
   const {scout,mode,candidate,personId}=request
   if(![0,1,2].includes(scout))return invalid
   const job=scoutJobs.find(j=>j.scout===scout)
   if(mode==='fire'){
     if(!job||job.id!==request.deal)return invalid
     run('UPDATE scoutJobs SET next=NULL WHERE owner=? AND id=?',job.id)
   }else{
     const destination=country??profile.country
     if(job||mode!=='weekly'||typeof destination!=='string'||!Object.hasOwn(countries,destination)||typeof region!=='string'||!Object.hasOwn(countries[destination].regions,region))return invalid
     const fee=destination===profile.country?scouts.cost:scouts.foreignCost
     if(missions.some(m=>m.scout===scout&&!m.agent&&!m.chosen&&!m.declined))return invalid
     if(fee>spending)return {error:6}
     if(![0,1].includes(candidate))return invalid
     const person=scoutOptions[scout][candidate]
     if(person.id!==personId)return invalid
     run('INSERT INTO scoutJobs(owner,scout,country,region,person,next,fee) VALUES(?,?,?,?,?,?,?)',scout,destination,region,JSON.stringify(person),now+week,fee)
     scouts.trip(db,user,scout,destination,region,now,person.name,fee)
   }
   return office(db,user,{},now,bot,account)
 }
 for(const m of missions){
   if(m.singlePerson)m.singlePerson=JSON.parse(m.singlePerson)
   m.finish=m.started+(m.scout===-1?0:week)
   if(!m.chosen&&!m.declined&&m.finish<=now){
     m.candidates=[0,1].map(i=>2000000+9*m.id+3*i+m.scout)
     if(m.scout>=0){
       m.names=scouts.youthNames(m)
       m.prospects=scouts.reportSkills(db,m)
     }
   }
   delete m.skillPair
 }
 if(action==='declineYouth'){
  if(id===0&&trial.length){
   const area=profile.region||Object.keys(countries[profile.country].regions)[0]
   const result=run('INSERT INTO scouting(owner,scout,country,region,started,cost,declined) VALUES(?,-1,?,?,?,0,1)',profile.country,area,now)
   missions.unshift({id:result.lastInsertRowid,scout:-1,country:profile.country,region:area,started:now,finish:now,cost:0,declined:1})
   trial.length=0
  }else{
   const m=missions.find(m=>m.id===id&&m.candidates)
   if(!m||!run('UPDATE scouting SET declined=1 WHERE owner=? AND id=? AND chosen IS NULL AND declined=0',id).changes)return invalid
   m.declined=1
   delete m.prospects
   delete m.candidates
  }
 }
 if(action==='signYouth'){
   const m=missions.find(m=>m.candidates?.includes(id))||(trial.includes(id)?{scout:-1,country:profile.country,region:profile.region||Object.keys(countries[profile.country].regions)[0],started:now,finish:now,cost:0}:null)
   if(!m)return invalid
   const rows=all('SELECT * FROM squad WHERE owner=?')
   const used=new Set(Array.from({length:35},(_,i)=>i+1))
   rows.forEach(r=>used.delete(r.id))
   rows.forEach(r=>{if(!r.removed)used.add(r.num)})
   let num=1
   while(used.has(num))num++
   if(num>99)return {error:3}
   db.exec('BEGIN IMMEDIATE')
   try{
     run('INSERT INTO squad(owner,id,num) VALUES(?,?,?)',id,num)
     if(m.scout===-1){
       m.id=run('INSERT INTO scouting(owner,scout,country,region,started,cost,chosen) VALUES(?,-1,?,?,?,0,?)',m.country,m.region,now,id).lastInsertRowid
       missions.unshift(m)
       trial.length=0
     }else{
       const player={...require('./public/progression').basePlayer(id),...m.prospects?.[m.candidates.indexOf(id)],name:m.names[m.candidates.indexOf(id)],nationality:m.country}
       player.specialty=require("./public/progression").specialtyFor(id,player.role)
       db.prepare('INSERT INTO recruits(owner,id,profile) VALUES(?,?,?)').run(user,id,JSON.stringify(player))
       db.prepare('UPDATE scouting SET chosen=? WHERE owner=? AND id=?').run(id,user,m.id)
       m.chosenName=player.name
     }
     db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
   m.chosen=id
   delete m.prospects
   delete m.candidates
 }
 if(action==='build'){
   if(![0,1,2,3].includes(stand)||!allowed[stand])return invalid
   if(bot||demolition&&request.demolition!==demolition||request.demolition&&!demolition)return invalid
   const cost=costs[stand]
   if(cost+demolition>spending)return {error:6}
   const started=Math.max(now,(builds.at(-1)?.started??0)+1)
   db.exec('SAVEPOINT expandStand')
   try{
     if(demolition)run("INSERT INTO ledger VALUES(?,'demolition',?,?)",roofTime,-demolition)
     run('INSERT INTO builds(owner,stand,cost,started,finish,seats) VALUES(?,?,?,?,?,?)',stand,cost,started,started,increments[stand])
     db.exec('RELEASE expandStand')
   }catch(e){
     db.exec('ROLLBACK TO expandStand; RELEASE expandStand')
     throw e
   }
   return office(db,user,{},now,bot,account)
 }
 // A demolished canopy can only be replaced at a higher capacity milestone.
 const previousTier=history.filter(r=>r.kind==='roof').reduce((n,r)=>Math.max(n,-r.amount/4000000),0)
 const tier=Math.min(3,Math.max(1,Math.ceil(capacity/50000),previousTier+1))
 const roofAt=tier*50000,roofCost=tier*4000000
 if(action==='roof'){
   if(roof||capacity!==roofAt||bot||request.roofCost!=null&&request.roofCost!==roofCost)return invalid
   if(spending<roofCost)return {error:6}
   run("INSERT INTO ledger VALUES(?,'roof',?,?)",roofTime,-roofCost)
   return office(db,user,{},now,bot,account)
 }
 if(action==='withdraw'){
   const level=staffLevels(db,user,now)[4]||0
   if(!level||reserve<=0||bot||released)return invalid
   run("INSERT INTO ledger VALUES(?,'reserve',?,?)",now+1,Math.min(reserve,level*10000000))
   return office(db,user,{},now,bot,account)
 }
 if(action==='bid')return invalid
 const state=db.prepare("SELECT 1 FROM sqlite_master WHERE name='coaching'").get()?JSON.parse(get('SELECT state FROM coaching WHERE owner=?')?.state||'{}'):{}
 const count=state.fans??300
 const fans=state.growth||[]
 const regions=db.prepare('SELECT country,region,count(*) n FROM offices LEFT JOIN clubControl ON offices.owner=clubControl.owner WHERE guest=0 AND coalesce(bot,0)=0 GROUP BY country,region').all()
 const activity=db.prepare(`SELECT country,division,count(*) n FROM offices JOIN users ON owner=name
 LEFT JOIN clubControl USING(owner) WHERE guest=0 AND coalesce(bot,0)=0 AND seen>? GROUP BY country,division ORDER BY n DESC,country LIMIT 10`).all(now-45000)
 const debt=profile.guest?null:budget.observe(db,user,now,available+(account.held||0))
 return {youthOdds:scouts.youthOdds,debt,opening:budget.opening,reserve,canWithdraw:!released,history,roof,roofAt,roofCost,demolition,trial,account,available,activity,grades,missions,scoutFees,foreignScoutFee:scouts.foreignCost,scoutOptions,scoutJobs,country:profile.country,region:profile.region,joined:profile.joined,guest:!!profile.guest,regions,sponsor:paymentAt(now),next,grants,builds,levels,capacity,increments,allowed,sectorSeats,costs,adjustment:adjustment(),fans,count,contracts,members:contracts.filter(c=>c.job!==5).map(c=>c.job),bids:all('SELECT id,amount FROM bids WHERE owner=?')}
}
module.exports={setup,office,contract,week,staffLevels,seasonContracts}
