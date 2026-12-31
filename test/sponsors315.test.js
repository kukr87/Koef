const test=require('node:test')
const assert=require('node:assert/strict')
const sponsors=require('../public/sponsors315')
const {contract}=require('../office')
test('Eight tiers have ten separate sponsor marks each',()=>{
 const names=sponsors.tiers.flat()
 assert.equal(sponsors.tiers.length,8)
 assert.equal(new Set(names).size,80)
 assert.equal(new Set(names.map(n=>sponsors.mark(n).match(/ d="([^"]+)"/)[1])).size,80)
 sponsors.tiers.forEach((row,i)=>{
  assert.equal(row.length,10)
  const profile={country:'GB',division:i+1,place:3,cup:1,owner:'City'}
  const first=contract(profile)
  assert.ok(row.includes(first.brand))
  assert.equal(contract({...profile,place:2}).brand,first.brand)
  assert.equal(contract({...profile,owner:'United'}).weekly,first.weekly)
 })
})
