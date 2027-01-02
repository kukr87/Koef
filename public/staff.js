Object.assign(dictionary,Object.fromEntries(`captain|Капитан|Captain|Capitaine|Capitán|Kapitän|Capitão
taker|Исполнитель стандартов|Set-piece taker|Tireur de coups de pied arrêtés|Lanzador a balón parado|Standardschütze|Bolas paradas
pick21|Выберите игрока|Select player|Choisir un joueur|Elegir jugador|Spieler wählen|Escolher jogador
needRoles|Выберите капитана и исполнителя стандартов из стартового состава.|Choose a captain and a set-piece taker from the starting eleven.|Choisissez un capitaine et un tireur parmi les titulaires.|Elige capitán y lanzador entre los titulares.|Wähle Kapitän und Standardschützen aus der Startelf.|Escolha o capitão e o cobrador entre os titulares.
speed21|Скорость тренировки|Training speed|Vitesse d’entraînement|Velocidad de entrenamiento|Trainingstempo|Velocidade de treino
heal21|Срок лечения|Recovery time|Durée des soins|Tiempo de recuperación|Genesungsdauer|Tempo de recuperação
risk21|Риск травмы|Injury risk|Risque de blessure|Riesgo de lesión|Verletzungsrisiko|Risco de lesão
healed21|Восстановился|Recovered|Rétabli|Recuperado|Genesen|Recuperado
left21|До восстановления|Recovery remaining|Rétablissement dans|Recuperación restante|Restliche Genesungszeit|Tempo de recuperação restante
return21|Возвращение в строй|Return to play|Retour au jeu|Regreso|Rückkehr|Regresso
form21|Рост формы|Form gain|Gain de forme|Mejora de forma|Formzuwachs|Ganho de forma`.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v]})))
function activeGrade(i){
 return data.office.members.includes(i)?data.office.grades[i]:0
}
function hours21(h){
 return Math.floor(h/24)+' '+tr('days')+' · '+(h%24)+(lang===0?' ч':' h')
}
// Retain demo recovery deadlines even after a replay leaves the ten-game archive.
function demoInjuries429(){
 const key='demoInjuries429:'+data.user,now=gameNow293()
 const saved=localStorage.getItem(key)||'{}'
 const active=new Map(Object.entries(JSON.parse(saved)).filter(([,until])=>until>now).map(([id,until])=>[+id,until]))
 for(const game of [currentDemo(),...liveArchive20()]){
   if(!game||game.key||game.started>now)continue
   for(const e of game.events){
     if(e.type!=='injury'||!e.recoveryHours||e.side!==(game.ownSide343??0))continue
     const start=game.started+time32(game,e.minute),until=start+e.recoveryHours*3600000
     if(start<=now&&until>now)active.set(e.out,Math.max(active.get(e.out)||0,until))
   }
 }
 const json=JSON.stringify(Object.fromEntries(active))
 if(json!==saved)localStorage.setItem(key,json)
 return active
}
function staffEffect21(i,level){
 const rate=level*5+'%'
 return [
  tr('spirit')+' <b>+ '+(spiritGain[level]<1?spiritGain[level].toFixed(2):spiritGain[level])+'</b>',
  [tr('heal21'),tr('risk21')].map(label=>'<span class="doctor396">'+label+' <b>−'+rate+'</b></span>').join(' '),
  tr('speed21')+' <b>+'+rate+'</b> · '+tr('risk21')+' +'+[0,3,5,7,10,12][level]+'%',
  tr('form21')+' <b>+'+formLimit[level]+'</b>',
  tr('reserve34')+' · '+priceT(level*10000000)+' / '+tr('week')
 ][i]
}
