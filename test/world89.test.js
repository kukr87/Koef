const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const world=require('../world')
const pyramid=require('../pyramid')
const {teams}=require('../public/competition')
function database(){
 const db=new DatabaseSync(':memory:')
 pyramid.setup(db)
 require('../matchDirectory').setup(db)
 world.setup(db)
 db.exec(`CREATE TABLE users(name); CREATE TABLE offices(owner,country,guest);
 CREATE TABLE clubControl(owner,bot);
 INSERT INTO offices VALUES('a','RU',0),('b','RU',0),('c','RU',1);
 INSERT INTO users SELECT owner FROM offices;
 INSERT INTO clubControl VALUES('b',1);
 INSERT INTO clubCity SELECT owner,country,524901 FROM offices;
 INSERT INTO leagueSeats VALUES('a','RU',2,8);`)
 return db
}
test('City IDs belong to the selected country and totals exclude guests and bot managers appropriately',()=>{
 const db=database()
 assert.equal(world.cityExists('RU',524901),true)
 assert.equal(world.cityExists('GB',524901),false)
 const s=world.summary(db,'a')
 assert.equal(s.registered,2)
 assert.equal(s.cities[0].n,1)
 assert.equal(s.city,524901)
 db.close()
})
test('Only completed national finals count and historical title owners survive season rollover',()=>{
 const db=database(), cal={number:8,rounds:[{at:999999999}]}
 db.exec("INSERT INTO matchRef(fixture,kind,season,stage,kickoff,home,away,result,manager) VALUES('final','cup',8,1,100,'Other','Northbridge','1 : 2','a')")
 world.snapshot(db,cal,7200099)
 assert.equal(world.summary(db,'a').titles.length,0)
 world.snapshot(db,cal,7200100)
 world.leagueTitle(db,'RU',8,2,db.prepare('SELECT * FROM leagueSeats').all())
 db.exec('UPDATE leagueSeats SET season=9,slot=5')
 const titles=world.summary(db,'a').titles
 assert.equal(titles.length,2)
 assert.ok(titles.every(t=>t.manager==='a'&&t.team===teams[2]&&t.season===8))
 db.close()
})
test('Every registration region has a stable ID and a readable name',()=>{
 const regions=require('../public/regions292')
 for(const [code,country] of Object.entries(require('../public/countries'))){
  const rows=regions(country.regions)
  assert.ok(rows.length)
  assert.equal(new Set(rows.map(r=>r[3])).size,rows.length,code)
  for(const [id,en,,ru,,,,iso] of rows){
   assert.ok(en&&ru)
   assert.doesNotMatch(ru,/\d|\[/)
   assert.equal(world.cityExists(code,id),true)
   assert.equal(world.regionOf(code,id),iso)
  }
 }
})
test('All playable countries have sorted, readable region options, national flags and stable location IDs',async()=>{
 const fs=require('node:fs'),vm=require('node:vm')
 const countries=require('../public/countries')
 const ctx=vm.createContext({countries,regionRows292:require('../public/regions292'),cityLists89:new Map(),window:{addEventListener(){}}})
 vm.runInContext(fs.readFileSync(require.resolve('../public/career'),'utf8'),ctx)
 const get=async code=>(await ctx.cities132(code)).map(r=>r[1])
 for(const code of Object.keys(countries)){
  assert.ok(fs.existsSync(__dirname+'/../public/flags/'+code+'.svg'))
  const rows=await ctx.cities132(code)
   for(const r of rows)assert.doesNotMatch(r[1],/регион|r[eé]gi[oóã][no]|область|oblast/iu)
  assert.equal(new Set(rows.map(r=>r[1].toLowerCase().replace(/[^a-z]/g,""))).size,rows.length,code)
  assert.ok(rows.length,code)
  for(const [i,r] of rows.entries()){
   assert.ok(r[0]<0&&world.regionOf(code,r[0])===r[7])
   assert.match(r[1],/[A-Za-z]/)
   assert.doesNotMatch(r[1],/\d|[а-яё]/i)
   if(i)assert.ok(rows[i-1][1].localeCompare(r[1],'en',{sensitivity:'base'})<=0)
  }
 }
 for(let language=0;language<6;language++){
  ctx.lang=language;ctx.cityLists89.clear()
  const by=await get('BY')
  assert.equal(by.length,6)
  assert.equal(by.join(','),'Brest,Gomel,Grodno,Minsk,Mogilev,Vitebsk')
  for(const code of Object.keys(countries)){
   const rows=await ctx.cities132(code)
   for(const r of rows)assert.doesNotMatch(r[1],/регион|r[eé]gi[oóã][no]|область|oblast/iu)
   assert.ok(rows.length&&rows.every(r=>r[0]<0&&r[1]&&countries[code].regions[r[7]]),code)
  }
 }
 ctx.lang=1
 for(const label of ['Belgorod','Donetsk','Luhansk','Simferopol','Sevastopol']){
  assert.ok((await get('RU')).includes(label))
  assert.ok(!(await get('UA')).includes(label))
 }
})
