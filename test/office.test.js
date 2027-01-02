const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {setup,office,contract,week}=require('../office')
const premium=require('../premium')
const countries=require('../public/countries')
const start=Date.UTC(2026,0,1)
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE users(name TEXT,seen INTEGER);INSERT INTO users VALUES ('Max',1),('AlexPro',1),('Old',1);CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,removed INTEGER DEFAULT 0)")
 premium.setup(db)
 setup(db)
 db.exec("UPDATE clubControl SET bot=1 WHERE owner='Old';UPDATE offices SET joined="+start)
 return {db,read:(request={},elapsed=0)=>office(db,'Max',request,start+elapsed)}
}
test('stadium upgrades are immediate, sponsorship still pays weekly',()=>{
 const {read}=fixture()
 const order={action:'build',stand:1}
 const o=read(order)
 assert.equal(o.capacity,12500)
 assert.equal(o.adjustment,-2400000)
 assert.equal(o.costs[1],2700000)
 assert.equal(read(order).error,1)
 const again=read({...order,stand:3})
 assert.equal(again.capacity,15000)
 assert.equal(again.adjustment,-4800000)
 assert.equal(read({},week-1).grants.length,0)
 assert.equal(read({},week).adjustment,o.sponsor.weekly-4800000)
 assert.equal(read({},week).grants.length,1)
 assert.equal(read({},4*week).grants.length,4)
 assert.equal(read({},4*week).capacity,15000)
 assert.equal(read({},80*week).count,300)
})
test('staff and region constraints exclude guests and bots from rankings',()=>{
 const {read}=fixture()
 const hire=members=>read({action:'hire',members})
 assert.equal(hire([0,1,2,3]).error,1)
 assert.equal(hire([0,0]).error,1)
 const sign=job=>read({action:'hire',mode:'sign',level:1,years:1,job})
 sign(3);sign(1)
 assert.deepEqual(sign(2).members,[3,1,2])
 assert.equal(sign(0).error,1)
 assert.equal(sign(5).contracts.length,4)
 assert.equal(Object.keys(countries).length,150)
 assert.equal(Object.keys(countries)[0],'RU')
 for(const c of Object.values(countries))assert.ok(Object.keys(c.regions).length&&c.brands.length>=2)
 const region=Object.keys(countries.RU.regions)[0]
 assert.equal(read({action:'location',country:'RU',region:'invalid'}).error,1)
 const o=read({action:'location',country:'RU',region})
 assert.deepEqual(o.regions.map(r=>[r.country,r.region,r.n]),[['RU',region,1]])
 assert.equal(o.sponsor.weekly,12000000)
 const s={...o.sponsor,place:1,cup:6,weekly:15120000}
 for(const change of [{division:2},{cup:4},{place:10}])assert.ok(contract({...s,country:'RU',...change}).weekly<s.weekly)
})
test('direct buying and legacy bids are closed but old purchases still count against budget',()=>{
 const {db,read}=fixture()
 const order={action:'buy',id:10}
 assert.equal(read({action:'bid',id:10,amount:500000}).error,1)
 assert.equal(premium.benefits(db,'Max',false,order,start,{},read()).error,1)
 assert.equal(db.prepare('SELECT count(*) n FROM purchases').get().n,0)
 db.prepare('INSERT INTO purchases VALUES(?,?,?)').run('Max',10,10000000)
 assert.equal(premium.benefits(db,'Max',false,{},start,{},read()).balance,0)
 assert.equal(read({action:'build',stand:1}).adjustment,-2400000)
})
function weeklyScout(read,scout,region){
 return {action:'scout',mode:'weekly',scout,region,candidate:0,personId:read().scoutOptions[scout][0].id}
}
test('scouting charges weekly, reveals two after a week and only signs one',()=>{
 const {read,db}=fixture()
 const region=Object.keys(countries.GB.regions)[0]
 const send=weeklyScout(read,2,region)
 assert.equal(read(send).adjustment,-500000)
 assert.equal(read(send).error,1)
 assert.equal(read({},week-1).missions[0].candidates,undefined)
 const {candidates,prospects}=read({},week).missions.find(m=>m.candidates)
 assert.deepEqual(read({},week).missions.find(m=>m.candidates).prospects,prospects)
 assert.equal(candidates.length,2)
 for(const id of candidates){
   const p=require('../public/progression').basePlayer(id)
   assert.ok(p.age>=15&&p.age<=18&&prospects[candidates.indexOf(id)].skills.every(v=>v>=0&&v<=12))
   assert.equal(prospects.length,2)
 }
 const sign=id=>read({action:'signYouth',id},week)
 assert.equal(sign(candidates[1]).missions.find(m=>m.chosen).chosen,candidates[1])
 assert.deepEqual(JSON.parse(db.prepare("SELECT profile FROM recruits WHERE id=?").get(candidates[1]).profile).skills,prospects[1].skills)
 assert.equal(sign(candidates[0]).error,1)
 assert.equal(db.prepare('SELECT num FROM squad').get().num,36)
 assert.equal(read({},week).missions.length,2)
})
test('online leagues, new staff and level selection',()=>{
 const {read,db}=fixture()
 db.prepare("UPDATE users SET seen=?").run(start)
 assert.equal(read().activity[0].n,1)
 assert.equal(read({},45000).activity.length,0)
 assert.deepEqual(read().members,[])
 const hire={action:'hire',mode:'sign',job:1,level:5,years:1}
 assert.equal(read(hire).grades[1],5)
 assert.equal(read({...hire,job:2,level:6}).error,1)
 assert.equal(read().grades[1],5)
})
test('all four sectors expand independently without waiting',()=>{
 const {read}=fixture()
 let capacity=10000
 assert.equal(read({action:'build',stand:4}).error,1)
 for(const stand of [0,1,2,3]){
   const o=read({action:'build',stand})
   assert.equal(o.levels[stand],1)
   capacity+=stand%2?2500:1500
   assert.equal(o.capacity,capacity)
 }
 const o=read({},4*week)
 assert.deepEqual(o.levels,[1,1,1,1])
 assert.equal(o.capacity,18000)
})
test('Academy offers two immediate prospects and allows one signing',()=>{
 const {read}=fixture()
 const {trial}=read()
 assert.equal(new Set(trial).size,2)
 assert.deepEqual(read({action:'signYouth',id:trial[0]}).trial,[])
 assert.deepEqual(read().trial,[])
 assert.equal(read({action:'signYouth',id:trial[1]}).error,1)
})
test('Each of one to three scouts offers a separate pair and a single signing',()=>{
 for(const n of [1,2,3]){
   const {read,db}=fixture()
   const region=Object.keys(countries.GB.regions)[0]
   for(let scout=0;scout<n;scout++)read(weeklyScout(read,scout,region))
   const {missions:allReports,trial}=read({},week)
   const missions=allReports.filter(m=>m.candidates)
   assert.deepEqual(trial,[])
   assert.equal(new Set(missions.flatMap(m=>m.candidates)).size,2*n)
   const sign=id=>read({action:'signYouth',id},week)
   for(const {candidates:[a,b],id,scout} of missions){
     assert.equal(sign(2000000+9*id+6+scout).error,1)
     assert.equal(sign(b).missions.find(m=>m.id===id).chosen,b)
     assert.equal(sign(a).error,1)
   }
   assert.equal(db.prepare('SELECT COUNT(*) n FROM squad').get().n,n)
   db.close()
 }
})
test('Permanent coach declines after three full seasons and dismissal uses the original price',()=>{
 const {db,read}=fixture(),term=require('../fixtures').season
 const sign={action:'hire',mode:'sign',level:5,leader:10,job:5}
 assert.equal(read(sign).error,6)
 db.exec("INSERT INTO ledger VALUES('Max','preview',0,250000000)")
 const cash=read().available
 assert.equal(read({...sign,leader:11}).error,1)
 assert.equal(read({...sign,years:2}).error,1)
 const hired=read(sign),c=hired.contracts[0]
 assert.equal(hired.available,cash-150000000)
 assert.equal(c.weekly,0)
 assert.equal(c.nextPay,null)
 assert.equal(c.paid,150000000)
 assert.equal(c.nextLoss,start+term*3)
 assert.ok(Number.isInteger(c.temper)&&c.temper>=0&&c.temper<6)
 assert.equal(read(sign).error,1)
 const request={action:'hire',job:5,deal:c.id,ends:c.ends}
 assert.equal(read({...request,mode:'renew',years:1}).error,1)
 for(const [elapsed,l,h] of [[3*term-1,5,10],[3*term,4,9],[4*term,3,8],[7*term,1,5],[20*term,1,1]]){
  const head=require('../contracts').active(db,'Max',start+elapsed)[0]
  assert.deepEqual([head.level,head.leader],[l,h])
  assert.ok(require('../contracts').hasCoach(db,'Max',start+elapsed))
 }
 const fire={...request,mode:'release'}
 const result=read(fire,4*term)
 assert.equal(result.contracts.length,0)
 assert.equal(result.history.filter(x=>x.kind==='staffExit').at(-1).amount,-30000000)
 assert.equal(read(fire,4*term).error,1)
 db.close()
})
test('Renewal opens 72 hours before expiry and the new weekly rate starts on expiry',()=>{
 const {db,read}=fixture()
 const c=read({action:'hire',mode:'sign',level:2,job:1,years:1}).contracts[0]
 assert.equal(c.paid,200000)
 const req={action:'hire',job:1,deal:c.id,ends:c.ends}
 assert.equal(read({...req,mode:'renew',years:2}).error,1)
 const when=17*week-3*86400000
 assert.equal(read({...req,mode:'renew',years:2},when-1).error,1)
 const renewed=read({...req,mode:'renew',years:2},when).contracts[0]
 assert.equal(renewed.paid,3400000)
 assert.equal(renewed.weekly,200000)
 assert.equal(renewed.ends,start+51*week)
 assert.equal(renewed.renewable,false)
 assert.equal(read({},when).history.filter(x=>x.kind==='staff').length,17)
 const total=3400000+180000
 assert.equal(read({},17*week).contracts[0].paid,total)
 assert.equal(read({},17*week).contracts[0].weekly,180000)
 const fire={...req,mode:'release',ends:renewed.ends}
 assert.equal(read({...fire,fee:0},17*week).error,9)
 const result=read(fire,17*week)
 assert.equal(result.history.filter(x=>x.kind==='staffExit').at(-1).amount,-(3400000+180000*34))
 assert.equal(read({},40*week).history.filter(x=>x.kind==='staff').length,18)
 db.close()
})
test('Expiry bills 17 weeks and no automatic extension or exit fee',()=>{
 const {db,read}=fixture()
 read({action:'hire',mode:'sign',level:5,job:1})
 const after=read({},20*week)
 assert.equal(after.contracts.length,0)
 assert.equal(after.history.filter(x=>x.kind.startsWith('staff')).reduce((s,x)=>s+x.amount,0),-11900000)
 db.close()
})
test('Women on staff receive local female names and family names',()=>{
 const {candidates}=require('../contracts')
 for(const [country,pattern] of Object.entries({RU:/a$/,BG:/ova$|eva$/,PL:/ska$|Nowak$|Mazur$/,CZ:/a$/,IS:/dottir$/,KZ:/ova$/})){
  for(let i=0;i<40;i++){
   const p=candidates('user'+i,1,country)[1]
   assert.equal(p.look[11],'female')
   assert.match(p.name,pattern)
  }
 }
})
test('Roof milestones and paid demolition are atomic, including a skipped threshold',()=>{
 const {db,read}=fixture()
 const roof=()=>read({action:'roof'})
 const build=(stand,demolition=0)=>read({action:'build',stand,demolition})
 db.exec("INSERT INTO ledger VALUES('Max','preview',0,500000000)")
 assert.equal(roof().error,1)
 for(let i=0;i<5;i++)for(const stand of [0,1,2,3])build(stand)
 assert.equal(read().capacity,50000)
 const before=read().available
 assert.equal(roof().available,before-4000000)
 assert.equal(roof().error,1)
 assert.equal(build(2).error,1)
 assert.equal(build(2,1).error,1)
 assert.equal(read().roof,true)
 const after=build(2,800000)
 assert.equal(after.available,before-4000000-800000-3000000)
 assert.equal(after.roof,false)
 assert.equal(after.roofAt,100000)
 assert.equal(build(2,800000).error,1)
 for(const stand of [0,1,3])build(stand)
 for(let i=0;i<5;i++)for(const stand of [0,1,2,3])build(stand)
 assert.equal(read().capacity,100000)
 assert.equal(read().roofCost,8000000)
 const next=roof()
 assert.equal(next.demolition,1600000)
 assert.equal(build(2,1600000).available,next.available-next.costs[2]-1600000)
 assert.equal(read().roofAt,150000)
 assert.equal(read().history.filter(h=>h.kind==='demolition').length,2)
 db.close()
})
test('Insufficient funds for expansion plus removal preserve the existing roof',()=>{
 const {db,read}=fixture()
 for(let i=0;i<16;i++)db.prepare("INSERT INTO builds(owner,stand,cost,started,finish) VALUES('Max',1,0,?,?)").run(i,i)
 assert.equal(read({action:'roof'}).roof,true)
 db.prepare("INSERT INTO ledger VALUES('Max','test',1,?)").run(-8400000-read().available)
 assert.equal(read({action:'build',stand:0,demolition:800000}).error,6)
 assert.equal(read().roof,true)
 assert.equal(read().capacity,50000)
 assert.equal(read().available,-8400000)
 db.close()
})
test('Declining both prospects closes only the chosen report and keeps the weekly scout',()=>{
 const {read,db}=fixture()
 const scout=weeklyScout(read,0,Object.keys(countries.GB.regions)[0])
 const id=read(scout).missions[0].id
 const decline={action:'declineYouth',id}
 assert.equal(read(decline).error,1)
 const pair=read({},week).missions.find(m=>m.candidates).candidates
 assert.equal(pair.length,2)
 assert.equal(read(decline,week).missions.find(m=>m.id===id).declined,1)
 assert.equal(read(decline,week).error,1)
 for(const player of pair)assert.equal(read({action:'signYouth',id:player},week).error,1)
 assert.equal(read({},week).missions.length,2)
 db.close()
})

