// An index identifies a permanent trio within one national division.
const Officials=(()=>{
 const sizes=[0,30,40,50,70,130,260,320]
 const size=tier=>sizes[tier]??320+60*(tier-7)
 function code(country){return country.charCodeAt(0)*26+country.charCodeAt(1)}
 function member(country,tier,index,role){
   const uid=((code(country)*100+tier)*10000+index)*3+role
   const seed=Math.imul(uid,2654435761)>>>0
   return {uid,seed,role,position:32+seed%19,focus:32+(seed>>>8)%19,strict:32+(seed>>>16)%19}
 }
 function assignment(country,tier,season,serial){
   return {country,tier,season,index:(serial+code(country)+season*7)%size(tier)}
 }
 // Decision review estimates positioning and attention required by the play.
 // Cards themselves are neither a penalty nor a reward.
 function review(crew,log){
   if(log.some(e=>e.decision)){
     const justice=typeof module==='undefined'?Justice:require('./justice')
     return {index:crew.index,...justice.inspect(log)}
   }
   const refs=[0,1,2].map(role=>member(crew.country,crew.tier,crew.index,role))
   const out=refs.map(()=>({calls:0,errors:0,weight:0,cost:0}))
   let yellow=0,red=0,offside=0,previous=-10
   function judge(i,demand,impact,strict=false){
     const r=refs[i],s=out[i]
     const ability=.45*r.position+.55*r.focus-(strict?Math.abs(r.strict-41)*.3:0)
     const gap=demand-ability
     s.calls++
     s.weight+=impact
     s.cost+=impact/(1+Math.exp((2-gap)/4))
     if(gap>=4)s.errors++
   }
   for(const e of log){
     if(!['card','shot','injury'].includes(e.type))continue
     const pressure=(e.minute>=75?2:0)+(e.minute-previous<=3?2:0)+(Math.abs((e.score?.[0]||0)-(e.score?.[1]||0))<=1?1:0)
     previous=e.minute
     if(e.type==='card'){
       if(e.yellow)yellow++
       if(e.dismissed)red++
       judge(0,35+pressure+(e.dismissed?6:0),e.dismissed?3:1,true)
     }else if(e.type==='injury')judge(0,36+pressure,1)
     else{
       if(e.offside)offside++
       const penalty=e.setPiece===2
       const speed=(e.counter?4:0)+(e.creative?2:0)
       judge(0,32+pressure+speed+(penalty?9:e.setPiece!=null?4:0),penalty?3:1,penalty)
       const assistant=(e.side+(e.minute>45?1:0))%2+1
       judge(assistant,33+pressure+speed+(e.offside?7:0),e.offside?3:1)
     }
   }
   const grades=out.map(s=>({calls:s.calls,errors:s.errors,grade:s.weight?Math.round((10-6*s.cost/s.weight)*100)/100:null}))
   return {index:crew.index,yellow,red,offside,grades}
 }
 function standings(tier,results,role=0,base=[]){
   const rows=Array.from({length:size(tier)},(_,index)=>({index,games:0,yellow:0,red:0,offside:0,errors:0,calls:0,total:0}))
   for(const summary of base)if(rows[summary.index])Object.assign(rows[summary.index],summary)
   for(const game of results){
     const row=rows[game.index],g=game.grades[role]
     if(!row||g.grade==null)continue
     row.games++
     row.total+=g.grade
     row.calls+=g.calls
     row.errors+=g.errors
     for(const k of ['yellow','red','offside'])row[k]+=game[k]
   }
   // Four neutral matches temper one-off scores early in a season.
   for(const row of rows)row.rating=row.games?(row.total+32)/(row.games+4):0
   rows.sort((a,b)=>b.rating-a.rating||b.games-a.games||a.index-b.index)
   let rank=0
   rows.forEach((row,i)=>{
     if(!i||row.rating!==rows[i-1].rating||row.games!==rows[i-1].games)rank=i+1
     row.rank=row.games?rank:null
   })
   return rows
 }
 return {size,assignment,member,review,standings}
})()
if(typeof module!=='undefined')module.exports=Officials
