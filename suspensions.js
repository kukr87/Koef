// One ledger per competition. A caution is counted only after the referee's final decision.
function finish(state,type,events,side=0){
 state.bans??={}
 state.cards436??={}
 const counts={...state.cards436[type]?.counts},reasons={}
 for(const e of events){
  if(e.type!=='card'||e.side!==side)continue
  if(e.yellow){
   counts[e.id]=(counts[e.id]||0)+1
   if(counts[e.id]===4){
    delete counts[e.id]
    reasons[e.id]='four'
   }
  }
  if(e.dismissed)reasons[e.id]??=e.second?'second':'red'
 }
 state.cards436[type]={counts,reasons}
 state.bans[type]=Object.keys(reasons).map(Number)
}

// Import retained reports once, preserving existing suspensions from older saves.
function restore(db,user,state){
 if(state.cards436)return
 state.cards436={}
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='finalReports'").get())return
 const read=db.prepare("SELECT json_extract(summary,'$.view.log') log FROM finalReports WHERE fixture=?")
 const history={}
 for(const [key,g] of Object.entries(state.appearances||{}).sort((a,b)=>a[1]?.at-b[1]?.at)){
  const type=key.match(/^\d+-(league|cup)\d+$/)?.[1]
  if(!type||!g||g.forfeit)continue
  const row=read.get(JSON.stringify([user,key]))
  finish(history,type,row?.log?JSON.parse(row.log):[])
 }
 state.cards436=history.cards436||{}
 state.bans??={}
 for(const type of ['league','cup']){
  state.bans[type]=[...new Set([...(state.bans[type]||[]),...(history.bans?.[type]||[])])]
 }
}
function status(state,id){
 const rows=[]
 for(const type of ['league','cup']){
  const book=state.cards436?.[type],count=book?.counts?.[id]||0
  const reason=state.bans?.[type]?.includes(id)?book?.reasons?.[id]||'red':null
  if(reason||count)rows.push({type,count,reason})
 }
 return rows
}
module.exports={finish,restore,status}