test('Legacy opening grant is preserved once and new clubs can spend down to the debt limit',()=>{
 const {db,read}=fixture()
 db.exec("DROP TABLE debtCases")
 setup(db)
 setup(db)
 assert.equal(read().available,12450000)
 db.prepare("INSERT INTO offices(owner,country,guest,joined) VALUES('New','GB',0,?)").run(start)
 const act=q=>office(db,'New',q,start)
 assert.equal(act({}).available,10000000)
 db.exec("INSERT INTO ledger VALUES('New','test',1,-18500000)")
 assert.equal(act({action:'build',stand:0}).available,-10000000)
 assert.equal(act({action:'build',stand:1}).error,6)
 db.close()
})

test('Expiry offers a former employee and one new candidate, dismissal offers two new candidates',()=>{
 const {db}=fixture(),contracts=require('../contracts'),term=require('../public/contracts').staffTerm109
 for(const job of [0,1,2,3,4]){
  const options=()=>contracts.vacancy(db,'Max',job,'GB')
  const change=(at,req,pair)=>contracts.change(db,'Max',{job,...req},at,1e8,contracts.active(db,'Max',at),pair)
  let pair=options()
  for(let i=0;i<2;i++){
   const at=start+(6*job+3*i)*term
   assert.equal(change(at,{mode:'sign',level:2,years:1,candidate:i,personId:pair[i].id},pair),undefined)
   const c=contracts.active(db,'Max',at)[0]
   assert.deepEqual(JSON.parse(c.person),pair[i])
   assert.equal(change(c.ends-1,{mode:'renew',deal:c.id,ends:c.ends,years:1}),undefined)
   assert.equal(contracts.active(db,'Max',c.ends)[0].person,c.person)
   if(i===0)assert.equal(change(c.ends,{mode:'release',deal:c.id,ends:c.ends+term}),undefined)
   assert.equal(contracts.active(db,'Max',c.ends+term).length,0)
   const next=options()
   assert.equal(next.length,2)
   assert.deepEqual(next,options())
   if(i===1){
    const {prior,...person}=next[0]
    assert.deepEqual(person,pair[i])
    assert.deepEqual(prior,{level:c.level,leader:c.leader,temper:c.temper})
    assert.equal(contracts.hasCoach(db,'Max',c.ends+term),false)
    assert.equal(change(at+2*term,{mode:'sign',level:2,years:1,candidate:0,personId:person.id},next),undefined)
    const returned=contracts.active(db,'Max',at+2*term)[0]
    assert.notEqual(returned.id,c.id)
    assert.equal(returned.temper,c.temper)
    assert.equal(returned.person,c.person)
   }
   for(const p of next.slice(i))for(const prev of pair){
    assert.notEqual(p.id,prev.id)
    assert.notDeepEqual(p.look,prev.look)
    p.name.split(' ').forEach((word,k)=>assert.notEqual(word,prev.name.split(' ')[k]))
   }
   assert.equal(change(at+2*term,{mode:'sign',level:1,years:1,candidate:i,personId:pair[i].id},next).error,9)
   pair=next
  }
 }
 db.close()
})

