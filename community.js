const engine=require('./public/engine')
const {formations}=require('./public/drills')
function setup(db){
  db.exec(`
    CREATE TABLE IF NOT EXISTS releases(id INTEGER PRIMARY KEY,author TEXT,body TEXT,created INTEGER);
    CREATE TABLE IF NOT EXISTS replies(id INTEGER PRIMARY KEY,release INTEGER,author TEXT,body TEXT,created INTEGER);
    CREATE TABLE IF NOT EXISTS votes(release INTEGER,author TEXT,value INTEGER,PRIMARY KEY(release,author));
    CREATE TABLE IF NOT EXISTS lineupPresets(owner TEXT,title TEXT,plan TEXT,PRIMARY KEY(owner,title));
    CREATE TABLE IF NOT EXISTS orders(owner TEXT,fixture TEXT,plan TEXT,PRIMARY KEY(owner,fixture));
    CREATE TABLE IF NOT EXISTS calendar(season INTEGER PRIMARY KEY,kickoff INTEGER);
  `)
  if(!db.prepare('PRAGMA table_info(releases)').all().some(c=>c.name==='subject'))db.exec("ALTER TABLE releases ADD COLUMN subject TEXT DEFAULT ''")
  const tomorrow=new Date()
  tomorrow.setUTCDate(tomorrow.getUTCDate()+1)
  tomorrow.setUTCHours(20,0,0,0)
  db.prepare('INSERT OR IGNORE INTO calendar VALUES(8,?)').run(tomorrow.getTime())
}
function community(db,user,premium,bot,request,now,chatKey='#league',visitor=null){
  const get=(sql,...p)=>db.prepare(sql).get(...p)
  const all=(sql,...p)=>db.prepare(sql).all(...p)
  const run=(sql,...p)=>db.prepare(sql).run(...p)
  const {action,id,msg,value,formation,lineup}=request
  const invalid={error:1}
  const kickoff=get('SELECT kickoff FROM calendar WHERE season=8').kickoff
  const fixture=request.fixture||(request.cup?'cup-8-64':'league-8-13')
  if(action==='order'&&!require('./contracts').hasCoach(db,user,now))return {error:12}
  if(action==='order'&&get('SELECT 1 FROM calendar WHERE season=9')){
    const f=require('./fixtures'),cal=f.calendar(kickoff,now,f.zoneOf(db,user))
    const starts={}
    const window=f.orderWindow(db,user,now,cal,starts)
    if(!request.fixture||!Object.hasOwn(window,fixture)||!Array.isArray(lineup)||!Array.isArray(request.bench??[]))return invalid
    const medical=JSON.parse(get('SELECT state FROM coaching WHERE owner=?',user)?.state||'{}')
    const injuries=engine.activeInjuries(medical.appearances,starts[fixture],medical.live,require('./auction').recruits(db,user))
    if([...lineup,...(request.bench||[])].some(id=>injuries.has(id)))return invalid
    if(!require('./contracts').hasCoach(db,user,starts[fixture]))return {error:12}
    if([...lineup,...(request.bench||[])].some(id=>window[fixture].includes(id)))return invalid
    if(typeof fixture==='string'&&fixture.startsWith('private-')){
      if(!Array.isArray(lineup)||!Array.isArray(request.bench)||!require('./tournaments').canOrder(db,user,fixture,now,[...lineup,...request.bench]))return invalid
    }
  }
  const presets=()=>all('SELECT title,plan FROM lineupPresets WHERE owner=? ORDER BY rowid DESC',user).map(r=>({title:r.title,plan:JSON.parse(r.plan)}))
  const title=typeof request.title==='string'?request.title.trim():''
  if(action==='removePreset'){
    run('DELETE FROM lineupPresets WHERE owner=? AND title=?',user,title)
    return {presets:presets()}
  }
  if(action==='order'||action==='savePreset'){
    if(bot||!formations.includes(formation)||!Array.isArray(lineup)||lineup.length!==11||new Set(lineup).size!==11)return invalid
    const squad=all('SELECT id,removed FROM squad WHERE owner=?',user)
    const {captain,taker}=request
    if(!lineup.includes(captain)||!lineup.includes(taker))return {error:8}
    const plan={formation,lineup,captain,taker}
    if(request.bench!==undefined){
      const {bench,moves,effort,tactic,subs,zones}=request
      Object.assign(plan,{bench,moves,effort,tactic,subs,zones})
      if(!engine.valid(plan)||bench.some(id=>id!==null&&(!Number.isSafeInteger(id)||id<1)))return invalid
    }
    if([...lineup,...(plan.bench||[]).filter(Boolean)].some(n=>!Number.isSafeInteger(n)||n<1||(n>35&&!squad.some(r=>r.id===n))||squad.some(r=>r.id===n&&r.removed)))return invalid
    if(action==='savePreset'){
      if(!title||title.length>40||!plan.bench)return invalid
      run('INSERT OR REPLACE INTO lineupPresets VALUES(?,?,?)',user,title,JSON.stringify(plan))
      return {presets:presets()}
    }
    run('INSERT OR REPLACE INTO orders VALUES(?,?,?)',user,fixture,JSON.stringify(plan))
  }
  if(action==='publish'||action==='reply'){
    if(typeof msg!=='string'||!msg.trim()||msg.length>(action==='publish'?900:400))return invalid
    if(action==='publish'){
      if(!premium||bot||typeof request.subject!=='string'||!request.subject.trim()||request.subject.length>100)return invalid
      run('INSERT INTO releases(author,body,created,subject) VALUES(?,?,?,?)',user,msg.trim(),now,request.subject.trim())
    }else{
      if(!get('SELECT id FROM releases WHERE id=?',id))return invalid
      run('INSERT INTO replies(release,author,body,created) VALUES(?,?,?,?)',id,user,msg.trim(),now)
    }
  }
  if(action==='vote'){
    if(![-1,1].includes(value)||!get('SELECT id FROM releases WHERE id=?',id))return invalid
    if(!run('DELETE FROM votes WHERE release=? AND author=? AND value=?',id,user,value).changes)
      run('INSERT OR REPLACE INTO votes VALUES(?,?,?)',id,user,value)
  }
  function feed(author){
    const ids=author?'SELECT id FROM releases WHERE author=? ORDER BY id DESC LIMIT 40':'SELECT id FROM releases ORDER BY id DESC LIMIT 40'
    const args=author?[author]:[]
    const posts=all(`SELECT r.*,coalesce(sum(v.value),0) AS score,
      coalesce(max(CASE WHEN v.author=? THEN v.value END),0) AS mine
      FROM releases r LEFT JOIN votes v ON v.release=r.id WHERE r.id IN (${ids}) GROUP BY r.id ORDER BY r.id DESC`,user,...args)
    const comments=all(`SELECT * FROM replies WHERE release IN (${ids}) ORDER BY id`,...args)
    for(const r of posts)r.replies=comments.filter(c=>c.release===r.id)
    return posts
  }
  const releases=feed(),visitorReleases=visitor?feed(visitor):[]
  const posts=[...releases,...visitorReleases]
  const readOrder=fixture=>JSON.parse(get('SELECT plan FROM orders WHERE owner=? AND fixture=?',user,fixture)?.plan||'null')
  const participants=all('SELECT owner FROM identity WHERE premiumUntil>? ORDER BY owner',now).map(r=>r.owner)
  const leagueChat=all("SELECT id,author,msg,time FROM posts WHERE target=? ORDER BY id DESC LIMIT 80",chatKey)
  const authors=new Set([...leagueChat,...posts,...posts.flatMap(p=>p.replies)].map(r=>r.author))
  const faces=Object.fromEntries([...authors].map(name=>[name,require('./managerLook')(db,name,get('SELECT appearance FROM clubs WHERE owner=?',name)?.appearance)]))
  return {presets:presets(),orders:Object.fromEntries(all('SELECT * FROM orders WHERE owner=?',user).map(o=>[o.fixture,JSON.parse(o.plan)])),releases,visitorReleases,order:readOrder('league-8-13'),cupOrder:readOrder('cup-8-64'),kickoff,participants,leagueChat,faces}
}
module.exports={setup,community}
