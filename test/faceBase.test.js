const test=require('node:test')
const assert=require('node:assert/strict')
const {faceBase}=require('../public/progression')
test('200 accessible face assets, approximately one percent with receding hair',()=>{
 const seen=new Set()
 let bald=0
 for(let id=1e9;id<1e9+100000;id++){
  const index=faceBase(id)
  assert.equal(index,faceBase(id))
  seen.add(index)
  if(index%50>=46)bald++
 }
 assert.equal(seen.size,200)
 assert.ok(bald>850&&bald<1150)
 for(const index of seen){
  const bytes=require('fs').readFileSync(__dirname+'/../public/faces/'+index+'.webp')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
 }
})
