const portraitSkin74=['#f5b27e','#bd734e','#955337','#e29b64','#824632','#ffcb9b','#c68558']
// Independent roll so a haircut never changes the other facial features.
function mohawk262(id){
  return randomFor(Math.imul(id,0x45d9f3b))(100)<3
}
function portrait(id,num,mini=false,look=null,slot="",entrance=null,person=null){
  if(person?.bot)return robot48(mini,{...entrance,num})
  if(String(slot).startsWith('ref27'))entrance={staff:true,ref:true,color:'#ffc52d',club:0}
  const rand=randomFor(id*7331),pick=a=>a[rand(a.length)]
  const choose=(index,options)=>look?options[look[index]]:pick(options)
  const skin=choose(0,portraitSkin74)
  const hair=choose(1,['#251b20','#513023','#181921','#8b4326','#b57a42','#352328'])
  const iris=choose(3,['#6b4831','#488399','#49624e','#342421'])
  const female=look?.[11]==='female'
  const jaw=female?15:look?22:17+rand(13),ear=8+rand(5),eye=look?([6,4.1,7.6][look[16]]??6):5+rand(3),tilt=look?[0,3,14,-12][look[6]]:rand(19)-10
  const nose=female?4:4+rand(5),brow=look?[2,4,7][look[4]]:3+rand(4),spacing=17+rand(5)
  // Keep the original five haircuts for existing player IDs.
  const cuts=[
    'M-46 75Q-59 19 -28 20Q-2 -1 36 11L29 17 51 14Q48 26 41 29Q55 34 45 76L36 52 32 37Q-12 54-34 42Z',
    'M-45 74Q-58 31-32 20Q-14 10 10 16Q46 23 50 53L45 78 36 48Q0 33-36 48Z',
    'M-44 73Q-60 62-53 49Q-67 37-50 27Q-51 9-31 15Q-24 0-8 8Q8 -5 20 9Q41 2 44 21Q65 23 54 43Q64 58 45 74L37 50Q25 57 19 43Q6 54-6 45Q-21 59-34 47Z',
    'M-44 79Q-57 55-49 40L-56 28 -43 31 -48 15 -30 22 -22 7 -10 14 13 3 8 13 36 6 32 21 51 17 44 30Q56 37 45 77L35 44 4 37 -20 47 -34 41Z',
    'M-45 75Q-56 40-42 32Q-30 8-3 16Q19 6 39 27Q54 40 44 80L37 53Q12 54 0 32Q-9 58-41 62L-35 53Z'
    ,'M-46 93Q-63 46-43 25Q-25 6 0 13Q44 2 52 50L45 99 34 56Q6 46-3 27Q-10 50-37 55Z'
    ,'M-43 88Q-68 54-44 23Q-30 0 4 10Q58 1 55 57L43 90Q44 57 27 45Q3 56-33 46Z'
  ]
  // Explicit manager choices only. Keep the seeded player pool unchanged.
  if(look)cuts.push(
    'M-44 72Q-52 21 0 20Q52 21 44 72L39 51L32 48L29 39Q0 34-29 39L-32 48L-39 51Z',
    'M-45 72L-47 44L-40 34L-43 24L-31 26L-29 16L-19 20L-8 11L-4 16L11 10L10 15L27 12L26 18L40 21L38 28L46 31L45 72L39 48L32 42L22 46L16 42L3 49L-2 44L-18 48L-29 44L-38 49Z',
    'M-44 73Q-50 40-38 31Q-41 18-19 15Q8 6 31 19Q50 24 45 73L38 46L28 34Q12 44-17 40L-32 37L-39 49Z',
    'M-45 78Q-61 56-49 33Q-43 12-17 12Q6 0 23 13Q44 7 52 33Q60 57 44 83L39 57Q25 47 20 29Q10 56-27 58L-15 48Q-30 56-38 53Z')
  const highlights276=[
    'M-33 34Q-12 15 25 28Q-7 24-33 34Z',
    'M-37 31L-23 22L-25 28L-8 19L-12 27L6 18L-8 34L-7 28L-24 35L-21 30Z',
    'M-34 30Q-17 10 22 21Q-9 19-34 30M-29 34Q-6 24 25 24Q2 32-29 34M27 29L43 39L30 34Z',
    'M-48 45Q-40 15 11 15Q-28 23-48 45M-35 46Q-16 26 14 19Q1 35-35 46M25 17Q43 18 49 44Q40 27 25 17Z']
  const custom=!look&&id>=1000000000
  if(custom)cuts.push(
    'M-45 74Q-51 43-39 30Q-8 7 32 24Q49 34 45 74L38 48Q0 36-38 48Z',
    'M-45 74L-48 36Q-36 8 12 14L45 4Q57 24 39 34L45 75L33 43Q-3 55-36 41Z',
    'M-45 77Q-51 38-38 32L-39 17Q-19 25-6 6L3 14L26 5L23 18Q56 12 44 78L35 43L-6 39L-35 49Z',
    'M-45 75L-48 36Q-38 13-20 19Q-7 1 12 16Q37 6 46 36L44 76L34 39Q18 51 1 39Q-17 56-36 43Z')
  const earHeight=custom?12+rand(9):16
  const earTilt=custom?3+rand(23):14
  const mouthWidth=custom?.76+rand(46)/100:1
  const originalCut=look?look[2]:rand(id>35?cuts.length:5)
  const crest=!look&&!/^(terrace|ref27|studio)/.test(slot)&&mohawk262(id)
  const variant=look?1:noseVariant363(id)
  const shape=look?.[14]??Math.floor(variant/3)
  const size=look?.[15]??(variant%3)
  const hat=Number.isInteger(look?.[11])&&look[11]>=1&&look[11]<=9
  const cutIndex=hat?0:crest?-1:originalCut
  const ponytail=look&&cutIndex===14
  const cropped=look&&cutIndex>=11&&cutIndex<=12
  const cut=crest?'M-19 33L-23 15 -14 20 -15 7 -6 15 -2 2 4 13 13 4 12 17 22 10 18 29 15 41 3 48 -10 44Z':cuts[cutIndex]
  let beard=look?look[7]:rand(4),smile=look?look[6]:String(slot).startsWith('terrace')?0:rand(4),moustache=look?look[8]:rand(3)===0||beard===2
  if(!look&&person?.age<15){beard=0;moustache=false}
  const both=fn=>[-1,1].map(s=>`<g transform="scale(${s} 1)">${fn(s)}</g>`).join('')
  const key=look?'coach'+slot:(mini?'m':'p')+id+slot
  const facePath=`M-45 65Q-45 23 0 23T45 65L40 106Q39 117 ${jaw} 130Q0 151 -${jaw} 130Q-39 117 -40 106Z`
  const outfit=person?.visitorKit
  if(outfit&&!mini&&!entrance)entrance={color:outfit.colors?.[0]||outfit.kit||'#135fee',pattern:outfit.patterns?.[0],crest228:outfit,field228:true,club:0}
  const shirtColor=outfit?.colors?.[0]||outfit?.kit||kitColor(0)
  return `<svg aria-hidden="true" class="portrait"  preserveAspectRatio="xMidYMax meet" viewBox="${entrance?'-134 0 268 348':look?.[11]>=5?(mini?'-106 -46 212 216':'-130 -46 260 318'):(ponytail||look?.[11]>=2)?(mini?'-94 -26 188 196':'-130 -26 260 298'):mini?'-85 0 170 170':'-130 0 260 272'}">
  <defs>
    <linearGradient id="s${key}" x2="1" y2=".35"><stop stop-color="${skin}"/><stop offset=".6" stop-color="${skin}"/><stop offset="1" stop-color="#462227"/></linearGradient>
  </defs>
  ${(cutIndex===5||cutIndex===6)?`<path fill="${hair}" stroke="#191426" stroke-width="2" d="${cutIndex===5?'M-51 46Q-55 92-68 139L-43 128 -48 151 0 131 47 151 43 130 66 139Q51 104 51 46Z':'M-52 47Q-70 74-54 90Q-73 111-50 127L-55 139 0 133 53 139Q70 118 55 99Q73 70 51 47Z'}"/>`:''}
  ${person?.presentation267?plainTop267(skin,key):(slot==='roster'||entrance?.field228)&&entrance?rosterKit216(entrance,num,skin,person?.style255,key):entrance?entranceKit41({...entrance,num},skin):String(slot).startsWith('terrace')?terraceKit39(skin,slot):String(slot).startsWith('ref27')?refKit27(skin):String(slot).startsWith('scout')?scoutKit404(id,skin):look?managerKit(look,skin):`<g stroke="#191426" stroke-width="2" stroke-linejoin="round">
    <path fill="${skin}" d="M-117 238L-122 276H-90L-84 246Z M117 238L122 276H90L84 246Z"/>
    <path fill="${shirtColor}" d="M-32 141L-88 160Q-108 166-112 191L-125 242 -83 256 -78 237 -75 283H75L78 237 83 256 125 242 112 191Q108 166 88 160L32 141Z"/>
    ${stripes46((outfit||data.club)?.patterns?.[0],shirtColor,'M-32 141L-81 158 -78 237 -75 283H75L78 237 81 158 32 141Z')}
    <path fill="${skin}" d="M-27 105L-31 145Q0 195 31 145L27 105"/>
    <path fill="#4c1926" opacity=".55" stroke="none" d="M-27 118L-29 143 10 157 29 134 26 113Z"/>
    <path fill="#f3fbff" d="M-30 140L0 164 30 140 40 145Q25 169 0 177Q-25 169-40 145Z"/>
  </g>
  ${both(()=>`<path fill="#06153e" opacity=".5" d="M78 181L80 227 61 266 69 234 40 251 72 216Z"/>
  <path fill="white" opacity=".16" d="M41 147L90 164 99 172 37 151Z M34 154L102 177 105 182 30 158Z M84 244L122 231 123 238 84 251Z"/>
  <path fill="#71cbff" d="M10 181L61 167 21 189Z" opacity=".48"/>`)}
  <g transform="translate(31 192) scale(.44)">${shieldArt(0,outfit)}</g>
  ${!mini?sponsorMark(0,250,112,kitInk(shirtColor),outfit?.brand):''}${shirtNumber115(num,shirtColor)}
  `}
  ${person?.style255?.neck?neckInk357(person.style255.neck):''}
  <g ${String(slot).startsWith('studio')?'class="head74"':''} transform="scale(${look?1:.93+rand(13)/100} 1)">
  ${both(()=>`<ellipse cx="43" cy="86" rx="${ear}" ry="${earHeight}" transform="rotate(${earTilt} 43 86)" fill="${skin}" stroke="#38202a" stroke-width="2"/><path d="M44 82Q54 72 46 92" stroke="#632e2e" fill="none" stroke-width="3"/>`)}
  <path fill="url(#s${key})" stroke="#271721" stroke-width="2" d="${facePath}"/>
  <path fill="#5b2029" opacity=".29" d="${cropped?"M42 56L36 59":"M-43 67L-35 46 12 40 30 52"} 26 68 39 67 31 91 16 99 29 101 19 126 8 137 38 114 45 60 ${cropped?"42 56":"29 30 -41 34"}Z"/>
  <path fill="#fff2ce" opacity=".34" d="M-38 91L-26 96 -36 100Z M-31 54L12 51 -24 61Z"/>
  ${both(s=>`<g transform="translate(${spacing} 0)">
    <path fill="#54202a" opacity=".25" d="M-15 70L9 62 20 72 13 85 -9 86Z"/>
    <path fill="white" d="M-12 81Q-1 ${81-eye*2} 13 78Q3 ${81+eye*1.45} -12 81"/>
    <circle cx="-1" cy="79" r="${eye*.81}" fill="${iris}" stroke="#251727"/>
    <circle cx="-1" cy="79" r="2.7"/><circle cx="${s*-2}" cy="77" r="1.45" fill="white"/>
    <path fill="none" stroke="#281923" stroke-width="2.2" d="M-12 81Q-1 ${81-eye*2} 14 78"/>
    <path fill="${hair}" stroke="#281923" stroke-width="1" transform="rotate(${tilt} 0 68) scale(${[.72,1,1.14][look?.[13]]??1} 1)" d="M-14 67L7 ${62-brow} 18 66 7 63 -12 ${66+brow}Z"/>
  </g>`)}
  <g transform="translate(0 99) scale(1 ${custom?.81+rand(36)/100:1}) translate(0 -99)">
  ${look&&look[14]==null?`<path fill="#632626" opacity=".48" d="M2 77L${nose} 97 0 103 -${nose} 98 0 97Z"/>
  <path d="M-${nose} 98L-2 100M5 100L${nose+2} 98" stroke="#522128" stroke-width="2"/>`:noseArt360(shape,size)}
  </g>
  ${beard?`<path fill="${hair}" opacity="${beard===1?.4:.92}" d="M-43 83L-30 108 -17 118 -9 123 9 123 18 117 30 108 43 83 40 111Q35 126 13 139Q0 145-13 139Q-35 126-40 111Z"/>`:''}
  ${moustache?`<path fill="${hair}" d="M-22 115Q-16 102 0 104Q16 102 22 115L0 108Z"/>`:''}
  ${female?`<path fill="#a33e52" stroke="#70293c" d="M-15 112Q-7 108 0 111Q6 108 15 112Q0 126-15 112"/><path d="M-13 112Q0 116 13 112" fill="none" stroke="#692435"/>
  ${both(()=>'<path d="M11 77L36 74L31 79Q24 72 11 77" fill="#251b28"/><circle cx="46" cy="101" r="3" fill="#ffdb87" stroke="#85502b"/>')}`:String(slot).startsWith('studio')?'<g class="mouth22"><path fill="#401826" stroke="#30151a" stroke-width="2" d="M-16 110Q0 106 16 110Q13 127 0 127Q-13 127-16 110Z"/><path fill="#fff4ee" d="M-14 110Q0 108 14 110L11 114H-11Z"/><path fill="#ed8190" d="M-8 123Q0 116 8 123Q0 129-8 123"/></g>':`<path transform="scale(${mouthWidth} 1)" fill="${smile===0?'white':'none'}" stroke="#4c2223" stroke-width="2" stroke-linecap="round" d="${['M-17 110Q0 115 17 110Q0 131-17 110Z','M-14 114Q0 112 14 114','M-15 117Q0 109 16 117','M-13 116Q4 107 14 115'][smile]}"/>`}
  ${(cutIndex===5||cutIndex===6)?`<path fill="${hair}" d="${cutIndex===5?'M-48 52Q-56 90-49 123L-54 165Q-34 143-41 100L-37 54Z M44 47Q57 76 51 121L61 156Q38 143 40 108Z':'M-50 40Q-66 70-49 92Q-64 107-49 136L-47 116Q-39 110-45 86L-39 52Z M44 52Q64 70 50 94Q65 120 43 142L47 111 40 79Z'}"/>`:''}
  ${crest?`<path fill="${hair}" opacity=".28" d="M-45 72Q-48 24 0 22Q48 24 45 72L37 49Q0 24-37 49Z"/>`:''}
  ${ponytail?managerPonytail380(hair):look&&cutIndex===13?managerLocks378(hair):cropped?shortManager377(cutIndex,hair,both):`  <path fill="${hair}" stroke="#201727" stroke-width="2.5" d="${hat?'M-45 76L-48 43H48L45 76L38 52H-38Z':cut}"/>
  <path fill="#fff4cb" opacity="${hat?0:.16}" d="${look&&cutIndex>=7?highlights276[cutIndex-7]:crest?'M-15 25L-6 34 -9 19 0 31 2 16 6 35 15 22 10 38 1 43 -11 37Z':'M-38 33Q-20 15 12 20L-13 26 1 27 -27 36 -22 29Z'}"/>`}

  </g>
  ${hat?headwear281(look[11],look[17]||data.club,look[12]):''}
  ${String(slot).startsWith("terrace")?supporterCap40(slot):""}</svg>`
}

