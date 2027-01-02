const test=require('node:test')
const assert=require('node:assert/strict')
const {finish,restore,status}=require('../suspensions')
const select=require('../selection')
const {DatabaseSync}=require('node:sqlite')
const yellow={type:'card',side:0,id:1,yellow:true}
const red={type:'card',side:0,id:2,dismissed:true}
test('Cautions accumulate separately. A ban blocks the next game and bench in its competition only',()=>{
 const s={}
 for(let n=1;n<=3;n++){
  finish(s,'league',[yellow,{...yellow,side:1},{...yellow,type:'coachCard'}])
  assert.equal(status(s,1)[0].count,n)
 }
 finish(s,'cup',[yellow,red])
 finish(s,'league',[yellow])
 assert.deepEqual(s.bans,{league:[1],cup:[2]})
 assert.equal(status(s,1)[0].reason,'four')
 const ids=Array.from({length:19},(_,i)=>i+1)
 const order={formation:'4-4-2',lineup:ids.slice(0,11),bench:ids.slice(11,17)}
 for(const type of ['league','cup','friendly']){
  const plan=select(ids,id=>({id,role:1}),s,type,order,10)
  const pool=[...plan.lineup,...plan.bench]
  assert.equal(pool.includes(1),type!=='league')
  assert.equal(pool.includes(2),type!=='cup')
 }
 finish(s,'cup',[])
 assert.deepEqual(s.bans,{league:[1],cup:[]})
 finish(s,'league',[])
 assert.deepEqual(status(s,1),[{type:'cup',count:1,reason:null}])
 finish(s,'league',[yellow,{...yellow,dismissed:true,second:true}])
 assert.equal(status(s,1)[0].reason,'second')
 assert.deepEqual(s.bans.league,[1])
})
test('Older official reports are counted once, in match order',()=>{
 const db=new DatabaseSync(':memory:')
 require('../reports').setup(db)
 const s={appearances:{}}
 for(const i of [4,1,3,2]){
  const key='8-league'+i
  s.appearances[key]={at:i}
  db.prepare('insert into finalReports values (?,?)').run(JSON.stringify(['a',key]),JSON.stringify({view:{log:[yellow]}}))
 }
 restore(db,'a',s)
 assert.deepEqual(s.bans.league,[1])
 finish(s,'league',[])
 restore(db,'a',s)
 assert.deepEqual(s.bans.league,[])
 db.close()
})
