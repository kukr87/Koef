// Keep the original 12-motif codes intact. New combinations start above
// the reserved ranges for armbands, neck tattoos and headwear.
const sleeveCode=(()=>{
 const count=24
 function encode(side,top,join,bottom){
  if(!['left','right'].includes(side)||![top,join,bottom].every(Number.isInteger)||
     top<0||top>=count||join<0||join>=4||bottom<0||bottom>count)return null
  const legacy=top<12&&bottom<=12,size=legacy?12:count
  return (legacy?18:3000)+((top+(side==='right'?size:0))*4+join)*(size+1)+bottom
 }
 function decode(code){
  if(!Number.isInteger(code)||code<18||code>=7800)return null
  const legacy=code<3000,size=legacy?12:count,n=code-(legacy?18:3000)
  const block=Math.floor(n/(size+1)),side=block>=size*4?'right':'left'
  const top=Math.floor(block/4)%size,join=block%4,bottom=n%(size+1)
  return encode(side,top,join,bottom)===code?{side,top,join,bottom}:null
 }
 return {encode,decode,count}
})()
if(typeof module!=='undefined')module.exports=sleeveCode
