const {basePlayer,trainingHours,boostCap,marketPrice}=require('./public/progression')
function setup(db){
 require('./transferSpirit').setup(db)
  db.exec(`
    CREATE TABLE IF NOT EXISTS upgrades(owner TEXT, period TEXT, id INTEGER, skill INTEGER, PRIMARY KEY(owner,period));
    CREATE TABLE IF NOT EXISTS practice(owner TEXT PRIMARY KEY, id INTEGER, skill INTEGER, finish INTEGER, intensity INTEGER);
    CREATE TABLE IF NOT EXISTS alerts(owner TEXT PRIMARY KEY,id INTEGER,skill INTEGER);
    CREATE TABLE IF NOT EXISTS purchases(owner TEXT,id INTEGER,price INTEGER,PRIMARY KEY(owner,id));
    CREATE TABLE IF NOT EXISTS tracked(owner TEXT,id INTEGER,PRIMARY KEY(owner,id));
    CREATE TABLE IF NOT EXISTS cups(id INTEGER PRIMARY KEY,host TEXT,name TEXT);
    CREATE TABLE IF NOT EXISTS entrants(cup INTEGER,owner TEXT,PRIMARY KEY(cup,owner));
    CREATE TABLE IF NOT EXISTS clubControl(owner TEXT PRIMARY KEY,lastVisit INTEGER,bot INTEGER DEFAULT 0);
    INSERT OR IGNORE INTO clubControl(owner,lastVisit) SELECT name,seen FROM users WHERE seen>0;
  `)
}
// Guest access lasts as long as the original session cookie.
const sessionSeconds=30*24*60*60
function grantGuestPremium(db,owner=null,now=Date.now()){
  const lifetime=sessionSeconds*1000
  db.prepare(`INSERT INTO identity(owner,premiumUntil)
    SELECT owner,joined+? FROM offices
    WHERE guest=1 AND joined>? AND (? IS NULL OR owner=?)
      AND owner IN (SELECT name FROM sessions)
    ON CONFLICT(owner) DO UPDATE SET premiumUntil=excluded.premiumUntil
    WHERE coalesce(identity.premiumUntil,0)<excluded.premiumUntil`).run(lifetime,now-lifetime,owner,owner)
}
function benefits(db,user,premium,request,now=Date.now(),coach={},office=null){
  const get=(sql,...args)=>db.prepare(sql).get(...args)
  const all=(sql,...args)=>db.prepare(sql).all(...args)
  const run=(sql,...args)=>db.prepare(sql).run(...args)
  const {action,id,skill,intensity}=request
  const month=new Date(now).toISOString().slice(0,7)
  const invalid={error:1}
  const active=pid=>Number.isSafeInteger(pid)&&pid>0&&(pid<=35||office?.incoming?.[pid]||pid>=2000000&&get('SELECT id FROM squad WHERE owner=? AND id=?',user,pid)||get('SELECT id FROM purchases WHERE owner=? AND id=?',user,pid-1000000)||get('SELECT claimed FROM gifts WHERE owner=? AND id=?',user,pid-35)?.claimed)&&!get('SELECT removed FROM squad WHERE owner=? AND id=?',user,pid)?.removed
  const value=(pid,key)=>(office?.incoming?.[pid]||basePlayer(pid)).skills[key]+get('SELECT count(*) AS n FROM upgrades WHERE owner=? AND id=? AND skill=?',user,pid,key).n-(coach.loss?.[pid+"-"+key]||0)
  const practice=()=>get('SELECT id,skill,finish,intensity FROM practice WHERE owner=?',user)
  const pending=practice()
  if(pending&&pending.finish<=now){
    if(active(pending.id)&&value(pending.id,pending.skill)<25){
      run('INSERT OR IGNORE INTO upgrades VALUES(?,?,?,?)',user,'practice-'+pending.finish,pending.id,pending.skill)
      run('INSERT OR REPLACE INTO alerts VALUES(?,?,?)',user,pending.id,pending.skill)
    }
    run('DELETE FROM practice WHERE owner=?',user)
  }
  if(action==='readAlert')run('DELETE FROM alerts WHERE owner=?',user)
  if(['boost','watch','createCup','joinCup'].includes(action)&&!premium)return invalid
  if(action==='boost'&&coach.ages?.[id]?.age>35)return invalid
  if(action==='boost'||action==='train'){
    if(!active(id)||!Number.isInteger(skill)||skill<0||skill>6)return invalid
    if(value(id,skill)>=(action==='boost'?boostCap:25))return {error:action==='boost'?7:1}
    if(action==='boost'){
      const changes=run('INSERT OR IGNORE INTO upgrades VALUES(?,?,?,?)',user,month,id,skill).changes
      if(!changes)return invalid
    }else{
      if(practice()||(!premium&&intensity!==100)||!Number.isInteger(intensity)||intensity<25||intensity>100)return invalid
      const finish=now+3600000*trainingHours(basePlayer(id).age,value(id,skill),intensity)
      run('INSERT INTO practice VALUES(?,?,?,?,?)',user,id,skill,finish,intensity)
    }
  }
  if(action==='release')run('DELETE FROM practice WHERE owner=? AND id=?',user,id)
  const purchases=()=>all('SELECT id,price FROM purchases WHERE owner=?',user)
  const balance=()=>12450000+(office?.adjustment||0)-purchases().reduce((sum,p)=>sum+p.price,0)
  if(action==='buy'||action==='watch'){
    if(!Number.isInteger(id)||id<1||id>60||purchases().some(p=>p.id===id))return invalid
  }
  if(action==='buy'){
    const price=marketPrice(id)
    if(price>balance())return {error:6}
    const rows=all('SELECT id,num,removed FROM squad WHERE owner=?',user)
    const used=new Set(Array.from({length:35},(_,i)=>i+1))
    for(const p of rows)used.delete(p.id)
    for(const p of rows)if(!p.removed)used.add(p.num)
    let num=1
    while(used.has(num))num++
    if(num>99)return {error:3}
    db.exec('BEGIN IMMEDIATE')
    try{
      run('INSERT INTO purchases VALUES(?,?,?)',user,id,price)
      require('./transferSpirit').purchase(db,user,'direct',id,now,basePlayer(id+1000000).temper)
      if(office){
        run('INSERT INTO receipts VALUES(?,?,?)',user,id,now)
        run('DELETE FROM bids WHERE owner=? AND id=?',user,id)
      }
      run('INSERT INTO squad(owner,id,num) VALUES(?,?,?)',user,id+1000000,num)
      run('DELETE FROM tracked WHERE owner=? AND id=?',user,id)
      db.exec('COMMIT')
    }catch(e){db.exec('ROLLBACK');throw e}
    if(office)office.bids=office.bids.filter(b=>b.id!==id)
  }
  if(action==='watch'){
    if(!run('DELETE FROM tracked WHERE owner=? AND id=?',user,id).changes){
      if(get('SELECT count(*) AS n FROM tracked WHERE owner=?',user).n>=50)return {error:4}
      run('INSERT INTO tracked VALUES(?,?)',user,id)
    }
  }
  if(action==='createCup'){
    if(typeof request.title!=='string'||!request.title.trim()||request.title.length>40)return invalid
    const cup=run('INSERT INTO cups(host,name) VALUES(?,?)',user,request.title.trim()).lastInsertRowid
    run('INSERT INTO entrants VALUES(?,?)',cup,user)
  }
  if(action==='joinCup'){
    if(!Number.isInteger(id)||!get('SELECT id FROM cups WHERE id=?',id)||get('SELECT count(*) n FROM entrants WHERE cup=?',id).n>=4)return invalid
    run('INSERT OR IGNORE INTO entrants VALUES(?,?)',id,user)
  }
  const cups=all('SELECT * FROM cups ORDER BY id DESC LIMIT 50').map(c=>{
    const members=all('SELECT owner FROM entrants WHERE cup=? ORDER BY rowid',c.id).map(e=>e.owner)
    return {...c,members}
  })
  const training=practice()
  if(training&&!premium)delete training.finish
  return {month,training,cups,balance:balance(),purchases:purchases(),alert:get('SELECT id,skill FROM alerts WHERE owner=?',user),
    boosts:all('SELECT id,skill,period FROM upgrades WHERE owner=?',user),
    watched:premium?all('SELECT id FROM tracked WHERE owner=?',user).map(r=>r.id):[]}
}
function control(db,user,premium,now=Date.now()){
  const limit=new Date(now)
  const day=limit.getUTCDate()
  limit.setUTCMonth(limit.getUTCMonth()-6,1)
  limit.setUTCDate(Math.min(day,new Date(Date.UTC(limit.getUTCFullYear(),limit.getUTCMonth()+1,0)).getUTCDate()))
  const last=db.prepare('SELECT * FROM clubControl WHERE owner=?').get(user)
  const bot=!!last&&(!!last.bot||(!premium&&last.lastVisit<limit.getTime()))
  db.prepare('INSERT OR REPLACE INTO clubControl VALUES(?,?,?)').run(user,now,Number(bot))
  return bot
}
module.exports={setup,benefits,control,grantGuestPremium,sessionSeconds}
