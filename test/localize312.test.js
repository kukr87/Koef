const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const medals132=require('../public/achievements')
const scripts=['medalText312','career'].map(x=>fs.readFileSync(__dirname+'/../public/'+x+'.js','utf8')).join('\n')
test('All achievement tiers, tooltips and search use the chosen language',()=>{
 for(let lang=0;lang<6;lang++){
  const ctx=vm.createContext({window:{addEventListener(){}},lang,medals132,esc:String,money:String})
  vm.runInContext(scripts+'\ngallery132={group:"",filter:"all",info:{metrics:{}},query:"",page:0}',ctx)
  let count=0
  for(let page=0;page<63;page++){
   const html=vm.runInContext('gallery132.page='+page+';badges132()',ctx)
   assert.doesNotMatch(html,/undefined|NaN/)
   if(lang)assert.doesNotMatch(html,/[а-яё]/i)
   count+=(html.match(/class="badge132 /g)||[]).length
  }
  assert.equal(count,1500)
  const search=vm.runInContext('gallery132.query=medalText312(lang).title(medals132.catalog[0]);badges132()',ctx)
  assert.match(search,/class="badge132 /)
 }
})
