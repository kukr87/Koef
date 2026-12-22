// A claim and its roster row are committed together.
module.exports=function giftMailbox(db,owner,premium,action,request,now=Date.now()){
  const month=new Date(now).toISOString().slice(0,7)
  const get=(sql,...args)=>db.prepare(sql).get(...args)
  const run=(sql,...args)=>db.prepare(sql).run(...args)
  const mail=()=>db.prepare('SELECT id,period,opened,claimed,created FROM gifts WHERE owner=? ORDER BY id DESC').all(owner)
  const issue=period=>run('INSERT OR IGNORE INTO gifts(owner,period,created) VALUES(?,?,?)',owner,period,now)
  if(premium)issue(month)
  if(request.preview===true&&!premium&&!get('SELECT 1 FROM gifts WHERE owner=?',owner))issue('demo')
  if(action==='openGift'||action==='claimGift'){
    const {giftId}=request
    if(!Number.isSafeInteger(giftId))return {error:1}
    db.exec('BEGIN IMMEDIATE')
    try{
      const gift=get('SELECT opened,claimed FROM gifts WHERE owner=? AND id=?',owner,giftId)
      if(!gift||(!gift.opened&&action==='claimGift')){
        db.exec('ROLLBACK')
        return {error:1}
      }
      if(action==='openGift')run('UPDATE gifts SET opened=1 WHERE id=?',giftId)
      else if(!gift.claimed){
        const taken=new Set(Array.from({length:35},(_,i)=>i+1))
        const rows=db.prepare('SELECT id,num,removed FROM squad WHERE owner=?').all(owner)
        for(const row of rows)taken.delete(row.id)
        for(const row of rows)if(!row.removed)taken.add(row.num)
        let num=1
        while(taken.has(num))num++
        if(num>99){
          db.exec('ROLLBACK')
          return {error:3}
        }
        run('INSERT INTO squad(owner,id,num) VALUES(?,?,?)',owner,giftId+35,num)
        run('UPDATE gifts SET claimed=1 WHERE id=?',giftId)
      }
      db.exec('COMMIT')
    }catch(error){
      db.exec('ROLLBACK')
      throw error
    }
  }
  return {gifts:mail()}
}
