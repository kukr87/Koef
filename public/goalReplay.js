// Coordinates and left/right are from the first row behind the goal.
const GoalReplay=(()=>{
 const duration=4000
 const isSave=e=>e?.type==='shot'&&!e.goal&&!e.offside&&e.variant===0
 const valid=e=>e?.type==='shot'&&e.goal&&!e.offside
 const isMiss=e=>e?.type==='shot'&&!e.goal&&!e.offside&&e.variant>0&&Number.isInteger(e.missReplayId)
 const eligible=e=>valid(e)||isSave(e)||isMiss(e)
 // 17 left, 16 central and 17 right per height. Each family has
 // different approach angles, curve, keeper timing and net contact.
 function variant(id){
   const high=id%100>=50,n=id%50,side=n<17?-1:n<33?0:1
   const k=n<17?n:n<33?n-17:n-33
   const save=id>=100
   const kind=save?(!side?'catch':high&&k%2===0?'tip':'parry'):!side?(high&&k<6?'bar':'clean'):k<5?'post':k<12?'glove':'clean'
   const sign=side||(k%2?1:-1)
   const target=side?side*(2.72+.032*k):(k-7.5)*.064
   const height=high?1.87+(k*7%11)*.034:.135+(k%3)*.019
   return {id,save,high,side,kind,sign,target,height,contact:1.56+(id*7%13)*.022,extension:1.50+(k%9)*.034,origin:(id*37%101-50)*.143,bend:(id*13%17-8)*.082}
 }
 function forEvent(e){
   const fallback=Math.abs((e.id||0)*31+e.minute*17+(e.variant||0)*7)%100
   const v=isSave(e)?variant(100+(e.saveReplayId??fallback)):variant(e.missReplayId??e.replayId??fallback)
   if(e.setPiece===2){v.origin=0;v.distance=11;v.bend*=.24}
   else if(e.setPiece===1||e.header){v.origin*=.38;v.distance=7;v.startHeight=1.82;v.bend*=.24}
   else if(e.lane!=null){
     v.origin=(e.lane-1)*(4+abs(v.origin)*.48)+v.origin*.12
     if(e.setPiece===0)v.distance=21
   }
   if(e.approach==='volley'){v.startHeight=1.05;v.distance=10;v.bend*=.4}
   if(e.approach==='drive'){v.distance=23;v.bend*=.48}
   if(e.approach==='break'){v.distance=8;v.origin*=.6;v.bend*=.18}
   if(e.nutmeg&&valid(e))Object.assign(v,{kind:'nutmeg',high:false,side:0,height:.135,target:0,bend:0})
   if(isMiss(e)){
     const kind=e.variant===1?'over':e.variant===2?'wide':v.id%2?'barOut':'postOut'
     const profile=Math.floor(v.id/2)
     const high=kind==='over'||kind==='barOut'||profile%5>=3
     const side=kind==='barOut'&&profile%3===0?0:v.sign
     Object.assign(v,{kind,miss:true,high,side,profile})
   }
   return v
 }
 const lexicon=[
 ['низом','верхом','в левый угол','по центру ворот','в правый угол','Мяч в сетке!','Вратарь задевает мяч, но тот влетает в сетку!','От штанги в ворота!','От перекладины в сетку!'],
 ['Low','High','into the left corner','down the middle','into the right corner','In the net!','A touch from the keeper, but it goes in!','In off the post!','In off the bar!'],
 ['À ras de terre','En hauteur','à gauche','au centre','à droite','Au fond !','Le gardien dévie le ballon dans le but !','Poteau rentrant !','Barre rentrante !'],
 ['Por bajo','Por alto','a la izquierda','al centro','a la derecha','¡A la red!','¡El portero la toca y entra!','¡Palo y gol!','¡Larguero y gol!'],
 ['Flach','Hoch','ins linke Eck','in die Mitte','ins rechte Eck','Im Netz!','Der Torwart ist dran, doch der Ball geht rein!','Vom Pfosten ins Tor!','Von der Latte ins Tor!'],
 ['Rasteiro','Pelo alto','no canto esquerdo','pelo meio','no canto direito','Na rede!','O goleiro toca, mas ela entra!','Na trave e entra!','No travessão e entra!']]
 const saveLines=[
   ['Вратарь надёжно ловит мяч!','Вратарь отбивает мяч в сторону!','Кончиками пальцев над перекладиной!'],
   ['The keeper holds it!','The keeper palms it away!','Tipped over the bar!'],
   ['Le gardien capte le ballon !','Le gardien repousse sur le côté !','Dévié au-dessus de la barre !'],
   ['¡El portero atrapa el balón!','¡El portero despeja a un lado!','¡Por encima del larguero!'],
   ['Der Torwart hält sicher!','Zur Seite abgewehrt!','Über die Latte gelenkt!'],
   ['O goleiro segura a bola!','O goleiro espalma para o lado!','Desviou por cima do travessão!']]
 function words(e,language){
   const {high,side,kind}=forEvent(e),l=lexicon[language]||lexicon[0]
   if(kind==='nutmeg')return [l[0]+' '+l[3],['Между ног вратаря!','Through the keeper’s legs!','Entre les jambes du gardien !','¡Entre las piernas del portero!','Durch die Beine des Torwarts!','Entre as pernas do goleiro!'][language]]
   if(isSave(e))return [l[+high]+' '+l[3+side],(saveLines[language]||saveLines[0])[['catch','parry','tip'].indexOf(kind)]]
   return [l[+high]+' '+l[3+side],l[5+['clean','glove','post','bar'].indexOf(kind)]]
 }
 function stage(game,e,now=gameNow293()){
   if(!eligible(e))return null
   const start=game.started+time32(game,e.minute)+revealDelay45(game,e)
   if(now<start||now>=start+duration)return null
   return {start,id:forEvent(e).id}
 }
 function overlay(game,e){
   const cue=stage(game,e)
   if(!cue)return ''
   const keeper=game.sides[1-e.side],number=keeper.players[keeper.lineup[0]]?.num||1
   return `<goal-replay data-start="${cue.start}" data-id="${cue.id}" data-shot="${encodeURIComponent(JSON.stringify(forEvent(e)))}" data-number="${Number(number)}"></goal-replay>`
 }
 const {sin,cos,min,max,abs,PI}=Math
 function ease(x){x=max(0,min(1,x));return x*x*(3-2*x)}
 function E(a,b,t){return ease((t-a)/(b-a))}
 // Time, hips, neck, knees, ankles, elbows and wrists in metres.
 const poses=[
 [0, -.15,.86, -.14,1.43, -.44,.49,.18,.48, -.54,.08,.27,.08, -.48,1.12,.21,1.12, -.68,.96,.43,.96],
 [.56,0,.78, .04,1.34, -.32,.38,.35,.38, -.54,.08,.4,.08, -.37,1,.45,1, -.64,.93,.72,.94],
 [.93,.19,.69,.34,1.25, -.21,.38,.5,.37, -.48,.08,.65,.08, -.16,1.05,.72,.99, -.37,1.07,.95,.91],
 [1.21,.54,.92,.84,1.43, .17,.55,.63,.51, -.16,.29,.66,.08, .49,1.54,1.13,1.46, .68,1.87,1.41,1.61],
 [1.56,1.24,1.32,1.73,1.66,.81,1.17,.96,.98, .39,1.17,.54,.85,1.82,1.91,2.02,1.65,2.12,2.11,2.33,1.8],
 [1.81,1.77,1.36,2.3,1.62,1.31,1.34,1.36,1.1, .93,1.52,.96,.96,2.44,1.96,2.52,1.57,2.77,2.12,2.84,1.72],
 [2.08,2.05,1.15,2.62,1.27,1.62,1.28,1.64,.97,1.26,1.57,1.2,.99,2.82,1.61,2.85,1.15,3.12,1.75,3.16,1.21],
 [2.49,2.25,.23,2.84,.27,1.84,.43,1.81,.17,1.58,.84,1.38,.26,3.08,.53,3.1,.12,3.34,.7,3.42,.09],
 [2.79,2.36,.19,2.95,.21,1.93,.28,1.9,.12,1.61,.56,1.48,.08,3.09,.41,3.23,.1,3.4,.32,3.56,.08],
 [3.24,2.38,.19,2.94,.22,1.95,.28,1.92,.11,1.51,.14,1.47,.07,3.03,.42,3.2,.1,3.32,.26,3.53,.07],
 [4,2.36,.19,2.91,.41,1.94,.32,1.91,.12,1.53,.15,1.46,.07,2.9,.49,3.1,.14,3.18,.38,3.39,.08]]
 // Two-handed take. The wrists define the ball position after the catch.
 function catchPose(t,v){
   const reach=E(.78,v.contact,t),recover=E(v.contact,v.contact+.87,t)
   const extend=reach-recover, x=v.target*reach
   const settle=E(v.contact,v.contact+.15,t)*(1-E(v.contact+.15,v.contact+.6,t))
   const lift=v.high?.18*extend:-.45*extend-.04*settle
   const hip=.85+lift,neck=hip+.56-(v.high?0:.15*extend)
   const hands=1.18+(v.high?.83:-.96)*extend
   const p=[t,x,hip,x,neck]
   for(const s of [-1,1])p.push(x+s*(.26+.09*extend),v.high?hip*.5:.42-.33*extend)
   for(const s of [-1,1])p.push(x+s*.34,.08+max(0,lift-.05))
   for(const s of [-1,1])p.push(x+s*(.39-.075*extend),(neck+hands)*.5-(v.high?.08:.12))
   for(const s of [-1,1])p.push(x+s*(.15+.47*(1-reach)),hands)
   return p
 }
 function pose(t,v){
   if(v.kind==='nutmeg'){
     const drop=E(1.21,1.91,t)-.54*E(2.36,3.8,t),late=E(1.74,2.03,t)
     const hip=.83-.38*drop,neck=hip+.56-.09*drop
     const a=.43-.23*late,b=.32-.17*late
     return [t,0,hip,0,neck,-b,.43-.29*drop,b,.43-.29*drop,-a,.08,a,.08,-.42,neck-.29,.42,neck-.29,-.28,hip-.18,.28,hip-.18]
   }
   if(v.kind==='catch')return catchPose(t,v)
   // Commit early on shots down the middle. For a low dive, push off
   // horizontally and extend the lower glove just above the grass.
   const after=t-v.contact
   t-= (v.save?v.contact-v.extension:v.kind==='glove'?.08:v.side?.24:-.18)*E(.05,.7,t)
   t=min(3.999,max(0,t))
 let n=poses.findIndex(p=>p[0]>t),a=poses[n-1],b=poses[n],u=(t-a[0])/(b[0]-a[0])
 let points=a.map((v,i)=>{
 let prev=poses[max(0,n-2)],next=poses[min(poses.length-1,n+1)]
 return v+(b[i]-v)*ease(u)+u*(1-u)*(b[0]-a[0])*((1-u)*(b[i]-prev[i])/(b[0]-prev[0])-u*(next[i]-v)/(next[0]-a[0]))
 })
 if(!v.high&&v.side){
   const drop=E(.95,1.56,t)*(1-E(2.08,2.49,t))
   const heights=[.45,.4,.59,.27,.72,.16,.54,.21,.49,.15]
   heights.forEach((h,i)=>points[2*i+2]+=(h-points[2*i+2])*drop)
 }
 // Settle on the leading hip. The trailing leg follows after impact.
 // The leading wrist yields to the shot before the arm folds on landing.
 if(v.save&&after>0){
   const recoil=E(0,.105,after)*(1-E(.105,.39,after))
   const wrist=v.high?17:19
   points[wrist]-=.095*recoil
   points[wrist+1]+=(v.kind==='tip'?.095:v.high?-.08:.045)*recoil
   points[wrist-4]-=.055*recoil
 }
 const impact=E(2.36,2.51,t)*(1-E(2.51,2.85,t))
 const slide=E(2.34,2.95,t)
 for(let i=0;i<10;i++){
   const leg=i>=2&&i<=5
   const trail=i===2||i===4
   const settle=E(2.49,2.62,t)*(1-E(2.62,2.93,t))
   points[1+2*i]+=.16*slide-(i>=6?.105:0)*E(2.42,2.84,t)
   points[2+2*i]+=(trail?.105:i<2?.035:0)*settle
   points[2+2*i]=max(i<2?.17:.065,points[2+2*i]+(leg?.065:-.045)*impact)
 }
 for(let i=1;i<points.length;i+=2)points[i]*=v.sign
 return points
 }
 function depthAt(t){return .94-.59*E(.9,2.5,t)}
 // Reach into the pitch, then cradle the ball in front of the chest.
 function reachDepth(t,v){
   return .42+(v.high?.08:.26)*(E(.78,v.contact,t)-E(v.contact,v.contact+.87,t))
 }
 function saveFlight(v,points){
   const t=v.contact,p=pose(t,v)
   function held(time){
     const hands=catchPose(time,v)
     return [hands[17]+.15,hands[18],depthAt(time)+reachDepth(time,v)]
   }
   // Project the deflection from the fingertips of the extended arm.
   const i=v.high?8:9
   const angle=Math.atan2(p[2*i+2]-p[2*i-2],p[2*i+1]-p[2*i-3])
   const [x,h,z]=v.kind==='catch'?held(t):[p[2*i+1]+.2*cos(angle),max(.135,p[2*i+2]+.2*sin(angle)),depthAt(t)]
   const hit={t,x,h,z}
   points.push(hit)
   function at(time){
     const dt=time-t
     if(dt<0){
       const a=points[0],u=max(0,(time-a.t)/(t-a.t)),arc=4*u*(1-u)
       return [a.x+(x-a.x)*u+arc*v.bend,a.h+(h-a.h)*u+arc*(v.high?.54:.018),a.z+(z-a.z)*u]
     }
     if(v.kind==='catch')return held(time)
     if(v.kind==='tip'){
       // Clear the crossbar and roof, then drop behind the goal.
       return [x+v.sign*(.25+v.id%6*.14)*dt,max(.135,h+3.65*dt-3.35*dt*dt),z-3.4*dt]
     }
     const speed=2.6+v.id%7*.28
     const travel=(1-Math.exp(-.95*dt))/.95*1.34
     const rise=v.high?.32:1.25+v.id%5*.22
     const height=turfHeight(h,rise,dt,.42+v.id%4*.055)
     return [x+v.sign*speed*travel,height,z+(.65+v.id%5*.26)*travel]
   }
   return {at,points,hit}
 }
 // Physical waypoints (metres). A deflection must touch the moving glove
 // or frame before changing direction. The back net slopes towards the bar.
 // Vertical free flight followed by successively softer turf impacts.
 function turfHeight(h,vy,seconds,elasticity){
   let y=h-.135
   for(let i=0;i<7;i++){
     const speed=Math.sqrt(vy*vy+19.62*y)
     const flight=(vy+speed)/9.81
     if(seconds<flight)return .135+max(0,y+vy*seconds-4.905*seconds*seconds)
     seconds-=flight
     vy=speed*elasticity
     if(vy<.32)break
     y=0
   }
   return .135
 }
 function missFlight(v,points){
   const bar=v.kind==='barOut',post=v.kind==='postOut',frame=bar||post
   const k=v.profile,angle=k%5
   // Vary the contact normal around the cylindrical frame, keeping the
   // centre of the ball one ball radius plus one tube radius from the axis.
   const offset=post?[-.09,-.05,0,.04,-.07][angle]:[-.12,-.08,-.05,-.1,-.03][angle]
   const lateral=bar?(v.side?1.05+k%9*.25:.25):post?3.66+offset:v.kind==='wide'?3.91+k%7*.115:.48+k%9*.32
   const height=bar?2.44+offset:v.kind==='over'?2.72+k%6*.105:(v.high?1.52:.21)+k%7*.095
   const hit={t:1.78,x:v.sign*lateral,h:height,z:frame?Math.sqrt(.191**2-offset**2):0}
   points.push(hit)
   const vx=v.sign*(post?[-3.6,-1.8,.1,1.55,-2.65][angle]:bar?[-.65,1.2,-1.65,.32,.9][angle]:.85)
   const vy=bar?[-5.6,-2.7,-1.1,-4.3,-.4][angle]:post?[-1.35,1.65,2.45,-2.4,.7][angle]:v.high?1.3:.55
   const vz=frame?3.4+k%7*.52:-6
   function at(t){
     const dt=t-hit.t
     if(dt<=0){
       const a=points[0],u=max(0,(t-a.t)/(hit.t-a.t)),arc=4*u*(1-u)
       return [a.x+(hit.x-a.x)*u+arc*v.bend,a.h+(hit.h-a.h)*u+arc*(v.high?.52+.06*angle:.08+.04*angle),a.z+(hit.z-a.z)*u]
     }
     const travel=(1-Math.exp(-.58*dt))/.58
     // A high miss continues over the roof before dropping behind the goal.
     const h=v.kind==='over'?max(.135,hit.h+1.6*dt-3.1*dt*dt):turfHeight(hit.h,vy,dt,.47+.045*(k%4))
     return [hit.x+vx*travel,h,hit.z+vz*travel]
   }
   return {points,hit,at}
 }
 function netPush(dt){
   return dt<=0?0:.86*sin(PI*min(1,dt/.52))*Math.exp(-1.24*dt)
 }
 function trajectory(v){
   const points=[{t:.24,x:v.origin,h:v.startHeight??.135,z:v.distance??16}]
   if(v.miss)return missFlight(v,points)
   if(v.save)return saveFlight(v,points)
   let x=v.target,h=v.height
   if(v.kind==='glove'){
     const t=1.66,p=pose(t,v),i=v.high?8:9
     const a=Math.atan2(p[2*i+2]-p[2*i-2],p[2*i+1]-p[2*i-3])
     const touch={t,x:p[2*i+1]+.21*cos(a),h:max(.135,p[2*i+2]+.21*sin(a)),z:depthAt(t)}
     points.push(touch)
     x=touch.x+v.sign*(.21+.04*(v.id%5))
     h=v.high?min(2.22,touch.h-.28+.09*(v.id%4)):.2+.07*(v.id%5)
   }
   if(v.kind==='nutmeg')points.push({t:1.72,x:0,h:.135,z:depthAt(1.72)})
   if(v.kind==='post')points.push({t:1.75,x:v.sign*3.49,h,z:0})
   if(v.kind==='bar'){
     points.push({t:1.75,x,h:2.27,z:0})
     h=1.34+.13*(v.id%6)
   }
   const hit={t:1.94,x,h,z:-1.8+.16*h+.135}
   points.push(hit)
   function at(t){
     const dt=t-hit.t
     if(dt>0){
       const push=netPush(dt)
       const fall=Math.sqrt((h-.135)/3.7)
       const elapsed=max(0,dt-.14)
       const height=elapsed<fall?h-3.7*elapsed**2:.135+(h-.135)*(.24*sin(PI*E(fall,fall+.55,elapsed))+.06*sin(PI*E(fall+.55,fall+.85,elapsed)))
       return [x+push*.11*v.sign-v.sign*.83*E(.25,1.9,dt),height,hit.z-push+1.14*E(.35,1.62,dt)]
     }
     let i=1
     while(i<points.length-1&&t>points[i].t)i++
     const a=points[i-1],b=points[i],u=max(0,(t-a.t)/(b.t-a.t))
     const arc=i===1?4*u*(1-u):0
     return [a.x+(b.x-a.x)*u+arc*v.bend*(v.kind==='clean'?.32:1),a.h+(b.h-a.h)*u+arc*(v.high?.61:.012),a.z+(b.z-a.z)*u]
   }
   return {at,hit,points}
 }
 function camera(v,flight=trajectory(v)){
 // Look diagonally across the goal from the opposite side of the shot.
 // Pitching down crops the far field. Mirror the camera, not the player number.
 const yaw=(v.miss?.34:v.kind==='catch'?.93:.58)*v.sign, tilt=.245, lateral=sin(yaw), forward=cos(yaw)
 const focus=(v.side?1.02:.28)*v.sign
 const F=v.miss?1240:1510, distance=11.5
 function scaleAt(x,h,z){
   const depth=(x-focus)*lateral+(z+.3)*forward
   return F/(distance+depth*cos(tilt)-(h-1.23)*sin(tilt))
 }
 function P(x,h,z){
   const k=scaleAt(x,h,z),depth=(x-focus)*lateral+(z+.3)*forward
   return [480+((x-focus)*forward-(z+.3)*lateral)*k,270-((h-1.23)*cos(tilt)+depth*sin(tilt))*k]
 }
   // Trim the off-screen run-up, then return to real time at first contact.
   const contact=flight.points[1].t
   let entry=.24
   while(entry<contact){
     const point=flight.at(entry),[x,y]=P(...point),r=scaleAt(...point)*.14
     if(x>=r&&x<=960-r&&y>=r&&y<=540-r)break
     entry+=.01
   }
   const trim=max(0,entry-.67)
   function sample(t){
     if(t>=contact||!trim)return flight.at(t)
     const u=max(0,(t-.67)/(contact-.67))
     // Accelerate the last part of the incoming shot without a speed jump.
     const rate=1-trim/(contact-.67)
     if(t<.67)return flight.at(.67+trim+(t-.67)*rate*rate)
     return flight.at(contact-(contact-.67)*rate*(1-u)/(1-u+rate*u))
   }
   return {P,scaleAt,sample}
 }
 function renderer(canvas,v,number){
 const flight=trajectory(v)
 let c
 const white='#f5faff',gold='#ffe07a',ink='#071224',blue='#1262ef'
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=f;c.fill()}
function path(p,f,w){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(w){c.lineWidth=w;c.strokeStyle=f;c.stroke()}else{c.fillStyle=f;c.fill()}}
function line(a,b,f,w){path([a,b],f,w)}
function label(s,x,y,h,f=white,align='center'){c.textAlign=align;c.font='900 '+h+'px Arial';c.fillStyle=f;c.fillText(s,x,y)}
function grad(y,b,...a){let g=c.createLinearGradient(0,y,0,b);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');oval(x,y,r,r,g)}
 const {P,scaleAt,sample}=camera(v,flight)
function ball(x,h,z,spin){
 let k=scaleAt(x,h,z),r=.135*k
 oval(...P(x,0,z),r,.25*r,'#00171666')
 c.save();c.translate(...P(x,h,z));c.rotate(spin);c.scale(r,r)
 oval(0,0,1.04,1.04,ink);oval(0,0,1,1,white);c.clip()
 for(let j=0;j<5;j++){
 let a=j*PI*.4,b=a+.63
 path([[0,0],[.38*cos(a),.38*sin(a)],[.38*cos(b+.63),.38*sin(b+.63)]],ink)
 line([0,0],[cos(a),sin(a)],ink,.06)
 oval(cos(a),sin(a),.28,.27,ink)
 }
 box(-1,-1,2,2,grad(-1,1,'#ffffff55','#ffffff00','#09254988'));c.restore()
}

 const backdrop=document.createElement('canvas')
 backdrop.width=960;backdrop.height=540
 c=backdrop.getContext('2d')
 box(0,0,960,540,grad(0,540,'#3a9857','#20824e','#07563e'))
 // Cut grass and chalk lines follow the same perspective as the goal.
 for(let z=-6;z<60;z+=4){
   const corners=[[-6,z],[14,z],[14,z+2],[-6,z+2]]
   path(corners.map(([x,d])=>P(x*v.sign,0,d)),'#062e3319')
 }
 for(let i=0;i<8200;i++)box((i*73.115)%960,(i*65.131)%540,1.7,1.2,'#bcffa121')
 for(let z of [0,5.5,16.5]){
   const corners=[[-6,z],[14,z],[14,z+.085],[-6,z+.085]]
   path(corners.map(([x,d])=>P(x*v.sign,0,d)),'#efffeecc')
 }
 for(let i=-22;i<=22;i++){
   const x=i*7.32/44
   line(P(x,0,-1.8),P(x+.7,0,-2.5),'#06281d33',1)
 }
 c=canvas.getContext('2d')
 function keeper(t){
 let points=pose(t,v)
 const z=depthAt(t),scale=scaleAt(points[1],points[2],z)/100
 c.save()
 c.scale(scale,scale)
 const catching=v.kind==='catch'
 const reach=catching?reachDepth(t,v):0
 const lean=catching&&!v.high?(reach-.42)*.88:0
 const p=i=>P(points[1+2*i],points[2+2*i],z+(i>=8?reach:i>=6?reach*.57:i===1?lean:0)).map(n=>n/scale),hip=p(0),neck=p(1)
 let angle=Math.atan2(neck[0]-hip[0],hip[1]-neck[1]),or='#08a976',dk='#16182a'
 let off=(q,x,y)=>[q[0]+x*cos(angle)-y*sin(angle),q[1]+x*sin(angle)+y*cos(angle)]
 let mix=(v,w,l)=>v.map((x,i)=>x+(w[i]-x)*l)
 function tube(a,b,w,f){line(a,b,dk,w+2);line(a,b,f,w);line([a[0],a[1]-w*.25],[b[0],b[1]-w*.25],'#ffffff38',w*.21)}
 oval(...P(points[1],0,z).map(n=>n/scale),46+(v.kind==='catch'?0:83*E(1,2,t)),9,'#012b25aa')
 for(let i of [1,0]){
 let k=p(2+i),foot=p(4+i),el=p(6+i),wrist=p(8+i),side=(i?1:-1)*(catching||v.kind==='nutmeg'?1:v.sign),shoulder=off(neck,side*17,9)
 tube(k,foot,13,or);tube(mix(k,foot,.16),mix(k,foot,.21),13,dk)
 tube(foot,[foot[0]+side*8-9*sin(angle),foot[1]+3],10,'#12162b')
 tube(off(hip,side*8,0),k,16,'#bd744b');tube(off(hip,side*8,-1),mix(hip,k,.56),21,dk)
 if(!catching||side===v.sign)drawArm(shoulder,el,wrist,side)
 }
 function drawArm(shoulder,el,wrist,side){
 if(catching){
   const dx=wrist[0]-shoulder[0],dy=wrist[1]-shoulder[1],d=Math.hypot(dx,dy)||1
   const bend=Math.sqrt(max(0,32**2-(d*.5)**2))
   // A fixed bend direction avoids snapping the elbow as a hand passes shoulder height.
   const sign=v.sign
   el=[shoulder[0]+dx*.5+sign*dy/d*bend,shoulder[1]+dy*.5-sign*dx/d*bend]
 }
 tube(shoulder,el,14,or);tube(el,wrist,11,or)
 let ang=Math.atan2(wrist[1]-el[1],wrist[0]-el[0])
 if(v.kind==='catch'){
   // Keep a visible forearm as the near wrist foreshortens in the oblique view.
   const close=E(.78,v.contact,t)
   const opposite=p(side===1?8:9)
   const grip=v.high?(side===1?PI:0):Math.atan2(opposite[1]-wrist[1],opposite[0]-wrist[0])
   const turn=Math.atan2(sin(grip-ang),cos(grip-ang))
   ang+=close*max(-1.12,min(1.12,turn))
 }
 c.save();c.translate(...wrist);c.rotate(ang);box(-5,-6,8,12,dk);oval(8,0,10,8,white)
 if(catching&&!v.high){
   // Continuous padded backing under the fingers in both camera views.
   const grip=E(v.contact-.18,v.contact,t)
   oval(9,0,10+2*grip,8+5*grip,white)
   for(let j of [-1,1])line([10,j*5],[18,j*4],'#b4c8dc',1.2)
 }
 for(let j=-2;j<=1;j++)line([9,j*3+1],[19-abs(j)*1.4,j*3.6+1],white,3.6)
 line([5,3*side],[11,10*side],white,5);box(6,-5,3,10,blue);c.restore()
 }
 c.save();c.translate(...hip);c.rotate(angle)
 path([[-21,-50],[-12,-57],[12,-57],[21,-50],[17,2],[-17,2]],grad(-55,3,'#35ea98','#08ab77','#036246'))
 for(let j of [-1,1]){line([j*8,-55],[j*21,-50],dk,3);line([j*17,-33],[j*15,-6],'#035447',3)}
 label(String(number),0,-10,30,white)
 box(-6,-65,12,10,'#a85933')
 oval(0,-72,13,15,'#c57948');oval(0,-76,13,14,dk)
 for(let j=-2;j<=2;j++)oval(j*4,-85+abs(j),6,5,'#302839')
 path([[-10,-82],[0,-88],[10,-82],[1,-84]],'#514255')
 c.restore()
 if(v.kind==='catch'){
   const i=v.sign===1?0:1
   drawArm(off(neck,-v.sign*17,9),p(6+i),p(8+i),-v.sign)
 }
 c.restore()
}
function net(t){
 const tau=v.save||v.miss?-1:t-flight.hit.t,stretch=netPush(tau)
 function mesh(i,j){
 const x=i*7.32/44-3.66,h=j*2.44/15,dx=x-flight.hit.x,dy=h-flight.hit.h
 const r=Math.hypot(dx,dy*1.13),delay=tau-r*.105
 const wave=delay>0?.22*sin(delay*20)*Math.exp(-3.1*delay-r*.58)*min(1,r*2):0
 // A smaller pulse returns from the nearest taut support.
 const back=tau-(r+2*min(3.66-abs(flight.hit.x),2.44-flight.hit.h,flight.hit.h))*.105
 const echo=back>0?-.08*sin(back*18)*Math.exp(-3*back-r*.74):0
 const edge=min(1,(2.44-h)*6,(3.66-abs(x))*6,h*7)
 const amp=(stretch*Math.exp(-2.24*r*r)+wave+echo)*edge
 const slack=.1*sin(PI*i/44)*sin(PI*j/15)
 return P(x+(.11*v.sign-.22*dx)*amp,h-.18*dy*amp,-1.8+.16*h-amp-slack)
 }
 let grid=Array.from({length:45},(_,i)=>Array.from({length:16},(_,j)=>mesh(i,j)))
 for(let i=0;i<=44;i++)path([P(i*7.32/44-3.66,2.44,0),...grid[i].slice().reverse()],'#f0fbff77',1.35)
 for(let j=0;j<=15;j++)path([P(-3.66,j*2.44/15,0),...grid.map(g=>g[j]),P(3.66,j*2.44/15,0)],'#f0fbff66',1.1)
 // Cross strands along the sloping sides and roof leave the mouth open.
 for(let n=1;n<10;n++){
   const f=n/10
   path([P(-3.66,0,-1.8*f),P(-3.66,2.44,-1.41*f),P(3.66,2.44,-1.41*f),P(3.66,0,-1.8*f)],'#eaf6ff54',1)
 }
 for(let k of [-3.66,3.66]){line(P(k,0,0),P(k,0,-1.8),white,5);line(P(k,0,-1.8),P(k,2.44,-1.41),'#ccdce4',3)}
 line(mesh(0,15),mesh(44,15),white,3)
 line(mesh(0,0),mesh(44,0),'#e2edefaa',3)
}
return function render(t){
 c.lineJoin='round';c.lineCap='round'
 c.drawImage(backdrop,0,0)
 const [x,h,z]=sample(t),u=E(.24,2,t)
 if(t>.24&&t<flight.hit.t){
   for(let j=1;j<10;j++){
     const [a,b,d]=sample(t-.005*j)
     oval(...P(a,b,d),.11*scaleAt(a,b,d),.09*scaleAt(a,b,d),'#ffffda22')
   }
   glow(...P(x,h,z),.31*scaleAt(x,h,z),'#fffeb5bc')
 }
 const held=v.kind==='catch'&&t>=flight.hit.t
 const spin=held?17:u*17+max(0,t-flight.hit.t)*8
 const behind=v.save?z>depthAt(t)&&!held:z>depthAt(t)
 if(behind)ball(x,h,z,spin)
 keeper(t)
 let frame=[P(-3.66,0,0),P(-3.66,2.44,0),P(3.66,2.44,0),P(3.66,0,0)]
 for(let i=1;i<4;i++){
   const width=.112*scaleAt(i===1?-3.66:i===3?3.66:0,1.2,0)
   line(frame[i-1],frame[i],'#263a47',width+2)
   line(frame[i-1],frame[i],'#c8dce9',width)
   line(frame[i-1],frame[i],white,width*.62)
 }
 const over=(v.kind==='tip'||v.miss)&&z<0
 if(!behind&&!over)ball(x,h,z,spin)
 if(held){
   // Only the fingertips of the nearer glove wrap over the visible face of the ball.
   const [cx,cy]=P(x,h,z),r=.135*scaleAt(x,h,z)
   for(let j=-1;j<=1;j++){
     const base=[cx-v.sign*r,cy+j*r*.26],tip=[cx-v.sign*r*.54,cy+(j+.24)*r*.24]
     line(base,tip,'#7891a9',r*.28)
     line(base,tip,white,r*.19)
   }
 }
 net(t)
 if(over)ball(x,h,z,spin)
 let shade=c.createRadialGradient(480,248,218,480,270,560);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#03101eaa');box(0,0,960,540,shade)
 box(23,20,175,31,ink);oval(39,35,4,4,'#fc4350');label('TRIUMPH',94,41,16,gold);label('LIVE',164,41,14)
 }
 }
 if(typeof customElements!=='undefined'){
   customElements.define('goal-replay',class extends HTMLElement{
     connectedCallback(){
       const canvas=document.createElement('canvas')
       canvas.width=960;canvas.height=540
       this.replaceChildren(canvas)
       const paint=renderer(canvas,this.dataset.shot?JSON.parse(decodeURIComponent(this.dataset.shot)):variant(+this.dataset.id),+this.dataset.number)
       const start=+this.dataset.start
       const frame=()=>{
         const ms=gameNow293()-start
         paint(min(3.999,max(0,ms/1000)))
         if(ms<duration)this.frame=requestAnimationFrame(frame)
         else this.remove()
       }
       frame()
     }
     disconnectedCallback(){cancelAnimationFrame(this.frame)}
   })
 }
 return {duration,valid,isSave,isMiss,eligible,camera,variant,forEvent,trajectory,stage,overlay,words}
})()
if(typeof module!=='undefined')module.exports=GoalReplay
