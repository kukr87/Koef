const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const market=require('../auction')
const now=Date.now(), end=now+72*3600000
function trim(db,owner,size){
 for(let i=size+1;i<=35;i++)db.prepare('INSERT INTO squad(owner,id,num,removed) VALUES(?,?,?,1)').run(owner,i,i)
}
function fixture(balance=100000){
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE users(name TEXT,seen INTEGER);
 INSERT INTO users VALUES('A',1),('B',1),('C',1);
 CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,listed INTEGER DEFAULT 0,removed INTEGER DEFAULT 0,PRIMARY KEY(owner,id));
 CREATE TABLE clubs(owner TEXT,appearance TEXT);`)
 for(const service of [require('../premium'),require('../coach'),market])service.setup(db)
 const act=(user,action,id,amount,time=now)=>market.act(db,user,{action,id,amount},time,balance+market.finance(db,user).net)
 const view=(owner='A')=>market.view(db,'B',owner,now)
 return {db,act,view}
}
test('No bids at 72 hours restores privacy and leaves player at seller',()=>{
 const {db,act,view}=fixture()
 assert.ok(act('A','list',7,49999).error)
 assert.deepEqual(act('A','list',7,50000),{})
 assert.equal(view().lots[0].ends,end)
 assert.ok(view().lots[0].player.skills)
 assert.ok(view().visitor.players.every(p=>!p.skills))
 const listed=view().lots[0].player
 assert.equal(view().visitor.players.find(p=>p.publicId===listed.publicId).estimatedValue,require('../public/transferValue328').estimate(listed))
 market.settle(db,end-1)
 assert.equal(view().lots.length,1)
 assert.ok(act('B','raise',1,50000,end).error)
 market.settle(db,end)
 market.setup(db)
 assert.equal(view().lots.length,0)
 assert.equal(view().visitor.players.length,35)
 assert.ok(view().visitor.players.every(p=>p.publicId&&!p.skills&&Number.isFinite(p.total)&&[p.xp,p.fitness,p.stamina].every(Number.isFinite)))
 assert.deepEqual(act('A','list',7,50000,end),{})
 db.close()
})
test('Outbids release funds, extend repeatedly and settle once, including resale',()=>{
 const {db,act,view}=fixture()
 trim(db,'B',25);trim(db,'C',25)
 act('A','list',10,50000)
 const original=view().lots[0].player
 assert.ok(act('A','raise',1,50000).error)
 assert.deepEqual(act('B','raise',1,50000),{})
 assert.equal(market.finance(db,'B').held,50000)
 assert.ok(act('A','delist',10).error)
 assert.ok(act('C','raise',1,53999).error)
 assert.ok(act('C','raise',1,100001).error)
 assert.deepEqual(act('C','raise',1,54000,end-180000),{})
 assert.equal(view().lots[0].minimum,58320)
 assert.equal(market.finance(db,'B').held,0)
 assert.deepEqual(act('B','raise',1,60000,end+1),{})
 assert.equal(view().lots[0].ends,end+360000)
 market.settle(db,end+360000)
 market.settle(db,end+360001)
 assert.equal(market.finance(db,'A').net,57000)
 assert.equal(market.finance(db,'B').net,-60000)
 assert.equal(market.finance(db,'B').held,0)
 assert.equal(market.finance(db,'C').net,0)
 assert.equal(view().visitor.players.length,34)
 assert.equal(view('B').visitor.players.length,26)
 const p=Object.values(market.recruits(db,'B'))[0]
 assert.equal(p.face,original.face)
 assert.deepEqual(p.skills,original.skills)
 require('./playedFriendly.cjs')(db,'B',p.id,end+8000000)
 assert.deepEqual(act('B','list',p.id,60000,end+8000000),{})
 assert.equal(view().lots[0].player.name,original.name)
 db.close()
})
test('Public IDs distinguish all squads, follow two transfers and ignore shirt numbers',()=>{
 const {db,act}=fixture()
 const {resolve}=require('../directory')
 const team=name=>market.view(db,name,'',now)
 const teams=['A','B','C'].map(team)
 assert.equal(new Set(teams.map(m=>m.clubId)).size,3)
 assert.equal(new Set(teams.flatMap(m=>Object.values(m.ids))).size,105)
 const id=teams[0].ids[10]
 assert.deepEqual(teams.map(m=>m.clubId),[1,2,3])
 assert.deepEqual(teams.flatMap(m=>Object.values(m.ids)),Array.from({length:105},(_,i)=>i+1))
 db.exec("INSERT INTO squad(owner,id,num) VALUES('A',10,98)")
 assert.equal(team('A').ids[10],id)
 trim(db,'B',25);trim(db,'C',25)
 let local=10,time=now
 for(const [seller,buyer] of [['A','B'],['B','C']]){
   if(local>100000000)require('./playedFriendly.cjs')(db,seller,local,time+=8000000)
   assert.deepEqual(act(seller,'list',local,50000,time),{})
   const [lot]=team(buyer).lots
   assert.equal(lot.player.publicId,id)
   assert.deepEqual(act(buyer,'raise',lot.id,50000,time),{})
   time+=market.duration
   market.settle(db,time)
   const ref=resolve(db,'player',id)
   local=ref.local
   assert.equal(ref.owner,buyer)
   assert.equal(team(buyer).ids[local],id)
   assert.equal(team(seller).ids[local],undefined)
   const visitor=market.view(db,seller,buyer,time).visitor
   assert.ok(visitor.players.some(p=>p.publicId===id&&!p.skills))
 }
 db.prepare('UPDATE squad SET removed=1 WHERE owner=? AND id=?').run('C',local)
 assert.equal(resolve(db,'player',id),undefined)
 assert.equal(resolve(db,'club',teams[1].clubId).owner,'B')
 db.close()
})
test('Old links resolve after backfill and enrollment is independent of viewing order',()=>{
 const {db}=fixture()
 const dir=require('../directory')
 db.exec("INSERT INTO playerRef VALUES(100001,'A',8,'First')")
 market.setup(db)
 dir.backfill(db,market.readTeam)
 dir.backfill(db,market.readTeam)
 assert.equal(dir.resolve(db,'legacyPlayer',100001).id,1)
 assert.equal(dir.resolve(db,'player',1).local,8)
 assert.equal(dir.resolve(db,'club',3).owner,'C')
 assert.equal(market.view(db,'C','',now).ids[1],71)
 assert.equal(db.prepare('SELECT count(*) n FROM playerRef').get().n,105)
 db.close()
})
test('A leading bid reserves the final slot at 30',()=>{
 const {db,act}=fixture()
 trim(db,'B',29)
 act('A','list',1,50000)
 act('A','list',2,50000)
 assert.deepEqual(act('B','raise',1,50000),{})
 assert.ok(act('B','raise',2,50000).error)
 market.settle(db,end)
 assert.equal(market.readTeam(db,'B',end).size,30)
 db.close()
})
test('Legacy players are archived once, protected selections stay active and restoration requires space',()=>{
 const {db}=fixture(),cap=require('../rosterLimit')
 db.exec("CREATE TABLE offices(owner);INSERT INTO offices VALUES('A');CREATE TABLE orders(owner,plan);INSERT INTO orders VALUES('A','{\"lineup\":[35]}')")
 cap.migrate(db,market.readTeam)
 cap.migrate(db,market.readTeam)
 const current=()=>market.readTeam(db,'A',now)
 assert.equal(current().size,30)
 assert.ok(current().has(35))
 const rows=db.prepare('SELECT id FROM squad WHERE removed=2').all()
 assert.equal(rows.length,5)
 assert.equal(cap.restore(db,'A',rows[0].id,current()),false)
 db.exec("INSERT INTO squad(owner,id,num,removed) VALUES('A',35,35,1)")
 assert.ok(cap.restore(db,'A',rows[0].id,current()))
 assert.equal(current().size,30)
 assert.ok(current().has(rows[0].id))
 db.close()
})
test('Sale shares follow first and previous club, combine and return to the seller',()=>{
 const {db,act}=fixture()
 for(const name of ['A','B','C'])trim(db,name,25)
 let time=now,player=10,id=0
 for(const [seller,buyer,split] of [['A','B',{A:-2500}],['B','C',{A:4000,B:-6500}],['C','A',{A:2500,B:1500,C:-6500}],['A','B',{A:-4000,C:1500}]]){
   if(player>100000000)require('./playedFriendly.cjs')(db,seller,player,time+=8000000)
   assert.deepEqual(act(seller,'list',player,50000,time),{})
   assert.deepEqual(act(buyer,'raise',++id,50000,time),{})
   time+=market.duration
   market.settle(db,time)
   assert.deepEqual(Object.fromEntries(db.prepare('SELECT owner,amount FROM transferShares WHERE lot=?').all(id).map(s=>[s.owner,s.amount])),split)
   player=100000000+id
 }
 assert.equal(['A','B','C'].reduce((s,c)=>s+market.finance(db,c).net,0),-10000)
 db.close()
})

test('Two auctions give their winner separate letters, each with its own morale outcome',()=>{
 const {db,act}=fixture(110000)
 trim(db,'B',25)
 for(const i of [1,2]){
  assert.deepEqual(act('A','list',9+i,50000),{})
  assert.deepEqual(act('B','raise',i,50000+i*2000),{})
 }
 market.settle(db,end)
 market.settle(db,end)
 db.exec("UPDATE spiritDeals SET loss=(deal=2) WHERE owner='B'")
 const morale=require('../transferSpirit')
 const clock={number:8,start:now}
 morale.update(db,'B',{spirit:5},clock,end,true)
 const inbox=owner=>{
  const social={unread:0}
  require('../transferMail').inbox(db,owner,{mailPage:true},social)
  return social
 }
 assert.equal(inbox('A').unread,0)
 const {unread,transfers}=inbox('B')
 assert.equal(unread,2)
 assert.deepEqual(transfers.map(r=>[r.price,r.loss]),[[54000,1],[52000,0]])
 assert.ok(transfers.every(r=>r.name&&r.num))
 db.exec('UPDATE transferMail SET loss=NULL')
 morale.update(db,'B',{spirit:1},clock,end,true)
 assert.ok(inbox('B').transfers.every(r=>r.loss===0))
 morale.cancel(db,'auction',1)
 assert.equal(inbox('B').unread,1)
})
test('Comparison returns up to ten distinct comparable sales, newest first at their sale prices',()=>{
 const {db}=fixture()
 require('../people').setup(db)
 const target=market.readTeam(db,'A',now).get(7)
 const compare=()=>market.similarSales(db,'A',7,now)
 assert.deepEqual(compare(),[])
 function sale(id,changes={},closed=1,player=7){
  db.prepare('INSERT INTO auctions(id,seller,player,price,ends,leader,closed) VALUES(?,?,?,?,?,?,?)').run(id,'B',player,id*10000,now-100+id,'C',closed)
  db.prepare('INSERT INTO recruits VALUES(?,?,?)').run('C',100000000+id,JSON.stringify({...target,name:'Player '+id,...changes}))
 }
 sale(1,{age:target.age+2,skills:target.skills.map(v=>v+2)})
 sale(2,{age:target.age+3})
 sale(3,{skills:target.skills.map(v=>v+3)})
 sale(4,{skills:target.skills.map((v,i)=>i?v:v+5)})
 const main=require('../public/transferValue328').primary(target)
 const other=(main+1)%7
 sale(5,{skills:target.skills.map((v,i)=>i===other?target.skills[main]+1:v)})
 sale(6,{},-1)
 sale(7,{},0)
 sale(8,{},null)
 sale(101)
 assert.deepEqual(compare().map(p=>p.fee),[10000])
 for(let i=9;i<=20;i++)sale(i)
 sale(21,{},1,100000020)
 const result=compare()
 assert.deepEqual(result.map(p=>p.fee),[21,19,18,17,16,15,14,13,12,11].map(n=>n*10000))
 assert.ok(result.every(p=>!p.skills && p.estimate>=50000))
 assert.deepEqual(market.similarSales(db,'A',98765,now),[])
 db.close()
})
test('Club sidebar renders without the removed sample sales array',()=>{
 const source=require('node:fs').readFileSync(require.resolve('../public/honours'),'utf8')
 const rows=require('node:vm').runInNewContext(source.slice(source.indexOf('function transferRows('),source.indexOf('function trophy('))+';transferRows(10)',{
  seasons:[],data:{perks:{purchases:[]},office:{account:{trades:[]}}}
 })
 assert.equal(rows,'')
})
test('Default transfer search includes zero skills, youth and veterans for both managers',()=>{
 const {db,act}=fixture()
 const source=require('node:fs').readFileSync(require.resolve('../public/office'),'utf8')
 const code=source.slice(source.indexOf('let query18='),source.indexOf('function marketAside'))
 const vm=require('node:vm')
 assert.deepEqual(act('A','list',7,50000),{})
 for(const user of ['A','B']){
  const data={user,marketplace:market.view(db,user,'',now)}
  const ctx=vm.createContext({data,skillKeys:['gk','def','mid','atk','wing','pass','set'],tr:x=>x,t:String,icon:String,coinT:'',marketPage34:0,marketCard35:item=>'lot-'+item.id,render(){},busy:true})
  const initial=vm.runInContext(code+';exchange(false)',ctx)
  assert.match(initial,/lot-1/)
  const html=vm.runInContext('filters236=true;exchange(false)',ctx)
  assert.match(html,/lot-1/)
  const inputs=[...html.matchAll(/type="range" min="(\d+)" max="(\d+)" value="(\d+)"/g)].map(m=>({value:m[3]}))
  assert.equal(inputs.length,18)
  ctx.fields=Array.from({length:9},(_,i)=>({querySelectorAll:()=>inputs.slice(i*2,i*2+2)}))
  vm.runInContext("searchMarket({preventDefault(){},target:{price:{value:''},querySelectorAll:()=>fields}})",ctx)
  const p=data.marketplace.lots[0].player
  p.skills[0]=0
  for(const age of [15,29,40,51]){
   p.age=age
   assert.equal(vm.runInContext('available18().filter(matches18).length',ctx),1)
  }
  assert.equal(vm.runInContext('query18.ranges[0][0]=1;available18().filter(matches18).length',ctx),0)
  assert.match(vm.runInContext('resetMarket363();exchange(false)',ctx),/lot-1/)
 }
 db.close()
})

test('Seller can match the 8% increase even at capacity and retain the original player',()=>{
 const {db,act,view}=fixture()
 trim(db,'B',25)
 act('A','list',7,50000)
 const uid=view().lots[0].player.publicId
 act('B','raise',1,50000)
 assert.ok(act('A','raise',1,53999).error)
 assert.deepEqual(act('A','raise',1,54000),{})
 assert.equal(market.finance(db,'B').held,0)
 assert.equal(market.finance(db,'A').held,54000)
 assert.ok(act('A','raise',1,58320).error)
 market.settle(db,end)
 assert.equal(view().visitor.players.find(p=>p.publicId===uid).publicId,uid)
 assert.equal(market.finance(db,'A').net,0)
 assert.equal(market.finance(db,'A').trades.length,0)
 db.close()
})

test('Each match since purchase grants one listing, including one minute, even if unsold',()=>{
 const {db,act}=fixture()
 trim(db,'B',25)
 act('A','list',7,50000)
 const uid=market.view(db,'A','',now).ids[7]
 act('B','raise',1,50000)
 market.settle(db,end)
 const id=100000001,t=end+8000000
 const list=at=>act('B','list',id,50000,at)
 assert.ok(list(end).error)
 require('./playedFriendly.cjs')(db,'B',id,t,90)
 assert.ok(list(t).error)
 db.exec('CREATE TABLE playerCareerGames(uid,owner,fixture,at,minutes)')
 const insert=db.prepare("INSERT INTO playerCareerGames VALUES(?,'B',?,?,?)")
 insert.run(uid,'previous',now,90)
 insert.run(uid,'bench',t,0)
 insert.run(uid,'league',t+1,1)
 assert.ok(list(t).error)
 assert.deepEqual(list(t+1),{})
 market.settle(db,t+1+market.duration)
 const later=t+2+market.duration
 assert.ok(list(later).error)
 require('./playedFriendly.cjs')(db,'B',id,later)
 assert.deepEqual(market.view(db,'B','',later).listingLimits[id],{games:2,used:1,remaining:1})
 assert.deepEqual(list(later),{})
 db.close()
})

test('Official match locks the winning bid and both squads until the whistle, including offline settlement',()=>{
 for(const offline of [false,true]){
  const {db,act}=fixture()
  trim(db,'B',25)
  for(const mod of ['community','office'])require('../'+mod).setup(db)
  const fixtures=require('../fixtures')
  db.prepare('UPDATE calendar SET kickoff=?').run(Date.UTC(2026,0,1,14))
  fixtures.setup(db)
 db.exec('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT name,5,1,1,0,4102444800000 FROM users')
  const start=Date.UTC(2026,0,3,14),deadline=start+3600000,finish=start+fixtures.duration
  db.prepare("UPDATE offices SET joined=?,country=0,region=0").run(start-3*86400000)
  act('A','list',7,50000,deadline-market.duration)
  act('B','raise',1,50000,start-1)
  if(!offline){
   market.settle(db,deadline)
   assert.equal(market.view(db,'A','',deadline).lots[0].pendingMatch,true)
   assert.ok(act('C','raise',1,54000,deadline).error)
   market.settle(db,finish-1)
   assert.equal(market.finance(db,'B').held,50000)
   assert.ok(market.readTeam(db,'A',finish-1).has(7))
   assert.ok(!market.readTeam(db,'B',finish-1).has(100000001))
  }
  market.settle(db,finish+Number(offline)*60000)
  market.settle(db,finish+60001)
  assert.equal(market.finance(db,'B').trades[0].ends,finish)
  assert.equal(market.finance(db,'B').net,-50000)
  assert.ok(market.readTeam(db,'B',finish).has(100000001))
  assert.ok(!market.readTeam(db,'A',finish).has(7))
  for(const r of db.prepare('SELECT state FROM coaching').all())assert.equal(JSON.parse(r.state).appearances['8-league14'].at,finish)
  db.close()
 }
})

test('Cup games delay transfers, a free cup slot with a friendly does not',()=>{
 for(const friendly of [true,false]){
  const {db,act}=fixture()
  trim(db,'B',25)
  for(const mod of ['community','office'])require('../'+mod).setup(db)
  const fixtures=require('../fixtures'),start=Date.UTC(2026,0,1,14),deadline=start+3600000
  db.prepare('UPDATE calendar SET kickoff=?').run(start)
  fixtures.setup(db)
 db.exec('INSERT INTO staffDeals(owner,job,level,leader,starts,ends) SELECT name,5,1,1,0,4102444800000 FROM users')
  db.prepare('UPDATE offices SET joined=?,country=0,region=0').run(start-86400000)
  for(const owner of ['A','B'])require('../coach').coach(db,owner,start-1000,{},false)
  if(friendly){
   db.exec("UPDATE coaching SET state=json_set(state,'$.eliminated.8',1)")
   db.prepare("INSERT INTO friendlies(host,guest,at,status) VALUES('A','B',?,1)").run(start)
  }
  act('A','list',7,50000,deadline-market.duration)
  act('B','raise',1,50000,start-1)
  market.settle(db,deadline)
  assert.equal(market.finance(db,'B').held,friendly?0:50000)
  market.settle(db,start+fixtures.duration)
  assert.equal(market.finance(db,'B').trades[0].ends,friendly?deadline:start+fixtures.duration)
  db.close()
 }
})
test('Premium favourites are private, limited to 30 and never reserve money',()=>{
 const {db,act}=fixture()
 for(let i=1;i<=31;i++)act('A','list',i,50000)
 const watch=(id,enabled=true,user='B',premium=true)=>require('../premium').benefits(db,user,premium,{action:'watch',id,enabled},now)
 assert.ok(watch(1,true,'B',false).error)
 assert.ok(watch(1,true,'A').error)
 for(let i=1;i<=30;i++)assert.equal(watch(i).watched.length,i)
 assert.equal(watch(30).watched.length,30)
 assert.equal(watch(31).error,4)
 assert.deepEqual(watch(2,true,'C').watched,[2])
 assert.equal(watch(2,false).watched.length,29)
 assert.equal(watch(31).watched.length,30)
 assert.equal(market.finance(db,'B').held,0)
 assert.equal(db.prepare('SELECT count(*) n FROM offers').get().n,0)
 market.settle(db,end)
 assert.equal(db.prepare('SELECT count(*) n FROM tracked').get().n,0)
 assert.ok(watch(1).error)
 db.close()
})
test('Listed and sold players retain fractional training for each skill',()=>{
 const {db,act,view}=fixture()
 trim(db,'B',25)
 db.prepare('INSERT INTO coaching VALUES(?,?)').run('A',JSON.stringify({progress:{'10-1':75,'10-4':10},targets:{'10-1':100,'10-4':50}}))
 act('A','list',10,50000)
 const expected=[0,.75,0,0,.2,0,0]
 assert.deepEqual(view().lots[0].player.trainingShare,expected)
 assert.equal(view().visitor.players[0].trainingShare,undefined)
 act('B','raise',1,50000)
 market.settle(db,end)
 assert.deepEqual(market.readTeam(db,'B',end,true).get(100000001).trainingShare,expected)
 db.close()
})

test('Scout names match the destination and persist through signing and auction',()=>{
 const {db,act,view}=fixture()
 const office=require('../office')
 office.setup(db)
 trim(db,'B',25)
 const read=(request={},time=now)=>office.office(db,'A',request,time)
 const country='JP',region=Object.keys(require('../public/countries')[country].regions)[0]
 const start=now-office.week
 const personId=read({},start).scoutOptions[0][1].id
 read({action:'scout',mode:'weekly',scout:0,country,region,candidate:1,personId},start)
 const report=read().missions.find(m=>m.candidates)
 const pools=require('../people').pools.get(country)
 assert.deepEqual(read().missions.find(m=>m.candidates).names,report.names)
 for(const name of report.names)name.split(' ').forEach((part,i)=>assert.ok(pools[i].includes(part)))
 const id=report.candidates[1],name=report.names[1]
 assert.equal(read({action:'signYouth',id}).error,undefined)
 assert.equal(market.recruits(db,'A')[id].name,name)
 assert.deepEqual(act('A','list',id,50000),{})
 assert.equal(view().lots[0].player.name,name)
 assert.deepEqual(act('B','raise',1,50000),{})
 market.settle(db,end)
 assert.equal(market.recruits(db,'B')[100000001].name,name)
 db.close()
})