test('Prepaid coach becomes permanent without paying twice, expired contracts stay closed',()=>{
 const {db}=fixture()
 const now=require('../gameClock').now(),contracts=require('../contracts')
 const term=require('../public/contracts').staffTerm109
 db.exec('DROP TABLE staffDeals; CREATE TABLE staffDeals(id INTEGER PRIMARY KEY,owner TEXT,job INTEGER,level INTEGER,leader INTEGER,temper INTEGER,starts INTEGER,ends INTEGER,person TEXT,shortlist TEXT,released INTEGER DEFAULT 0)')
 const add=db.prepare("INSERT INTO staffDeals(owner,job,level,leader,starts,ends) VALUES('Max',?,2,1,?,?)")
 add.run(5,now-term,now+term)
 add.run(1,now-term,now+term)
 add.run(0,now-term,now-1)
 contracts.setup(db)
 contracts.setup(db)
 contracts.payroll(db,'Max',now+term-1)
 const staff=contracts.active(db,'Max',now)
 assert.equal(staff.length,2)
 assert.equal(staff[0].paid,850000)
 assert.equal(staff[1].paid,400000)
 assert.equal(db.prepare("SELECT count(*) n FROM ledger WHERE kind='staff'").get().n,0)
 contracts.payroll(db,'Max',now+term)
 assert.equal(contracts.active(db,'Max',now+term).length,1)
 assert.equal(db.prepare("SELECT count(*) n FROM ledger WHERE kind='staff'").get().n,0)
 db.close()
})

