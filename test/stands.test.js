const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {homeColor}=require('../fixtures')
const {scheduledFraction}=require('../public/engine')
const {cheerDuration51}=require('../public/stands')
test('Fan sections follow the home shirt even when an away kit is worn',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE identity(owner,kit,premiumUntil);INSERT INTO identity VALUES('club','#fc2473',150)")
 assert.equal(homeColor(db,'club',100),'#fc2473')
 assert.equal(homeColor(db,'club',150),'#135fee')
 assert.equal(homeColor(db,'other',100),'#135fee')
 db.close()
})
test('Flags follow each side’s clock and flares only celebrate the first three valid goals per team',()=>{
 const vm=require('node:vm')
 const ctx={module:{},MatchEngine:{scheduledFraction},fullTime47:g=>g.last,time32:(g,m)=>300000*m/g.last,revealDelay45:()=>4500}
 vm.runInNewContext(require('node:fs').readFileSync(require.resolve('../public/stands'),'utf8'),ctx)
 for(const end of [90,91,94]){
  const events=[1,0,1,0,1,0,0,1,1].map((side,i)=>({side,minute:10*(i+1),goal:true,type:'shot',offside:i===0}))
  const game={started:1234,last:end,events}
  for(const match of [game,{...game,end}]){
   const cues=Array.from(ctx.module.exports.cheerTimes51(match))
   const at=m=>1234+(match.end?scheduledFraction(m,end)*7200000:300000*m/end)
   const flags=side=>cues.filter(c=>c.side===side).map(c=>c.at)
   assert.deepEqual(flags(0),[20,40,60,80].map(at))
   assert.deepEqual(flags(1),[at(30),at(60),Math.min(at(90),at(end)-cheerDuration51)])
   const flares=cues.filter(c=>c.sector!=null)
   assert.deepEqual(flares.map(c=>c.sector),[0,3,1,3,2,3])
   assert.deepEqual(flares.map(c=>c.at),[20,30,40,50,60,80].map(m=>at(m)+(match.end?0:4500)))
  }
 }
})
