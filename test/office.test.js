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
test('scouting charges once, reveals two after a week and only signs one',()=>{
 const {read,db}=fixture()
 const region=Object.keys(countries.GB.regions)[0]
 const send={action:'scout',scout:2,region}
 assert.equal(read(send).adjustment,-50000)
 assert.equal(read(send).error,1)
 assert.equal(read({},week-1).missions[0].candidates,undefined)
 const {candidates}=read({},week).missions[0]
 assert.equal(candidates.length,2)
 for(const id of candidates){
   const p=require('../public/progression').basePlayer(id)
   assert.ok(p.age>=15&&p.age<=18&&p.skills.every(v=>v>0&&v<=10))
   assert.ok(p.skills.filter(v=>v===10).length<=1)
 }
 const sign=id=>read({action:'signYouth',id},week)
 assert.equal(sign(candidates[1]).missions[0].chosen,candidates[1])
 assert.equal(sign(candidates[0]).error,1)
 assert.equal(db.prepare('SELECT num FROM squad').get().num,36)
 assert.equal(read(send,week).missions.length,2)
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
   for(let scout=0;scout<n;scout++)read({action:'scout',scout,region})
   const {missions,trial}=read({},week)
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
test('Coach price, random temperament, blocked renewal, expiry and dismissal are enforced by the server',()=>{
 const {db,read}=fixture(),term=require('../fixtures').season
 const sign={action:'hire',mode:'sign',level:5,leader:10,job:5,years:2}
 db.exec("INSERT INTO ledger VALUES('Max','test',1,-6000000)")
 const cash=read().available
 assert.equal(read({...sign,years:3}).error,6)
 assert.equal(read({...sign,leader:11}).error,1)
 assert.equal(read({...sign,years:0}).error,1)
 const hired=read(sign),c=hired.contracts[0]
 assert.equal(hired.available,cash-10000000)
 assert.equal(c.ends,start+term*2)
 assert.ok(Number.isInteger(c.temper)&&c.temper>=0&&c.temper<6)
 assert.equal(read(sign).error,1)
 const renew={action:'hire',mode:'renew',job:5,years:1,deal:c.id,ends:c.ends}
 assert.equal(read(renew,14*week).error,1)
 assert.equal(read({},14*week).contracts[0].ends,c.ends)
 assert.equal(read({},2*term).contracts.length,0)
 const second=fixture().read
 const h=second({...sign,years:1}).contracts[0]
 const fire={action:'hire',mode:'release',job:5,deal:h.id,ends:h.ends}
 const result=second(fire,term/2)
 assert.equal(result.contracts.length,0)
 assert.equal(result.history.at(-1).amount,-1000000)
 assert.equal(second(fire,term/2).error,1)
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
test('Declining both prospects closes only the chosen report and frees the scout',()=>{
 const {read,db}=fixture()
 const scout={action:'scout',scout:0,region:Object.keys(countries.GB.regions)[0]}
 const id=read(scout).missions[0].id
 const decline={action:'declineYouth',id}
 assert.equal(read(decline).error,1)
 const pair=read({},week).missions[0].candidates
 assert.equal(pair.length,2)
 assert.equal(read(decline,week).missions[0].declined,1)
 assert.equal(read(decline,week).error,1)
 for(const player of pair)assert.equal(read({action:'signYouth',id:player},week).error,1)
 assert.equal(read(scout,week).missions.length,2)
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
