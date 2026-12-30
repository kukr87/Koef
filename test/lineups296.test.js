const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const engine=require('../public/engine')
const community=require('../community')
const plan={lineup:[1,2,3,4,5,6,7,8,9,10,11],bench:[12,13,14,15,16,17],formation:'4-4-2',tactic:3,effort:2,captain:2,taker:3,moves:Array(11).fill(0),subs:[0,1,2].map(i=>({out:2+i,in:12+i,minute:60+i,when:0}))}
test('Named lineups are private, retain orders and never submit a match accidentally',()=>{
 const db=new DatabaseSync(':memory:')
 community.setup(db)
 db.exec('CREATE TABLE squad(owner,id,removed)')
 const request=(owner,action,extra={})=>community.community(db,owner,false,false,{...plan,action,title:'First',...extra},Date.now())
 assert.deepEqual(request('A','savePreset').presets,[{title:'First',plan}])
 assert.deepEqual(request('B','removePreset').presets,[])
 assert.equal(request('A','savePreset',{tactic:1}).presets.length,1)
 assert.equal(request('A','savePreset',{subs:[...plan.subs,{out:5,in:15,minute:65,when:0}]}).error,1)
 assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,0)
 assert.deepEqual(request('A','removePreset').presets,[])
 db.close()
})
test('An injury replacement and planned changes share a three-player allowance for each side',()=>{
 const teams=[engine.rival(1),engine.rival(2)]
 for(const t of teams){
  t.bot=false
  t.subs=[0,1,2].map(i=>({out:t.lineup[i+1],in:t.bench[i],minute:86+i,when:0}))
  assert.ok(engine.valid(t))
 }
 let injury=false
 for(let seed=1;seed<=120&&!injury;seed++){
  const events=engine.simulate(teams,seed)
  for(const side of [0,1]){
   const changes=events.filter(e=>e.side===side&&['sub','injury'].includes(e.type))
   assert.ok(changes.length<=3)
   if(changes.some(e=>e.type==='injury')&&changes.length===3)injury=true
  }
 }
 assert.ok(injury)
})
