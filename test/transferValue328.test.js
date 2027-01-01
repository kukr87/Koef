const test=require('node:test')
const assert=require('node:assert/strict')
const {estimate,primary}=require('../public/transferValue328')
const value=(skills,age=20)=>estimate({age,skills})
test('Four independent full values retain level 25 prices',()=>{
 const prices=[208012500,41602500,41602500,70724250]
 prices.forEach((price,i)=>assert.equal(value(Array(7).fill(0).with(i,25)),price))
 assert.equal(value([25,25,25,25,0,0,0]),prices.reduce((a,b)=>a+b))
 assert.equal(value(Array(7).fill(0)),50000)
})
test('Additional skills stay secondary even above all primary levels',()=>{
 const skills=[0,5,0,0,10,10,10]
 assert.equal(primary({skills}),1)
 assert.equal(value(skills),Math.round(202500+1400000*(.85*1.3+.85/1.8+.75*.5)))
 assert.equal(value(skills,15),Math.round(40000+1.25*(162500+1400000*(.85*1.3+.85/1.8+.75*.5))))
})
test('Defence overtakes attack without discounting attack',()=>{
 for(const age of [15,20,35]){
  const attack=value([0,0,0,10,0,0,0],age)
  for(const n of [9,10,11])assert.ok(Math.abs(value([0,n,0,10,0,0,0],age)-attack-value([0,n,0,0,0,0,0],age))<=1)
 }
})
