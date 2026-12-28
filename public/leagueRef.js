// Country letters and a one-based group number stay stable across seasons.
const LeagueRef=(()=>{
 const base=100000
 function id(code,group){
  return base+((code.charCodeAt(0)-65)*26+code.charCodeAt(1)-65)*256+group+1
 }
 function resolve(value){
  if(!Number.isSafeInteger(value)||value<=base||value>=base+676*256)return
  const country=Math.floor((value-base)/256),group=(value-base)%256-1
  const code=String.fromCharCode(65+Math.floor(country/26),65+country%26)
  const list=typeof module==='undefined'?countries:require('./countries')
  if(group>=0&&Object.hasOwn(list,code))return {id:value,code,group}
 }
 return {id,resolve}
})()
if(typeof module!=='undefined')module.exports=LeagueRef