function managerColor256(look){
 return (look[9]===1?['#e1ebfc','#87bdf3','#abbdbf','#f4bac6','#f3e0bb']:['#1a2e54','#185dcc','#364449','#753149','#84704b'])[look[10]]
}
function scoutStitch410(style,tone){
 // Follow the chest panel, clear of lapels, drawstrings and quilting.
 const x=style===0 ? -64 : -61,y=201,angle=-3,scale=style===0 ? .84 : .91
 const light=style===1
 const thread=light?['#394f70','#214765','#344b51','#733d51','#6a5032'][tone]:['#c3cfe0','#d5e6ff','#c5d6cf','#edc2bb','#fff0cc'][tone]
 const letters='M-18 -4Q-26 -6 -26 -1Q-26 1 -22 1Q-17 1 -18 4Q-19 7 -26 5 M-7 -5Q-15 -7 -15 0Q-15 6 -7 4 M-4 -1Q-4 -6 0 -6Q4 -6 4 -1Q4 4 0 4Q-4 4 -4 -1Z M8 -6V1Q8 5 12 5Q16 5 16 1V-5 M19 -5L27 -4M23 -4V6'
 return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-label="SCOUT">
 <path d="M-31 9Q0 4 31 9L17 13Q-6 8 -31 9" fill="#081121" opacity=".09"/>
 <path d="${letters}" transform="translate(.35 1)" stroke="#080e19" opacity=".42" stroke-width="2.9"/>
 <path d="${letters}" stroke="${thread}" stroke-width="2.65"/>
 <path d="${letters}" transform="translate(0 -.55)" stroke="#fff" opacity="${light?.14:.34}" stroke-width=".85" stroke-dasharray=".6 1.4"/>
 <path d="M-14 9L0 12L14 9" stroke="${thread}" stroke-width="1.7" opacity=".82"/>
 </g>`
}
function scoutKit404(id,skin){
 const rand=randomFor(Math.imul(id,104729))
 const clothes=[]
 clothes[9]=rand(7)
 clothes[10]=rand(5)
 return managerKit(clothes,skin,true)
}
function managerKit(look,skin,scout=false){
  const outfit=look[9],color=managerColor256(look)
  const jacket=outfit===0,coat=outfit===2
  const lapels=scout
   ? 'M-38 133L0 261 -44 180 -35 172 -50 163Z M38 133L0 261 44 180 35 172 50 163Z'
   : 'M-38 133L0 261 -59 187 -45 178 -63 168Z M38 133L0 261 59 187 45 178 63 168Z'
  return `<path fill="${managerColor256(look)}" stroke="#111c32" stroke-width="3" d="M-38 136L-94 159Q-116 166-121 209L-130 276H130L121 209Q116 166 94 159L38 136Z"/>
  <path fill="${skin}" d="M-28 103L-33 146 0 176 33 146 28 103Z"/>
  <path fill="#431723" opacity=".38" d="M-28 108L-30 138 7 154 28 130Z"/>
  ${scout&&outfit===6?`<path fill="${color}" d="M-42 146Q0 186 42 146V187H-42Z"/>
  <path fill="none" stroke="#101827" opacity=".55" stroke-width="7" d="M-35 139Q0 186 35 139"/>
  <path fill="none" stroke="#fff" opacity=".2" stroke-width="2" d="M-38 143Q0 192 38 143M-121 221L-91 228M121 221L91 228"/>`:
  scout&&outfit===1?`<path fill="${color}" d="M-35 150L0 169L35 150V275H-35Z"/>
  <path stroke="#283b5255" fill="none" stroke-width="2" d="M-6 162V274M6 162V274M-81 217H-41V248L-61 255L-81 248ZM-81 223H-41"/>
  <path fill="#ffffffaa" stroke="#455774" stroke-width="2" d="M-29 129L0 163L-21 180L-42 141ZM29 129L0 163L21 180L42 141Z"/>
  <g fill="#fff" stroke="#455774"><circle cy="177" r="3"/><circle cy="195" r="3"/><circle cy="266" r="3"/></g>`:
  outfit===3?`<path fill="${color}" d="M-40 154H40V191H-40Z"/>
  <path fill="#09132d" d="M-31 127L0 161L31 127L45 148L22 180L6 166V212H-6V166L-22 180L-45 148Z"/>
  <path fill="none" stroke="#eaca85" stroke-width="2" d="M-43 149L-22 176L-3 161M43 149L22 176L3 161M-122 230L-92 234M122 230L92 234"/>
  <g fill="#eee3bd"><circle cy="179" r="2.7"/><circle cy="197" r="2.7"/></g>`:
  outfit===4?`<path fill="#faf7ed" d="M-39 140L0 208L39 140L27 129L0 157L-27 129Z"/>
  <path fill="#cbd5e6" d="M-31 130L0 159L-18 177L-39 141ZM31 130L0 159L18 177L39 141Z"/>
  <path stroke="#09132e" stroke-width="12" fill="none" d="M-42 139L0 206L42 139"/>
  <path stroke="#e7c788" stroke-width="2" fill="none" d="M-42 139L0 206L42 139"/>`:
  outfit===5?`<path fill="${color}" stroke="#111c32" stroke-width="3" d="M-33 119Q-87 126-76 161L-8 191L76 154Q88 122 32 119L0 158Z"/>
  <path fill="#09122c88" d="M-66 143L0 167L68 136L-6 189Z"/>
  <path fill="none" stroke="#e3e3d9" stroke-width="4" d="M-22 176L-24 237M22 173L25 225"/>
  <path fill="#09132e55" d="M-72 276L-46 246H46L72 276Z"/>`:coat?`<path fill="${color}" stroke="#a1c1df" stroke-width="3" d="M-39 125L0 157 39 125 42 156 0 171 -42 156Z"/>
  <path stroke="#101624" opacity=".45" fill="none" stroke-width="4" d="M-100 176L-88 274M100 176L88 274${scout?'M-115 215H115M-119 250H119':'M-115 210H115M-119 244H119'}"/>
  <path stroke="#d0d7df" stroke-width="3" d="M0 160V275"/><path fill="#c2c8d1" d="M-4 168H4V182H-4Z"/>
  <path fill="#080c19" opacity=".5" d="${scout?'M-83 221H-35V231H-83ZM35 221H83V231H35Z':'M-71 189H-23V201H-71ZM23 189H71V201H23Z'}"/>`:
  `<path fill="#eef4ff" d="M-32 139L0 162 32 139 0 262Z"/>
  <path fill="${look[10]===0?'#9a3347':color}" d="M-13 161H13L5 177 13 251 0 270 -13 251 -5 177Z"/>
  <path fill="white" stroke="#aebdd8" d="M-29 129L0 161 -22 181 -40 143ZM29 129L0 161 22 181 40 143Z"/>
  ${jacket?`<path fill="#020b23" opacity=".62" d="${lapels}"/><path fill="white" d="M52 219L73 210 79 219Z"/>`:''}`}
  ${scout?scoutStitch410(outfit,look[10]):''}
  <path fill="#04102e"  opacity=".23" d="M-94 177L-76 276H-99Z M94 177L76 276H99Z"/>`
}

function shirtNumber115(num,color){
 if(!Number.isInteger(num)||num<1||num>99)return ''
 return `<text class="shirtNumber115" x="-42" y="215" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="31" fill="${kitInk(color)}" stroke="${color}" stroke-width="3" paint-order="stroke">${num}</text>`
}

// Keep the original illustrated arms and head. The neckline follows the V in jersey190.
function rosterKit216(kit,num,skin,style,key){
 return `<g stroke="#191426" stroke-width="2" stroke-linejoin="round">
 ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
   <path fill="${skin}" d="M77 243Q76 258 72 266L47 281L55 309Q82 300 99 285C108 277 110 263 113 241Z"/>
   ${ink255(style?.[s===1?'left':'right'],key+s)}
   <path fill="#562123" opacity=".24" stroke="none" d="M77 251Q94 250 112 245L110 255Q92 261 75 264Z M72 267Q88 270 98 266Q85 276 61 288L55 278Z"/>
 </g>`).join('')}
 </g>
 ${displayShirt190(kit.color,kit.pattern,kit.crest228||data.club,false,{num,sponsor:kit.sponsor,club:kit.field228?kit.club:0})}
 ${style?.armband?sleeveBand267(style.armband,key):''}
 <path fill="${skin}" stroke="#291b25" stroke-width="1.5" d="M-26 105L-28 141Q-24 153 0 167Q24 153 28 141L26 105Z"/>
 <path fill="#562123" opacity=".38" d="M-26 116L-27 141L6 156L27 139L26 116Z"/>`
}

