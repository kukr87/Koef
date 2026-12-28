const test=require('node:test')
const assert=require('node:assert/strict')
const {catalog,points}=require('../public/achievements')
const {record,setup,awards,matchMetrics}=require('../achievements')
const {DatabaseSync}=require('node:sqlite')
test('Career medals have 1500 unique targets with growing rewards',()=>{
 const keys=new Set(),best={}
 for(const g of catalog){
  g.steps.forEach((target,i)=>{
   keys.add(g.key+':'+target)
   if(i)assert.ok(target>g.steps[i-1]&&points(g,i)>points(g,i-1))
  })
  best[g.key]=g.steps.at(-1)
 }
 assert.equal(keys.size,1500)
 assert.equal(awards(best).count,1500)
 assert.equal(awards({}).total,0)
 assert.deepEqual(awards({best1:13},false).metrics,{best1:12})
})
test('Official games count once, including late goals by young substitutes, without mixing competitions',()=>{
 const db=new DatabaseSync(':memory:')
 setup(db)
 const game={score:[2,1],formation:'4-4-2',attendance:3000,stars:{12:7.1},noOrders:false}
 const shot={side:0,type:'shot',goal:true,id:12,lane:0,line:3}
 const log=[{side:1,type:'shot',score:[0,1]},{type:'sub',side:0,minute:36,id:12},{...shot,minute:40},{...shot,minute:88}]
 const players={12:{age:19}}
 for(const key of ['8-league1','8-league1','8-cup64','test'])record(db,'One',key,game,{log,sides:[{players}]})
 assert.equal(db.prepare('SELECT count(*) n FROM careerGames').get().n,2)
 const v=matchMetrics('league',game,log,players)
 for(const k of ['come','wins','brace','late','half','home'])assert.equal(v['league.'+k],1)
 assert.equal(v['league.young'],2)
 assert.equal(v['league.sub'],2)
 assert.equal(v['cup.games'],undefined)
 assert.equal(v['win4-4-2'],1)
 db.close()
})
