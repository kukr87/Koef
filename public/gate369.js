const Gate369=(()=>{
 const ticket=250
 const attendance=(capacity,fans)=>Math.min(capacity,Math.round(fans*2.5+capacity*.25))
 const revenue=crowd=>ticket*crowd
 function weekly(history,now,zone){
   const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'})
   const local=at=>{
     const fields=Object.fromEntries(day.formatToParts(at).map(x=>[x.type,x.value]))
     return Date.UTC(+fields.year,+fields.month-1,+fields.day)
   }
   const today=local(now)
   const monday=today-((new Date(today).getUTCDay()+6)%7)*86400000
   const games=history.filter(h=>h.kind==='tickets'&&h.at<=now&&local(h.at)>=monday)
   return {games,total:games.reduce((sum,h)=>sum+h.amount,0)}
 }
 return {ticket,attendance,revenue,weekly}
})()
if(typeof module!=='undefined')module.exports=Gate369
