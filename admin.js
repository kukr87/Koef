const market=require('./auction')
const offices=require('./office')
const levels=['user','moderator','admin','owner']
const forever=253402300799000
const day=86400000
function setup(db){
 require('./gameClock').setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS complaints139(id INTEGER PRIMARY KEY,post INTEGER,reporter TEXT,author TEXT,source TEXT,msg TEXT,sent INTEGER,created INTEGER,reason TEXT,closedBy TEXT,closedAt INTEGER,UNIQUE(reporter,post));
 CREATE TABLE IF NOT EXISTS roles129(owner TEXT PRIMARY KEY,role TEXT);
 CREATE UNIQUE INDEX IF NOT EXISTS soleOwner129 ON roles129(role) WHERE role='owner';
 CREATE TABLE IF NOT EXISTS blocks129(owner TEXT,scope TEXT,until INTEGER,reason TEXT,PRIMARY KEY(owner,scope));
 CREATE TABLE IF NOT EXISTS audit129(id INTEGER PRIMARY KEY,at INTEGER,actor TEXT,op TEXT,subject TEXT,reason TEXT,detail TEXT);
 CREATE TABLE IF NOT EXISTS config129(id INTEGER PRIMARY KEY,message TEXT);
 CREATE TABLE IF NOT EXISTS edits129(owner TEXT,id INTEGER,profile TEXT,PRIMARY KEY(owner,id));
 CREATE TABLE IF NOT EXISTS refunds129(owner TEXT,id INTEGER,PRIMARY KEY(owner,id));`)
}
function role(db,user){
 return user&&db.prepare('SELECT role FROM roles129 WHERE owner=?').get(user)?.role||'user'
}
function maintenance(db){return db.prepare('SELECT message FROM config129 WHERE id=1').get()?.message||''}
function blocked(db,user,scope){
 return db.prepare('SELECT until,reason FROM blocks129 WHERE owner=? AND scope=? AND until>?').get(user,scope,require('./gameClock').now())
}
function restriction(db,user,action,target){
 if(role(db,user)==='owner')return
 const message=maintenance(db)
 if(message)return {stop:'Технические работы',message}
 if(!user)return
 const scope=action==='post'&&typeof target==='string'&&!target.startsWith('#')?'mail':['board','thread','respond','post','publish','reply','vote'].includes(action)?'forum':null
 const ban=blocked(db,user,'game')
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
 for(const {owner} of db.prepare("SELECT owner FROM roles129 LEFT JOIN identity USING(owner) WHERE role IN ('admin','moderator') AND coalesce(premiumUntil,0)<=?").all(now+day))grant(db,owner,1,now)
}
function check(ok,msg='Проверьте данные'){if(!ok)throw Object.assign(Error(msg),{expected:true})}
function handle(db,actor,q,validTitle){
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
   if(rank===3){
    const clock=require('./gameClock').state()
    const start=get("SELECT 1 FROM sqlite_master WHERE name='calendar'")&&get('SELECT kickoff FROM calendar WHERE season=8')?.kickoff
    out.clock={...clock,number:start?require('./fixtures').calendar(start,clock.now).number:8}
   }
   out.complaints=all('SELECT * FROM complaints139 WHERE closedAt IS NULL ORDER BY id DESC LIMIT 100')
   out.pending=get('SELECT count(*) n FROM complaints139 WHERE closedAt IS NULL').n
   if(!manager)return out
   const club=out.clubs.find(c=>c.owner===manager)
   out.club={...club,blocks:all('SELECT * FROM blocks129 WHERE owner=? AND until>?',manager,now),warnings:all('SELECT * FROM managerViolations WHERE owner=? ORDER BY stamp DESC',manager)}
   if(rank>=2)Object.assign(out.club,get('SELECT stadium,fans FROM clubs WHERE owner=?',manager),{
    allowRename:require('./clubRename').status(db,manager,now).allowed,balance:balance(manager),players:[...team(manager).values()],
    trades:all('SELECT * FROM auctions WHERE (seller=? OR leader=?) AND (closed IS NULL OR closed=1) ORDER BY id DESC',manager,manager),
    buys:all('SELECT p.id,p.price FROM purchases p LEFT JOIN refunds129 r USING(owner,id) WHERE p.owner=? AND r.id IS NULL',manager).map(p=>({...p,name:require('./public/progression').playerName(1000000+p.id)})),
    ledger:all('SELECT * FROM ledger WHERE owner=? ORDER BY at DESC LIMIT 20',manager)
   })
   return out
 }
 if(op==='view')return view()
 if(op==='resolve'){
   check(Number.isSafeInteger(id))
   check(run('UPDATE complaints139 SET closedBy=?,closedAt=? WHERE id=? AND closedAt IS NULL',actor,now,id).changes,'Жалоба уже рассмотрена')
   return view()
 }
 const required=new Map([['role',3],['premium',3],['maintenance',3],['seasonClock',3],['seasonStart',3],['warn',1],['ban',scope==='game'?2:1],['club',2],['player',2],['delete',2],['cash',2],['reverse',2],['refund',2]])
 check(required.has(op)&&rank>=required.get(op),'Недостаточно прав')
 check(typeof reason==='string'&&reason.trim().length>=3&&reason.length<=300,'Укажите причину')
 const m=manager
 if(op!=='maintenance'&&op!=='seasonClock'&&op!=='seasonStart'){
  check(m,'Менеджер не найден')
  check(rank===3||levels.indexOf(role(db,m))<rank,'Нельзя изменять равную или старшую роль')
  if(['role','ban','warn'].includes(op))check(m!==actor,'Нельзя применить к себе')
 }
 const detail={id,scope,amount,role:q.role}
 const ledger=(delta)=>run("INSERT INTO ledger VALUES(?,'admin',?,?)",m,now,delta)
 const free=name=>team(name).size+get('SELECT count(*) n FROM auctions WHERE leader=? AND closed IS NULL',name).n<30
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
   const report=get('SELECT * FROM complaints139 WHERE id=? AND closedAt IS NULL',q.complaint)
   check(report&&report.author===m,'Проверьте автора или обновите список жалоб')
   if(op==='ban')check(amount!==0&&scope===(report.source==='mail'?'mail':'forum'))
   run('UPDATE complaints139 SET closedBy=?,closedAt=? WHERE id=?',actor,now,report.id)
   detail.complaint=report.id
   detail.post=report.post
  }
  if(op==='seasonStart'){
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
  }else if(op==='role'){
   check(levels.slice(0,3).includes(q.role))
   const old=role(db,m)
   check(old!==q.role,'Роль уже назначена')
   detail.before=old
   run('DELETE FROM roles129 WHERE owner=?',m)
   if(q.role!=='user'){
    run('INSERT INTO roles129 VALUES(?,?)',m,q.role)
    if(old==='user')grant(db,m,1,now)
   }
  }else if(op==='premium'){
   check([1,3,6,12,-1].includes(amount))
   grant(db,m,amount,now)
  }else if(op==='warn'){
   run('INSERT INTO managerViolations(owner,stamp,reason) VALUES(?,?,?)',m,now,reason)
  }else if(op==='ban'){
   check(['game','forum','mail'].includes(scope)&&[0,1,3,7,30,-1].includes(amount))
   if(amount===0)run('DELETE FROM blocks129 WHERE owner=? AND scope=?',m,scope)
   else run('INSERT OR REPLACE INTO blocks129 VALUES(?,?,?,?)',m,scope,amount===-1?forever:now+amount*day,reason)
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
  run('INSERT INTO audit129(at,actor,op,subject,reason,detail) VALUES(?,?,?,?,?,?)',now,actor,op,m||'',reason,JSON.stringify(detail))
  db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 return view()
}
function complain(db,user,{post,reason=''},now){
 if(!Number.isSafeInteger(post)||typeof reason!=='string'||reason.length>300)return {error:1}
 const p=db.prepare('SELECT * FROM posts WHERE id=?').get(post)
 if(!p||p.author===user)return {error:1}
 const forum=/^#(?:[012]|t[1-9][0-9]*)$/.test(p.target)
 if(!forum&&p.target!==user)return {error:1}
 if(db.prepare('SELECT 1 FROM complaints139 WHERE reporter=? AND post=?').get(user,post))return {ok:true}
 if(db.prepare('SELECT count(*) n FROM complaints139 WHERE reporter=? AND created>?').get(user,now-60000).n>=10)return {denied:'Слишком много жалоб. Повторите через минуту.'}
 db.prepare('INSERT INTO complaints139(post,reporter,author,source,msg,sent,created,reason) VALUES(?,?,?,?,?,?,?,?)').run(post,user,p.author,forum?p.target:'mail',p.msg,p.time,now,reason.trim())
 return {ok:true}
}
module.exports={complain,setup,role,maintenance,restriction,renew,handle}
