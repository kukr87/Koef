const {DatabaseSync}=require('node:sqlite'),{randomBytes,scryptSync,timingSafeEqual}=require('crypto'),fs=require('fs')
const giftMailbox=require("./gifts")
const {DB,DATA_DIR}=process.env
if(!DB&&DATA_DIR)fs.mkdirSync(DATA_DIR,{recursive:true})
const db=new DatabaseSync(DB||require('node:path').join(DATA_DIR||'.','game.sqlite'))
const gameClock=require('./gameClock')
gameClock.setup(db)
db.exec(`CREATE TABLE IF NOT EXISTS referrals(owner TEXT,days INTEGER,PRIMARY KEY(owner,days));
CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY COLLATE NOCASE,hash TEXT,ref TEXT,seen INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS identity(owner TEXT PRIMARY KEY,shield INTEGER DEFAULT 1,letter INTEGER DEFAULT 0,kit TEXT,premiumUntil INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS crests(owner TEXT PRIMARY KEY,design TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS clubs(owner TEXT PRIMARY KEY,stadium TEXT,fans TEXT,appearance TEXT);
CREATE TABLE IF NOT EXISTS squad(owner TEXT,id INTEGER,num INTEGER,listed INTEGER DEFAULT 0,removed INTEGER DEFAULT 0,PRIMARY KEY(owner,id));
CREATE TABLE IF NOT EXISTS gifts(id INTEGER PRIMARY KEY,owner TEXT,period TEXT,created INTEGER,opened INTEGER DEFAULT 0,claimed INTEGER DEFAULT 0,UNIQUE(owner,period));
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,name TEXT);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,author TEXT,target TEXT,msg TEXT,time INTEGER);
CREATE TABLE IF NOT EXISTS friends(owner TEXT,name TEXT,PRIMARY KEY(owner,name));`)
db.exec('CREATE TABLE IF NOT EXISTS arenaDecor(owner TEXT PRIMARY KEY, config TEXT NOT NULL)')
function readDecor(owner,now){
 return JSON.parse(get('SELECT config FROM arenaDecor JOIN identity USING(owner) WHERE owner=? AND premiumUntil>?',owner,now)?.config||'null')
}
const get=(sql,...p)=>db.prepare(sql).get(...p),run=(sql,...p)=>db.prepare(sql).run(...p),all=(sql,...p)=>db.prepare(sql).all(...p)
const crest83=require('./public/crests')
function design83(owner){
 return JSON.parse(get('SELECT design FROM crests WHERE owner=?',owner)?.design||'null')
}
function uniform46(owner){
 const saved=JSON.parse(get('SELECT colors FROM uniforms WHERE owner=?',owner)?.colors||'null')
 return Array.isArray(saved)?{colors:saved,patterns:[0,0]}:saved||{colors:null,patterns:[0,0]}
}
const premiumTools=require('./premium')
premiumTools.setup(db)
const communityTools=require('./community')
communityTools.setup(db)
const fixtures=require("./fixtures")
fixtures.setup(db)
const coaching=require('./coach')
coaching.setup(db)
const offices=require('./office')
offices.setup(db)
premiumTools.grantGuestPremium(db)
require('./managerBonus')(db)
const pyramid=require('./pyramid');pyramid.setup(db)
// Keep existing league posts with the author's division when splitting the chat.
db.exec(`UPDATE posts SET target=(SELECT '#league:'||country||':'||(slot>>4) FROM leagueSeats WHERE owner=author)
 WHERE target='#league' AND EXISTS(SELECT 1 FROM leagueSeats WHERE owner=author)`)
