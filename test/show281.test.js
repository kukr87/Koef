const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {valid}=require('../decor')
const ctx={gameNow293:Date.now,customElements:{define(){}},HTMLElement:class{},teams:['A','B'],data:{club:{title:'AC'}},time32:()=>0}
for(const file of ['arenaCamera','show281'])vm.runInNewContext(fs.readFileSync(require.resolve('../public/'+file+'.js'),'utf8'),ctx)
test('Optional tifo and roof settings remain compatible with old saves',()=>{
 const base={seats:0,lights:0,evening:0,lawn:1,statues:0,gate:0,banner:''}
 assert.ok(valid(base))
 assert.ok(valid({...base,tifo:8,canopy:2}))
 for(const opt of [{salute:-1},{salute:4},{salute:0.2},{tifo:-1},{tifo:9},{tifo:1.5},{canopy:3},{canopy:'1'},{other:1}])assert.ok(!valid({...base,...opt}))
 for(const k of [0,1,2]){
  const points=ctx.canopy281(k,64,14,88,17)
  assert.equal(points[0][0],64)
  assert.equal(points.at(-1)[0],88)
  assert.ok(points.every(([x])=>x>=64&&x<=88))
 }
})
test('Shootout decides cup celebrations, no demo or semifinal celebrations',()=>{
 const game={sides:[{name:'A'},{name:'B'}],events:[{type:'end',score:[1,1],shootout:{score:[3,4]}}]}
 assert.equal(ctx.title281(game),'')
 assert.equal(ctx.title281({...game,key:'cup-8-2-0'}),'')
 assert.equal(ctx.title281({...game,key:'cup-8-1-0'}),'B')
})
test('Winning league at first mathematically secure round',()=>{
 const rounds=Array.from({length:30},()=>[{home:0,away:1,a:2,b:0}])
 assert.equal(ctx.leagueWinner281(rounds,15),-1)
 assert.equal(ctx.leagueWinner281(rounds,16),0)
})
test('Live and friendly broadcasts keep substitution lists without a board overlay',()=>{
 for(const file of ['broadcast','season34']){
  const source=fs.readFileSync(require.resolve('../public/'+file),'utf8')
  assert.doesNotMatch(source,/board281\(/)
  assert.match(source,/substitutions75\(/)
 }
})
