// GeoNames uses positive IDs. Encode ISO subdivision suffixes separately, preserving leading zeroes.
function regionRows292(regions){
 return Object.entries(regions).map(([iso,names])=>[-parseInt('1'+iso.slice(3),36),names[1],"",names[0],null,null,"",iso])
}
if(typeof module!=='undefined')module.exports=regionRows292