test('Head coach price compounds both discounts before rounding',()=>{
 const {coachPrice380}=require('../public/contracts')
 assert.equal(coachPrice380(5,10),150000000)
 assert.equal(coachPrice380(5,9),127500000)
 assert.equal(coachPrice380(4,10),105000000)
 assert.equal(coachPrice380(4,9),89250000)
 assert.equal(coachPrice380(1,1),1000000)
 assert.equal(coachPrice380(1,2),1200000)
 assert.equal(coachPrice380(1,3),1440000)
 assert.equal(coachPrice380(1,10),5159780)
 assert.equal(coachPrice380(2,10),51450000)
})

test('Specialist terms charge each discounted week once and dismissal charges the full term without refunding wages',()=>{
 for(const [level,base] of [100000,200000,300000,500000,700000].entries()){
  for(const years of [1,2,3]){
   const {db,read}=fixture()
   db.exec("INSERT INTO ledger VALUES('Max','preview',0,50000000)")
   const weekly=base*[0,100,90,85][years]/100
   const c=read({action:'hire',mode:'sign',level:level+1,job:0,years}).contracts[0]
   assert.equal(c.weekly,weekly)
   assert.equal(c.totalCost,weekly*17*years)
   const result=read({action:'hire',mode:'release',job:0,deal:c.id,ends:c.ends},week)
   assert.equal(result.history.filter(x=>x.kind==='staffExit').at(-1).amount,-c.totalCost)
   assert.equal(result.history.filter(x=>x.kind==='staff').reduce((s,r)=>s+r.amount,0),-2*weekly)
   db.close()
  }
 }
})
test('Office reminders only reach Premium once per expiry, including extensions',()=>{
 const {db,read}=fixture(),contracts=require('../contracts')
 db.exec('CREATE TABLE IF NOT EXISTS identity(owner TEXT PRIMARY KEY,premiumUntil INTEGER)')
 require('../transferMail').setup(db)
 const c=read({action:'hire',mode:'sign',level:1,job:0,years:1}).contracts[0]
 const at=c.ends-3*86400000
 const count=()=>db.prepare('SELECT count(*) n FROM transferMail').get().n
 contracts.remind386(db,at)
 assert.equal(count(),0)
 db.prepare('INSERT OR REPLACE INTO identity(owner,premiumUntil) VALUES(?,?)').run('Max',start+90*week)
 contracts.remind386(db,at-1)
 assert.equal(count(),0)
 contracts.remind386(db,at)
 contracts.remind386(db,at+1,'Max')
 assert.equal(count(),1)
 read({action:'hire',mode:'renew',job:0,deal:c.id,ends:c.ends,years:3},at-start)
 contracts.remind386(db,at+51*week)
 assert.equal(count(),2)
 db.close()
})

