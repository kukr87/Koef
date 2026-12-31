const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {homeColor}=require('../fixtures')
const {scheduledFraction}=require('../public/engine')
test('Fan sections follow the home shirt even when an away kit is worn',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE identity(owner,kit,premiumUntil);INSERT INTO identity VALUES('club','#fc2473',150)")
 assert.equal(homeColor(db,'club',100),'#fc2473')
 assert.equal(homeColor(db,'club',150),'#135fee')
 assert.equal(homeColor(db,'other',100),'#135fee')
 db.close()
})
test('Flags follow each side’s clock and flares celebrate every valid goal',()=>{
 const vm=require('node:vm')
 const ctx={GoalReplay:require("../public/goalReplay"),module:{},MatchEngine:{scheduledFraction},fullTime47:g=>g.last,time32:(g,m)=>300000*m/g.last,revealDelay45:()=>4500}
 vm.runInNewContext(require('node:fs').readFileSync(require.resolve('../public/stands'),'utf8'),ctx)
 for(const end of [90,91,94]){
  const events=[1,0,1,0,1,0,0,1,1].map((side,i)=>({side,minute:10*(i+1),goal:true,type:'shot',offside:i===0}))
  const game={started:1234,last:end,events}
  for(const match of [game,{...game,end}]){
   const cues=Array.from(ctx.module.exports.cheerTimes51(match))
   const at=m=>1234+(match.end?scheduledFraction(m,end)*7200000:300000*m/end)
   const flags=side=>cues.filter(c=>c.side===side).map(c=>c.at)
   assert.deepEqual(flags(0),[20,40,60,80].map(at))
   assert.deepEqual(flags(1),[at(30),at(60),at(85)])
   const {activeCheers51,reaction51,stadiumMix69}=ctx.module.exports
   const ovations=cues.filter(c=>c.kind==='ovation')
   assert.deepEqual(ovations.map(c=>c.at),flags(1))
   assert.equal(stadiumMix69(cues,at(90)).some(s=>s.kind==='ovation'),false)
   for(const cue of ovations){
    assert.equal(stadiumMix69(cues,cue.at).filter(s=>s.kind==='ovation').length,1)
    assert.equal(activeCheers51([cue],cue.at+3999).length,1)
    assert.equal(stadiumMix69([cue],cue.at+4000).length,0)
   }
   const mix=t=>stadiumMix69(cues,t)
   assert.ok(mix(at(10)+4000)[0].volume>mix(at(10)+500)[0].volume)
   assert.equal(mix(at(10)+4500)[0].kind,'miss')
   assert.equal(mix(at(20)+4500)[0].kind,'goal')
   assert.equal(mix(at(10)+7499)[0].kind,'miss')
   assert.equal(mix(at(10)+7500).length,0)
   assert.equal(mix(at(20)+11499)[0].kind,'goal')
   assert.equal(mix(at(20)+11500).length,0)
   for(const duration of [2000,4500,6000,7500]){
    const [sound]=stadiumMix69([{kind:'build',at:0,duration}],duration-100)
    assert.equal(sound.position+100*sound.rate,6000)
   }
   const flares=cues.filter(c=>c.sector!=null)
   for(const goal of flares){
    const active=activeCheers51(cues,goal.at+500)
    assert.equal(reaction51(active,goal.team),goal)
    assert.equal(reaction51(active,1-goal.team),null)
   }
   assert.deepEqual(flares.map(c=>c.sector),[0,3,1,3,2,0,3,3])
   assert.deepEqual(flares.map(c=>c.at),[20,30,40,50,60,70,80,90].map(m=>at(m)+8500))
  }
 }
})
test('Away supporters use the visiting shirt colour only while the kit is active',()=>{
 const {awayColor}=require('../fixtures')
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE identity(owner,kit,premiumUntil); CREATE TABLE uniforms(owner,colors);
 INSERT INTO identity VALUES('a','#123456',150),('b','#123456',150);
 INSERT INTO uniforms VALUES('a','{"colors":["#123456","#111111","#22aaff","#ffffff"]}'),('b','["#123456","#111111","#cc11ff","#ffffff"]')`)
 assert.equal(awayColor(db,'a',100),'#22aaff')
 assert.equal(awayColor(db,'b',100),'#cc11ff')
 assert.equal(awayColor(db,'a',150),'#f6f9ff')
 db.close()
})
test('Stand colours follow the actual home and visiting shirts in either listing order',()=>{
 const ctx={module:{},dictionary:{},teams:['Alpha','Beta'],esc:encodeURIComponent,
  data:{club:{premium:true,colors:['#dc1525','#111111','#ff6622','#ffffff']},office:{country:'GB',sponsor:{division:1}}},
  Sponsors315:require('../public/sponsors315'),fullTime47:()=>93,time32:(_,m)=>m*3000}
 for(const file of ['entrance','stands'])require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../public/'+file),'utf8'),ctx)
 const colors=sides=>JSON.parse(decodeURIComponent(ctx.stands51({started:0,events:[]},sides).match(/data-clubs="([^"]+)"/)[1])).map(c=>c.color)
 const a={name:'Alpha',homeColor:'#112233'},b={name:'Beta',homeColor:'#118844',awayColor:'#ededed'}
 assert.deepEqual(colors([a,{...b,awayKit:true}]),['#dc1525','#ededed'])
 assert.deepEqual(colors([{...a,awayKit:true},b]),['#118844','#ff6622'])
})
test('Home fabric appears exactly twice for five seconds',()=>{
 const ctx={module:{},fullTime47:()=>94,time32:(_,m)=>m*60000}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../public/stands'),'utf8'),ctx)
 const cues=ctx.cheerTimes51({started:100,events:[]},true,'Victory')
 const visible=t=>ctx.activeCheers51(cues,t).some(e=>e.banner==='Victory')
 assert.equal(cues.filter(e=>e.banner).length,2)
 for(const m of [15,55]){
  const t=100+m*60000
  assert.ok(!visible(t-1)&&visible(t)&&visible(t+4999)&&!visible(t+5000))
 }
 assert.ok(!visible(35*60000+100))
})
