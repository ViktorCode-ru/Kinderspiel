// Texte in 5 Sprachen. Das Spiel nimmt die Systemsprache (oder ?lang=xx), sonst Englisch.
// {n}, {s}, {r} werden ersetzt; Werte, die mit "@" beginnen, sind selbst Text-Schlüssel.
const TEXTS = {
  de: {
    'gfx.pixel': "Pixel-Grafik", 'gfx.comic': "Comic-Grafik",
    title: 'Pausenhof-Champions', 'school.ph': '✏️ Name deiner Schule', 'school.default': 'SCHULE',
    'm.level20': '20 Level', 'm.camp': 'Lehrer-Kampagne', 'm.vs': 'Zu zweit', 'm.host': 'Raum erstellen', 'm.join': 'Beitreten',
    'm.yourCode': 'Dein Code', 'm.enterCode': 'Code eingeben', 'm.ready': '✅ Bereit!',
    'mode.leicht': 'Leicht', 'mode.mittel': 'Mittel', 'mode.monster': 'Monster',
    'win.title': '🏆 Gewonnen!', 'lose.title': '😅 Nochmal?', rotate: 'Bitte drehen',
    'lose.info': '{n} hat gewonnen.', 'win.unlock': '🔓 {n} ist jetzt spielbar!', 'win.final': '🏆 Du hast die ganze Schule gerockt!',
    'camp.title': 'Lehrer-Kampagne', 'camp.final': '👑 Friedrich',
    'char.title': 'Dein Charakter', 'char.name': 'Dein Name', 'char.animal': 'Wähle dein Tier', 'char.new': 'Neu',
    'char.needName': 'Bitte einen Namen eingeben ✏️', 'char.sure': 'Wirklich löschen? 🗑', "tr.new": "🎉 Neuer Trick: {n}", "tr.newMany": "🎉 Neue Tricks: {n}", "tr.next": "Nächster Trick bei {n} ⭐",
    'c.block': '◀ zurück = Block (▼◀ tief)', 'c.giftKiss': '💋 wenn voll (🍎 bei Lehrern)', 'c.giftStar': '⭐ Fleißstern, wenn voll',
    'c.keys': '⌨️ Pfeile · A 👊 · S 🦶 · D 💋',
    'b.round': 'Runde {n}', 'b.go': 'LOS!', 'b.boss': '👑 BOSS!', 'b.teacher': '🎓 {n}!', 'b.final': '👑 FRIEDRICH!', 'b.draw': 'Unentschieden!',
    'b.grabHint': 'Blinkt er rot? Schnell 👊!', 'b.winner': '⭐ {n} ⭐',
    's.r1': 'Runde eins', 's.r2': 'Runde zwei', 's.r3': 'Runde drei', 's.r4': 'Runde vier', 's.r5': 'Runde fünf',
    's.go': 'Los!', 's.stop': 'Stopp!', 's.won': 'Gewonnen!', 's.boss': 'Boss-Kampf!', 's.teacher': 'Lehrer-Kampf! {n}',
    's.final': 'Endkampf! Friedrich!', 's.rocked': 'Du hast die ganze Schule gerockt!',
    'bub.stop': 'STOPP!', 'bub.stopTeacher': 'STOPP! Na gut …',
    'w.hajime': 'Hajime!', 'w.ippon': 'IPPON!', 'w.free': 'Befreit!', 'w.no': 'NÖ!', 'w.miss': 'Daneben!', 'w.apple': '🍎 Für Sie!',
    'w.star': '⭐ Fleißstern!', 'w.kiss': '💋 SCHMATZ!', 'w.block': 'BLOCK!', 'w.rums': 'RUMS!', 'w.puff': 'PUFF!',
    hit0: 'POW!', hit1: 'BAM!', hit2: 'ZACK!', hit3: 'BUMM!', hit4: 'WUMMS!', hit5: 'KLATSCH!', hit6: 'PENG!',
    'n.waiting': '⏳ Warte auf Mitspieler …', 'n.opening': '⏳ Raum wird geöffnet …', 'n.retry': '⏳ Server antwortet nicht – versuche weiter …',
    'n.connecting': '⏳ Verbinde …', 'n.serverDown': '⏳ Server nicht erreichbar – versuche erneut …', 'n.here': '✅ {n} ist da!',
    'n.isReady': '✅ {n} ist bereit', 'n.waitFor': '⏳ Warte auf {n} …', 'n.player': 'Mitspieler', 'n.left': '{n} hat das Spiel verlassen 👋',
    'n.gone': '{n} ist weg 👋', 'n.lost': 'Verbindung weg 📡', 'n.lostWhy': 'Verbindung weg 📡 ({r})', 'n.noInternet': 'Keine Internetverbindung 😕',
    'n.noRoom': 'Raum nicht gefunden 🤷 Nochmal?', 'n.fail': 'Verbindung klappt nicht 😕 Nochmal?', 'n.failWhy': 'Verbindung klappt nicht 😕 ({r})',
    'n.reconnect': '📡 Verbindung unterbrochen – verbinde neu … {s} s', 'n.away': '⏸️ {n} ist kurz weg …', 'n.wobbly': '📡 Verbindung wackelt …',
    'n.won': '🏆 Gewonnen!', 'n.lostMatch': '😅 Knapp verloren!', 'n.letsgo': '🔁 Los geht\'s!', 'n.again': '🔁 {n} will nochmal!',
    'r.noAnswer': 'keine Antwort', 'r.closed': 'Kanal geschlossen', 'r.server': 'Server-Verbindung unterbrochen',
  },
  en: {
    'gfx.pixel': "Pixel graphics", 'gfx.comic': "Comic graphics",
    title: 'Playground Champions', 'school.ph': '✏️ Name of your school', 'school.default': 'SCHOOL',
    'm.level20': '20 Levels', 'm.camp': 'Teacher Campaign', 'm.vs': 'Two players', 'm.host': 'Create room', 'm.join': 'Join',
    'm.yourCode': 'Your code', 'm.enterCode': 'Enter code', 'm.ready': '✅ Ready!',
    'mode.leicht': 'Easy', 'mode.mittel': 'Medium', 'mode.monster': 'Monster',
    'win.title': '🏆 You won!', 'lose.title': '😅 Again?', rotate: 'Please rotate',
    'lose.info': '{n} won.', 'win.unlock': '🔓 {n} is now playable!', 'win.final': '🏆 You rocked the whole school!',
    'camp.title': 'Teacher Campaign', 'camp.final': '👑 Friedrich',
    'char.title': 'Your character', 'char.name': 'Your name', 'char.animal': 'Choose your animal', 'char.new': 'New',
    'char.needName': 'Please enter a name ✏️', 'char.sure': 'Really delete? 🗑', "tr.new": "🎉 New trick: {n}", "tr.newMany": "🎉 New tricks: {n}", "tr.next": "Next trick at {n} ⭐",
    'c.block': '◀ back = block (▼◀ low)', 'c.giftKiss': '💋 when full (🍎 vs. teachers)', 'c.giftStar': '⭐ gold star when full',
    'c.keys': '⌨️ Arrows · A 👊 · S 🦶 · D 💋',
    'b.round': 'Round {n}', 'b.go': 'GO!', 'b.boss': '👑 BOSS!', 'b.teacher': '🎓 {n}!', 'b.final': '👑 FRIEDRICH!', 'b.draw': 'Draw!',
    'b.grabHint': 'Is he flashing red? Quick 👊!', 'b.winner': '⭐ {n} ⭐',
    's.r1': 'Round one', 's.r2': 'Round two', 's.r3': 'Round three', 's.r4': 'Round four', 's.r5': 'Round five',
    's.go': 'Go!', 's.stop': 'Stop!', 's.won': 'You won!', 's.boss': 'Boss fight!', 's.teacher': 'Teacher fight! {n}',
    's.final': 'Final fight! Friedrich!', 's.rocked': 'You rocked the whole school!',
    'bub.stop': 'STOP!', 'bub.stopTeacher': 'STOP! Oh, all right …',
    'w.hajime': 'Hajime!', 'w.ippon': 'IPPON!', 'w.free': 'Escaped!', 'w.no': 'NOPE!', 'w.miss': 'Missed!', 'w.apple': '🍎 For you!',
    'w.star': '⭐ Gold star!', 'w.kiss': '💋 SMOOCH!', 'w.block': 'BLOCK!', 'w.rums': 'THUD!', 'w.puff': 'POOF!',
    hit0: 'POW!', hit1: 'BAM!', hit2: 'WHAM!', hit3: 'BOOM!', hit4: 'SMACK!', hit5: 'THWACK!', hit6: 'ZAP!',
    'n.waiting': '⏳ Waiting for a player …', 'n.opening': '⏳ Opening room …', 'n.retry': '⏳ Server not answering – still trying …',
    'n.connecting': '⏳ Connecting …', 'n.serverDown': '⏳ Server not reachable – trying again …', 'n.here': '✅ {n} is here!',
    'n.isReady': '✅ {n} is ready', 'n.waitFor': '⏳ Waiting for {n} …', 'n.player': 'Player', 'n.left': '{n} left the game 👋',
    'n.gone': '{n} is gone 👋', 'n.lost': 'Connection lost 📡', 'n.lostWhy': 'Connection lost 📡 ({r})', 'n.noInternet': 'No internet connection 😕',
    'n.noRoom': 'Room not found 🤷 Try again?', 'n.fail': 'Can\'t connect 😕 Try again?', 'n.failWhy': 'Can\'t connect 😕 ({r})',
    'n.reconnect': '📡 Connection interrupted – reconnecting … {s} s', 'n.away': '⏸️ {n} is away for a moment …', 'n.wobbly': '📡 Connection is shaky …',
    'n.won': '🏆 You won!', 'n.lostMatch': '😅 Close one!', 'n.letsgo': '🔁 Here we go!', 'n.again': '🔁 {n} wants a rematch!',
    'r.noAnswer': 'no answer', 'r.closed': 'channel closed', 'r.server': 'server connection lost',
  },
  fr: {
    'gfx.pixel': "Graphismes pixel", 'gfx.comic': "Graphismes BD",
    title: 'Champions de la récré', 'school.ph': '✏️ Nom de ton école', 'school.default': 'ÉCOLE',
    'm.level20': '20 niveaux', 'm.camp': 'Campagne des profs', 'm.vs': 'À deux', 'm.host': 'Créer une salle', 'm.join': 'Rejoindre',
    'm.yourCode': 'Ton code', 'm.enterCode': 'Entre le code', 'm.ready': '✅ Prêt !',
    'mode.leicht': 'Facile', 'mode.mittel': 'Moyen', 'mode.monster': 'Monstre',
    'win.title': '🏆 Gagné !', 'lose.title': '😅 Encore ?', rotate: 'Tourne l\'écran',
    'lose.info': '{n} a gagné.', 'win.unlock': '🔓 {n} est maintenant jouable !', 'win.final': '🏆 Tu as conquis toute l\'école !',
    'camp.title': 'Campagne des profs', 'camp.final': '👑 Friedrich',
    'char.title': 'Ton personnage', 'char.name': 'Ton nom', 'char.animal': 'Choisis ton animal', 'char.new': 'Nouveau',
    'char.needName': 'Entre un nom, s\'il te plaît ✏️', 'char.sure': 'Vraiment supprimer ? 🗑', "tr.new": "🎉 Nouvelle figure : {n}", "tr.newMany": "🎉 Nouvelles figures : {n}", "tr.next": "Prochaine figure à {n} ⭐",
    'c.block': '◀ arrière = parade (▼◀ basse)', 'c.giftKiss': '💋 quand plein (🍎 contre les profs)', 'c.giftStar': '⭐ bon point quand plein',
    'c.keys': '⌨️ Flèches · A 👊 · S 🦶 · D 💋',
    'b.round': 'Manche {n}', 'b.go': 'GO !', 'b.boss': '👑 BOSS !', 'b.teacher': '🎓 {n} !', 'b.final': '👑 FRIEDRICH !', 'b.draw': 'Égalité !',
    'b.grabHint': 'Il clignote rouge ? Vite 👊 !', 'b.winner': '⭐ {n} ⭐',
    's.r1': 'Manche un', 's.r2': 'Manche deux', 's.r3': 'Manche trois', 's.r4': 'Manche quatre', 's.r5': 'Manche cinq',
    's.go': 'Go !', 's.stop': 'Stop !', 's.won': 'Gagné !', 's.boss': 'Combat de boss !', 's.teacher': 'Combat contre le prof ! {n}',
    's.final': 'Combat final ! Friedrich !', 's.rocked': 'Tu as conquis toute l\'école !',
    'bub.stop': 'STOP !', 'bub.stopTeacher': 'STOP ! Bon, d\'accord …',
    'w.hajime': 'Hajime !', 'w.ippon': 'IPPON !', 'w.free': 'Libéré !', 'w.no': 'NON !', 'w.miss': 'Raté !', 'w.apple': '🍎 Pour vous !',
    'w.star': '⭐ Bon point !', 'w.kiss': '💋 SMACK !', 'w.block': 'PARADE !', 'w.rums': 'BOUM !', 'w.puff': 'POUF !',
    hit0: 'POW !', hit1: 'BAM !', hit2: 'PAF !', hit3: 'BOUM !', hit4: 'VLAN !', hit5: 'CLAC !', hit6: 'PIF !',
    'n.waiting': '⏳ En attente d\'un joueur …', 'n.opening': '⏳ Ouverture de la salle …', 'n.retry': '⏳ Le serveur ne répond pas – on réessaie …',
    'n.connecting': '⏳ Connexion …', 'n.serverDown': '⏳ Serveur injoignable – nouvel essai …', 'n.here': '✅ {n} est là !',
    'n.isReady': '✅ {n} est prêt', 'n.waitFor': '⏳ On attend {n} …', 'n.player': 'Joueur', 'n.left': '{n} a quitté la partie 👋',
    'n.gone': '{n} est parti 👋', 'n.lost': 'Connexion perdue 📡', 'n.lostWhy': 'Connexion perdue 📡 ({r})', 'n.noInternet': 'Pas de connexion Internet 😕',
    'n.noRoom': 'Salle introuvable 🤷 Réessayer ?', 'n.fail': 'Connexion impossible 😕 Réessayer ?', 'n.failWhy': 'Connexion impossible 😕 ({r})',
    'n.reconnect': '📡 Connexion interrompue – reconnexion … {s} s', 'n.away': '⏸️ {n} est absent un moment …', 'n.wobbly': '📡 Connexion instable …',
    'n.won': '🏆 Gagné !', 'n.lostMatch': '😅 Perdu de peu !', 'n.letsgo': '🔁 C\'est parti !', 'n.again': '🔁 {n} veut une revanche !',
    'r.noAnswer': 'pas de réponse', 'r.closed': 'canal fermé', 'r.server': 'connexion au serveur perdue',
  },
  it: {
    'gfx.pixel': "Grafica pixel", 'gfx.comic': "Grafica fumetto",
    title: 'Campioni della ricreazione', 'school.ph': '✏️ Nome della tua scuola', 'school.default': 'SCUOLA',
    'm.level20': '20 livelli', 'm.camp': 'Campagna dei prof', 'm.vs': 'In due', 'm.host': 'Crea stanza', 'm.join': 'Entra',
    'm.yourCode': 'Il tuo codice', 'm.enterCode': 'Inserisci il codice', 'm.ready': '✅ Pronto!',
    'mode.leicht': 'Facile', 'mode.mittel': 'Medio', 'mode.monster': 'Mostro',
    'win.title': '🏆 Hai vinto!', 'lose.title': '😅 Ancora?', rotate: 'Gira lo schermo',
    'lose.info': '{n} ha vinto.', 'win.unlock': '🔓 {n} ora è giocabile!', 'win.final': '🏆 Hai conquistato tutta la scuola!',
    'camp.title': 'Campagna dei prof', 'camp.final': '👑 Friedrich',
    'char.title': 'Il tuo personaggio', 'char.name': 'Il tuo nome', 'char.animal': 'Scegli il tuo animale', 'char.new': 'Nuovo',
    'char.needName': 'Inserisci un nome ✏️', 'char.sure': 'Eliminare davvero? 🗑', "tr.new": "🎉 Nuovo trucco: {n}", "tr.newMany": "🎉 Nuovi trucchi: {n}", "tr.next": "Prossimo trucco a {n} ⭐",
    'c.block': '◀ indietro = parata (▼◀ bassa)', 'c.giftKiss': '💋 quando pieno (🍎 contro i prof)', 'c.giftStar': '⭐ stellina quando pieno',
    'c.keys': '⌨️ Frecce · A 👊 · S 🦶 · D 💋',
    'b.round': 'Round {n}', 'b.go': 'VIA!', 'b.boss': '👑 BOSS!', 'b.teacher': '🎓 {n}!', 'b.final': '👑 FRIEDRICH!', 'b.draw': 'Pareggio!',
    'b.grabHint': 'Lampeggia rosso? Svelto 👊!', 'b.winner': '⭐ {n} ⭐',
    's.r1': 'Round uno', 's.r2': 'Round due', 's.r3': 'Round tre', 's.r4': 'Round quattro', 's.r5': 'Round cinque',
    's.go': 'Via!', 's.stop': 'Stop!', 's.won': 'Hai vinto!', 's.boss': 'Lotta col boss!', 's.teacher': 'Lotta col prof! {n}',
    's.final': 'Lotta finale! Friedrich!', 's.rocked': 'Hai conquistato tutta la scuola!',
    'bub.stop': 'STOP!', 'bub.stopTeacher': 'STOP! Va bene, va bene …',
    'w.hajime': 'Hajime!', 'w.ippon': 'IPPON!', 'w.free': 'Liberato!', 'w.no': 'NO!', 'w.miss': 'Mancato!', 'w.apple': '🍎 Per lei!',
    'w.star': '⭐ Stellina!', 'w.kiss': '💋 SMACK!', 'w.block': 'PARATA!', 'w.rums': 'TONF!', 'w.puff': 'PUF!',
    hit0: 'POW!', hit1: 'BAM!', hit2: 'SBAM!', hit3: 'BUM!', hit4: 'ZAC!', hit5: 'CIAF!', hit6: 'PAM!',
    'n.waiting': '⏳ In attesa di un giocatore …', 'n.opening': '⏳ Apro la stanza …', 'n.retry': '⏳ Il server non risponde – riprovo …',
    'n.connecting': '⏳ Connessione …', 'n.serverDown': '⏳ Server irraggiungibile – riprovo …', 'n.here': '✅ {n} è qui!',
    'n.isReady': '✅ {n} è pronto', 'n.waitFor': '⏳ Aspetto {n} …', 'n.player': 'Giocatore', 'n.left': '{n} ha lasciato la partita 👋',
    'n.gone': '{n} se n\'è andato 👋', 'n.lost': 'Connessione persa 📡', 'n.lostWhy': 'Connessione persa 📡 ({r})', 'n.noInternet': 'Nessuna connessione internet 😕',
    'n.noRoom': 'Stanza non trovata 🤷 Riprovare?', 'n.fail': 'Connessione non riuscita 😕 Riprovare?', 'n.failWhy': 'Connessione non riuscita 😕 ({r})',
    'n.reconnect': '📡 Connessione interrotta – riconnessione … {s} s', 'n.away': '⏸️ {n} è via un momento …', 'n.wobbly': '📡 Connessione instabile …',
    'n.won': '🏆 Hai vinto!', 'n.lostMatch': '😅 Per un pelo!', 'n.letsgo': '🔁 Si parte!', 'n.again': '🔁 {n} vuole la rivincita!',
    'r.noAnswer': 'nessuna risposta', 'r.closed': 'canale chiuso', 'r.server': 'connessione al server persa',
  },
  ru: {
    'gfx.pixel': "Пиксельная графика", 'gfx.comic': "Комикс-графика",
    title: 'Чемпионы перемены', 'school.ph': '✏️ Название твоей школы', 'school.default': 'ШКОЛА',
    'm.level20': '20 уровней', 'm.camp': 'Битва с учителями', 'm.vs': 'Вдвоём', 'm.host': 'Создать комнату', 'm.join': 'Войти',
    'm.yourCode': 'Твой код', 'm.enterCode': 'Введи код', 'm.ready': '✅ Готов!',
    'mode.leicht': 'Легко', 'mode.mittel': 'Средне', 'mode.monster': 'Монстр',
    'win.title': '🏆 Победа!', 'lose.title': '😅 Ещё раз?', rotate: 'Поверни экран',
    'lose.info': '{n} победил.', 'win.unlock': '🔓 {n} теперь можно выбрать!', 'win.final': '🏆 Ты покорил всю школу!',
    'camp.title': 'Битва с учителями', 'camp.final': '👑 Фридрих',
    'char.title': 'Твой персонаж', 'char.name': 'Твоё имя', 'char.animal': 'Выбери животное', 'char.new': 'Новый',
    'char.needName': 'Введи имя ✏️', 'char.sure': 'Точно удалить? 🗑', "tr.new": "🎉 Новый приём: {n}", "tr.newMany": "🎉 Новые приёмы: {n}", "tr.next": "Следующий приём: {n} ⭐",
    'c.block': '◀ назад = блок (▼◀ нижний)', 'c.giftKiss': '💋 когда полно (🍎 против учителей)', 'c.giftStar': '⭐ звёздочка, когда полно',
    'c.keys': '⌨️ Стрелки · A 👊 · S 🦶 · D 💋',
    'b.round': 'Раунд {n}', 'b.go': 'В БОЙ!', 'b.boss': '👑 БОСС!', 'b.teacher': '🎓 {n}!', 'b.final': '👑 ФРИДРИХ!', 'b.draw': 'Ничья!',
    'b.grabHint': 'Мигает красным? Быстро 👊!', 'b.winner': '⭐ {n} ⭐',
    's.r1': 'Раунд первый', 's.r2': 'Раунд второй', 's.r3': 'Раунд третий', 's.r4': 'Раунд четвёртый', 's.r5': 'Раунд пятый',
    's.go': 'В бой!', 's.stop': 'Стоп!', 's.won': 'Победа!', 's.boss': 'Бой с боссом!', 's.teacher': 'Бой с учителем! {n}',
    's.final': 'Финальный бой! Фридрих!', 's.rocked': 'Ты покорил всю школу!',
    'bub.stop': 'СТОП!', 'bub.stopTeacher': 'СТОП! Ну ладно …',
    'w.hajime': 'Хадзиме!', 'w.ippon': 'ИППОН!', 'w.free': 'Вырвался!', 'w.no': 'НЕТ!', 'w.miss': 'Мимо!', 'w.apple': '🍎 Это вам!',
    'w.star': '⭐ Звёздочка!', 'w.kiss': '💋 ЧМОК!', 'w.block': 'БЛОК!', 'w.rums': 'БУХ!', 'w.puff': 'ПУФ!',
    hit0: 'БАХ!', hit1: 'БУМ!', hit2: 'ХРЯСЬ!', hit3: 'БАЦ!', hit4: 'ШМЯК!', hit5: 'ХЛОП!', hit6: 'ДЗЫНЬ!',
    'n.waiting': '⏳ Ждём игрока …', 'n.opening': '⏳ Открываем комнату …', 'n.retry': '⏳ Сервер не отвечает – пробуем ещё …',
    'n.connecting': '⏳ Подключение …', 'n.serverDown': '⏳ Сервер недоступен – пробуем снова …', 'n.here': '✅ {n} здесь!',
    'n.isReady': '✅ {n} готов', 'n.waitFor': '⏳ Ждём {n} …', 'n.player': 'Игрок', 'n.left': '{n} вышел из игры 👋',
    'n.gone': '{n} пропал 👋', 'n.lost': 'Связь потеряна 📡', 'n.lostWhy': 'Связь потеряна 📡 ({r})', 'n.noInternet': 'Нет интернета 😕',
    'n.noRoom': 'Комната не найдена 🤷 Ещё раз?', 'n.fail': 'Не удаётся подключиться 😕 Ещё раз?', 'n.failWhy': 'Не удаётся подключиться 😕 ({r})',
    'n.reconnect': '📡 Связь прервалась – переподключение … {s} с', 'n.away': '⏸️ {n} ненадолго отошёл …', 'n.wobbly': '📡 Связь неустойчивая …',
    'n.won': '🏆 Победа!', 'n.lostMatch': '😅 Чуть-чуть не хватило!', 'n.letsgo': '🔁 Поехали!', 'n.again': '🔁 {n} хочет реванш!',
    'r.noAnswer': 'нет ответа', 'r.closed': 'канал закрыт', 'r.server': 'связь с сервером прервалась',
  },
};
const SPEECH = { de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', ru: 'ru-RU' };

function detect() {
  const forced = (typeof location !== 'undefined' ? new URLSearchParams(location.search).get('lang') : null);
  if (forced && TEXTS[forced]) return forced;
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const k = String(l).slice(0, 2).toLowerCase();
    if (TEXTS[k]) return k;
  }
  return 'en';
}
export const LANG = detect();
export const SPEECH_LANG = SPEECH[LANG];
export const LANGS = Object.keys(TEXTS);
export const ALL_TEXTS = TEXTS;
// Steckbriefe (Angriffe, Tiere, Sprüche) bringen ihre Texte selbst mit: { schlüssel: { de, en, fr, it, ru } }
export function addTexts(map) { for (const [k, v] of Object.entries(map)) for (const l in TEXTS) TEXTS[l][k] = v[l]; }
export function T(key, args) {
  let s = TEXTS[LANG][key] ?? TEXTS.en[key] ?? TEXTS.de[key] ?? key;
  if (args) for (const k in args) {
    let v = args[k];
    if (typeof v === 'string' && v[0] === '@') v = T(v.slice(1));
    s = s.split('{' + k + '}').join(v);
  }
  return s;
}
// "@schlüssel" → übersetzen, sonst Text unverändert lassen (z. B. eingegebene Namen)
export function TX(text, args) { return typeof text === 'string' && text[0] === '@' ? T(text.slice(1), args) : text; }
