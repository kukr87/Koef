const {DatabaseSync}=require('node:sqlite'),{randomBytes,scryptSync,timingSafeEqual}=require('crypto'),fs=require('fs')
const giftMailbox=require("./gifts")
const {DB,DATA_DIR}=process.env
if(!DB&&DATA_DIR)fs.mkdirSync(DATA_DIR,{recursive:true})
const db=new DatabaseSync(DB||require('node:path').join(DATA_DIR||'.','game.sqlite'))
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
const matchDirectory=require('./matchDirectory')
matchDirectory.setup(db)
const world89=require('./world')
world89.setup(db)
const network=require('./social')
network.setup(db)
const auction=require('./auction')
auction.setup(db)
require('./starters').refresh(db)
directory.backfill(db,auction.readTeam)
const tournaments=require('./tournaments')
tournaments.setup(db)
tournaments.tick(db,Date.now())
setInterval(()=>{try{tournaments.tick(db,Date.now())}catch(err){console.error(err)}},1000).unref()
setInterval(()=>auction.settle(db,Date.now()),1000).unref()
const token=()=>randomBytes(24).toString('hex')
require('http').createServer(async(req,res)=>{
try{
const path=req.url.split('?')[0]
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
if(action=='logout'){
 run('DELETE FROM sessions WHERE id=?',sid)
 if(user){
  run('UPDATE users SET seen=0 WHERE name=?',user)
  run('UPDATE identity SET premiumUntil=0 WHERE owner=? AND owner IN (SELECT owner FROM offices WHERE guest=1 AND joined+?=premiumUntil)',user,premiumTools.sessionSeconds*1000)
 }
 return send({})
}
if(action=='guest'&&!user||action=='register'||action=='login'){
if(action=='guest'){
name=find('AlexPro')?'Alex'+token().slice(0,6):'AlexPro'
password=token()
}
if(!/^[\p{L}\d_]{3,16}$/u.test(name)||password.length<8)return send({error:1})
const old=find(name)
if(action=='login'){
if(!old||!timingSafeEqual(old.hash,scryptSync(password,old.name,32)))return send({error:1})
name=old.name
}else{
if(old)return send({error:1})
const place=JSON.parse(raw)
const located=action==='register'&&(place.country!=null||place.city!=null)
if(located&&!require('./world').cityExists(place.country,place.city))return send({error:1})
db.exec('BEGIN IMMEDIATE')
try{
 run('INSERT INTO users(name,hash,ref) VALUES(?,?,?)',name,scryptSync(password,name,32),find(ref)?.name||null)
 const starterSeed=randomBytes(4).readUInt32LE()
 run('INSERT INTO academyStarts VALUES(?,?)',name,starterSeed)
 require('./starters').assign(db,name,starterSeed)
 run('INSERT INTO squad(owner,id,num) VALUES(?,?,36)',name,900001)
 if(located){
  run('INSERT INTO offices(owner,country,guest,joined) VALUES(?,?,0,?)',name,place.country,Date.now())
  run('INSERT INTO clubCity(owner,country,city) VALUES(?,?,?)',name,place.country,place.city)
 }
 directory.enroll(db,name,auction.readTeam(db,name,Date.now()))
 db.exec('COMMIT')
}catch(e){db.exec('ROLLBACK');throw e}
}
run('INSERT OR IGNORE INTO offices(owner,country,guest,joined) VALUES(?,?,?,?)',name,'GB',Number(action==='guest'),Date.now())
const id=token()
run('INSERT INTO sessions VALUES(?,?)',id,name)
if(action==='guest')premiumTools.grantGuestPremium(db,name)
res.setHeader('Set-Cookie','sid='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+premiumTools.sessionSeconds)
user=name
}
if(!user)return send({})
const now=Date.now(),request=JSON.parse(raw)
auction.settle(db,now)
if(action==='demoRef')return send({id:matchDirectory.demo(db,user,request.started,now)})
if(action==='matchReport'&&Number.isSafeInteger(request.id))return send({link:matchDirectory.resolve(db,request.id),report:require('./reports').read(db,request.id)})
if(action==='reference')return send({link:directory.resolve(db,request.kind,request.id)||null})
const incoming=auction.recruits(db,user)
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
if(['buy','claimGift','signYouth','raise'].includes(action)&&auction.readTeam(db,user,now).size+get('SELECT count(*) n FROM auctions WHERE leader=? AND closed IS NULL',user).n>=45)return send({error:11})
const premium=(identity()?.premiumUntil||0)>Date.now()
if(action==='committee'&&!premium){res.statusCode=403;return send({error:1})}
const bot=premiumTools.control(db,user,premium)
if(bot&&['buy','boost','train','list','raise','delist','release','number','kit','crest','club','claimGift','joinCup','createCup'].includes(action))return send({error:1})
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
if(action==='club'){
  const {field,value}=JSON.parse(raw)
  if(!['stadium','fans','appearance'].includes(field))return send({error:1})
  const limits=[7,6,7,4,3,3,4,3,2,3,5]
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
}
const style=identity()
club.design=design83(user)
club.shield=style?.shield??1
club.letter=style?.letter??0
club.premium=premium
club.bot=bot
Object.assign(club,premium?uniform46(user):{colors:null,patterns:[0,0]})
club.kit=premium?style.kit:null
const mailbox=giftMailbox(db,user,premium,action,JSON.parse(raw))
if(mailbox.error)return send(mailbox)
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
let office=offices.office(db,user,request,now,bot,auction.finance(db,user))
if(['list','delist','raise'].includes(action)){
 const result=auction.act(db,user,request,now,office.available)
 if(result.error)return send(result)
 office=offices.office(db,user,{},now,bot,auction.finance(db,user))
}
if(office.error)return send(office)
const head109=office.contracts.find(c=>c.job===5)
Object.assign(coach,{level:head109?.level||1,leadership:head109?.leader||1,temper:head109?.temper??null})
office.seats=pyramid.arrange(db,schedule.number)
const clubStyles=new Map(all(`SELECT l.owner,c.id clubId,i.shield,i.letter,e.design
 FROM leagueSeats l LEFT JOIN clubRef c USING(owner)
 LEFT JOIN identity i USING(owner) LEFT JOIN crests e USING(owner)`)
 .map(({owner,design,...style})=>[owner,{...style,design:design?JSON.parse(design):null}]))
office.seats=office.seats.map(s=>({...s,...clubStyles.get(s.owner)}))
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
   const o=offices.office(db,v,{},now)
   const c=get('SELECT stadium,fans FROM clubs WHERE owner=?',v)||{}
   const look=get('SELECT shield,letter,kit FROM identity WHERE owner=?',v)||{}
   const state=JSON.parse(get('SELECT state FROM coaching WHERE owner=?',v)?.state||'{}')
   const kickoff=get('SELECT kickoff FROM calendar WHERE season=8').kickoff
   const calendar=fixtures.calendar(kickoff,now,fixtures.zoneOf(db,v))
   const friendlyDates=schedule.dates.filter(at=>fixtures.freeSlot(db,v,at,kickoff,true))
   const scores=Object.fromEntries(Object.entries(state.appearances||{}).filter(([key])=>key.startsWith(calendar.number+'-league')).map(([key,g])=>[key.split('-')[1],g.score]))
   const matches=all(`SELECT id,kind,kickoff,home,away,
     CASE WHEN kickoff+7200000<=? THEN result END result FROM matchRef
     WHERE season=? AND ((manager=? AND kind IN ('league','cup') AND (home=? OR away=?))
       OR (kind='friendly' AND (home=? OR away=?))) ORDER BY kickoff`,
     now,calendar.number,v,require('./public/competition').teams[0],require('./public/competition').teams[0],v,v)
   office.visitor={matches,owner:v,design:design83(v),friendlyDates,scores,calendar,...c,...look,country:o.country,division:o.sponsor.division,count:o.count,capacity:o.capacity,joined:o.joined,...uniform46(v),trades:auction.finance(db,v).trades}
 }
}
const perks=premiumTools.benefits(db,user,premium,JSON.parse(raw),Date.now(),coach,office)
office.receipts=all('SELECT id,paid FROM receipts WHERE owner=?',user)
if(perks.error)return send(perks)
const tour=tournaments.manage(db,user,premium,bot,request,now)
if(tour.error)return send(tour)
const view=request.leagueView
const browsing=view&&typeof view.code==='string'&&Object.hasOwn(require('./public/countries'),view.code)&&Number.isInteger(view.group)&&view.group>=0&&view.group<255
if(browsing)office.groupView=pyramid.groupSummary(db,schedule,now,view.code,view.group,office.seats)
const chatKey=browsing?'#league:'+view.code+':'+view.group:'#league:'+office.country+':'+((seat?.slot||0)>>4)
const topic=['#0','#1','#2','#league'].includes(target)
const other=find(target)?.name
const social=network.social(db,user,JSON.parse(raw),now)
if(social.error)return send(social)
directory.decorate(db,social)
if(action=='post'){
if(!(topic||other)||!msg.trim()||msg.length>500)return send({error:1})
run('INSERT INTO posts(author,target,msg,time) VALUES(?,?,?,?)',user,target==='#league'?chatKey:other||target,msg.trim(),now)
}
const community=communityTools.community(db,user,premium,bot,JSON.parse(raw),now,chatKey)
if(community.error)return send(community)
const friends=all('SELECT users.name,seen FROM users JOIN friends ON friends.name=users.name WHERE owner=?',user)
const posts=all("SELECT * FROM posts WHERE target IN ('#0','#1','#2',?) OR (author=? AND target NOT LIKE '#%') ORDER BY id DESC LIMIT 300",user,user).reverse()
const authors=new Set([...posts,...social.discussion,...social.threads,...social.feed].map(p=>p.author))
for(const name of [...authors,...social.invitations,...social.sent,...friends.map(f=>f.name)])community.faces[name]=JSON.parse(get('SELECT appearance FROM clubs WHERE owner=?',name)?.appearance||'null')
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
office.cupWins=all(`SELECT season,home,away,result FROM matchRef WHERE manager=? AND kind='cup' AND stage=1
 AND kickoff<=? AND result IS NOT NULL AND (home='Northbridge' OR away='Northbridge')`,user,now-7200000)
 .filter(g=>{const [a,b]=g.result.split(':').map(Number);return g.home==='Northbridge'?a>b:b>a}).map(g=>g.season)
world89.snapshot(db,schedule,now)
Object.assign(office.world,world89.summary(db,user))
send({tour,refMoves,refBans,refereeStats,schedule,marketplace:auction.view(db,user,office.visitor?.owner,now),social,user,club,coach,office,perks,...mailbox,...community,squad:squad(),online:get('SELECT count(*) n FROM users WHERE seen>?',now-45000).n,refs,redeemed:all('SELECT days FROM referrals WHERE owner=?',user).map(x=>x.days),friends,posts})
}catch{res.writeHead(400).end()}
}).listen(process.env.PORT||3000,'0.0.0.0')
