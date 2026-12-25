const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const starters=require('../starters')
const {recruits}=require('../auction')
const {academySquad48}=require('../public/progression')
test('Starter identities persist, with independent names and faces across clubs and unchanged skill profiles',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE academyStarts(owner,seed); CREATE TABLE recruits(owner,id,profile); CREATE TABLE playerRef(owner,local,name)')
 starters.setup(db)
 const all=[]
 for(const [i,owner] of ['Igor','Sasha','Vital','New'].entries()){
  db.prepare('INSERT INTO academyStarts VALUES(?,?)').run(owner,i+1)
  if(i===3)starters.assign(db,owner,i+1)
  else starters.refresh(db)
  const team=recruits(db,owner),base=academySquad48(i+1)
  starters.refresh(db)
  assert.deepEqual(recruits(db,owner),team)
  for(const p of Object.values(team)){
   assert.deepEqual({...p,name:base[p.id].name,face:base[p.id].face},base[p.id])
   all.push(p)
  }
 }
 assert.equal(new Set(all.map(p=>p.name)).size,144)
 assert.equal(new Set(all.map(p=>p.face)).size,144)
 db.close()
})
