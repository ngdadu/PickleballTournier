/* ==========================================================================
   PAARE (feste Teams für Doppel und Mixed)
   Die Paare werden vor dem Turnier festgelegt und ändern sich während der
   Spiele nicht. Tabellen für Doppel-Gruppen zählen deshalb pro Paar.

   id        eindeutige Kennung (frei wählbar), wird in gruppen.js (paare)
             und spiele.js (a, b) verwendet
   spieler   genau zwei Spieler-IDs aus spieler.js

   Ein Spieler darf in mehreren Paaren stehen, zum Beispiel einmal im Doppel
   und einmal im Mixed, aber nicht zweimal in derselben Gruppe.
   Pro Gruppe stehen fünf bis sechs Paare. Diese Datei wird nur für Doppel gebraucht. Im reinen Einzelturnier kann sie leer sein.
   ========================================================================== */
window.PAARE = [
  // Gruppe A
  { id: 'linh-ten', spieler: ['lena-linh', 'ho-van-ten'] },
  { id: 'chay-pho', spieler: ['vo-van-chay', 'to-nhu-pho'] },
  { id: 'dua-tobias', spieler: ['do-thi-dua', 'minh-tobias'] },
  { id: 'ly-no', spieler: ['luu-van-ly', 'nguyen-thi-no'] },
  { id: 'map-anna', spieler: ['pham-van-map', 'anna-mai'] },
  { id: 'jonas-nem', spieler: ['jonas-hung', 'chu-thi-nem'] },
  // Gruppe B
  { id: 'ngo-xoai', spieler: ['ngo-van-ngo', 'mai-thi-xoai'] },
  { id: 'khoai-clara', spieler: ['mac-van-khoai', 'thao-clara'] },
  { id: 'bu-emma', spieler: ['banh-van-bu', 'emma-huong'] },
  { id: 'tre-lo', spieler: ['tran-van-tre', 'ly-thi-lo'] },
  { id: 'lac-le', spieler: ['bui-nhu-lac', 'luong-thi-le'] },
  // Gruppe Mix
  { id: 'tuyet-lac', spieler: ['bach-nhu-tuyet', 'bui-nhu-lac'] },
  { id: 'hen-ben', spieler: ['hua-thi-hen', 'ben-quang'] },
  { id: 'le-bi', spieler: ['luong-thi-le', 'dac-nhu-bi'] },
  { id: 'no-tre', spieler: ['nguyen-thi-no', 'tran-van-tre'] },
  { id: 'anna-hung', spieler: ['anna-mai', 'jonas-hung'] },
  { id: 'nem-ly', spieler: ['chu-thi-nem', 'luu-van-ly'] }
];
