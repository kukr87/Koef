const test=require('node:test')
const assert=require('node:assert/strict')
const {groups,presets,valid,art}=require('../public/crests')
test('Every crest template and component is valid and has an independent SVG clip',()=>{
 const ids=new Set()
 for(const preset of presets)for(const [key,list] of Object.entries(groups))for(const i of list.keys()){
   const design={...preset,[key]:i}
   assert.ok(valid(design))
   const svg=art(design)
   assert.doesNotMatch(svg,/undefined|NaN/)
   const id=svg.match(/clipPath id="([^"]+)"/)[1]
   assert.ok(!ids.has(id))
   ids.add(id)
 }
})
test('Only known crest options, hex colours and one letter or digit can be saved',()=>{
 for(const patch of [{icon:-1},{shape:9},{pattern:1.5},{letter:'<script>'},{rim:'url(#x)'},{top:'1'},{extra:0}]){
   assert.equal(valid({...presets[0],...patch}),false)
 }
 assert.ok(valid({...presets[4],letter:'Я'}))
})