test('Three weekly scouts bill once per trip, retain reports and can be replaced immediately',()=>{
 const {read,db}=fixture()
 const region=Object.keys(countries.GB.regions)[0]
 const hire=(scout,candidate,personId)=>({action:'scout',mode:'weekly',region,scout,candidate,personId})
 for(let i=0;i<3;i++){
  const options=read().scoutOptions[i]
  assert.equal(options.length,2)
  assert.notEqual(options[0].name,options[1].name)
  const req=hire(i,1,options[1].id)
  assert.equal(read(req).adjustment,-500000*(i+1))
  assert.equal(read(req).error,1)
 }
 assert.equal(read({},week-1).missions.length,3)
 const o=read({},2*week)
 assert.equal(o.missions.length,9)
 assert.equal(read({},2*week).missions.length,9)
 assert.equal(o.missions.filter(m=>m.candidates).length,6)
 for(const m of o.missions){
  assert.equal(m.region,region)
  if(m.candidates){
   const [a,b]=m.prospects
   assert.notDeepEqual(a.skills,b.skills)
  }
 }
 const fire={action:'scout',mode:'fire',scout:0,deal:o.scoutJobs.find(j=>!j.scout).id}
 const free=read(fire,2*week+1)
 assert.equal(free.missions.length,9)
 assert.equal(free.scoutJobs.length,2)
 const next=read(hire(0,0,free.scoutOptions[0][0].id),2*week+2)
 assert.equal(next.missions.length,10)
 assert.equal(read(fire,2*week+3).error,1)
 assert.equal(read({},3*week).missions.length,12)
 assert.equal(read({},3*week+2).missions.length,13)
 db.close()
})

