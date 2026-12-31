const medalText312=(()=>{
 const labels=`Регион не указан|Region not set|Région non précisée|Región sin definir|Region nicht angegeben|Região não indicada
Указать регион|Set region|Choisir une région|Elegir región|Region wählen|Escolher região
Баллы достижений|Achievement points|Points de succès|Puntos de logros|Erfolgspunkte|Pontos de conquistas
Достижения|Achievements|Succès|Logros|Erfolge|Conquistas
Раздел достижений|Category|Catégorie|Categoría|Kategorie|Categoria
Все разделы|All categories|Toutes les catégories|Todas las categorías|Alle Kategorien|Todas as categorias
Статус достижения|Status|Statut|Estado|Status|Estado
Все награды|All awards|Toutes les récompenses|Todos los premios|Alle Auszeichnungen|Todos os prémios
Получены|Earned|Obtenus|Conseguidos|Erreicht|Obtidos
Ближайшие|Next up|À venir|Próximos|Als Nächstes|Próximos
Не получены|Locked|Verrouillés|Bloqueados|Gesperrt|Bloqueados
Поиск награды|Search awards|Rechercher un succès|Buscar logros|Erfolge suchen|Procurar conquistas
Получено|Earned|Obtenu|Conseguido|Erreicht|Obtido
Не получено|Locked|Verrouillé|Bloqueado|Gesperrt|Bloqueado
Прогресс|Progress|Progression|Progreso|Fortschritt|Progresso
баллов|points|points|puntos|Punkte|pontos
Найдено|Results|Résultats|Resultados|Treffer|Resultados
Назад|Previous|Précédent|Anterior|Zurück|Anterior
Вперёд|Next|Suivant|Siguiente|Weiter|Seguinte
Ничего не найдено|No results|Aucun résultat|Sin resultados|Keine Treffer|Sem resultados
Цель|Target|Objectif|Objetivo|Ziel|Objetivo`.split('\n').map(row=>row.split('|'))
 const categories=[
 null,
 'League|Cup|Tactics|Squad|Academy|Club|Transfers|Community|Tournaments',
 'Ligue|Coupe|Tactique|Effectif|Académie|Club|Transferts|Communauté|Tournois',
 'Liga|Copa|Táctica|Plantilla|Academia|Club|Fichajes|Comunidad|Torneos',
 'Liga|Pokal|Taktik|Kader|Akademie|Verein|Transfers|Community|Turniere',
 'Liga|Taça|Tática|Plantel|Academia|Clube|Transferências|Comunidade|Torneios'
 ]
 const objectives=Object.fromEntries(`play|Matches played|Matchs joués|Partidos jugados|Gespielte Spiele|Jogos disputados
win|Wins|Victoires|Victorias|Siege|Vitórias
best|Best player|Meilleur joueur|Mejor jugador|Bester Spieler|Melhor jogador
best0|Goalkeeping|Gardien|Portería|Torwart|Guarda-redes
best1|Defence|Défense|Defensa|Verteidigung|Defesa
best2|Midfield|Milieu|Mediocampo|Mittelfeld|Meio-campo
best3|Attack|Attaque|Ataque|Angriff|Ataque
best4|Wing|Aile|Banda|Flügel|Ala
best5|Passing|Passes|Pases|Passspiel|Passe
best6|Set pieces|Coups de pied arrêtés|Balón parado|Standards|Bolas paradas
best7|Form|Forme|Forma|Form|Forma
best8|Stamina|Endurance|Resistencia|Ausdauer|Resistência
best9|Experience|Expérience|Experiencia|Erfahrung|Experiência
games|Matches played|Matchs joués|Partidos jugados|Gespielte Spiele|Jogos disputados
wins|Matches won|Victoires|Victorias|Siege|Vitórias
goals|Goals scored|Buts marqués|Goles marcados|Erzielte Tore|Golos marcados
clean|Clean sheets|Matchs sans encaisser de but|Partidos sin encajar goles|Spiele ohne Gegentor|Jogos sem sofrer golos
shut|Wins without conceding|Victoires sans encaisser de but|Victorias sin encajar goles|Zu-null-Siege|Vitórias sem sofrer golos
big|Wins by at least three goals|Victoires par 3 buts ou plus|Victorias por 3 goles o más|Siege mit mindestens 3 Toren Vorsprung|Vitórias por 3 ou mais golos
one|Wins by one goal|Victoires par un but|Victorias por un gol|Siege mit einem Tor Vorsprung|Vitórias por um golo
tight|1–0 wins|Victoires 1–0|Victorias por 1–0|1:0-Siege|Vitórias por 1–0
triple|Matches with at least three goals scored|Matchs avec au moins 3 buts marqués|Partidos con 3 o más goles a favor|Spiele mit mindestens 3 eigenen Toren|Jogos com 3 ou mais golos marcados
five|Matches with at least five goals scored|Matchs avec au moins 5 buts marqués|Partidos con 5 o más goles a favor|Spiele mit mindestens 5 eigenen Toren|Jogos com 5 ou mais golos marcados
home|Home wins|Victoires à domicile|Victorias en casa|Heimsiege|Vitórias em casa
away|Away wins|Victoires à l’extérieur|Victorias a domicilio|Auswärtssiege|Vitórias fora
saves|Saves|Arrêts|Paradas|Paraden|Defesas do guarda-redes
busy|Matches with at least three saves|Matchs avec au moins 3 arrêts|Partidos con al menos 3 paradas|Spiele mit mindestens 3 Paraden|Jogos com pelo menos 3 defesas
shots|Shots on goal|Tirs au but|Tiros a puerta|Torschüsse|Remates à baliza
early|Goals before the 16th minute|Buts avant la 16e minute|Goles antes del minuto 16|Tore vor der 16. Minute|Golos antes do minuto 16
late|Goals from the 85th minute onwards|Buts dès la 85e minute|Goles desde el minuto 85|Tore ab der 85. Minute|Golos a partir do minuto 85
half|Matches with goals in both halves|Matchs avec un but à chaque mi-temps|Partidos con goles en ambas mitades|Spiele mit Toren in beiden Hälften|Jogos com golos nas duas partes
brace|Matches with two or more goals by one player|Matchs avec au moins un doublé|Partidos con 2 o más goles de un jugador|Spiele mit mindestens 2 Toren eines Spielers|Jogos com 2 ou mais golos do mesmo jogador
hat|Matches with three or more goals by one player|Matchs avec au moins un triplé|Partidos con 3 o más goles de un jugador|Spiele mit mindestens 3 Toren eines Spielers|Jogos com 3 ou mais golos do mesmo jogador
variety|Matches with three different scorers|Matchs avec 3 buteurs différents|Partidos con 3 goleadores distintos|Spiele mit 3 verschiedenen Torschützen|Jogos com 3 marcadores diferentes
assist|Assists|Passes décisives|Asistencias|Torvorlagen|Assistências
left|Goals from the left wing|Buts par la gauche|Goles por la izquierda|Tore über links|Golos pela esquerda
right|Goals from the right wing|Buts par la droite|Goles por la derecha|Tore über rechts|Golos pela direita
center|Goals through the middle|Buts dans l’axe|Goles por el centro|Tore durch die Mitte|Golos pelo centro
def|Goals by defenders|Buts des défenseurs|Goles de defensas|Tore der Verteidiger|Golos de defesas
mid|Goals by midfielders|Buts des milieux|Goles de centrocampistas|Tore der Mittelfeldspieler|Golos de médios
atk|Goals by forwards|Buts des attaquants|Goles de delanteros|Tore der Stürmer|Golos de avançados
free|Free kick goals|Buts sur coup franc|Goles de falta|Freistoßtore|Golos de livre
corner|Goals from corners|Buts sur corner|Goles de córner|Tore nach Ecken|Golos de canto
pen|Penalties scored|Penalties transformés|Penaltis convertidos|Verwandelte Elfmeter|Penáltis convertidos
counter|Counterattack goals|Buts en contre|Goles de contraataque|Kontertore|Golos em contra-ataque
creative|Goals from special events|Buts sur événements spéciaux|Goles en eventos especiales|Tore aus Sonderereignissen|Golos em eventos especiais
sub|Goals by substitutes|Buts des remplaçants|Goles de suplentes|Jokertore|Golos de suplentes
come|Comeback wins|Victoires après avoir été mené|Victorias tras ir perdiendo|Siege nach Rückstand|Vitórias de virada
fair|Wins without cards|Victoires sans carton|Victorias sin tarjetas|Siege ohne Karten|Vitórias sem cartões
order|Matches with your own instructions|Matchs avec vos consignes|Partidos con instrucciones propias|Spiele mit eigenen Anweisungen|Jogos com instruções próprias
coach|Substitutions made|Remplacements|Sustituciones|Auswechslungen|Substituições
young|Goals by players under 21|Buts de joueurs de moins de 21 ans|Goles de menores de 21 años|Tore von Spielern unter 21|Golos de menores de 21 anos
veteran|Goals by players aged 30 or older|Buts de joueurs de 30 ans et plus|Goles de jugadores de 30 años o más|Tore von Spielern ab 30|Golos de jogadores com 30 anos ou mais
rating|Individual player rating|Note globale d’un joueur|Valoración global de un jugador|Gesamtwertung eines Spielers|Classificação geral de um jogador
youth|Players under 21 in the squad|Moins de 21 ans dans l’effectif|Menores de 21 en la plantilla|Spieler unter 21 im Kader|Menores de 21 no plantel
special|Players with a speciality in the squad|Joueurs avec spécialité dans l’effectif|Jugadores con especialidad en la plantilla|Spieler mit Spezialität im Kader|Jogadores com especialidade no plantel
stars|Stars earned by one player in an official match|Étoiles d’un joueur en un match officiel|Estrellas de un jugador en un partido oficial|Sterne eines Spielers in einem Pflichtspiel|Estrelas de um jogador num jogo oficial
spirit|Team spirit|Esprit d’équipe|Espíritu de equipo|Teamgeist|Espírito de equipa
scouts|Scouting missions|Missions de recrutement|Misiones de ojeadores|Scouting-Aufträge|Missões de observação
countries|Different countries scouted|Pays différents prospectés|Países distintos explorados|Länder mit Scouting-Einsätzen|Países diferentes observados
sign|Academy players signed|Joueurs recrutés à l’académie|Fichajes de la academia|Verpflichtete Akademiespieler|Contratações da academia
weeks|Weekly training reports|Rapports hebdomadaires d’entraînement|Informes semanales de entrenamiento|Trainingswochenberichte|Relatórios semanais de treino
boosts|Individual upgrades|Améliorations individuelles|Mejoras individuales|Individuelle Verbesserungen|Melhorias individuais
capacity|Stadium capacity|Capacité du stade|Capacidad del estadio|Stadionkapazität|Capacidade do estádio
build|Completed stand expansions|Agrandissements de tribunes terminés|Ampliaciones de gradas terminadas|Abgeschlossene Tribünenausbauten|Ampliações de bancadas concluídas
fans|Fan club members|Membres du fan-club|Miembros de la peña|Fanclub-Mitglieder|Membros do clube de fãs
crowd|Attendance at a single official match|Spectateurs en un match officiel|Espectadores en un partido oficial|Zuschauer in einem Pflichtspiel|Espectadores num jogo oficial
tickets|Career ticket revenue|Recettes de billetterie cumulées|Ingresos totales por entradas|Gesamte Ticketeinnahmen|Receita total de bilheteira
contracts|Staff contracts signed|Contrats signés avec le personnel|Contratos firmados con el personal|Abgeschlossene Personalverträge|Contratos com funcionários
sponsor|Sponsorship payments received|Versements des sponsors|Pagos de patrocinadores|Sponsorenzahlungen|Pagamentos de patrocinadores
orders|Matches with submitted instructions|Matchs avec consignes envoyées|Partidos con instrucciones enviadas|Spiele mit abgegebenen Anweisungen|Jogos com instruções enviadas
bought|Players bought|Joueurs achetés|Jugadores comprados|Gekaufte Spieler|Jogadores comprados
sold|Players sold at auction|Joueurs vendus aux enchères|Jugadores vendidos en subasta|Versteigerte Spieler|Jogadores vendidos em leilão
sellers|Different managers you bought players from|Managers vendeurs distincts|Mánagers vendedores distintos|Verschiedene Verkäufer|Vendedores diferentes
buyers|Different managers you sold players to|Managers acheteurs distincts|Mánagers compradores distintos|Verschiedene Käufer|Compradores diferentes
turnover|Revenue from player sales|Recettes des ventes de joueurs|Ingresos por venta de jugadores|Erlös aus Spielerverkäufen|Receita da venda de jogadores
bids|Different auctions entered|Enchères distinctes disputées|Subastas distintas con participación|Verschiedene Auktionen mit Gebot|Leilões distintos disputados
friends|Friends added|Amis ajoutés|Amigos añadidos|Hinzugefügte Freunde|Amigos adicionados
threads|Forum topics created|Sujets créés sur le forum|Temas creados en el foro|Erstellte Forenthemen|Tópicos criados no fórum
press|Club news articles published|Actualités du club publiées|Noticias del club publicadas|Veröffentlichte Vereinsnachrichten|Notícias do clube publicadas
likes|Likes received for club news|Mentions J’aime sur les actualités|Me gusta en noticias del club|Likes für Vereinsnachrichten|Gostos nas notícias do clube
referrals|New managers invited|Nouveaux managers invités|Nuevos mánagers invitados|Eingeladene Manager|Novos gestores convidados
gifts|Gifts collected|Cadeaux récupérés|Regalos recogidos|Abgeholte Geschenke|Presentes recebidos
friendly|Friendly matches completed|Matchs amicaux terminés|Amistosos completados|Beendete Freundschaftsspiele|Amigáveis concluídos
hosts|Custom tournaments launched|Tournois privés lancés|Torneos propios iniciados|Gestartete eigene Turniere|Torneios próprios iniciados
entries|Tournaments entered that have started|Participations à des tournois lancés|Participaciones en torneos iniciados|Teilnahmen an gestarteten Turnieren|Participações em torneios iniciados
private|Matches played in custom tournaments|Matchs en tournois privés|Partidos en torneos privados|Spiele in privaten Turnieren|Jogos em torneios privados
privateWins|Wins in custom tournament matches|Victoires en match de tournoi privé|Partidos ganados en torneos privados|Spielsiege in privaten Turnieren|Vitórias em jogos de torneios privados
privateTitles|Custom tournaments won|Tournois privés remportés|Torneos privados ganados|Gewonnene private Turniere|Torneios privados vencidos
champion|Premier League titles|Titres de Premier League|Títulos de Premier League|Premier-League-Titel|Títulos da Premier League
cupTitle|National cups won|Coupes nationales remportées|Copas nacionales ganadas|Nationale Pokalsiege|Taças nacionais vencidas
privateGoals|Goals scored in custom tournaments|Buts en tournois privés|Goles en torneos privados|Tore in privaten Turnieren|Golos em torneios privados
double|League and cup doubles in the same season|Doublés championnat et coupe nationale|Dobletes de liga y copa nacional|Meisterschaft und Pokal in einer Saison|Dobradinhas de campeonato e taça`.split('\n').map(row=>{const [key,...values]=row.split('|');return [key,values]}))
 return language=>{
  const ui=labels.map(row=>row[language])
  const groups=language?categories[language].split('|'):medals132.groups
  const term=key=>objectives[key][language-1]
  function title(goal){
   if(!language)return goal.name
   const key=goal.key.replace(/^(league|cup)\./,'')
   if(goal.group===2)return key.replace(/^(play|win)/,prefix=>term(prefix)+' · ')
   return (key.startsWith('best')?term('best')+' · ':'')+term(key)
  }
  return {ui,groups,title}
 }
})()
