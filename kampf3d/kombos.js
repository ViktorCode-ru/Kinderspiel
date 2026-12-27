// Kombo-Register des 3D-Spiels: jede Kombo steht genau hier, einmal.
// Daraus entstehen: welche Tasten sie auslösen (druck in kampf.html), ab wie vielen Sternen sie frei ist,
// Name und Erklärung in 5 Sprachen (Trick-Liste im Menü, «Neuer Trick»), und die Prüfung (tests/kampf3d/kombos.py).
// Neue Kombo hinzufügen: siehe kampf3d/REZEPTE.md.
//
// Felder eines Eintrags:
//   id       Name des Zuges in kampf.html (TRICKS). Ein ganz neuer Zug bringt seine Bewegung im Feld «zug» selbst mit.
//   stil     Kampfstil: ringer, kickboxer, kungfu, flitzer, luft – oder 'alle' (Sprung-Angriffe, für jeden Stil).
//   eingabe  Richtung + Knopf oder Tastenfolge:
//              'F+p'  ▶ (zum Gegner hin) halten + 👊      'B+k'  ◀ (weg vom Gegner) + 🦶
//              'U+k'  ▲ halten + 🦶                       'D+p'  ▼ halten (oder geduckt) + 👊
//              'N+p'  ganz nah am Gegner + 👊              'ppp'  dreimal 👊 schnell hintereinander, 'kkk' dreimal 🦶
//              'L+p'  in der Luft + 👊                     'LD+k' in der Luft mit ▼ + 🦶
//   ab       Freischalten: ab so vielen Sternen (Level und Lehrer-Kampagne, wie im 2D-Spiel). 0 = immer frei.
//   art      'kombo' (wird freigeschaltet, zeigt später den Kombo-Effekt), 'grund' (ducken, Sprung-Angriffe: immer da).
//   name, kurz  Texte in de, en, fr, it, ru (kindgerecht, keine Gewalt-Details).
//   effekt   Kombo-Effekte: { spur: ['RightFoot', …] | false, leuchten: false, stern: false } – weglassen = Standard
//            (Leuchtrand in der Stilfarbe, weisse Spur an den Gliedern aus `glieder`, Stern beim Treffer).
//   ki       (Phase 2) Hinweise für den Computer-Gegner.
//   zug      nur für ganz neue Züge: die Bewegung wie in kampf.html (teile, treffer, start, abstand, glieder …).
//
// Reihenfolge = Vorrang: passen mehrere Einträge auf denselben Druck, gewinnt der obere.

