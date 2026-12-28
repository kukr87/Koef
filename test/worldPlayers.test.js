const {test}=require('node:test')
const assert=require('node:assert/strict')
const {rankPlayers}=require('../world')
test('world lists use latest official stars and independent top five totals',()=>{
 const team=Array.from({length:7},(_,id)=>({id,name:String(id),total:100+id}))
 const lists=rankPlayers([{team,ids:new Map(team.map(p=>[p.id,p.id+10])),appearances:{
  '1-cup2':{at:2,stars:{1:2,2:3,3:4,4:5,5:6,6:1}},
  '1-league1':{at:1,stars:{1:9}},
  '1-friendly3':{at:3,stars:{0:10}}
 }}])
 assert.deepEqual(lists.stars.map(p=>p.value),[6,5,4,3,2])
 assert.deepEqual(lists.rating.map(p=>p.value),[106,105,104,103,102])
})