test('Scout replacement changes given name, family and portrait and stops previous charges',()=>{
 const {read,db}=fixture(),region=Object.keys(countries.GB.regions)[0]
 const req=weeklyScout(read,0,region)
 assert.equal(read({...req,mode:'once'}).error,1)
 const job=read(req).scoutJobs[0]
 const free=read({action:'scout',mode:'fire',scout:0,deal:job.id},week+1)
 assert.equal(free.missions.length,2)
 assert.equal(read({},4*week).missions.length,2)
 for(const p of free.scoutOptions[0]){
  assert.notEqual(p.id,job.person.id)
  for(const [i,n] of p.name.split(' ').entries())assert.notEqual(n,job.person.name.split(' ')[i])
 }
 db.close()
})

test('Foreign scout checks destination, charges 700000 weekly and preserves player nationality',()=>{
 const {read,db}=fixture()
 const req={...weeklyScout(read,0,Object.keys(countries.FR.regions)[0]),country:'FR',fee:1}
 assert.equal(read({...req,country:'GB'}).error,1)
 assert.equal(read(req).adjustment,-700000)
 const o=read({},week)
 assert.deepEqual(o.missions.map(m=>[m.country,m.cost]),[['FR',700000],['FR',700000]])
 const id=o.missions.find(m=>m.candidates).candidates[0]
 assert.ok(!read({action:'signYouth',id},week).error)
 db.exec("CREATE TABLE IF NOT EXISTS playerRef(id INTEGER,owner TEXT,local INTEGER)")
 db.exec("CREATE TABLE IF NOT EXISTS auctions(id,leader,closed,seller,player)")
 db.prepare("INSERT INTO playerRef(id,owner,local) VALUES(777,'Max',?)").run(id)
 const nationality=require('../nationality'),market={ids:{[id]:777},lots:[]}
 nationality.setup(db)
 nationality.attach(db,market)
 assert.equal(market.nations[id],'FR')
 db.close()
})

test('Existing foreign scout switches tariff without rewriting paid trips',()=>{
 const {read,db}=fixture()
 read({...weeklyScout(read,0,Object.keys(countries.FR.regions)[0]),country:'FR'})
 db.exec('UPDATE scoutJobs SET fee=800000;UPDATE scouting SET cost=800000')
 require('../scouts').setup(db)
 const o=read({},week)
 assert.equal(o.scoutJobs[0].fee,700000)
 assert.deepEqual(o.missions.map(m=>m.cost),[700000,800000])
 db.close()
})
test('Domestic scouting covers every ticket and gives one strongest skill per prospect',()=>{
 const {youthLevel,youthPair}=require('../scouts')
 const counts=Array(12).fill(0)
 for(let n=0;n<400000;n++)counts[youthLevel(n)-1]++
 assert.deepEqual(counts,[123985,103985,83985,83985,2000,400,1200,200,120,80,40,20])
 for(let i=0;i<500;i++){
  const pair=youthPair()
  assert.notDeepEqual(pair[0].skills,pair[1].skills)
  for(const p of pair){
   const [best,...rest]=[...p.skills].sort((a,b)=>b-a)
   assert.equal(rest.length,6)
   assert.ok(rest.every(v=>v>=0&&v<=[0,1,2,2,2,3,4,5,5,5,5,5][best-1]))
   assert.equal(p.total,p.skills.reduce((a,b)=>a+b,0))
  }
 }
})