export const KOMBOS = [
  // ---------- für alle: Sprung-Angriffe ----------
  { id: 'hammer', stil: 'alle', eingabe: 'L+p', ab: 0, art: 'grund',
    name: { de: 'Himmelshammer', en: 'Sky Hammer', fr: 'Marteau du ciel', it: 'Martello del cielo', ru: 'Небесный молот' },
    kurz: { de: 'Springen, dann 👊: beide Fäuste von oben.', en: 'Jump, then 👊: both fists from above.', fr: 'Saute, puis 👊 : les deux poings d’en haut.', it: 'Salta, poi 👊: tutti e due i pugni dall’alto.', ru: 'Прыгни и жми 👊: оба кулака сверху.' } },
  { id: 'bombe', stil: 'alle', eingabe: 'LD+k', ab: 0, art: 'grund',
    name: { de: 'Popo-Bombe', en: 'Bum Bomb', fr: 'Bombe-fesses', it: 'Bomba sedere', ru: 'Попа-бомба' },
    kurz: { de: 'Springen, ▼ halten und 🦶: mit dem Po auf den Boden.', en: 'Jump, hold ▼ and 🦶: land on your bottom.', fr: 'Saute, garde ▼ et 🦶 : atterris sur les fesses.', it: 'Salta, tieni ▼ e 🦶: atterri sul sedere.', ru: 'Прыгни, держи ▼ и жми 🦶: приземлись на попу.' } },
  { id: 'airkick', stil: 'alle', eingabe: 'L+k', ab: 0, art: 'grund',
    name: { de: 'Sprungtritt', en: 'Jump Kick', fr: 'Coup de pied sauté', it: 'Calcio in salto', ru: 'Удар в прыжке' },
    kurz: { de: 'Springen, dann 🦶.', en: 'Jump, then 🦶.', fr: 'Saute, puis 🦶.', it: 'Salta, poi 🦶.', ru: 'Прыгни и жми 🦶.' } },

  // ---------- Ringer ----------
  { id: 'd_ringer_f', stil: 'ringer', eingabe: 'D+p', ab: 0, art: 'grund',
    name: { de: 'Knie-Hieb', en: 'Knee Punch', fr: 'Coup au genou', it: 'Colpo al ginocchio', ru: 'Удар по колену' },
    kurz: { de: 'Geduckt 👊 gegen die Knie.', en: 'Crouch and 👊 at the knees.', fr: 'Accroupi, 👊 vers les genoux.', it: 'Accovacciato, 👊 alle ginocchia.', ru: 'Присядь и жми 👊 по коленям.' } },
  { id: 'd_ringer_t', stil: 'ringer', eingabe: 'D+k', ab: 0, art: 'grund',
    name: { de: 'Fege-Tritt', en: 'Sweep Kick', fr: 'Balayage', it: 'Spazzata', ru: 'Подсечка' },
    kurz: { de: 'Geduckt 🦶: fegt die Beine weg.', en: 'Crouch and 🦶: sweeps the legs away.', fr: 'Accroupi, 🦶 : balaie les jambes.', it: 'Accovacciato, 🦶: spazza le gambe.', ru: 'Присядь и жми 🦶: подсечка по ногам.' } },
  { id: 'heben', stil: 'ringer', eingabe: 'U+p', ab: 27, art: 'kombo',
    name: { de: 'Hochheben und Wurf', en: 'Lift and Throw', fr: 'Soulever et lancer', it: 'Solleva e lancia', ru: 'Подъём и бросок' },
    kurz: { de: '▲ + 👊: Gegner hochheben und weglegen.', en: '▲ + 👊: lift the other one up and toss.', fr: '▲ + 👊 : soulève l’autre et pose-le plus loin.', it: '▲ + 👊: solleva l’altro e mettilo giù.', ru: '▲ + 👊: подними соперника и отбрось.' } },
  { id: 'umarmung', stil: 'ringer', eingabe: 'F+p', ab: 3, art: 'kombo',
    name: { de: 'Bärenumarmung', en: 'Bear Hug', fr: 'Câlin d’ours', it: 'Abbraccio dell’orso', ru: 'Медвежьи объятия' },
    kurz: { de: '▶ + 👊: ganz fest drücken.', en: '▶ + 👊: a super tight squeeze.', fr: '▶ + 👊 : un câlin très fort.', it: '▶ + 👊: una stretta fortissima.', ru: '▶ + 👊: крепко-крепко обнять.' } },
  { id: 'ansturm', stil: 'ringer', eingabe: 'B+p', ab: 6, art: 'kombo',
    name: { de: 'Rammstoss', en: 'Ram Charge', fr: 'Charge bélier', it: 'Carica a testa bassa', ru: 'Таран' },
    kurz: { de: '◀ + 👊: mit der Schulter voran losrennen.', en: '◀ + 👊: charge in shoulder first.', fr: '◀ + 👊 : fonce épaule en avant.', it: '◀ + 👊: corri avanti di spalla.', ru: '◀ + 👊: разбег и толчок плечом.' } },
  { id: 'sumo', stil: 'ringer', eingabe: 'ppp', ab: 18, art: 'kombo',
    name: { de: 'Sumo-Schub', en: 'Sumo Push', fr: 'Poussée sumo', it: 'Spinta sumo', ru: 'Толчок сумо' },
    kurz: { de: '👊 👊 👊 schnell: schiebt den Gegner weg.', en: '👊 👊 👊 fast: pushes the other one away.', fr: '👊 👊 👊 vite : pousse l’autre loin.', it: '👊 👊 👊 veloce: spinge via l’altro.', ru: '👊 👊 👊 быстро: выталкивает соперника.' } },
  { id: 'wurf', stil: 'ringer', eingabe: 'N+p', ab: 0, art: 'grund',
    name: { de: 'Schulterwurf', en: 'Shoulder Throw', fr: 'Projection d’épaule', it: 'Lancio di spalla', ru: 'Бросок через плечо' },
    kurz: { de: 'Ganz nah 👊: über die Schulter werfen.', en: 'Very close, 👊: throw over your shoulder.', fr: 'Tout près, 👊 : projette par-dessus l’épaule.', it: 'Vicinissimo, 👊: lancia sopra la spalla.', ru: 'Совсем близко 👊: бросок через плечо.' } },
  { id: 'erdbeben', stil: 'ringer', eingabe: 'U+k', ab: 32, art: 'kombo',
    name: { de: 'Erdbeben-Stampfer', en: 'Earthquake Stomp', fr: 'Tremblement de terre', it: 'Pestone terremoto', ru: 'Землетрясение' },
    kurz: { de: '▲ + 🦶: hochspringen, der Boden wackelt.', en: '▲ + 🦶: jump up, the ground shakes.', fr: '▲ + 🦶 : saute, le sol tremble.', it: '▲ + 🦶: salta, il terreno trema.', ru: '▲ + 🦶: прыжок, и земля трясётся.' } },
  { id: 'stampfer', stil: 'ringer', eingabe: 'kkk', ab: 10, art: 'kombo',
    name: { de: 'Stampfer', en: 'Stomp', fr: 'Piétinement', it: 'Pestone', ru: 'Топот' },
    kurz: { de: '🦶 🦶 🦶 schnell: stampfen, dass alles wackelt.', en: '🦶 🦶 🦶 fast: stomp so everything wobbles.', fr: '🦶 🦶 🦶 vite : tape du pied, tout tremble.', it: '🦶 🦶 🦶 veloce: pesta, tutto trema.', ru: '🦶 🦶 🦶 быстро: топни так, что всё дрожит.' } },
  { id: 'beinfang', stil: 'ringer', eingabe: 'F+k', ab: 14, art: 'kombo',
    name: { de: 'Beinfang', en: 'Leg Catch', fr: 'Attrape-jambes', it: 'Presa alle gambe', ru: 'Захват ног' },
    kurz: { de: '▶ + 🦶: die Beine schnappen, beide purzeln.', en: '▶ + 🦶: grab the legs, both tumble.', fr: '▶ + 🦶 : attrape les jambes, on roule.', it: '▶ + 🦶: prendi le gambe, si rotola.', ru: '▶ + 🦶: хватаешь за ноги, оба кувыркаются.' } },
  { id: 'wuchtwurf', stil: 'ringer', eingabe: 'B+k', ab: 22, art: 'kombo',
    name: { de: 'Wucht-Wurf', en: 'Power Throw', fr: 'Grande projection', it: 'Lancio potente', ru: 'Мощный бросок' },
    kurz: { de: 'Ganz nah ◀ + 🦶: ein grosser Wurf.', en: 'Very close, ◀ + 🦶: a big throw.', fr: 'Tout près, ◀ + 🦶 : une grande projection.', it: 'Vicinissimo, ◀ + 🦶: un grande lancio.', ru: 'Совсем близко ◀ + 🦶: большой бросок.' } },

  // ---------- Kickboxer ----------
  { id: 'd_kick_f', stil: 'kickboxer', eingabe: 'D+p', ab: 0, art: 'grund',
    name: { de: 'Tiefer Jab', en: 'Low Jab', fr: 'Direct bas', it: 'Diretto basso', ru: 'Нижний джеб' },
    kurz: { de: 'Geduckt 👊.', en: 'Crouch and 👊.', fr: 'Accroupi, 👊.', it: 'Accovacciato, 👊.', ru: 'Присядь и жми 👊.' } },
  { id: 'd_kick_t', stil: 'kickboxer', eingabe: 'D+k', ab: 0, art: 'grund',
    name: { de: 'Dreh-Fegetritt', en: 'Spinning Sweep', fr: 'Balayage tournant', it: 'Spazzata girata', ru: 'Подсечка с разворотом' },
    kurz: { de: 'Geduckt 🦶: drehen und fegen.', en: 'Crouch and 🦶: spin and sweep.', fr: 'Accroupi, 🦶 : tourne et balaie.', it: 'Accovacciato, 🦶: gira e spazza.', ru: 'Присядь и жми 🦶: разворот и подсечка.' } },
  { id: 'geweih', stil: 'kickboxer', eingabe: 'F+p', ab: 3, art: 'kombo',
    name: { de: 'Kopfstoss', en: 'Head Bump', fr: 'Coup de tête', it: 'Testata', ru: 'Удар головой' },
    kurz: { de: '▶ + 👊: mit Anlauf und Kopf voran.', en: '▶ + 👊: run up, head first.', fr: '▶ + 👊 : élan, tête en avant.', it: '▶ + 👊: rincorsa, testa avanti.', ru: '▶ + 👊: разбег, головой вперёд.' } },
  { id: 'axtkick', stil: 'kickboxer', eingabe: 'U+k', ab: 27, art: 'kombo',
    name: { de: 'Hoher Tritt', en: 'High Kick', fr: 'Coup de pied haut', it: 'Calcio alto', ru: 'Высокий удар ногой' },
    kurz: { de: '▲ + 🦶: das Bein ganz hoch.', en: '▲ + 🦶: leg up really high.', fr: '▲ + 🦶 : la jambe tout en haut.', it: '▲ + 🦶: gamba altissima.', ru: '▲ + 🦶: нога очень высоко.' } },
  { id: 'huftritt', stil: 'kickboxer', eingabe: 'B+k', ab: 20, art: 'kombo',
    name: { de: 'Drehtritt nach hinten', en: 'Spinning Back Kick', fr: 'Coup de pied retourné', it: 'Calcio girato all’indietro', ru: 'Удар с разворота назад' },
    kurz: { de: '◀ + 🦶: umdrehen, Ferse nach hinten.', en: '◀ + 🦶: turn around, heel goes back.', fr: '◀ + 🦶 : tourne, talon en arrière.', it: '◀ + 🦶: girati, tallone indietro.', ru: '◀ + 🦶: разворот, пяткой назад.' } },
  { id: 'weitsprung', stil: 'kickboxer', eingabe: 'F+k', ab: 8, art: 'kombo',
    name: { de: 'Weitsprung-Tritt', en: 'Long Jump Kick', fr: 'Coup sauté en longueur', it: 'Calcio in salto lungo', ru: 'Удар в длинном прыжке' },
    kurz: { de: '▶ + 🦶: weit nach vorne springen und treten.', en: '▶ + 🦶: leap far forward and kick.', fr: '▶ + 🦶 : saute loin devant et frappe.', it: '▶ + 🦶: salta lontano in avanti e calcia.', ru: '▶ + 🦶: длинный прыжок вперёд с ударом.' } },
  { id: 'doppeltritt', stil: 'kickboxer', eingabe: 'kkk', ab: 14, art: 'kombo',
    name: { de: 'Doppeltritt', en: 'Double Kick', fr: 'Double coup de pied', it: 'Doppio calcio', ru: 'Двойной удар ногой' },
    kurz: { de: '🦶 🦶 🦶 schnell: zwei Tritte hintereinander.', en: '🦶 🦶 🦶 fast: two kicks in a row.', fr: '🦶 🦶 🦶 vite : deux coups de pied d’affilée.', it: '🦶 🦶 🦶 veloce: due calci di fila.', ru: '🦶 🦶 🦶 быстро: два удара подряд.' } },

  // ---------- Kung-Fu ----------
  { id: 'd_kf_f', stil: 'kungfu', eingabe: 'D+p', ab: 0, art: 'grund',
    name: { de: 'Aufwärtshaken', en: 'Rising Uppercut', fr: 'Uppercut montant', it: 'Montante', ru: 'Апперкот снизу' },
    kurz: { de: 'Geduckt 👊 nach oben.', en: 'Crouch and 👊 upwards.', fr: 'Accroupi, 👊 vers le haut.', it: 'Accovacciato, 👊 verso l’alto.', ru: 'Присядь и жми 👊 вверх.' } },
  { id: 'd_kf_t', stil: 'kungfu', eingabe: 'D+k', ab: 0, art: 'grund',
    name: { de: 'Drachen-Feger', en: 'Dragon Sweep', fr: 'Balayage du dragon', it: 'Spazzata del drago', ru: 'Подсечка дракона' },
    kurz: { de: 'Geduckt 🦶: im Kreis fegen.', en: 'Crouch and 🦶: sweep in a circle.', fr: 'Accroupi, 🦶 : balaie en cercle.', it: 'Accovacciato, 🦶: spazza in cerchio.', ru: 'Присядь и жми 🦶: подсечка по кругу.' } },
  { id: 'kralle', stil: 'kungfu', eingabe: 'F+p', ab: 3, art: 'kombo',
    name: { de: 'Krallenhieb', en: 'Claw Swipe', fr: 'Coup de griffe', it: 'Zampata', ru: 'Удар лапой' },
    kurz: { de: '▶ + 👊: mit der Pfote wischen.', en: '▶ + 👊: swipe with your paw.', fr: '▶ + 👊 : un coup de patte.', it: '▶ + 👊: una zampata.', ru: '▶ + 👊: махни лапой.' } },
  { id: 'ausweichen', stil: 'kungfu', eingabe: 'B+p', ab: 20, art: 'kombo',
    name: { de: 'Ausweichen und Konter', en: 'Dodge and Counter', fr: 'Esquive et riposte', it: 'Schiva e contrattacca', ru: 'Уклон и ответ' },
    kurz: { de: '◀ + 👊: warten, ausweichen, zurückschlagen.', en: '◀ + 👊: wait, dodge, strike back.', fr: '◀ + 👊 : attends, esquive, riposte.', it: '◀ + 👊: aspetta, schiva, rispondi.', ru: '◀ + 👊: жди, уклонись, ответь.' } },
  { id: 'krallenwirbel', stil: 'kungfu', eingabe: 'ppp', ab: 8, art: 'kombo',
    name: { de: 'Krallenwirbel', en: 'Claw Whirl', fr: 'Tourbillon de griffes', it: 'Vortice di zampate', ru: 'Вихрь лап' },
    kurz: { de: '👊 👊 👊 schnell: viele Pfotenhiebe.', en: '👊 👊 👊 fast: lots of paw swipes.', fr: '👊 👊 👊 vite : plein de coups de patte.', it: '👊 👊 👊 veloce: tante zampate.', ru: '👊 👊 👊 быстро: много ударов лапой.' } },
  { id: 'kranich', stil: 'kungfu', eingabe: 'U+k', ab: 27, art: 'kombo',
    name: { de: 'Sichel-Sprungtritt', en: 'Crescent Jump Kick', fr: 'Coup de pied croissant', it: 'Calcio a mezzaluna', ru: 'Серп в прыжке' },
    kurz: { de: '▲ + 🦶: springen und das Bein im Bogen.', en: '▲ + 🦶: jump and swing your leg in an arc.', fr: '▲ + 🦶 : saute, la jambe en arc.', it: '▲ + 🦶: salta, gamba ad arco.', ru: '▲ + 🦶: прыжок, нога по дуге.' } },
  { id: 'faechertritt', stil: 'kungfu', eingabe: 'kkk', ab: 14, art: 'kombo',
    name: { de: 'Fächer-Tritte', en: 'Fan Kicks', fr: 'Coups en éventail', it: 'Calci a ventaglio', ru: 'Веер ударов' },
    kurz: { de: '🦶 🦶 🦶 schnell: tief, mittel, hoch.', en: '🦶 🦶 🦶 fast: low, middle, high.', fr: '🦶 🦶 🦶 vite : bas, milieu, haut.', it: '🦶 🦶 🦶 veloce: basso, medio, alto.', ru: '🦶 🦶 🦶 быстро: низ, середина, верх.' } },

  // ---------- Flitzer ----------
  { id: 'd_fl_f', stil: 'flitzer', eingabe: 'D+p', ab: 0, art: 'grund',
    name: { de: 'Bauch-Haken', en: 'Tummy Hook', fr: 'Crochet au ventre', it: 'Gancio alla pancia', ru: 'Крюк в живот' },
    kurz: { de: 'Geduckt 👊.', en: 'Crouch and 👊.', fr: 'Accroupi, 👊.', it: 'Accovacciato, 👊.', ru: 'Присядь и жми 👊.' } },
  { id: 'd_fl_t', stil: 'flitzer', eingabe: 'D+k', ab: 0, art: 'grund',
    name: { de: 'Flitz-Feger', en: 'Zoom Sweep', fr: 'Balayage éclair', it: 'Spazzata lampo', ru: 'Быстрая подсечка' },
    kurz: { de: 'Geduckt 🦶.', en: 'Crouch and 🦶.', fr: 'Accroupi, 🦶.', it: 'Accovacciato, 🦶.', ru: 'Присядь и жми 🦶.' } },
  { id: 'durchtauchen', stil: 'flitzer', eingabe: 'F+p', ab: 3, art: 'kombo',
    name: { de: 'Durchtauchen', en: 'Dive Through', fr: 'Plongée', it: 'Tuffo', ru: 'Нырок' },
    kurz: { de: '▶ + 👊: unten durchrollen und hinten treffen.', en: '▶ + 👊: roll under and hit from behind.', fr: '▶ + 👊 : roule dessous et frappe derrière.', it: '▶ + 👊: rotola sotto e colpisci da dietro.', ru: '▶ + 👊: прокатись снизу и ударь сзади.' } },
  { id: 'kitzeln', stil: 'flitzer', eingabe: 'B+p', ab: 14, art: 'kombo',
    name: { de: 'Kitzel-Attacke', en: 'Tickle Attack', fr: 'Attaque chatouille', it: 'Attacco solletico', ru: 'Атака щекоткой' },
    kurz: { de: '◀ + 👊: kitzeln, bis der Gegner lacht.', en: '◀ + 👊: tickle until the other one laughs.', fr: '◀ + 👊 : chatouille jusqu’au fou rire.', it: '◀ + 👊: solletico finché l’altro ride.', ru: '◀ + 👊: щекочи, пока соперник не засмеётся.' } },
  { id: 'flitzhagel', stil: 'flitzer', eingabe: 'ppp', ab: 8, art: 'kombo',
    name: { de: 'Flitzer-Hagel', en: 'Zoom Flurry', fr: 'Grêle éclair', it: 'Grandinata lampo', ru: 'Град ударов' },
    kurz: { de: '👊 👊 👊 schnell: drei flinke Fäuste.', en: '👊 👊 👊 fast: three quick fists.', fr: '👊 👊 👊 vite : trois poings rapides.', it: '👊 👊 👊 veloce: tre pugni rapidi.', ru: '👊 👊 👊 быстро: три быстрых удара.' } },
  { id: 'eingraben', stil: 'flitzer', eingabe: 'U+k', ab: 20, art: 'kombo',
    name: { de: 'Eingraben', en: 'Dig Down', fr: 'Creuser', it: 'Scava', ru: 'Закопаться' },
    kurz: { de: '▲ + 🦶: in den Boden buddeln und hochspringen.', en: '▲ + 🦶: burrow down and pop up.', fr: '▲ + 🦶 : creuse et ressors d’un bond.', it: '▲ + 🦶: scava e salta fuori.', ru: '▲ + 🦶: закопайся и выпрыгни.' } },

  // ---------- Luftkämpfer ----------
  { id: 'd_lu_f', stil: 'luft', eingabe: 'D+p', ab: 0, art: 'grund',
    name: { de: 'Tiefer Haken', en: 'Low Hook', fr: 'Crochet bas', it: 'Gancio basso', ru: 'Нижний крюк' },
    kurz: { de: 'Geduckt 👊.', en: 'Crouch and 👊.', fr: 'Accroupi, 👊.', it: 'Accovacciato, 👊.', ru: 'Присядь и жми 👊.' } },
  { id: 'd_lu_t', stil: 'luft', eingabe: 'D+k', ab: 0, art: 'grund',
    name: { de: 'Flügel-Feger', en: 'Wing Sweep', fr: 'Balayage d’ailes', it: 'Spazzata d’ali', ru: 'Подсечка крылом' },
    kurz: { de: 'Geduckt 🦶.', en: 'Crouch and 🦶.', fr: 'Accroupi, 🦶.', it: 'Accovacciato, 🦶.', ru: 'Присядь и жми 🦶.' } },
  { id: 'schweben', stil: 'luft', eingabe: 'U+p', ab: 14, art: 'kombo',
    name: { de: 'Schweben', en: 'Hover', fr: 'Planer', it: 'Librarsi', ru: 'Парение' },
    kurz: { de: '▲ + 👊: hochfliegen und Windstösse schicken.', en: '▲ + 👊: fly up and send gusts of wind.', fr: '▲ + 👊 : vole et envoie des coups de vent.', it: '▲ + 👊: vola su e manda folate di vento.', ru: '▲ + 👊: взлети и пускай порывы ветра.' } },
  { id: 'fluegelschlag', stil: 'luft', eingabe: 'B+p', ab: 3, art: 'kombo',
    name: { de: 'Flügelschlag', en: 'Wing Flap', fr: 'Coup d’ailes', it: 'Colpo d’ali', ru: 'Взмах крыльев' },
    kurz: { de: '◀ + 👊: ein Windstoss aus den Flügeln.', en: '◀ + 👊: a gust of wind from your wings.', fr: '◀ + 👊 : un coup de vent des ailes.', it: '◀ + 👊: una folata dalle ali.', ru: '◀ + 👊: порыв ветра из крыльев.' } },
  { id: 'luftwirbel', stil: 'luft', eingabe: 'ppp', ab: 8, art: 'kombo',
    name: { de: 'Luftwirbel', en: 'Air Spin', fr: 'Tourbillon d’air', it: 'Vortice d’aria', ru: 'Воздушный вихрь' },
    kurz: { de: '👊 👊 👊 schnell: in der Luft drehen.', en: '👊 👊 👊 fast: spin in the air.', fr: '👊 👊 👊 vite : tourne dans les airs.', it: '👊 👊 👊 veloce: gira in aria.', ru: '👊 👊 👊 быстро: кружись в воздухе.' } },
  { id: 'sturzflug', stil: 'luft', eingabe: 'U+k', ab: 20, art: 'kombo',
    name: { de: 'Sturzflug', en: 'Dive Bomb', fr: 'Piqué', it: 'Picchiata', ru: 'Пике' },
    kurz: { de: '▲ + 🦶: hochfliegen und herabstossen.', en: '▲ + 🦶: fly up and swoop down.', fr: '▲ + 🦶 : monte et fonce vers le bas.', it: '▲ + 🦶: vola su e scendi in picchiata.', ru: '▲ + 🦶: взлети и спикируй вниз.' } },
];

