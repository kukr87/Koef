module.exports=function playedFriendly(db,owner,id,end,minute=89){
 db.exec('CREATE TABLE IF NOT EXISTS friendlies(id INTEGER PRIMARY KEY,host TEXT,guest TEXT,at INTEGER,status INTEGER,result TEXT)')
 const side={at:end,formation:'4-4-2',lineup:[1,2,3,4,5,6,7,8,9,10,11],changes:[{minute,out:1,in:id}]}
 db.prepare("INSERT INTO friendlies(host,guest,at,status,result) VALUES(?,'Opponent',?,1,?)").run(owner,end-7200000,JSON.stringify([side,{}]))
}
