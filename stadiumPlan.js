// Five full rounds to 50k, then six per additional 50k.
function seats(i,n){
 if(n>=17)return 0
 return (i%2?2500:1500)+(n===10||n===16?500:0)
}
function plan(builds){
 const levels=[0,0,0,0],partial=[0,0,0,0]
 let capacity=10000
 // Legacy purchases keep their original receipts and total seat count.
 const old=builds.filter(b=>b.seats==null)
 let left=old.reduce((s,b)=>s+seats(b.stand,0),0)
 capacity+=left
 while(left){
  const n=Math.min(...levels)
  const round=levels.reduce((s,_,i)=>s+seats(i,n),0)
  if(!round)throw Error('Stadium capacity exceeded')
  if(left>=round){levels.fill(n+1);left-=round;continue}
  const counts=[0,0,0,0]
  for(const b of old)counts[b.stand]++
  const order=[0,1,2,3].sort((a,b)=>counts[b]-counts[a])
  const masks=Array.from({length:16},(_,i)=>i).map(mask=>{
   const ids=order.filter((_,i)=>mask&(1<<i))
   return {ids,sum:ids.reduce((s,i)=>s+seats(i,n),0)}
  }).filter(m=>m.sum<=left).sort((a,b)=>b.sum-a.sum)
  for(const i of masks[0].ids)levels[i]++
  partial[levels.indexOf(n)]=left-masks[0].sum
  break
 }
 for(const b of builds)if(b.seats!=null){
  levels[b.stand]++
  partial[b.stand]=0
  capacity+=b.seats
 }
 const increments=levels.map((n,i)=>seats(i,n)-partial[i])
 const allowed=levels.map(n=>n<17&&n===Math.min(...levels))
 const sectorSeats=levels.map((n,i)=>{
  let count=2500+partial[i]
  for(let level=0;level<n;level++)count+=seats(i,level)
  return count
 })
 return {levels,capacity,increments,allowed,sectorSeats}
}
module.exports=plan