const directory=require('./directory')
const matchDay=require('./matchDay');matchDay.setup(db)
const matchDirectory=require('./matchDirectory')
matchDirectory.setup(db)
const life=require('./clubLife');life.setup(db)
const hall=require('./hall');hall.setup(db)
const world89=require('./world')
world89.setup(db)
const network=require('./social')
network.setup(db)
const auction=require('./auction')
auction.setup(db)
const nationality=require('./nationality');nationality.setup(db)
function validTitle(title,owner){
 return typeof title==='string'&&/^[A-Za-z0-9 .'-]{2,28}$/.test(title)&&/[A-Za-z]/.test(title)&&!get('SELECT 1 FROM clubPeople WHERE title=? AND owner<>?',title,owner)
}
const people=require('./people')
people.setup(db)
require('./nominations').setup(db)
giftMailbox.setup(db)
require('./paper').setup(db)
const clubRename=require('./clubRename')
clubRename.setup(db)
const admin=require('./admin')
admin.setup(db)
admin.renew(db,gameClock.now())
setInterval(()=>{try{require('./contracts').remind386(db,gameClock.now())}catch(e){console.error(e)}},60000).unref()
setInterval(()=>admin.renew(db,gameClock.now()),3600000).unref()
const staffSessions=new Map(),failures=new Map()
setInterval(()=>{for(const map of [staffSessions,failures])for(const [k,v] of map)if(v.until<Date.now())map.delete(k)},60000).unref()
for(const r of all('SELECT a.owner,a.seed,o.country FROM academyStarts a JOIN offices o USING(owner) LEFT JOIN clubPeople p USING(owner) WHERE p.owner IS NULL')){
 people.create(db,r.owner,r.seed,r.country,null,false)
}
require('./starters').refresh(db)
const rosterLimit=require('./rosterLimit')
rosterLimit.migrate(db,auction.readTeam)
directory.backfill(db,auction.readTeam)
const tournaments=require('./tournaments')
const champions=require('./champions')
champions.setup(db)
setInterval(()=>{try{champions.tick(db,gameClock.now())}catch(e){console.error(e)}},10000).unref()
tournaments.setup(db)
tournaments.tick(db,gameClock.now())
setInterval(()=>{try{tournaments.tick(db,gameClock.now())}catch(err){console.error(err)}},1000).unref()
const budget=require('./budget')
setInterval(()=>{try{budget.settle(db,gameClock.now())}catch(e){console.error(e)}},1000).unref()
const token=()=>randomBytes(24).toString('hex')
require('http').createServer(async(req,res)=>{
try{
const path=req.url.split('?')[0]
if(path.startsWith('/translation/'))return await require('./translation')(path,res)
if(/^\/faces\/(?:0|[1-9]\d?|1\d\d)\.webp$/.test(path)&&fs.existsSync('public'+path)){
 res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'public,max-age=2592000'})
 return fs.createReadStream('public'+path).pipe(res)
}
if(/^\/flags\/[A-Z]{2}\.svg$/.test(path)&&fs.existsSync('public'+path)){
 res.setHeader('Content-Type','image/svg+xml')
 res.setHeader('Cache-Control','public,max-age=86400')
 return fs.createReadStream('public'+path).pipe(res)
}
if(path==='/stadium-sounds.json'){
 const sounds={}
 for(const kind of ['ovation','build','miss','goal']){
  const name=kind==='build'?'attack':kind
  const file=[name+'.mp3',name+'.wav','crowd-'+kind+'.mp3'].find(f=>fs.existsSync('public/'+f))
  if(file)sounds[kind]='/'+file
 }
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 return res.end(JSON.stringify(sounds))
}
if(path!='/api'){
const file=path=='/'?'/index.html':path
if(file==='/admin.html'){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Referrer-Policy','no-referrer')
}
if(!/^\/[\w-]+\.(html|js|css|webp|woff2|txt|mp3|wav)$/.test(file)||!fs.existsSync('public'+file)){res.writeHead(404).end();return}
res.setHeader('Content-Type',({'js':'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg',wav:'audio/wav',txt:'text/plain'})[file.split('.')[1]])
return fs.createReadStream('public'+file).pipe(res)
}
if(req.headers['content-type']!='application/json')return res.writeHead(403).end()
let raw=''
req.setEncoding('utf8')
for await(const chunk of req){raw+=chunk;if(raw.length>4000)throw Error()}
let {action,name='',password='',target='',msg='',ref=''}=JSON.parse(raw)
const sid=req.headers.cookie?.match(/(?:^|; )sid=(\w+)/)?.[1]||''
let user=get('SELECT name FROM sessions WHERE id=?',sid)?.name
const send=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))}
const find=n=>get('SELECT name,hash FROM users WHERE name=?',n)
if(typeof action!=='string'||typeof name!=='string'||typeof password!=='string'||typeof target!=='string')return send({error:1})
if(action==='desk'){
 budget.settle(db,gameClock.now())
 res.setHeader('Cache-Control','no-store')
 const q=JSON.parse(raw)
 let key=req.headers['x-staff-session']
 if(q.op==='exit'){staffSessions.delete(key);return send({login:true})}
 if(q.op==='login'){
  const account=find(name),limit=failures.get(name.toLowerCase())
  if(limit?.until>Date.now()&&limit.count>=6)return send({login:true,message:'Повторите вход через минуту'})
  if(!account||admin.role(db,account.name)!=='owner'||!timingSafeEqual(account.hash,scryptSync(password,account.name,32))){
   if(account)failures.set(name.toLowerCase(),{count:(limit?.until>Date.now()?limit.count:0)+1,until:Date.now()+60000})
   return send({login:true,message:'Проверьте данные и права доступа'})
  }
  failures.delete(name.toLowerCase())
  key=token()
  staffSessions.set(key,{name:account.name,until:Date.now()+1800000,role:admin.role(db,account.name)})
  q.op='view'
 }
 const session=staffSessions.get(key)
 if(!session||session.role!=='owner'||session.until<Date.now()||session.role!==admin.role(db,session.name)||admin.restriction(db,session.name,'desk','')){
  staffSessions.delete(key)
  return send({login:true,message:'Нет доступа или сеанс завершён'})
 }
 if(q.op==='ping')return send({ok:true,...db.prepare('SELECT count(*) pending,coalesce(max(id),0) latest,coalesce(max(CASE WHEN againstModerator=1 THEN id END),0) latestModerator FROM complaints139 WHERE closedAt IS NULL').get()})
 try{return send({...admin.handle(db,session.name,q,validTitle),key})}
 catch(e){if(!e.expected)console.error(e.message);return send({message:e.expected?e.message:'Операция не выполнена. Обновите данные.'})}
}
if(action=='logout'){
 run('DELETE FROM sessions WHERE id=?',sid)
 if(user){
  run('UPDATE users SET seen=0 WHERE name=?',user)
  run('UPDATE identity SET premiumUntil=0 WHERE owner=? AND owner IN (SELECT owner FROM offices WHERE guest=1 AND joined+?=premiumUntil)',user,premiumTools.sessionSeconds*1000)
 }
 return send({})
}
const clockState=gameClock.state()
if(clockState.paused)return send({paused292:true,at:clockState.now})
if(action!=='login'){
 const gate=admin.restriction(db,user,action,target)
 if(gate)return send(gate)
 if(action==='register'&&admin.maintenance(db))return send({error:1})
}
if(action=='guest'&&!user||action=='register'||action=='login'){
if(action=='guest'){
name=find('AlexPro')?'Alex'+token().slice(0,6):'AlexPro'
password=token()
}
if(!/^[\p{L}\d_]{3,16}$/u.test(name)||password.length<8)return send({error:1})
if(action==='register'&&!/^[a-zA-Z0-9_]{3,16}$/.test(name))return send({denied:'Ник менеджера — от 3 до 16 символов латиницей, цифры и _'})
const old=find(name)
if(action=='login'){
if(!old||!timingSafeEqual(old.hash,scryptSync(password,old.name,32)))return send({error:1})
name=old.name
const gate=admin.restriction(db,name,action,target)
if(gate)return send(gate)
}else{
if(old)return send({error:1})
const place=JSON.parse(raw)
const title=action==='register'&&typeof place.clubTitle==='string'?place.clubTitle.trim().replace(/\s+/g,' '):null
if(title!==null&&!validTitle(title,name))return send({error:1})
const located=action==='register'&&(place.country!=null||place.city!=null)
if(located&&!require('./world').cityExists(place.country,place.city))return send({error:1})
db.exec('BEGIN IMMEDIATE')
try{
 run('INSERT INTO users(name,hash,ref) VALUES(?,?,?)',name,scryptSync(password,name,32),find(ref)?.name||null)
 const starterSeed=randomBytes(4).readUInt32LE()
 run('INSERT INTO academyStarts VALUES(?,?)',name,starterSeed)
 const candidates=people.create(db,name,starterSeed,located?place.country:'GB',title)
 if(action==='register')giftMailbox.issue(db,name,candidates,gameClock.now())
 if(located){
  run('INSERT INTO offices(owner,country,region,guest,joined) VALUES(?,?,?,0,?)',name,place.country,require('./world').regionOf(place.country,place.city),gameClock.now())
  run('INSERT INTO clubCity(owner,country,city) VALUES(?,?,?)',name,place.country,place.city)
 }
 directory.enroll(db,name,auction.readTeam(db,name,gameClock.now()))
 db.exec('COMMIT')
}catch(e){db.exec('ROLLBACK');throw e}
}
run('INSERT OR IGNORE INTO offices(owner,country,guest,joined) VALUES(?,?,?,?)',name,'GB',Number(action==='guest'),gameClock.now())
const id=token()
run('INSERT INTO sessions VALUES(?,?)',id,name)
if(action==='guest')premiumTools.grantGuestPremium(db,name)
res.setHeader('Set-Cookie','sid='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+premiumTools.sessionSeconds)
user=name
}
if(!user)return send({})
const now=gameClock.now(),request=JSON.parse(raw)
if(action==='readTraining')return send({ok:Number.isSafeInteger(request.letter)&&!!run('UPDATE trainingMail SET opened=1 WHERE owner=? AND id=? AND stamp<=?',user,request.letter,now).changes})
if(action==='readTransfer')return send({ok:Number.isSafeInteger(request.letter)&&!!run('UPDATE transferMail SET opened=1 WHERE owner=? AND id=?',user,request.letter).changes})
if(action==='permanentGameBan'){
 try{return send(admin.permanentGameBan(db,user,request.manager,request.reason))}
 catch(e){if(!e.expected)throw e;return send({denied:e.message})}
}
if(action==='reviewComplaint'){
 try{return send(admin.review(db,user,request))}
 catch(e){if(!e.expected)throw e;return send({denied:e.message})}
}
if(action==='complain')return send(admin.complain(db,user,request,now))
budget.settle(db,now)
if(action==='publicCareer')return send({items:require('./playerCareer').details(db,request.uid,request.tab,now)})
if(action==='demoRef')return send({id:matchDirectory.demo(db,user,request.started,now)})
if(action==='venue235'&&typeof request.owner==='string')return send(matchDay.venueInfo(db,request.owner,now)||{})
if(['matchReport','interview235'].includes(action)&&Number.isSafeInteger(request.id)){
 const link=matchDirectory.resolve(db,request.id)
 if(action==='interview235'&&(typeof request.message!=='string'||admin.restriction(db,user,'publish','')))return send({error:1})
 const preview=matchDay.preview(db,link,user,now,action==='interview235'?request.message:undefined)
 if(action==='interview235')return send(preview?{preview}:{error:1})
 return send({link,preview,history:preview?life.history(db,link,now):[],report:require('./reports').read(db,request.id)})
}
if(action==='reference')return send({link:directory.resolve(db,request.kind,request.id)||null})
if(action==='profileCity'){
 const code=get('SELECT country FROM offices WHERE owner=?',user)?.country
 if(!require('./world').cityExists(code,request.city))return send({error:1})
 run('INSERT OR REPLACE INTO clubCity VALUES(?,?,?)',user,code,request.city)
 run('UPDATE offices SET region=? WHERE owner=?',require('./world').regionOf(code,request.city),user)
}
const identity=()=>get('SELECT shield,letter,kit,premiumUntil FROM identity WHERE owner=?',user)
const refs=get('SELECT count(*) n FROM users JOIN offices ON owner=name WHERE ref=? AND guest=0',user).n
if(action==='redeem'){
 const days=Number(request.days)
 if(![14,30].includes(days)||refs<(days===14?10:20)||get('SELECT 1 FROM referrals WHERE owner=? AND days=?',user,days))return send({error:1})
 db.exec('BEGIN IMMEDIATE')
 try{
   run('INSERT INTO referrals VALUES(?,?)',user,days)
   run('INSERT INTO identity(owner,premiumUntil) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET premiumUntil=max(premiumUntil,?)+?',user,now+days*86400000,now,days*86400000)
   db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
if(['buy','bid'].includes(action))return send({error:1})
const keepingPlayer=action==='raise'&&Number.isSafeInteger(request.id)&&get('SELECT 1 FROM auctions WHERE id=? AND seller=? AND closed IS NULL',request.id,user)
if(!keepingPlayer&&['signYouth','raise','restore128'].includes(action)&&auction.readTeam(db,user,now).size+get('SELECT count(*) n FROM auctions WHERE leader=? AND seller<>leader AND closed IS NULL',user).n>=rosterLimit.limit)return send({error:11})
const premium=(identity()?.premiumUntil||0)>gameClock.now()
if(action==='committee'&&!premium){res.statusCode=403;return send({error:1})}
const bot=premiumTools.control(db,user,premium)
if(bot&&['watch','boost','train','list','raise','delist','release','number','kit','crest','club','academyPick','academyDecline','joinCup','createCup'].includes(action))return send({error:1})
if(action==='hall359'||action==='retire375'){
 if(!premium||bot){res.statusCode=403;return send({error:1})}
 if(action==='hall359')return send(request.add===undefined?hall.read(db,user,now):{error:1})
 if(request.confirmed!==true)return send({error:1})
}
if(action==='stadiumStyle'){
 if(!premium||bot||!require('./decor').valid(request.decor))return send({error:1})
 const denied=admin.restriction(db,user,'publish','')
 if(denied)return send(denied)
 run('INSERT OR REPLACE INTO arenaDecor VALUES(?,?)',user,JSON.stringify({...request.decor,banner:request.decor.banner.trim()}))
}
const mailbox=giftMailbox.mailbox(db,user,action,request)
if(mailbox.error)return send(mailbox)
const incoming=auction.recruits(db,user)
if(action==='restore128'&&(bot||!Number.isSafeInteger(request.id)||!rosterLimit.restore(db,user,request.id,auction.readTeam(db,user,now))))return send({error:1})
if(action==='train')return send({error:1})
if(action==='createCup')return send({error:1})
tournaments.tick(db,now)
fixtures.settle(db,now)
const coach=coaching.coach(db,user,now,request,bot,offices.staffLevels(db,user,now),incoming)
if(coach.error)return send(coach)
const schedule=fixtures.manage(db,user,request,now,bot)
if(schedule.error)return send(schedule)
if(action==='crest'){
  const {shield,letter,design}=request
  if(design!==undefined&&!crest83.valid(design))return send({error:1})
  if(shield===letter||![shield,letter].every(i=>Number.isInteger(i)&&i>=0&&i<6))return send({error:1})
  if(design)run('INSERT OR REPLACE INTO crests VALUES(?,?)',user,JSON.stringify(design))
  else run('DELETE FROM crests WHERE owner=?',user)
  run('INSERT INTO identity(owner,shield,letter) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET shield=excluded.shield,letter=excluded.letter',user,shield,letter)
}
if(action==='kit'){
  const {colors,patterns=uniform46(user).patterns}=request
  if(!premium||!Array.isArray(patterns)||patterns.length!==2||!patterns.every(n=>Number.isInteger(n)&&n>=0&&n<=3))return send({error:1})
  if(!Array.isArray(colors)||colors.length!==4||!colors.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))return send({error:1})
  const color=colors[0]
  run('INSERT OR REPLACE INTO uniforms VALUES(?,?)',user,JSON.stringify({colors,patterns}))
  run('UPDATE identity SET kit=? WHERE owner=?',color,user)
}
if(action==='club'&&request.field==='title'){
 const title=typeof request.value==='string'?request.value.trim().replace(/\s+/g,' '):null
 if(!clubRename.change(db,user,title,now,validTitle))return send({denied:'Имя клуба можно менять один раз в межсезонье. Выберите новое свободное название на латинице.'})
}else if(action==='club'){
  const {field,value}=JSON.parse(raw)
  if(!['stadium','fans','appearance'].includes(field))return send({error:1})
  const limits=[7,6,15,4,3,3,4,3,2,6,5]
  // 11–13 fields in older clients. Face controls remain free, headwear is Premium.
  if(value?.length===16||value?.length===17)limits.push(premium?10:1,premium?6:1,3,5,3)
  else if(premium&&value?.length>=12){
   limits.push(10)
   if(value.length===13)limits.push(6)
  }
  if(value?.length===17)limits.push(3)
  const valid=field==='appearance'
    ? Array.isArray(value)&&value.length===limits.length&&value.every((v,i)=>Number.isInteger(v)&&v>=0&&v<limits[i])
    : typeof value==='string'&&value.trim().length>0&&value.length<=36
  if(!valid)return send({error:1})
  const stored=field==='appearance'?JSON.stringify(value):value.trim()
  run(`INSERT INTO clubs(owner,${field}) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET ${field}=excluded.${field}`,user,stored)
}
const club=get('SELECT stadium,fans,appearance FROM clubs WHERE owner=?',user)||{}
if(club.appearance){
  club.appearance=JSON.parse(club.appearance)
  club.appearance[5]=1
  if(!premium&&club.appearance.length>11)club.appearance[11]=club.appearance[12]=0
}
Object.assign(club,people.account(db,user))
const style=identity()
club.design=design83(user)
club.shield=style?.shield??1
club.letter=style?.letter??0
club.premium=premium
club.bot=bot
club.rename=clubRename.status(db,user,now,schedule)
club.staffRole=admin.role(db,user)
if(club.staffRole!=='user')club.reports=admin.queue(db,user,request.reportPage===true?20:0,Number.isSafeInteger(request.reportIndex)&&request.reportIndex>=0?request.reportIndex:0,request.reportCategory==='moderators'?'moderators':'managers')
club.moderators=admin.officials(db)
Object.assign(club,premium?uniform46(user):{colors:null,patterns:[0,0]})
club.kit=premium?style.kit:null

const squad=()=>all('SELECT id,num,listed,removed FROM squad WHERE owner=?',user)
if(['release','number'].includes(action)){
  const {id,num}=JSON.parse(raw)
  if(!Number.isInteger(id)||id<1||(id>35&&!incoming[id]&&!get("SELECT chosen FROM scouting WHERE owner=? AND chosen=?",user,id)&&!get("SELECT id FROM purchases WHERE owner=? AND id=?",user,id-1000000)&&!mailbox.gifts.some(g=>g.claimed&&g.id+35===id)))return send({error:1})
  run('INSERT OR IGNORE INTO squad(owner,id,num) VALUES(?,?,?)',user,id,id)
  const current=squad()
  if(current.find(p=>p.id===id).removed||action==='release'&&current.find(p=>p.id===id).listed)return send({error:1})
  if(action==='number'){
    if(!Number.isInteger(num)||num<1||num>99)return send({error:1})
    const occupied=current.some(p=>!p.removed&&p.num===num&&p.id!==id)
    if(occupied||(num<=35&&!current.some(p=>p.id===num)))return send({error:2})
    run('UPDATE squad SET num=? WHERE owner=? AND id=?',num,user,id)
  }
  if(action==='release')run('UPDATE squad SET removed=1,listed=0 WHERE owner=? AND id=?',user,id)
}
run('UPDATE users SET seen=? WHERE name=?',now,user)
const leagueSeats=pyramid.arrange(db,schedule.number)
let office=offices.office(db,user,request,now,bot,auction.finance(db,user))
if(['list','delist','raise'].includes(action)){
 const result=auction.act(db,user,request,now,office.available)
 if(result.error)return send(result)
 office=offices.office(db,user,{},now,bot,auction.finance(db,user))
}
if(office.error)return send(office)
office.staffOptions=Array.from({length:6},(_,job)=>{
 const contract=office.contracts.find(c=>c.job===job)
 const index=job===5?0:job+4
 if(contract?.person){
  contract.person=require('./staffNames').normalize(JSON.parse(contract.person),office.country)
  if(club.staff)club.staff[index]=contract.person
 }
 return contract?null:require('./contracts').vacancy(db,user,job,office.country,club.staff?.[index])
})
const head109=office.contracts.find(c=>c.job===5)
Object.assign(coach,{level:head109?.level||1,leadership:head109?.leader||1,temper:head109?.temper??null})
office.decor=readDecor(user,now)
office.seats=leagueSeats
champions.ensure(db,schedule,now)
if(request.champions295){
 office.champions=champions.read(db,schedule.number,now)
 schedule.orderable=fixtures.orderWindow(db,user,now,schedule)
}
const clubStyles=new Map(all(`SELECT l.owner,p.title,stad.stadium,o.region,c.id clubId,i.shield,i.letter,e.design,
 EXISTS(SELECT 1 FROM clubCity u JOIN clubCity v USING(country,city) WHERE u.owner=? AND v.owner=l.owner AND u.city!='') derby235,
 CASE WHEN i.premiumUntil>? AND a.config IS NOT NULL THEN json_extract(a.config,'$.banner') END banner,
 CASE WHEN i.premiumUntil>? THEN json_extract(a.config,'$.salute') END salute
 FROM leagueSeats l LEFT JOIN clubPeople p USING(owner) LEFT JOIN offices o USING(owner) LEFT JOIN clubRef c USING(owner)
 LEFT JOIN identity i USING(owner) LEFT JOIN crests e USING(owner) LEFT JOIN arenaDecor a USING(owner) LEFT JOIN clubs stad USING(owner)`,user,now,now)
 .map(({owner,design,...style})=>[owner,{...style,design:design?JSON.parse(design):null}]))
office.seats=office.seats.map(s=>({...s,...clubStyles.get(s.owner)}))
pyramid.cupFlags(db,office.seats,now)
for(const seat of office.seats)delete seat.region
const seat=pyramid.seat(db,user)
pyramid.attach(db,seat,schedule,now)
schedule.rankings=require('./reports').rankings(db,user,schedule,seat,now)
schedule.streams=pyramid.streams(db,seat,schedule,now)
if(seat)office.sponsor.division=pyramid.tier(seat.slot)
office.incoming=incoming
office.world=pyramid.worldStats(db,schedule,now)
office.leagueArchive=all('SELECT season,standings FROM leagueArchive WHERE owner=? ORDER BY season DESC',user).map(r=>({season:r.season,table:JSON.parse(r.standings)}))
if(request.viewOwner&&typeof request.viewOwner==='string'){
 const v=find(request.viewOwner)?.name
 if(v){
   const o=offices.office(db,v,{},now,false,auction.finance(db,v))
   const c=get('SELECT stadium,fans FROM clubs WHERE owner=?',v)||{}
   const look=get('SELECT shield,letter,kit FROM identity WHERE owner=?',v)||{}
   const state=JSON.parse(get('SELECT state FROM coaching WHERE owner=?',v)?.state||'{}')
   const kickoff=get('SELECT kickoff FROM calendar WHERE season=8').kickoff
   const calendar=fixtures.calendar(kickoff,now,fixtures.zoneOf(db,v))
   const friendlyDates=schedule.dates.filter(at=>fixtures.freeSlot(db,v,at,kickoff,true))
   const scores={}
   for(const g of [...calendar.rounds,...calendar.tuesdays.filter(g=>g.cup)]){
    const key=g.round?'league'+g.round:'cup'+g.cup
    const score=state.appearances?.[calendar.number+'-'+key]?.score
    if(score&&g.at+fixtures.duration<=now){
     scores[key]=score
     const pens=state.appearances[calendar.number+'-'+key].penalties
     if(pens)scores['pens'+key]=pens
    }
   }
   const games=all('SELECT id,host,guest,at,result FROM friendlies WHERE status=1 AND (host=? OR guest=?) AND at>=? AND at<?',v,v,calendar.start,calendar.breakEnd)
   calendar.games=games.map(({host,guest,at,result})=>({at,host:clubStyles.get(host)?.title||host,guest:clubStyles.get(guest)?.title||guest,score:at+fixtures.duration<=now?JSON.parse(result||'[]')[0]?.score:null}))
   calendar.matchIds={}
   for(const m of all("SELECT fixture,id FROM matchRef WHERE manager=? AND season=? AND kind IN ('league','cup')",v,calendar.number)){
    calendar.matchIds[JSON.parse(m.fixture)[1]]=m.id
   }
   for(const g of games)calendar.matchIds['friendly-'+g.at]=get('SELECT id FROM matchRef WHERE fixture=?','friendly:'+g.id)?.id
   const seat=pyramid.seat(db,v)
   pyramid.attach(db,seat,calendar,now)
   const archive=all('SELECT season,standings FROM leagueArchive WHERE owner=? ORDER BY season DESC',v).map(r=>{
    const table=JSON.parse(r.standings)
    return {season:r.season,tier:table[0].tier,place:table.findIndex(c=>c.id===0)+1}
   })
   const title=clubStyles.get(v)?.title||get('SELECT title FROM clubPeople WHERE owner=?',v)?.title||'Northbridge FC'
   office.visitor={decor:readDecor(v,now),levels:o.levels,roof:o.roof,owner:v,title,archive,brand:o.sponsor.brand,design:design83(v),friendlyDates,scores,calendar,...c,...look,country:o.country,division:seat?pyramid.tier(seat.slot):o.sponsor.division,count:o.count,capacity:o.capacity,joined:o.joined,...uniform46(v),trades:auction.finance(db,v).trades}
   office.visitor.gameBan=admin.gameBanAccess(db,user,v)
 }
}
const perks=premiumTools.benefits(db,user,premium,JSON.parse(raw),now,coach,office)
office.receipts=all('SELECT id,paid FROM receipts WHERE owner=?',user)
if(perks.error)return send(perks)
const tour=tournaments.manage(db,user,premium,bot,request,now)
if(tour.error)return send(tour)
const view=request.leagueView
const browsing=view&&typeof view.code==='string'&&Object.hasOwn(require('./public/countries'),view.code)&&Number.isInteger(view.group)&&view.group>=0&&view.group<255
if(request.leaguePage235||browsing||request.cupStats){
 const country=browsing?view.code:office.country
 const group=browsing?view.group:(seat?.slot||0)>>4
 const key=request.cupStats?'cupPlayers':'leaguePlayers'
 schedule.rankings[key]=require('./playerCareer').leaders(db,schedule.number,now,country,request.cupStats?null:group)
}
if(request.leaguePage235||browsing)office.news235=matchDay.news(db,schedule,browsing?view.code:office.country,browsing?view.group:(seat?.slot||0)>>4,now)
if(browsing)office.groupView=pyramid.groupSummary(db,office.visitor?.calendar||schedule,now,view.code,view.group,office.seats)
const chatKey=browsing?'#league:'+view.code+':'+view.group:'#league:'+office.country+':'+((seat?.slot||0)>>4)
const topic=['#0','#1','#2','#league'].includes(target)
const other=find(target)?.name
const social=network.social(db,user,JSON.parse(raw),now)
require('./trainingMail').inbox(db,user,request,social,now)
if(premium)require('./contracts').remind386(db,now,user)
require('./transferMail').inbox(db,user,request,social)
if(mailbox.academyLetter&&!mailbox.academyLetter.opened)social.unread++
if(social.error)return send(social)
social.notices=admin.notices(db,user,request.academyInbox===true)
social.unread+=social.notices.unread+(club.reports?.total||0)
const reviewItems=club.reports?.items||[]
directory.decorate(db,social,reviewItems)
for(const [owner,profile] of Object.entries(social.profiles)){
 profile.title=get("SELECT title FROM clubPeople WHERE owner=?",owner)?.title
 profile.design=design83(owner)
}
if(action=='post'){
if(!(topic||other)||!msg.trim()||msg.length>500)return send({error:1})
run('INSERT INTO posts(author,target,msg,time) VALUES(?,?,?,?)',user,target==='#league'?chatKey:other||target,msg.trim(),now)
}
const community=communityTools.community(db,user,premium,bot,JSON.parse(raw),now,chatKey,office.visitor?.owner)
if(community.error||action==='savePreset'||action==='removePreset')return send(community)
const friends=all('SELECT users.name,seen FROM users JOIN friends ON friends.name=users.name WHERE owner=?',user)
if(request.friendsPage)for(const f of friends)f.news=require('./friendNews').news(db,f.name,now)
if(Array.isArray(request.friendStreams)){
 const watched=new Set(request.friendStreams)
 for(const f of friends)if(watched.has(f.name)){
  const current=require('./friendNews').currentStream(db,f.name,now)
  if(current)(schedule.streams??={})[current.key]=current.stream
 }
}
const posts=all("SELECT * FROM posts WHERE target IN ('#0','#1','#2',?) OR (author=? AND target NOT LIKE '#%') ORDER BY id DESC LIMIT 300",user,user).reverse()
directory.addLinks(db,posts.filter(p=>!p.target.startsWith('#')&&p.msg.includes('[')),social.links)
if(request.mailPage){
 const peer=action==='post'&&other?other:request.mailPeer
 social.mail=network.mailThreads126(db,user,typeof peer==='string'?peer:'',Number.isSafeInteger(request.mailLimit)?Math.max(50,Math.min(5000,request.mailLimit)):50)
 directory.addLinks(db,social.mail.letters,social.links)
}
const authors=new Set([...reviewItems,...posts,...social.discussion,...social.threads,...social.feed].map(p=>p.author))
for(const name of [...authors,...(social.mail?.conversations||[]).map(r=>r.peer),...social.invitations,...social.sent,...friends.map(f=>f.name)])community.faces[name]=require('./managerLook')(db,name,get('SELECT appearance FROM clubs WHERE owner=?',name)?.appearance)
const panel=require('./officials')
if(action==='committee'){
 const {country,tier,season}=request
 if(!Object.hasOwn(require('./public/countries'),country)||!Number.isInteger(tier)||tier<1||tier>8||!Number.isInteger(season)||season<8||season>schedule.number)return send({error:1})
 return send(panel.history(db,country,tier,season))
}
panel.advance(db,office.country,schedule.number)
const refMoves=panel.identities(db,office.country,office.sponsor.division,schedule.number)
const refBans=panel.bans(db,office.country,office.sponsor.division,schedule.number)
const refereeStats=premium?panel.seasonStats(db,office.country,office.sponsor.division,schedule.number):undefined
if(coach.live)coach.live=require("./reports").broadcast(coach.live)
schedule.matchIds=matchDirectory.catalog(db,user,schedule,coach.scores,community.participants,now)
const cupWinsFor=owner=>all(`SELECT season,home,away,result FROM matchRef WHERE manager=? AND kind='cup' AND stage=1
 AND kickoff<=? AND result IS NOT NULL AND (home='Northbridge' OR away='Northbridge')`,owner,now-7200000)
 .filter(g=>{const [a,b]=g.result.split(':').map(Number);return g.home==='Northbridge'?a>b:b>a}).map(g=>g.season)
office.cupWins=cupWinsFor(user)
if(action==='style255'&&!life.style(db,user,premium,schedule.number,request))return send({denied:'Оформление недоступно или уже выбрано в этом сезоне'})
if(action==="moveBand"&&!life.moveBand(db,user,premium,schedule,now,request))return send({denied:"Передача повязки недоступна. Проверьте состав и даты межсезонья."})
if(premium&&now>=schedule.breakStart&&now<schedule.breakEnd)club.storedBands=life.storedBands(db,user)
const slots=db.prepare('SELECT choice BETWEEN 2001 AND 2012 AS captain FROM seasonStyle WHERE owner=? AND season=? AND choice<>17 AND choice NOT BETWEEN 2202 AND 2208').all(user,schedule.number)
club.tattooUsed=slots.some(s=>!s.captain)
club.captainUsed=slots.some(s=>s.captain)
club.styleUsed=club.tattooUsed&&club.captainUsed
club.styles=life.styles(db,user)
club.playerAwards=require('./nominations').awards(db,schedule,now)
if(action==='retire375'){
 if(coach.live||schedule.games?.some(g=>g.live))return send({denied:'Завершить карьеру можно после матча.'})
 const awards=office.leagueArchive.filter(a=>a.table[0]?.id===0&&a.table[0].tier).map(a=>[a.season,a.table[0].tier])
 if(schedule.rounds.at(-1).at+7200000<=now&&require('./public/competition').leagueData(8,schedule,coach.scores).table[0].id===0)
  awards.unshift([schedule.number,office.sponsor.division])
 for(const season of office.cupWins)awards.push([season,0])
 const {design,title,shield,letter}=club
 const kit={club:0,color:club.colors?.[0]||'#135fee',pattern:club.patterns[0],sponsor:office.sponsor.brand,crest228:{design,title,shield,letter}}
 if(!hall.retire(db,user,now,request.uid,kit,awards,club.playerAwards[request.uid]||[]))
  return send({denied:'Игрок недоступен. Проверьте состав и действующие торги.'})
}
if(request.nominees255)office.nominees=require('./nominations').read(db,schedule,now)
world89.snapshot(db,schedule,now)
Object.assign(office.world,world89.summary(db,user))
if(request.worldPage)office.world.leaders=world89.playerLeaders(db,now)
if(premium&&(request.worldPage||typeof request.wealthCountry==="string"&&/^[A-Z]{2}$/.test(request.wealthCountry))){
 const country=request.worldPage?null:request.wealthCountry
 office.world.richest={country,clubs:world89.richestClubs(db,country)}
}
const career=require('./achievements')
if(action!=='check'||request.profilePage){
 club.medals=career.awards(career.progress(db,user,office,now))
}
if(office.visitor){
 const v=office.visitor
 v.styles=life.styles(db,v.owner)
 v.cupWins=cupWinsFor(v.owner)
 v.city=get('SELECT city FROM clubCity WHERE owner=? AND country=?',v.owner,v.country)?.city
 v.medals=career.awards(career.progress(db,v.owner,{...v,builds:all('SELECT finish FROM builds WHERE owner=?',v.owner)},now),false)
}
const marketplace=auction.view(db,user,office.visitor?.owner,now)
const participants=new Set(marketplace.lots.flatMap(l=>[l.seller,l.leader,...l.bidders]).filter(Boolean))
marketplace.clubs=Object.fromEntries([...participants].map(owner=>{
 const style=clubStyles.get(owner) || get(`SELECT p.title,i.shield,i.letter,e.design FROM users u
 LEFT JOIN clubPeople p ON p.owner=u.name LEFT JOIN identity i ON i.owner=u.name
 LEFT JOIN crests e ON e.owner=u.name WHERE u.name=?`,owner) || {}
 const {title,shield,letter,design}=style
 return [owner,{title:title||'Northbridge FC',shield,letter,design:typeof design==='string'?JSON.parse(design):design}]
}))
nationality.attach(db,marketplace)
send({tour,refMoves,refBans,refereeStats,schedule,marketplace,social,user,club,coach,office,perks,...mailbox,...community,squad:squad(),online:get('SELECT count(*) n FROM users WHERE seen>?',now-45000).n,refs,redeemed:all('SELECT days FROM referrals WHERE owner=?',user).map(x=>x.days),friends,posts})
}catch{res.writeHead(400).end()}
}).listen(process.env.PORT||3000,'0.0.0.0')