function hatColor288(club,index){
 return [null,'#22252c','#f4f6fa','#cf253b','#245adc','#128451'][index]||club.colors?.[0]||club.kit||'#135fee'
}
function headwear281(kind,club,index){
 const color=hatColor288(club,index),ink=kitInk(color)
 if(kind>=4)return nationalHat360(kind,color,ink)
 if(kind===3)return ushanka358(color)
 if(kind===1)return baseball358(color,ink,club)
 return `<g stroke="#141928" stroke-width="2" stroke-linejoin="round" fill="${color}">
 <path d="M-49 49Q-51 23 -34 1L-10 -20Q-5 -24 3 -21L29 -10Q39 -7 41 3Q49 22 49 47Z"/>
 <path d="M-34 1L-9 -19Q-5 -22 3 -19L31 -8L7 -9Z" fill="#fff4" stroke="none"/>
 <path d="M5 -10L31 -8Q45 -2 48 44L28 38Z" fill="#08163855" stroke="none"/>
 <path d="M-34 1L5 -10L32 -8M5 -10L10 35" fill="none" stroke="#101b3644" stroke-width="1.2"/>
 <path d="M-44 19Q-2 7 44 17M-46 25Q-2 13 46 23" stroke="${ink}" stroke-width="3" fill="none"/>
 <path d="M-51 60L-52 35Q0 26 52 35L51 60Q0 53 -51 60Z"/>
 ${Array.from({length:33},(_,i)=>{const x=i*3-48,y=33+x*x/520;return `<path d="M${x} ${y}v21" stroke="#0003" stroke-width="1.3"/>`}).join('')}
 <path d="M-50 36Q0 28 50 36" stroke="#fff5" stroke-width="1.5" fill="none"/>
 <path d="M-45 41Q-45 23 -32 16L-26 16Q-38 24 -40 40Z" stroke="none" fill="#fff3"/>
 <g stroke="none" transform="translate(-11 32) scale(.35)">${shieldArt(0,club)}</g></g>`
}

