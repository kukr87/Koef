const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const ctx={kitColor:()=>'#123456',cloth281:()=>({toDataURL:()=>''}),money:n=>String(n),data:{club:{premium:true}},esc:s=>s}
vm.runInNewContext(fs.readFileSync(require.resolve('../public/decor.js'),'utf8'),ctx)
test('Expansion markers follow completed capacity including intermediate increments',()=>{
 for(const [capacity,pct] of [[10000,0],[17500,10],[25000,20],[50000,40],[75000,60],[100000,80],[150000,100]]){
  const html=ctx.expansion186(capacity)
  assert.ok(html.includes('aria-valuenow="'+capacity+'"'))
  assert.ok(html.includes('--filled:'+pct+'%'))
 }
})
test('Arena settings keep all choices and separate preview and save actions',()=>{
 const html=ctx.decorPanel183({decor:{seats:1,lawn:2}})
 assert.doesNotMatch(html,/<details|<summary/)
 assert.equal(html.match(/<select /g).length,7)
 assert.doesNotMatch(html,/name="tifo"/)
 assert.match(html,/name="banner"/)
 assert.ok(html.includes('Двойной гребень'))
 assert.ok(html.includes('selected>Кольца'))
 assert.ok(html.includes('tryArena183'))
 assert.ok(html.includes('stadiumStyle'))
 ctx.data.club.premium=false
 assert.equal(ctx.decorPanel183({}),'')
})
