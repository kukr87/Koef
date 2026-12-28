const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const registry=require('../matchDirectory')
const directory=require('../directory')
const {calendar,week}=require('../fixtures')

test('public match links keep the pairing and result across refreshes, club calendars and replies',()=>{
 const db=new DatabaseSync(':memory:')
 registry.setup(db)
 const now=Date.now()
 const schedule=calendar(now+7*week,now)
 schedule.games=[{id:6,host:'Alice',guest:'Bob',status:1,at:now}]
 const list=(name,scores={})=>registry.catalog(db,name,schedule,scores,['Alice','Bob'],now)
 const first=list('Alice')
 const key='league-8-1-0'
 const bob=list('Bob')
 assert.notEqual(first[key],bob[key])
 assert.equal(first['friendly-'+now],bob['friendly-'+now])
 assert.equal(first['premium-0-0'],bob['premium-0-0'])
 assert.ok(first['cup-8-128'])
 assert.equal(new Set(Object.entries(first).filter(([k])=>/^league-8-/.test(k)).map(([,id])=>id)).size,240)
 registry.setup(db)
 const second=list('Alice',{league1:[4,2]})
 assert.equal(first[key],second[key])
 const ref=directory.resolve(db,'match',first[key])
 assert.equal(ref.result,'4 : 2')
 assert.equal(ref.name,'Northbridge — Millbrook')
 assert.equal(directory.resolve(db,'match',-1),undefined)
 assert.equal(directory.resolve(db,'match',999999),undefined)
 db.exec('CREATE TABLE clubRef(id INTEGER PRIMARY KEY,owner); CREATE TABLE offices(owner,country,division); CREATE TABLE identity(owner,shield,letter)')
 const social={discussion:[{author:'Alice',msg:'[match:'+ref.id+'] [match:999999]'}]}
 directory.decorate(db,social)
 assert.equal(social.links['match:'+ref.id].name,ref.name)
 assert.equal(social.links['match:999999'],null)
 db.close()
})

test('final report keeps the original events and ratings without sharing player skills',()=>{
 const db=new DatabaseSync(':memory:')
 const reports=require('../reports')
 const engine=require('../public/engine')
 const crew=require('../public/officials').assignment('GB',1,8,1)
 registry.setup(db)
 reports.setup(db)
 const sides=[engine.rival(0),engine.rival(1)]
 const events=engine.simulate(sides,777,crew)
 const view=engine.atMinute(sides,events,events.at(-1).minute)
 const schedule=calendar(Date.now()+7*week,Date.now())
 schedule.games=[{id:17,status:1,at:12345,host:'A',guest:'B',score:view.score}]
 const ids=registry.catalog(db,'A',schedule,{league1:view.score},[],Date.now())
 for(const [key,id] of [[JSON.stringify(['A','8-league1']),ids['league-8-1-0']],['friendly:17',ids['friendly-12345']]]){
  reports.save(db,key,crew,view)
  const saved=reports.read(db,id)
  assert.deepEqual(saved.view.stats,view.stats)
  assert.deepEqual(saved.view.score,view.score)
  assert.deepEqual(saved.view.log,JSON.parse(JSON.stringify(events)))
  for(const side of saved.view.sides)for(const player of Object.values(side.players))assert.ok(!('skills' in player))
 }
 assert.equal(reports.read(db,ids['league-8-1-1']),undefined)
 db.close()
})

test('League IDs remain unique and resolve to the same group across all countries',()=>{
 const refs=require('../public/leagueRef'),seen=new Set()
 for(const code of Object.keys(require('../public/countries')))for(let group=0;group<255;group++){
  const id=refs.id(code,group)
  assert.ok(!seen.has(id))
  seen.add(id)
  assert.deepEqual(directory.resolve(null,'league',id),{code,group,id})
 }
 for(const id of [0,100000,refs.id('GB',255),999999])assert.equal(refs.resolve(id),undefined)
 const links={}
 directory.addLinks(null,[{msg:'[league:140207] [league:999999]'}],links)
 assert.deepEqual(links['league:140207'],{id:140207,code:'GB',group:14})
 assert.equal(links['league:999999'],null)
})
