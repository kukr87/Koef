const languages=['Русский','English','Français','Español','Deutsch','Português']
const labels=`Клуб|Club|Club|Club|Verein|Clube
Premium|Premium|Premium|Premium|Premium|Premium
Мир|World|Monde|Mundo|Welt|Mundo
Трансферы|Transfers|Transferts|Fichajes|Transfers|Transferências
Академия|Academy|Académie|Academia|Akademie|Academia
Форум|Forum|Forum|Foro|Forum|Fórum
Правила|Rules|Règles|Reglas|Regeln|Regras
Лайв|Live|Direct|En vivo|Live|Ao vivo
Друзья|Friends|Amis|Amigos|Freunde|Amigos
Почта|Mail|Courrier|Correo|Post|Correio
Менеджер|Manager|Manager|Mánager|Manager|Gestor
Состав|Squad|Effectif|Plantilla|Kader|Plantel
League|League|Ligue|Liga|Liga|Liga
Кубок|Cup|Coupe|Copa|Pokal|Taça
Тренировка|Training|Entraînement|Entrenamiento|Training|Treino
Матчи|Matches|Matchs|Partidos|Spiele|Jogos
Стадион|Stadium|Stade|Estadio|Stadion|Estádio
Персонал|Staff|Personnel|Personal|Personal|Equipa técnica
Болельщики|Fans|Supporters|Afición|Fans|Adeptos
Торги|Auctions|Enchères|Subastas|Auktionen|Leilões
Финансы|Finances|Finances|Finanzas|Finanzen|Finanças
Страна|Country|Pays|País|Land|País
Все матчи|All matches|Tous les matchs|Todos los partidos|Alle Spiele|Todos os jogos
Язык|Language|Langue|Idioma|Sprache|Idioma
Рефералы|Referrals|Parrainage|Referidos|Empfehlungen|Indicações
Выход|Log out|Déconnexion|Salir|Abmelden|Sair
Футбольный менеджер|Football manager|Manager de football|Mánager de fútbol|Fußballmanager|Gestor de futebol
Англия|England|Angleterre|Inglaterra|England|Inglaterra
Premier League|Premier League|Premier League|Premier League|Premier League|Premier League
Онлайн|Online|En ligne|En línea|Online|Online
Сезон|Season|Saison|Temporada|Saison|Temporada
Мой клуб|My club|Mon club|Mi club|Mein Verein|Meu clube
Следующий матч|Next match|Prochain match|Próximo partido|Nächstes Spiel|Próximo jogo
Тур|Round|Journée|Jornada|Spieltag|Jornada
Турнирная таблица|Standings|Classement|Clasificación|Tabelle|Classificação
Команда|Team|Équipe|Equipo|Team|Equipa
И|P|J|PJ|Sp|J
О|Pts|Pts|Pts|Pkt|Pts
Вся таблица|Full table|Classement complet|Ver tabla|Ganze Tabelle|Ver tabela
Форма команды|Team form|Forme|Forma|Teamform|Forma
В|W|V|G|S|V
Н|D|N|E|U|E
П|L|D|P|N|D
Баланс|Balance|Solde|Saldo|Guthaben|Saldo
Подписки|Subscriptions|Abonnements|Suscripciones|Abonnements|Subscrições
Обсуждения|Discussions|Discussions|Debates|Diskussionen|Discussões
Тактика|Tactics|Tactique|Táctica|Taktik|Tática
Сообщение|Message|Message|Mensaje|Nachricht|Mensagem
Ник менеджера|Username|Pseudo|Usuario|Benutzername|Utilizador
Отправить|Send|Envoyer|Enviar|Senden|Enviar
Добавить|Add|Ajouter|Añadir|Hinzufügen|Adicionar
Новости друзей|Friends’ news|Actualités des amis|Noticias de amigos|Freundesnews|Novidades dos amigos
Пока нет записей|No posts yet|Aucun message|Sin mensajes|Keine Beiträge|Sem mensagens
Скоро|Coming soon|Bientôt|Próximamente|Demnächst|Em breve
Пригласить друга|Invite a friend|Inviter un ami|Invitar amigo|Freund einladen|Convidar amigo
Скопировать|Copy|Copier|Copiar|Kopieren|Copiar
Войти|Sign in|Connexion|Entrar|Anmelden|Entrar
Регистрация|Register|Inscription|Registro|Registrieren|Registo
Пароль (от 8 символов)|Password (8+ characters)|Mot de passe (8+ caractères)|Contraseña (8+ caracteres)|Passwort (8+ Zeichen)|Senha (8+ caracteres)
Проверьте данные|Check your details|Vérifiez les données|Revisa los datos|Angaben prüfen|Verifique os dados
Гостевой вход|Guest access|Accès invité|Acceso invitado|Gastzugang|Acesso de convidado
Результаты|Results|Résultats|Resultados|Ergebnisse|Resultados
Завтра|Tomorrow|Demain|Mañana|Morgen|Amanhã
Профиль|Profile|Profil|Perfil|Profil|Perfil
Гость потеряет доступ при выходе. Выйти?|Guests lose access on logout. Log out?|Les invités perdront l’accès. Quitter ?|Los invitados perderán acceso. ¿Salir?|Gäste verlieren den Zugang. Abmelden?|Os convidados perdem o acesso. Sair?
Нет связи|Offline|Hors ligne|Sin conexión|Offline|Sem ligação
Сила|Strength|Force|Nivel|Stärke|Força
Вместимость|Capacity|Capacité|Capacidad|Kapazität|Capacidade
Записаться|Join|Participer|Participar|Teilnehmen|Participar
Победа|Win|Victoire|Victoria|Sieg|Vitória
Тренер|Coach|Entraîneur|Entrenador|Trainer|Treinador
Последние матчи|Recent matches|Derniers matchs|Últimos partidos|Letzte Spiele|Últimos jogos`.split('\n').map(s=>s.split('|'))