function ushanka358(color){
 return `<g stroke="#171721" stroke-width="2" stroke-linejoin="round">
 <path fill="${color}" d="M-55 40L-52 2Q-52 -15 -33 -18Q0 -24 33 -18Q52 -15 52 2L55 40Z"/>
 <path fill="#ffffff30" stroke="none" d="M-49 4Q-48 -18 9 -17L-14 -11Z"/>
 ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
 <path fill="${color}" d="M42 20Q60 13 60 48L64 104Q63 117 48 111L43 96Z"/>
 <path fill="#443c39" d="M43 31L55 29 59 82 57 86 60 99 56 98 55 110 48 105 45 108 43 92 40 88Z"/>
 <path stroke="#8c7965" fill="none" d="M47 52L49 67M53 64L54 81M47 78L49 91M53 92L52 100"/>
 </g>`).join('')}
 <path fill="#554b45" d="M-54 47L-56 20 -52 22Q-53 8 -41 4L-42 1 -25 2 -21 -1 -6 0 0 -3 15 0 26 -1 27 2 43 2 41 5Q55 9 54 23L57 21 54 53 49 51 48 59Q0 49 -48 59L-50 53 -55 56Z"/>
 <path fill="#322e30" stroke="none" d="M-52 45Q0 36 52 45L48 57Q0 47 -48 57Z"/>
 ${Array.from({length:26},(_,i)=>{const x=i*3.9-49,y=5+x*x/290+(i*7)%5;return `<path stroke="#c0ac90" opacity=".38" stroke-width="1.6" d="M${x} ${y+7}l2 -7 1 5m-2 19l2 5m-2 14l2 -6"/>`}).join('')}
 <g stroke="#fcd77c" fill="#b6212a" stroke-width="1.5">
 <circle cy="26" r="16" fill="#79613a" stroke="#dca852" stroke-dasharray="2 1"/>
 <path d="M0 7L5 20 19 21 8 30 12 43 0 35 -12 43 -8 30 -19 21 -5 20Z"/>
 <path d="M-5 21L5 31M-7 24L-2 19M1 19Q12 29 0 31L-5 29 -8 33" stroke-width="2" fill="none"/>
 </g></g>`
}
function baseball358(color,ink,club){
 return `<g stroke="#101725" stroke-width="2" stroke-linejoin="round" fill="${color}">
 <ellipse cy="5" rx="6" ry="3"/>
 <path d="M-52 57L-50 33Q-46 6 0 6Q46 6 50 33L52 57Z"/>
 <path fill="#050c254d" stroke="none" d="M-51 55L-49 33Q-45 13 -15 9Q-35 16 -33 53ZM51 55L49 33Q45 13 15 9Q35 16 33 53Z"/>
 <path d="M-33 49Q-34 12 0 6Q34 12 33 49M0 6V46" stroke="#09132866" fill="none"/>
 <path d="M-30 47Q-31 14 0 8Q31 14 30 47" stroke="#ffffff70" stroke-dasharray="2 2" stroke-width="1" fill="none"/>
 <path d="M-45 32Q-43 13 -14 10L-29 17Z" fill="#fff5" stroke="none"/>
 ${[-39,-18,18,39].map(x=>`<circle cx="${x}" cy="${Math.abs(x)>20?31:21}" r="1.7" fill="#141925" stroke="#fff5" stroke-width="1"/>`).join('')}
 <g transform="translate(-11 14) scale(.35)" stroke="none">${shieldArt(0,club)}</g>
 <path d="M-44 55Q0 35 44 55L39 73Q0 56 -39 73Z" fill="#180e2540" stroke="none"/>
 <path d="M-47 51C-27 40 27 40 47 51C53 55 58 72 46 71C24 56 -24 56 -46 71C-58 72 -53 55 -47 51Z" fill="#111929"/>
 <path d="M-47 50C-26 39 26 39 47 50C55 57 56 72 46 67C23 53 -23 53 -46 67C-56 72 -55 57 -47 50Z"/>
 <path d="M-46 52C-52 60 -52 68 -45 64Q0 40 45 64C52 68 52 60 46 52" fill="none" stroke="${ink}" opacity=".6" stroke-width="1.1" stroke-dasharray="2 1.5"/>
 <path d="M-52 63Q-52 70 -45 66C-21 53 21 53 45 66Q52 70 52 63" stroke="#ffffff66" fill="none" stroke-width="1.4"/>
 </g>`
}

function noseArt360(shape,size){
 const [shade,edge,light]=[
  ['M2 77L7 97 0 103 -7 98 0 96Z','M-7 98L-3 99M4 99L7 98','M-2 83L-3 94'],
  ['M2 82Q1 91 8 94Q7 101 0 100L-8 96 -3 93 1 95Z','M-7 97Q-5 95 -3 98M3 98Q5 95 7 97','M-4 93Q0 90 4 93'],
  ['M1 76L6 85 5 89 9 98 1 105 -6 100 1 99 3 90Z','M-6 100L-2 101M5 101L8 99','M-1 83L0 88 -2 95'],
  ['M2 80L6 93Q13 94 10 100Q0 106 -10 100Q-13 96 -6 94Q0 98 3 94Z','M-9 99Q-7 97 -4 100M4 100Q7 97 9 99','M-4 94Q-1 91 2 94'],
  ['M2 76L8 99 0 105 -6 99 2 97Z','M-5 99L-2 100M4 101L7 99','M-1 86L-3 97']
 ][shape]
 return `<g transform="translate(0 82) scale(${[.76,1,1.23][size]} ${[.82,1,1.12][size]}) translate(0 -82)">
 <path fill="#632626" opacity=".47" d="${shade}"/>
 <path stroke="#532128" stroke-width="1.9" stroke-linecap="round" fill="none" d="${edge}"/>
 <path stroke="#ffe6bd" opacity=".36" stroke-width="2" stroke-linecap="round" fill="none" d="${light}"/></g>`
}
function nationalHat360(kind,color,ink){
 const art={
  4:`<path d="M-2 6L-6 -3 0 -6 4 8Z"/>
  <path d="M-46 51Q-64 44 -55 29Q-45 12 -14 6Q26 -3 59 18Q78 32 49 44L44 54Q-3 43 -46 51Z"/>
  <path fill="#10132255" stroke="none" d="M-54 41Q-6 47 13 20Q46 30 62 24Q69 37 47 43L43 52 -46 49Z"/>
  <path fill="#fff4" stroke="none" d="M-48 32Q-31 7 14 10L-19 19Z"/>
  <path fill="#1e1922" d="M-45 47Q0 39 46 48L44 56Q0 48 -45 55Z"/>
  <circle cx="35" cy="35" r="6" fill="#e8bd60"/><path stroke="#493219" d="M32 35H38M35 32V38"/>`,
  5:`<path fill="#d9a358" d="M-52 40L-26 -22Q-20 -38 0 -31Q20 -38 26 -22L52 40Z"/>
  <path stroke="none" fill="#fff4" d="M-38 24L-20 -25 3 -28 -13 -22 -24 24Z"/>
  <path d="M-42 18Q0 6 42 18L50 35H-50Z"/>
  <path fill="none" stroke="${ink}" d="M-40 24L-30 18 -20 24 -10 16 0 23 10 16 20 24 30 18 40 24"/>
  <path fill="#71442c" d="M-99 9Q0 51 99 9Q93 58 46 57Q0 48 -46 57Q-93 58 -99 9Z"/>
  <path d="M-98 8Q0 46 98 8L95 28Q0 64 -95 28Z"/>
  <path fill="none" stroke="#ffd778" stroke-width="5" d="M-96 12Q0 49 96 12M-92 28Q0 62 92 28"/>
  <path stroke="${ink}" stroke-width="5" stroke-dasharray="3 6" fill="none" d="M-93 20Q0 55 93 20"/>`,
  6:`<path d="M-50 54L-36 -15H36L50 54Q0 42 -50 54Z"/>
  <path stroke="none" fill="#130d2350" d="M18 -12L36 -14 49 53 28 48Z"/>
  <path stroke="none" fill="#fff3" d="M-26 -10L-15 -10 -26 40 -39 44Z"/>
  <ellipse cy="-15" rx="36" ry="8"/><ellipse cy="-15" rx="34" ry="6" fill="#14101f50" stroke="none"/>
  <path d="M0 -15Q46 -30 48 15" stroke-width="4" fill="none"/>
  <path fill="#201720" d="M48 11Q39 22 47 50L52 47 56 51 58 45 63 45Q60 19 48 11Z"/>
  <path stroke="#eab951" stroke-width="5" d="M44 18L53 15"/>`,
  7:`<path fill="#86603b" d="M-93 45Q0 75 93 45L0 12Z"/>
  <path fill="#f4d38b" d="M-95 45L-3 -29Q0 -32 3 -29L95 45Q0 64 -95 45Z"/>
  ${Array.from({length:19},(_,i)=>`<path d="M0 -27L${(i-9)*10} ${54-(i-9)**2/9}" stroke="#a77238" stroke-width=".9" opacity=".68"/>`).join('')}
  <path d="M-20 -15L0 -32 20 -15Q0 -10 -20 -15Z"/>
  <path d="M-87 40Q0 56 87 40L95 45Q0 65 -95 45Z"/>
  <path fill="none" stroke="#976832" stroke-width="1" d="M-44 5Q0 13 44 5M-67 24Q0 35 67 24"/>`,
  8:`<path d="M-51 39L-35 -18Q-28 -28 0 -20Q28 -28 35 -18L51 39Z"/>
  <path fill="#13112155" stroke="none" d="M-31 -16Q0 -8 31 -17L19 -6 -17 -4ZM30 2L44 29 25 26Z"/>
  <path d="M-48 20Q0 10 48 20L49 36H-49Z" fill="#473328"/>
  <path fill="none" stroke="#edc46e" stroke-width="4" stroke-dasharray="3 1" d="M-47 26Q0 16 47 26"/>
  <path d="M33 29Q36 -23 68 -38Q74 -12 33 29Z" fill="#f2ebd2"/>
  <path fill="none" d="M34 27L63 -28M43 13L55 6M49 5L49 -7M54 -6L65 -13"/>
  <path d="M-70 26Q0 43 70 26Q65 49 43 54Q0 44 -43 54Q-65 49 -70 26Z"/>
  <path stroke="${ink}" fill="none" d="M-65 31Q0 49 65 31"/>`,
  9:`<path fill="#fff6df" d="M-51 47L-34 -21 0 -40 34 -21 51 47Z"/>
  <path d="M-4 -38L0 -41 4 -38 3 34H-3Z"/>
  <path fill="#423c38" stroke="none" d="M-34 -19L-18 -29 -41 40 -49 41ZM34 -19L18 -29 41 40 49 41Z" opacity=".2"/>
  ${[-1,1].map(s=>`<g transform="scale(${s} 1)"><path fill="none" stroke="#513622" stroke-width="2.4" d="M15 26Q8 11 19 0Q28 -11 19 -18Q10 -10 18 -7M19 20Q36 5 24 4Q18 6 24 10"/>
  <path d="M0 53L-1 39Q18 15 50 23L53 55Q24 45 0 53Z"/>
  <path stroke="${ink}" stroke-width="2" fill="none" d="M4 42Q24 25 47 30"/></g>`).join('')}`
 }
 return `<g fill="${color}" stroke="#191623" stroke-width="2" stroke-linejoin="round">${art[kind]}</g>`
}

function shortManager377(index,hair,both){
 const shine='<path d="M-26 41Q-19 26 5 28Q-14 30-26 41" fill="#fff6db" opacity=".35"/>'
 const high=index===11
 return shine+both(()=>`<path fill="${hair}" stroke="#261b24" stroke-width="1.6" stroke-linejoin="round" d="${high?'M44 78Q53 36 24 27Q34 35 35 45L33 42 39 56 38 54Z':'M43 83L49 73 48 67 53 70Q56 58 50 49L55 52Q51 41 38 39L43 46 37 44Q43 54 39 62Z'}"/>
 <path fill="none" stroke="#ffebc4" stroke-linecap="round" opacity=".25" stroke-width="1.6" d="${high?'M33 34Q41 41 42 57M39 39Q44 46 45 54':'M44 44Q51 51 51 61M43 49Q47 57 45 68'}"/>`)
}

function managerLocks378(hair){
 const strands=[
  'M-17 23Q-55 23-52 64T-55 114','M14 24Q53 22 52 67T56 108',
  'M-9 19Q-48 18-45 57T-47 93','M12 18Q47 18 45 56T48 99',
  'M-21 21Q-40 33-38 64','M18 20Q42 31 37 59',
  'M-14 16C-14 35-32 33-31 52','M11 16Q28 24 29 48',
  'M-5 15C-4 31-23 33-21 55','M4 17Q21 27 17 43',
  'M3 13C6 29-12 28-10 45','M8 18Q12 30 3 51']
 return `<g stroke-linecap="round" fill="none"><path fill="${hair}" d="M-48 70Q-55 13 0 12Q55 13 48 70L35 45Q0 33-35 45Z"/>
 ${strands.map(d=>`<path d="${d}" stroke="#17131d" stroke-width="12"/><path d="${d}" stroke="${hair}" stroke-width="9"/><path d="${d}" transform="translate(-2 -1)" stroke="#ffe3b4" opacity=".21" stroke-width="2" stroke-dasharray="4 4 1 3"/>`).join('')}</g>`
}

function managerPonytail380(hair){
 return `<g stroke="#201722" stroke-width="2" stroke-linejoin="round" fill="${hair}">
  <path d="M-5 13C-14-12 15-24 31-12Q39-6 40 4L34-2Q37 7 32 13Q29-3 16-3Q9-3 6 13Z"/>
  <path d="M-35 44Q-36 23-10 16L-6 10H7L12 16Q36 23 35 44L26 40Q0 33-26 40Z"/>
  <path fill="none" stroke="#fff0cd" opacity=".24" stroke-width="1.7" stroke-linecap="round" d="M-29 36Q-25 26-7 20M-17 34L-4 20M0 32V20M8 21Q23 26 29 36M-2 5Q4-14 23-11M5 3Q17-14 31-3"/>
  <rect x="-8" y="8" width="17" height="7" rx="3" fill="#232334"/>
  <path stroke="#eab95b" d="M-6 11H7"/>
 </g>`
}
