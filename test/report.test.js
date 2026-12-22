const test=require('node:test')
const assert=require('node:assert/strict')
const {matchCounts}=require('../public/report')
test('Match reports count directions once and assign saves to the defending team',()=>{
 const log=[
  {type:'kick'},
  {type:'shot',side:0,lane:2,variant:0,goal:false},
  {type:'shot',side:1,lane:0,variant:0,goal:true},
  {type:'shot',side:1,lane:1,creative:true,variant:3,goal:false},
  {type:'injury',side:0},
  {type:'shot',side:0,lane:1,counter:true,variant:1,goal:false},
  {type:'sub',side:0}
 ]
 const [home,away]=matchCounts(log)
 assert.deepEqual(home,{scored:[0,0,0,0,0],yellow:0,red:0,goals:0,injuries:1,saves:0,shots:2,lanes:[0,1,1,0]})
 assert.deepEqual(away,{scored:[1,0,0,0,0],yellow:0,red:0,goals:1,injuries:0,saves:1,shots:2,lanes:[1,0,0,1]})
 for(const side of [home,away])assert.equal(side.shots,side.lanes.reduce((a,b)=>a+b))
})
test('Goals are grouped by chance type and a second warning counts towards both cards',()=>{
 const [home,away]=matchCounts([
   {type:'card',side:0,yellow:true},
   {type:'card',side:0,yellow:true,dismissed:true},
   {type:'card',side:1,dismissed:true},
   {type:'shot',side:1,lane:1,goal:true},
   {type:'shot',side:1,lane:1,goal:false},
   {type:'shot',side:1,setPiece:0,goal:true},
   {type:'shot',side:1,creative:true,goal:true}
 ])
 assert.deepEqual([home.yellow,home.red,away.yellow,away.red],[2,1,0,1])
 assert.deepEqual(away.lanes,[0,2,0,1,1])
 assert.deepEqual(away.scored,[0,1,0,1,1])
})