export const STIL_NAMEN = {
  ringer: { de: 'Ringer', en: 'Wrestler', fr: 'Lutteur', it: 'Lottatore', ru: 'Борец' },
  kickboxer: { de: 'Kickboxer', en: 'Kickboxer', fr: 'Kickboxeur', it: 'Kickboxer', ru: 'Кикбоксер' },
  kungfu: { de: 'Kung-Fu', en: 'Kung Fu', fr: 'Kung-fu', it: 'Kung fu', ru: 'Кунг-фу' },
  flitzer: { de: 'Flitzer', en: 'Speedster', fr: 'Bolide', it: 'Saetta', ru: 'Быстрюля' },
  luft: { de: 'Luftkämpfer', en: 'Sky Fighter', fr: 'Combattant du ciel', it: 'Lottatore dell’aria', ru: 'Воздушный боец' },
};

// ---------- Auswertung ----------
const KNOPF = { p: '👊', k: '🦶' }, RICHTUNG = { F: '▶', B: '◀', U: '▲', D: '▼' };
export function eingabeTeile(e) {   // 'LD+k' → { luft, richtung: 'D', knopf: 'k' }; 'ppp' → { folge: 'ppp', knopf: 'p' }
  if (!e.includes('+')) return { folge: e, knopf: e.slice(-1), luft: false, richtung: null, nah: false };
  const [vor, knopf] = e.split('+'); const luft = vor.includes('L'), nah = vor.includes('N');
  return { knopf, luft, nah, richtung: vor.replace(/[LN]/g, '') || null, folge: null };
}
export function tastenText(k) {   // für Liste und Ansagen: '▲ + 🦶', '👊 👊 👊', 'ganz nah 👊'
  const t = eingabeTeile(k.eingabe);
  if (t.folge) return [...t.folge].map(c => KNOPF[c]).join(' ');
  return [t.luft ? '⤴' : '', t.nah ? '↔' : '', t.richtung ? RICHTUNG[t.richtung] : ''].filter(Boolean).concat(KNOPF[t.knopf]).join(' + ');
}
export const text = (feld, sprache) => feld[sprache] || feld.de;
export const kombosFuer = stil => KOMBOS.filter(k => k.stil === stil || k.stil === 'alle');
export const istFrei = (k, sterne) => sterne == null || (k.ab || 0) <= sterne;   // sterne null = alles frei (Mehrspieler, Vorführung)

