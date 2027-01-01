const {randomFor,academySquad48,faceBase,noseVariant363}=require('./public/progression')
const countries=require('./public/countries')
const pools=new Map(require('fs').readFileSync(__dirname+'/nationalNames.txt','utf8').trim().split(/\r?\n/).map(line=>[line.slice(0,2),line.slice(3).split('|').map(s=>s.split(' '))]))
// Fictional game probabilities, independent draws per portrait.
const rates={}
for(const [rate,codes] of [
 [1,'RU BY UA KZ UZ LT EE LV MD AM GE AZ PL CZ SK RS HR SI FI IS NO DK SE JP KR CN VN TH'],
 [5,'DE AT CH HU RO BG IE BA ME MK AL GR CY TR IL IR IQ SA JO QA AE'],
 [15,'GB ES IT PT NL BE LU AU NZ CA AR UY CL BO PE PY MX GT HN SV CR ID'],
 [35,'BR CO EC VE PA IN'],[50,'US'],[70,'FR'],[90,'JM TT']
])for(const code of codes.split(' '))rates[code]=rate
function chance(code){return countries[code].continent===3?90:(rates[code]??15)}
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS clubPeople(owner TEXT PRIMARY KEY,title TEXT COLLATE NOCASE UNIQUE,staff TEXT);
 CREATE TABLE IF NOT EXISTS managerViolations(id INTEGER PRIMARY KEY,owner TEXT,stamp INTEGER,reason TEXT);
 CREATE INDEX IF NOT EXISTS violationOwner ON managerViolations(owner,stamp)`)
}
function create(db,owner,seed,code,title,newTeam=true){
 const rand=randomFor(seed^0x1ac731f),pick=a=>a[rand(a.length)]
 const [first,last]=pools.get(code)
 const used=new Set(),faces=new Set()
 const exists=db.prepare('SELECT 1 FROM starterIdentity WHERE face=?')
 const known=db.prepare('SELECT 1 FROM starterIdentity WHERE name=?')
 const bases=new Set(),noses=new Set()
 function person(age){
  let name,face
  for(let i=0;;i++){
   name=pick(first)+(i>=32?' '+pick(first):'')+' '+pick(last)
   if(!used.has(name)&&(i>=64||!known.get(name)))break
  }
  used.add(name)
  const skin=pick(rand(100)<chance(code)?[1,2,4]:[0,3,5])
  // Match portrait()'s first draw so the tone travels with the face on transfers.
  // Roll once per player, independently of retries for a distinct base.
  const bald=age!=null&&rand(100)===0
  let retries=0
  for(;;){
   face=1000000000+rand(1000000000)
   if(randomFor(face*7331)(7)!==skin||faces.has(face)||exists.get(face))continue
   if(age!=null){
    const base=faceBase(face),style=base%50
    if((style>=46)!==bald)continue
    // Use every combination once before allowing a repeat.
    const nose=noseVariant363(face)
    if(noses.has(nose))continue
    if(++retries<100&&bases.has(base))continue
    if(!bald&&retries<48&&(age<=20?style>=20:style>=40))continue
    bases.add(base)
    noses.add(nose)
    if(noses.size===15)noses.clear()
   }
   break
  }
  faces.add(face)
  return {id:face,name,look:[skin,rand(6),rand(7),rand(4),rand(3),1,rand(4),rand(3),rand(2),rand(3),rand(5)]}
 }
 const staff=Array.from({length:9},()=>person())
 db.prepare('INSERT INTO clubPeople VALUES(?,?,?)').run(owner,title,JSON.stringify(staff))
 db.prepare('INSERT INTO clubs(owner,appearance) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET appearance=coalesce(appearance,excluded.appearance)').run(owner,JSON.stringify(person().look))
 if(!newTeam)return
 const team=academySquad48(seed)
 // Split the two half-slots across clubs, then shuffle independently of positions.
 const ageRand=randomFor(seed^0x43915)
 const young=7+ageRand(2)
 const ages=[[young,15,5],[5,20,5],[15-young,25,5],[5,30,11]]
  .flatMap(([count,min,width])=>Array.from({length:count},()=>min+ageRand(width)))
 const insert=db.prepare('INSERT INTO starterIdentity VALUES(?,?,?,?)')
 for(const key of Object.keys(team)){
  if(+key>25){delete team[key];continue}
  team[key].age=ages.splice(ageRand(ages.length),1)[0]
  const {name,id}=person(team[key].age)
  Object.assign(team[key],{name,face:id})
  insert.run(owner,+key,name,id)
 }
 db.prepare('INSERT INTO starterProfiles VALUES(?,?)').run(owner,JSON.stringify(team))
 // The legacy roster assumes 35 implicit slots unless explicitly inactive.
 const skip=db.prepare('INSERT INTO squad(owner,id,num,removed) VALUES(?,?,?,1)')
 for(let i=26;i<=35;i++)skip.run(owner,i,i)
 // Use the academy generator but offer three distinct playable roles.
 const roles=new Set(),candidates=[]
 for(let k=0;candidates.length<3;k++){
  const p=require('./public/progression').basePlayer(2000000+(seed%500000)*3+k)
  if(roles.has(p.role))continue
  roles.add(p.role)
  const {name,id:face}=person(p.age)
  candidates.push({...p,name,face,xp:0,specialty:require('./public/progression').specialtyFor(face,p.role)})
 }
 return candidates
}
function account(db,owner){
 const {title,staff}=db.prepare('SELECT title,staff FROM clubPeople WHERE owner=?').get(owner)||{}
 return {title,staff:staff&&JSON.parse(staff),violations:db.prepare('SELECT stamp,reason FROM managerViolations WHERE owner=? ORDER BY stamp DESC,id DESC').all(owner)}
}
module.exports={setup,create,account,chance,pools}
