const {test}=require('node:test')
const assert=require('node:assert/strict')
const {teamStars107,cupEvents107}=require('../public/competition')
test('End ratings include starters who left, their replacements and dismissed players exactly once',()=>{
 const sides=[{lineup:[4,2,3],dismissed:[2]}]
 const stats=[{stars:[2.13,0,4.98],departed:[{id:1,stars:3.72},{id:2,stars:1.99}]}]
 assert.deepEqual(teamStars107({sides,stats}),[12.8])
})
test('Cup saves follow the goalkeeper on the field and exclude misses and offsides',()=>{
 const sides=[{lineup:[1,2],players:{1:{name:'A'},3:{name:'B'}}},{lineup:[5,6],players:{6:{name:'C'}}}]
 const shot={type:'shot',id:6,side:1,variant:0}
 assert.deepEqual(cupEvents107(sides,[shot,{...shot,variant:1},{...shot,offside:true},{type:'injury',i:0,side:0,id:3,out:1},shot,{...shot,goal:true}]),
 [[0,1,'save','A'],[0,3,'save','B'],[1,6,'goal','C']])
})
