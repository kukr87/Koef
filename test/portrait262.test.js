const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const ctx={noseVariant363:require('../public/progression').noseVariant363,randomFor:require('../public/progression').randomFor,kitColor:()=>'#123456',data:{club:{}},stripes46:()=>'',shieldArt:()=>'',sponsorMark:()=>'',kitInk:()=>''}
vm.runInNewContext(require('node:fs').readFileSync(require.resolve('../public/portraits.js'),'utf8'),ctx)
test('Mohawks are stable and close to 3 percent',()=>{
 let n=0
 for(let i=1000000000;i<1000100000;i++)if(ctx.mohawk262(i))n++
 assert.ok(n>2900&&n<3100)
})
test('15 year old players can have either or both facial hair types',()=>{
 const variants=new Set()
 const draw=(id,age)=>ctx.portrait(id,1,true,null,'list',null,{age})
 for(let i=1000000000;i<1000000300;i++){
  const svg=draw(i,15)
  assert.equal(svg,draw(i,21))
  variants.add(2*svg.includes('M-43 83L-30')+svg.includes('M-22 115Q'))
 }
 assert.equal(variants.size,4)
})
