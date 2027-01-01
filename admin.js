const market=require('./auction')
const offices=require('./office')
const levels=['user','moderator',null,'owner']
const forever=253402300799000
const day=86400000
function setup(db){
 require('./gameClock').setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS complaints139(id INTEGER PRIMARY KEY,post INTEGER,reporter TEXT,author TEXT,source TEXT,msg TEXT,sent INTEGER,created INTEGER,reason TEXT,closedBy TEXT,closedAt INTEGER,UNIQUE(reporter,post));
 CREATE TABLE IF NOT EXISTS announcements319(id INTEGER PRIMARY KEY,stamp INTEGER NOT NULL,subject TEXT NOT NULL,body TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS inbox319(owner TEXT NOT NULL,letter INTEGER NOT NULL,opened INTEGER DEFAULT 0,PRIMARY KEY(owner,letter));
 CREATE INDEX IF NOT EXISTS inboxUnread319 ON inbox319(owner,opened);
 CREATE TABLE IF NOT EXISTS moderationMail(complaint INTEGER PRIMARY KEY,owner TEXT NOT NULL,stamp INTEGER,channel TEXT,post INTEGER,scope TEXT,days INTEGER,reason TEXT,opened INTEGER DEFAULT 0);
 CREATE INDEX IF NOT EXISTS moderationInbox ON moderationMail(owner,opened,stamp);
 CREATE TABLE IF NOT EXISTS roles129(owner TEXT PRIMARY KEY,role TEXT);
 CREATE TABLE IF NOT EXISTS staffCountries(owner TEXT,country TEXT,PRIMARY KEY(owner,country));
 CREATE UNIQUE INDEX IF NOT EXISTS soleOwner129 ON roles129(role) WHERE role='owner';
 CREATE TABLE IF NOT EXISTS blocks129(owner TEXT,scope TEXT,until INTEGER,reason TEXT,PRIMARY KEY(owner,scope));
 CREATE TABLE IF NOT EXISTS audit129(id INTEGER PRIMARY KEY,at INTEGER,actor TEXT,op TEXT,subject TEXT,reason TEXT,detail TEXT);
 CREATE TABLE IF NOT EXISTS config129(id INTEGER PRIMARY KEY,message TEXT);
 CREATE TABLE IF NOT EXISTS edits129(owner TEXT,id INTEGER,profile TEXT,PRIMARY KEY(owner,id));
 CREATE TABLE IF NOT EXISTS refunds129(owner TEXT,id INTEGER,PRIMARY KEY(owner,id));`)
 db.exec("UPDATE roles129 SET role='moderator' WHERE role='admin'")
 if(!db.prepare('PRAGMA table_info(complaints139)').all().some(c=>c.name==='country')){
  db.exec('ALTER TABLE complaints139 ADD COLUMN country TEXT')
 }
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='offices'").get())
  db.exec('UPDATE complaints139 SET country=(SELECT country FROM offices WHERE owner=reporter) WHERE country IS NULL')
 if(!db.prepare('PRAGMA table_info(complaints139)').all().some(c=>c.name==='againstModerator'))
  db.exec('ALTER TABLE complaints139 ADD COLUMN againstModerator INTEGER NOT NULL DEFAULT 0')
 db.exec("UPDATE complaints139 SET againstModerator=1 WHERE closedAt IS NULL AND author IN (SELECT owner FROM roles129 WHERE role='moderator')")
 db.exec('CREATE INDEX IF NOT EXISTS openComplaints310 ON complaints139(country,id) WHERE closedAt IS NULL')
}
// Keep the reporter's country at filing time, but always consult current assignments.
function queue(db,actor,limit=0,index=0,category='all'){
 const me=role(db,actor)
 if(!['moderator','owner'].includes(me))return
 let where='closedAt IS NULL'
 const params=[]
 let counts
 if(me==='owner'){
  const rows=db.prepare('SELECT againstModerator,count(*) n FROM complaints139 WHERE closedAt IS NULL GROUP BY againstModerator').all()
  counts={managers:0,moderators:0}
  for(const r of rows)counts[r.againstModerator?'moderators':'managers']=r.n
  if(category!=='all')where+=' AND againstModerator='+(category==='moderators'?1:0)
 }else{
  where+=' AND againstModerator=0 AND author<>? AND country IN (SELECT country FROM staffCountries WHERE owner=?)'
  params.push(actor,actor)
 }
 const {pending,latest}=db.prepare('SELECT count(*) pending,max(id) latest FROM complaints139 WHERE '+where).get(...params)
 const page=Math.min(index,Math.max(0,Math.ceil(pending/(limit||1))-1))
 const items=limit?db.prepare('SELECT * FROM complaints139 WHERE '+where+' ORDER BY id DESC LIMIT ? OFFSET ?').all(...params,limit,page*limit):undefined
 return {pending,latest,items,page,counts,category,total:counts?counts.managers+counts.moderators:pending}
}
function review(db,actor,{id,scope,amount,reason,decision}){
 check(['owner','moderator'].includes(role(db,actor))&&Number.isSafeInteger(id),'Нет доступа')
 const report=db.prepare('SELECT author FROM complaints139 WHERE id=?').get(id)
 check(report&&['ban','warn','resolve'].includes(decision),'Проверьте жалобу')
 return handle(db,actor,{op:decision,manager:report.author,complaint:id,id,scope,amount,reason},null,true)
}
function notices(db,user,open){
 if(!open)return {unread:db.prepare('SELECT (SELECT count(*) FROM moderationMail WHERE owner=? AND opened=0)+(SELECT count(*) FROM inbox319 WHERE owner=? AND opened=0) n').get(user,user).n}
 const items=db.prepare('SELECT complaint,stamp,channel,post,scope,days,reason FROM moderationMail WHERE owner=? ORDER BY stamp DESC,complaint DESC').all(user)
 db.prepare('UPDATE moderationMail SET opened=1 WHERE owner=? AND opened=0').run(user)
 const letters=db.prepare('SELECT a.* FROM inbox319 i JOIN announcements319 a ON a.id=i.letter WHERE i.owner=? ORDER BY a.id DESC').all(user)
 db.prepare('UPDATE inbox319 SET opened=1 WHERE owner=? AND opened=0').run(user)
 return {unread:0,items:items.concat(letters).sort((a,b)=>b.stamp-a.stamp)}
}
function officials(db){
 const staff=db.prepare("SELECT owner,role FROM roles129 WHERE role IN ('owner','moderator') ORDER BY CASE role WHEN 'owner' THEN 0 ELSE 1 END,owner").all()
 const assignments=new Map(staff.map(s=>[s.owner,s.countries=[]]))
 for(const {owner,country} of db.prepare('SELECT owner,country FROM staffCountries ORDER BY country').all())assignments.get(owner)?.push(country)
 return staff
}
function role(db,user){
 return user&&db.prepare('SELECT role FROM roles129 WHERE owner=?').get(user)?.role||'user'
}
function maintenance(db){return db.prepare('SELECT message FROM config129 WHERE id=1').get()?.message||''}
function blocked(db,user,scope){
 return db.prepare('SELECT until,reason FROM blocks129 WHERE owner=? AND scope=? AND until>?').get(user,scope,require('./gameClock').now())
}
function restriction(db,user,action,target){
 const owner=role(db,user)==='owner'
 const message=!owner&&maintenance(db)
 if(message)return {stop:'Технические работы',message}
 if(!user)return
 const scope=action==='post'&&typeof target==='string'&&!target.startsWith('#')?'mail':['board','thread','respond','post','publish','reply','vote'].includes(action)?'forum':null
 const ban=!owner&&blocked(db,user,'game')
 if(ban)return {stop:'Доступ ограничен',message:ban.reason,until:ban.until}
 if(scope&&blocked(db,user,scope))return {denied:scope==='mail'?'Отправка писем запрещена':'Публикации запрещены'}
}
function plusMonths(at,n){
 const d=new Date(at),date=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n)
 const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0)
 d.setUTCDate(Math.min(date,end.getUTCDate()))
 return d.getTime()
}
function grant(db,owner,n,now){
 const prev=db.prepare('SELECT premiumUntil FROM identity WHERE owner=?').get(owner)?.premiumUntil||0
 const until=n===-1||prev>=forever?forever:Math.min(forever,plusMonths(Math.max(now,prev),n))
 db.prepare('INSERT INTO identity(owner,premiumUntil) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET premiumUntil=excluded.premiumUntil').run(owner,until)
}
function renew(db,now){
 for(const {owner} of db.prepare("SELECT owner FROM roles129 LEFT JOIN identity USING(owner) WHERE role='moderator' AND coalesce(premiumUntil,0)<=?").all(now+day))grant(db,owner,1,now)
}
function check(ok,msg='Проверьте данные'){if(!ok)throw Object.assign(Error(msg),{expected:true})}
function gameBanAccess(db,actor,target){
 const me=role(db,actor)
 if(actor===target||!['owner','moderator'].includes(me)||role(db,target)==='owner')return
 const club=db.prepare('SELECT country FROM offices WHERE owner=? AND guest=0').get(target)
 if(!club)return
 if(me==='moderator'&&(role(db,target)!=='user'||!db.prepare('SELECT 1 FROM staffCountries WHERE owner=? AND country=?').get(actor,club.country)))return
 return blocked(db,target,'game')?.until===forever?'blocked':'allowed'
}
function permanentGameBan(db,actor,target,reason){
 check(typeof target==='string'&&gameBanAccess(db,actor,target)==='allowed','Нет доступа или уже действует бессрочный бан')
 return handle(db,actor,{op:'ban',manager:target,scope:'game',amount:-1,reason},null,true)
}
function handle(db,actor,q,validTitle,inbox=false){
 const get=(s,...a)=>db.prepare(s).get(...a),all=(s,...a)=>db.prepare(s).all(...a),run=(s,...a)=>db.prepare(s).run(...a)
 const me=role(db,actor),rank=levels.indexOf(me),now=require('./gameClock').now()
 const {op,id,reason,scope,amount}=q
 check(rank>0,'Нет доступа')
 const manager=typeof q.manager==='string'?get('SELECT owner FROM offices WHERE guest=0 AND owner=? COLLATE NOCASE',q.manager.trim())?.owner:null
 const balance=name=>offices.office(db,name,{},now,false,market.finance(db,name)).available
 const team=name=>market.readTeam(db,name,now)
 const titles=()=>all(`SELECT o.owner,o.country,c.title,r.id clubId,roles129.role,i.premiumUntil,u.seen FROM offices o
 JOIN users u ON u.name=o.owner LEFT JOIN clubPeople c ON c.owner=o.owner LEFT JOIN clubRef r ON r.owner=o.owner
 LEFT JOIN roles129 ON roles129.owner=o.owner LEFT JOIN identity i ON i.owner=o.owner WHERE o.guest=0 ORDER BY o.country,o.owner`)
 function view(){
   const out={me,actor,now,clubs:titles(),maintenance:maintenance(db),logs:rank>=2?all('SELECT * FROM audit129 ORDER BY id DESC LIMIT 100'):all('SELECT * FROM audit129 WHERE actor=? ORDER BY id DESC LIMIT 50',actor)}
   out.officials=officials(db)
   if(rank===3){
    out.countries=Object.keys(require('./public/countries'))
    const clock=require('./gameClock').state()
    const start=get("SELECT 1 FROM sqlite_master WHERE name='calendar'")&&get('SELECT kickoff FROM calendar WHERE season=8')?.kickoff
    out.clock={...clock,number:start?require('./fixtures').calendar(start,clock.now).number:8}
   }
   const reports=queue(db,actor,100)
   out.complaints=reports.items
   out.pending=reports.pending
   if(!manager)return out
   const club=out.clubs.find(c=>c.owner===manager)
   out.club={...club,blocks:all('SELECT * FROM blocks129 WHERE owner=? AND until>?',manager,now),warnings:all('SELECT * FROM managerViolations WHERE owner=? ORDER BY stamp DESC',manager)}
   if(get("SELECT 1 FROM sqlite_master WHERE name='threadLocks'"))out.club.threads=all(`SELECT t.id,t.subject,t.created,l.id IS NOT NULL locked FROM threads t LEFT JOIN threadLocks l ON l.id=t.id WHERE t.author=? ORDER BY t.id DESC`,manager)
   if(rank>=2)Object.assign(out.club,get('SELECT stadium,fans FROM clubs WHERE owner=?',manager),{
    allowRename:require('./clubRename').status(db,manager,now).allowed,balance:balance(manager),sponsor:offices.seasonContracts(db,get('SELECT * FROM offices WHERE owner=?',manager))(now),players:[...team(manager).values()],
    trades:all('SELECT * FROM auctions WHERE (seller=? OR leader=?) AND (closed IS NULL OR closed=1) ORDER BY id DESC',manager,manager),
    buys:all('SELECT p.id,p.price FROM purchases p LEFT JOIN refunds129 r USING(owner,id) WHERE p.owner=? AND r.id IS NULL',manager).map(p=>({...p,name:require('./public/progression').playerName(1000000+p.id)})),
    ledger:all('SELECT * FROM ledger WHERE owner=? ORDER BY at DESC LIMIT 20',manager)
   })
   return out
 }
 if(op==='view')return view()
 function openReport(key){
   check(Number.isSafeInteger(key))
   const report=get('SELECT * FROM complaints139 WHERE id=? AND closedAt IS NULL',key)
   check(report&&(rank===3||!report.againstModerator&&report.author!==actor&&role(db,report.author)!=='moderator'&&get('SELECT 1 FROM staffCountries WHERE owner=? AND country=?',actor,report.country)),'Жалоба уже рассмотрена или недоступна')
   return report
 }
 if(op==='resolve'){
   const report=openReport(id)
   check(report.author!==actor,'Жалобу на ваше сообщение должен рассмотреть другой сотрудник')
   check(run('UPDATE complaints139 SET closedBy=?,closedAt=? WHERE id=? AND closedAt IS NULL',actor,now,id).changes,'Жалоба уже рассмотрена')
   return inbox?{ok:true}:view()
 }
 const required=new Map([['announce',3],['assignCountries',3],['threadLock',1],['threadTitle',2],['role',3],['premium',3],['maintenance',3],['seasonClock',3],['seasonStart',3],['warn',1],['ban',scope==='game'?2:1],['club',2],['player',2],['delete',2],['cash',2],['reverse',2],['refund',2]])
 const profileBan=inbox&&op==='ban'&&scope==='game'&&amount===-1&&q.complaint===undefined&&manager&&gameBanAccess(db,actor,manager)==='allowed'
 check(profileBan||(required.has(op)&&rank>=required.get(op)),'Недостаточно прав')
 check(typeof reason==='string'&&reason.trim().length>=3&&reason.length<=300,'Укажите причину')
 const m=manager
 if(op!=='announce'&&op!=='maintenance'&&op!=='seasonClock'&&op!=='seasonStart'){
  check(m,'Менеджер не найден')
  const scopedReview=inbox&&Number.isSafeInteger(q.complaint)&&(op==='warn'||(op==='ban'&&['forum','mail','both'].includes(scope)))
  check(scopedReview||rank===3||levels.indexOf(role(db,m))<rank,'Нельзя изменять равную или старшую роль')
  if(['role','ban','warn'].includes(op))check(m!==actor,'Нельзя применить к себе')
 }
 const detail={id,scope,amount,role:q.role}
 const ledger=(delta)=>run("INSERT INTO ledger VALUES(?,'admin',?,?)",m,now,delta)
 const free=name=>team(name).size+get('SELECT count(*) n FROM auctions WHERE leader=? AND seller<>leader AND closed IS NULL',name).n<30
 function remove(name,pid){
   check(team(name).has(pid),'Игрок уже покинул команду')
   check(!get('SELECT 1 FROM auctions WHERE seller=? AND player=? AND closed IS NULL',name,pid),'Сначала отмените аукцион')
   run('INSERT INTO squad(owner,id,num,removed) VALUES(?,?,?,1) ON CONFLICT(owner,id) DO UPDATE SET removed=1',name,pid,pid)
   run('DELETE FROM practice WHERE owner=? AND id=?',name,pid)
 }
 db.exec('BEGIN IMMEDIATE')
 try{
  if(q.complaint!==undefined){
   check(Number.isSafeInteger(q.complaint)&&['warn','ban'].includes(op))
   const report=openReport(q.complaint)
   check(report&&report.author===m,'Проверьте автора или обновите список жалоб')
   if(op==='ban')check(amount!==0&&(inbox?['forum','mail','both'].includes(scope):scope===(report.source==='mail'?'mail':'forum')))
   run('UPDATE complaints139 SET closedBy=?,closedAt=? WHERE id=?',actor,now,report.id)
   detail.complaint=report.id
   detail.post=report.post
   detail.channel=report.source==='mail'?'mail':'forum'
  }
  if(op==='announce'){
   check(scope==='all'||scope==='single','Выберите получателя')
   check(scope==='single'?m:!q.manager,'Проверьте получателя')
   check(typeof q.subject==='string'&&q.subject.trim()&&q.subject.length<=100,'Введите тему до 100 символов')
   check(typeof q.body==='string'&&q.body.trim()&&q.body.length<=1200,'Введите текст до 1200 символов')
   detail.subject=q.subject.trim()
   detail.letter=run('INSERT INTO announcements319(stamp,subject,body) VALUES(?,?,?)',now,detail.subject,q.body.trim()).lastInsertRowid
   detail.sent=run(`INSERT INTO inbox319(owner,letter) SELECT o.owner,? FROM offices o JOIN users u ON u.name=o.owner
     LEFT JOIN clubControl c ON c.owner=o.owner WHERE o.guest=0 AND coalesce(c.bot,0)=0 AND (? IS NULL OR o.owner=?)`,detail.letter,m??null,m??null).changes
   check(detail.sent>0,'Нет доступных получателей')
  }else if(op==='seasonStart'){
   check(Number.isSafeInteger(q.number)&&q.number>=1&&q.number<=999&&Number.isSafeInteger(q.revision),'Укажите номер сезона от 1 до 999')
   check(q.confirm===String(q.number),'Подтвердите номер сезона')
   const first=require('./seasonRestart')(db,q.number+7,q.revision,now)
   check(first,'Состояние сезона изменилось. Обновите панель.')
   Object.assign(detail,{number:q.number,first})
  }else if(op==='seasonClock'){
   check(require('./gameClock').toggle(db,q.paused,q.revision),'Состояние сезона изменилось. Обновите панель.')
   detail.paused=q.paused
   detail.wall=Date.now()
  }else if(op==='maintenance'){
   check(typeof q.active==='boolean')
   run('INSERT OR REPLACE INTO config129 VALUES(1,?)',q.active?reason:'')
   detail.active=q.active
  }else if(op==='assignCountries'){
   check(role(db,m)!=='user','Сначала назначьте роль')
   const codes=require('./public/countries')
   check(Array.isArray(q.countries)&&q.countries.length<=Object.keys(codes).length&&q.countries.every(k=>typeof k==='string'&&Object.hasOwn(codes,k)),'Неизвестная страна')
   detail.before=all('SELECT country FROM staffCountries WHERE owner=? ORDER BY country',m).map(r=>r.country)
   detail.countries=[...new Set(q.countries)].sort()
   run('DELETE FROM staffCountries WHERE owner=?',m)
   for(const code of detail.countries)run('INSERT INTO staffCountries VALUES(?,?)',m,code)
  }else if(op==='threadLock'||op==='threadTitle'){
   const topic=Number.isSafeInteger(id)&&get('SELECT subject FROM threads WHERE id=? AND author=?',id,m)
   check(topic,'Тема не найдена')
   detail.before=topic.subject
   if(op==='threadLock'){
    check(typeof q.locked==='boolean')
    const change=q.locked?run('INSERT OR IGNORE INTO threadLocks VALUES(?)',id):run('DELETE FROM threadLocks WHERE id=?',id)
    check(change.changes,'Статус темы уже изменился')
    detail.locked=q.locked
   }else{
    check(typeof q.subject==='string'&&q.subject.trim()&&q.subject.trim().length<=100,'Укажите заголовок до 100 символов')
    detail.subject=q.subject.trim()
    run('UPDATE threads SET subject=? WHERE id=?',detail.subject,id)
   }
  }else if(op==='role'){
   check(['user','moderator'].includes(q.role))
   const old=role(db,m)
   check(old!==q.role,'Роль уже назначена')
   detail.before=old
   run('DELETE FROM roles129 WHERE owner=?',m)
   if(q.role==='user')run('DELETE FROM staffCountries WHERE owner=?',m)
   if(q.role!=='user'){
    run('INSERT INTO roles129 VALUES(?,?)',m,q.role)
    run('UPDATE complaints139 SET againstModerator=1 WHERE author=? AND closedAt IS NULL',m)
    if(old==='user')grant(db,m,1,now)
   }
  }else if(op==='premium'){
   check([1,3,6,12,-1].includes(amount))
   grant(db,m,amount,now)
  }else if(op==='warn'){
   run('INSERT INTO managerViolations(owner,stamp,reason) VALUES(?,?,?)',m,now,q.complaint!==undefined?'Устное наказание — '+reason.trim():reason)
  }else if(op==='ban'){
   const scopes=inbox&&scope==='both'?['forum','mail']:[scope]
   const until=amount===-1?forever:now+amount*day
   check(Number.isSafeInteger(amount)&&amount>=-1&&until<=forever,'Укажите целое количество суток')
   for(const channel of scopes){
    check(['game','forum','mail'].includes(channel))
    if(amount===0)run('DELETE FROM blocks129 WHERE owner=? AND scope=?',m,channel)
    else{
     const old=blocked(db,m,channel)
     check(!inbox||!old||old.until<until,'Уже действует такое же или более длительное ограничение')
     run('INSERT OR REPLACE INTO blocks129 VALUES(?,?,?,?)',m,channel,until,reason)
    }
   }
   if(amount!==0){
    const label={forum:'Форум',mail:'Почта',both:'Форум и почта',game:'Игра'}[scope]
    const term=amount===-1?'навсегда':amount+' сут.'
    run('INSERT INTO managerViolations(owner,stamp,reason) VALUES(?,?,?)',m,now,label+' · '+term+' — '+reason.trim())
   }
  }else if(op==='cash'){
   const before=balance(m)
   check(Number.isSafeInteger(amount)&&amount!==0&&before+amount>=-require('./budget').limit&&before+amount<=1e9,'Итоговый бюджет должен быть от −10 млн до 1 млрд')
   detail.before=before;ledger(amount)
   require('./budget').observe(db,m,now,before+amount+market.finance(db,m).held)
  }else if(op==='club'){
   check(validTitle(q.title,m)&&[q.stadium,q.fans].every(v=>typeof v==='string'&&v.trim()&&v.length<=36),'Проверьте название клуба на латинице, стадион и фан-клуб')
   detail.before=get('SELECT title,stadium,fans FROM clubPeople LEFT JOIN clubs USING(owner) WHERE owner=?',m)
   if(q.title!==(detail.before.title||'Northbridge FC'))check(require('./clubRename').change(db,m,q.title,now,validTitle),'Имя клуба можно менять один раз в межсезонье')
   run('INSERT INTO clubs(owner,stadium,fans) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET stadium=excluded.stadium,fans=excluded.fans',m,q.stadium,q.fans)
   detail.after=[q.title,q.stadium,q.fans]
  }else if(op==='player'||op==='delete'){
   const p=team(m).get(id)
   check(p,'Игрок не найден')
   detail.before=p
   if(op==='delete')remove(m,id)
   else{
    check(!get('SELECT 1 FROM auctions WHERE seller=? AND player=? AND closed IS NULL',m,id),'Сначала отмените аукцион')
    check(typeof q.player==='string'&&q.player.length<=55&&/^[A-Za-z'-]+(?: [A-Za-z'-]+)+$/.test(q.player))
    check(Array.isArray(q.skills)&&q.skills.length===7&&q.skills.every(v=>Number.isInteger(v)&&v>=0&&v<=25))
    const base=market.recruits(db,m)[id]||require('./public/progression').basePlayer(id)
    const skills=q.skills.map((v,i)=>base.skills[i]+v-p.skills[i])
    const profile={...base,id,name:q.player,skills,total:skills.reduce((a,b)=>a+b,0)}
    run('INSERT OR REPLACE INTO edits129 VALUES(?,?,?)',m,id,JSON.stringify(profile))
    run('UPDATE playerRef SET name=? WHERE owner=? AND local=?',q.player,m,id)
    detail.after=[q.player,q.skills]
   }
  }else if(op==='refund'){
   const purchase=get('SELECT price FROM purchases WHERE owner=? AND id=?',m,id)
   check(purchase&&!get('SELECT 1 FROM refunds129 WHERE owner=? AND id=?',m,id))
   remove(m,1000000+id)
   run('INSERT INTO refunds129 VALUES(?,?)',m,id)
   db.prepare("DELETE FROM spiritDeals WHERE owner=? AND kind='direct' AND deal=?").run(m,id)
   ledger(purchase.price);detail.amount=purchase.price
  }else if(op==='reverse'){
   const lot=get('SELECT * FROM auctions WHERE id=? AND (seller=? OR leader=?)',id,m,m)
   check(lot&&(lot.closed===null||lot.closed===1),'Сделка уже закрыта')
   detail.before=lot
   if(rank<3)for(const party of [lot.seller,lot.leader].filter(Boolean))check(levels.indexOf(role(db,party))<rank,'Отмена доступна только владельцу')
   if(lot.closed===1){
    const pid=100000000+id
    check(free(lot.seller),'У продавца нет места для возврата')
    const shares=all('SELECT owner,amount FROM transferShares WHERE lot=?',id)
    for(const {owner,amount} of shares){
     check(rank===3||levels.indexOf(role(db,owner))<rank,'Отмена доступна только владельцу')
     if(owner!==lot.seller&&owner!==lot.leader)check(balance(owner)>=amount,'Получатель доли уже потратил средства')
    }
    check(balance(lot.seller)>=lot.price+(shares.find(s=>s.owner===lot.seller)?.amount||0),'У продавца недостаточно средств')
    check(get('SELECT 1 FROM playerRef WHERE owner=? AND local=?',lot.leader,pid),'Перепроданный игрок недоступен для возврата')
    remove(lot.leader,pid)
    require('./transferSpirit').cancel(db,'sale',id)
    require('./transferSpirit').cancel(db,'auction',id)
    const nums=new Set([...team(lot.seller).values()].map(p=>p.num))
    let num=1;while(nums.has(num))num++
    run('UPDATE playerRef SET owner=?,local=? WHERE owner=? AND local=?',lot.seller,lot.player,lot.leader,pid)
    run('UPDATE squad SET removed=0,num=? WHERE owner=? AND id=?',num,lot.seller,lot.player)
   }
   run('UPDATE squad SET listed=0 WHERE owner=? AND id=?',lot.seller,lot.player)
   run('UPDATE auctions SET closed=-1 WHERE id=?',id)
  }
  if(detail.complaint!==undefined){
   run('INSERT INTO moderationMail(complaint,owner,stamp,channel,post,scope,days,reason) VALUES(?,?,?,?,?,?,?,?)',
    detail.complaint,m,now,detail.channel,detail.post,op==='ban'?scope:null,op==='ban'?amount:null,reason.trim())
  }
  run('INSERT INTO audit129(at,actor,op,subject,reason,detail) VALUES(?,?,?,?,?,?)',now,actor,op,m||'',reason,JSON.stringify(detail))
  db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 return op==='announce'?{...view(),sent:detail.sent}:inbox?{ok:true}:view()
}
function complain(db,user,{post,reason=''},now){
 if(!Number.isSafeInteger(post)||typeof reason!=='string'||reason.length>300)return {error:1}
 const p=db.prepare('SELECT * FROM posts WHERE id=?').get(post)
 if(!p||p.author===user)return {error:1}
 const forum=/^#(?:[012]|t[1-9][0-9]*)$/.test(p.target)
 if(!forum&&p.target!==user)return {error:1}
 if(db.prepare('SELECT 1 FROM complaints139 WHERE reporter=? AND post=?').get(user,post))return {ok:true}
 if(db.prepare('SELECT count(*) n FROM complaints139 WHERE reporter=? AND created>?').get(user,now-60000).n>=10)return {denied:'Слишком много жалоб. Повторите через минуту.'}
 db.prepare('INSERT INTO complaints139(post,reporter,author,source,msg,sent,created,reason,againstModerator,country) VALUES(?,?,?,?,?,?,?,?,?,(SELECT country FROM offices WHERE owner=?))').run(post,user,p.author,forum?p.target:'mail',p.msg,p.time,now,reason.trim(),Number(role(db,p.author)==='moderator'),user)
 return {ok:true}
}
module.exports={gameBanAccess,permanentGameBan,notices,queue,review,officials,complain,setup,role,maintenance,restriction,renew,handle}
