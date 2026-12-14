import { addTexts } from '../lang.js';

// Sprüche nach Situation – jede Zeile ein Spruch in allen 5 Sprachen. Neuer Spruch = neue Zeile (key eindeutig, z. B. tg9).
// Reihenfolge in einer Liste = Reihenfolge bei der Zufallswahl.
export const SPRUECHE = {
  // Wer gewinnt, sagt einen davon (gegen den Computer nur, wenn der Computer gewinnt)
  gewinner: [
    { key: "tg0", de: "Du musst nachsitzen!", en: "Detention for you!", fr: "Tu seras collé !", it: "Resti in castigo dopo la scuola!", ru: "Останешься после уроков!" },
    { key: "tg1", de: "Üben macht den Meister!", en: "Practice makes perfect!", fr: "C'est en forgeant qu'on devient forgeron !", it: "Sbagliando s'impara!", ru: "Повторение – мать учения!" },
    { key: "tg3", de: "War das alles?", en: "Is that all you've got?", fr: "C'est tout ?", it: "Tutto qui?", ru: "И это всё?" },
    { key: "tg4", de: "Das gibt eine Strafaufgabe!", en: "That's extra homework!", fr: "Ça mérite une punition !", it: "Questo vale un compito extra!", ru: "Это тянет на дополнительное задание!" },
    { key: "tg5", de: "Zurück auf die Schulbank!", en: "Back to the school bench!", fr: "Retour sur les bancs de l'école !", it: "Torna sui banchi di scuola!", ru: "Обратно за парту!" },
    { key: "tg6", de: "Das schreib ich ins Klassenbuch!", en: "I'm writing that in the class book!", fr: "Je le note dans le cahier de classe !", it: "Lo scrivo sul registro!", ru: "Запишу это в классный журнал!" },
    { key: "tg7", de: "Hast du heute deine Hausaufgaben gemacht?", en: "Did you do your homework today?", fr: "Tu as fait tes devoirs aujourd'hui ?", it: "Hai fatto i compiti oggi?", ru: "Ты сегодня сделал домашку?" },
    { key: "tg8", de: "Nächstes Mal klappt's – vielleicht!", en: "Better luck next time – maybe!", fr: "La prochaine fois, ça ira – peut-être !", it: "La prossima volta andrà meglio – forse!", ru: "В следующий раз получится – может быть!" },
  ],
  // zusätzlich nur gegen den Computer (nicht im Mehrspieler)
  nurComputer: [
    { key: "tg2", de: "Looooser!", en: "Looooser!", fr: "Looooser !", it: "Looooser!", ru: "Лууузер!" },
  ],
  // zusätzlich (doppelt so oft) für Streber, Lehrer, Friedrich
  streber: [
    { key: "tgNerd", de: "Laut meiner Berechnung: 100 % verloren!", en: "According to my calculations: 100 % lost!", fr: "D'après mes calculs : perdu à 100 % !", it: "Secondo i miei calcoli: perso al 100 %!", ru: "По моим расчётам: проигрыш на 100 %!" },
  ],
  // 
  lehrer: [
    { key: "tgTeacher", de: "Bitte nach der Stunde zu mir!", en: "See me after class!", fr: "Viens me voir après le cours !", it: "Vieni da me dopo la lezione!", ru: "Зайди ко мне после урока!" },
  ],
  // 
  boss: [
    { key: "tgBoss", de: "Ippon! Training morgen um sieben.", en: "Ippon! Training tomorrow at seven.", fr: "Ippon ! Entraînement demain à sept heures.", it: "Ippon! Allenamento domani alle sette.", ru: "Иппон! Тренировка завтра в семь." },
  ],
  // Auftritt vor dem Kampf: [0] zeigt mit dem Finger, [1] erhobener Zeigefinger
  lehrerAuftritt: [
    { key: "in1", de: "Ich mach dich fertig!", en: "I'll finish you off!", fr: "Je vais te battre !", it: "Ti faccio vedere io!", ru: "Я тебя одолею!" },
    { key: "in2", de: "Ich bring dir was bei!", en: "I'll teach you a lesson!", fr: "Je vais te donner une leçon !", it: "Ti do una lezione!", ru: "Я тебя проучу!" },
  ],
  // 
  friedrichAuftritt: [
    { key: "inF1", de: "Jetzt kommt Friedrich!", en: "Here comes Friedrich!", fr: "Voici Friedrich !", it: "Ecco Friedrich!", ru: "А вот и Фридрих!" },
    { key: "inF2", de: "Ich hab nur Sechser!", en: "I only get top marks!", fr: "Je n'ai que des 20 sur 20 !", it: "Ho solo dieci!", ru: "У меня одни пятёрки!" },
  ],
};
for (const liste of Object.values(SPRUECHE)) for (const s of liste) addTexts({ [s.key]: s });
export const keys = name => SPRUECHE[name].map(s => s.key);