// Welcher Eintrag passt auf diesen Druck? lage: { stil, knopf, hoch, vorn, hinten, unten, luft, folge, nah, sterne, gibt }
// gibt(id) sagt, ob die Figur den Zug kann (Bewegung geladen). Gesperrte oder fehlende Einträge werden übersprungen.
export function waehle(lage) {
  for (const k of KOMBOS) {
    if (k.stil !== 'alle' && k.stil !== lage.stil) continue;
    const t = eingabeTeile(k.eingabe);
    if (t.knopf !== lage.knopf || t.luft !== !!lage.luft) continue;
    if (t.folge && !lage.folge.endsWith(t.folge)) continue;
    if (t.nah && !lage.nah) continue;
    if (t.richtung === 'U' && !lage.hoch) continue;
    if (t.richtung === 'F' && !lage.vorn) continue;
    if (t.richtung === 'B' && !lage.hinten) continue;
    if (t.richtung === 'D' && !lage.unten) continue;
    if (!istFrei(k, lage.sterne) || (lage.gibt && !lage.gibt(k.id))) continue;
    return k;
  }
  return null;
}
// Neu frei geworden zwischen zwei Sternständen (für «🎉 Neuer Trick»)
export const neuFrei = (stil, vorher, nachher) => kombosFuer(stil).filter(k => k.art === 'kombo' && (k.ab || 0) > vorher && (k.ab || 0) <= nachher);
export const naechsteSperre = (stil, sterne) => kombosFuer(stil).filter(k => (k.ab || 0) > sterne).sort((a, b) => a.ab - b.ab)[0] || null;
