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
  { slug: 'linh-ten', spieler: ['lena-linh', 'ho-van-ten'] },
  { slug: 'chay-pho', spieler: ['vo-van-chay', 'to-nhu-pho'] },
  { slug: 'dua-tobias', spieler: ['do-thi-dua', 'minh-tobias'] },
  { slug: 'ly-no', spieler: ['luu-van-ly', 'nguyen-thi-no'] },
  { slug: 'map-anna', spieler: ['pham-van-map', 'anna-mai'] },
  { slug: 'jonas-nem', spieler: ['jonas-hung', 'chu-thi-nem'] },
  // Gruppe B
  { slug: 'ngo-xoai', spieler: ['ngo-van-ngo', 'mai-thi-xoai'] },
  { slug: 'khoai-clara', spieler: ['mac-van-khoai', 'thao-clara'] },
  { slug: 'bu-emma', spieler: ['banh-van-bu', 'emma-huong'] },
  { slug: 'tre-lo', spieler: ['tran-van-tre', 'ly-thi-lo'] },
  { slug: 'lac-le', spieler: ['bui-nhu-lac', 'luong-thi-le'] },
  // Gruppe Mix
  { slug: 'tuyet-lac', spieler: ['bach-nhu-tuyet', 'bui-nhu-lac'] },
  { slug: 'hen-ben', spieler: ['hua-thi-hen', 'ben-quang'] },
  { slug: 'le-bi', spieler: ['luong-thi-le', 'dac-nhu-bi'] },
  { slug: 'no-tre', spieler: ['nguyen-thi-no', 'tran-van-tre'] },
  { slug: 'anna-hung', spieler: ['anna-mai', 'jonas-hung'] },
  { slug: 'nem-ly', spieler: ['chu-thi-nem', 'luu-van-ly'] }
];
