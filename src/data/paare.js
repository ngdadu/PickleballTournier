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
  // Gruppe H60-D
  { id: 'nguyen-chien', spieler: ['quang-vinh-nguyen', 'do-minh-chien'] },
  { id: 'hoa-duong', spieler: ['bui-duc-hoa', 'nguyen-dai-duong'] },
  { id: 'phai-thanh', spieler: ['nguyen-duc-phai', 'nguyen-cong-thanh'] },
  { id: 'sinh-quan', spieler: ['le-van-sinh', 'nguyen-quoc-quan'] },
  { id: 'phung-thi', spieler: ['nguyen-duc-phung', 'dinh-huu-thi'] },
  // Gruppe MX50
  { id: 'nguyen-ha', spieler: ['quang-vinh-nguyen', 'vu-bich-ha'] },
  { id: 'hoa-nguyet', spieler: ['bui-duc-hoa', 'nguyen-thi-minh-nguyet'] },
  { id: 'phai-hien', spieler: ['nguyen-duc-phai', 'ngo-thi-minh-hien'] },
  { id: 'sinh-ha', spieler: ['le-van-sinh', 'do-viet-ha'] },
  { id: 'kiem-thuy', spieler: ['pham-van-kiem', 'anna-thuy'] },
  { id: 'phung-huyen', spieler: ['nguyen-duc-phung', 'bui-thi-thu-huyen'] },
  // Gruppe HO-D
  { id: 'giao-nguyen', spieler: ['giao-thien-nguyen', 'linh-nguyen'] },
  { id: 'minh-toan', spieler: ['mr-minh', 'hai-con-trai-toan'] },
  { id: 'dat-thanh', spieler: ['nguyen-tat-dat', 'dinh-quang-thanh'] },
  { id: 'duc-tu', spieler: ['nguyen-trung-duc', 'nguyen-xuan-anh-tu'] },
  { id: 'thien-huy', spieler: ['nguyen-ngoc-thien', 'nguyen-quang-huy'] },
  { id: 'long-vu', spieler: ['bill-bui-duc-long', 'ben-vu'] },
  // Gruppe MXO
  { id: 'giao-ly', spieler: ['giao-thien-nguyen', 'nguyen-my-ly'] },
  { id: 'duc-huyen', spieler: ['nguyen-trung-duc', 'nguyen-thu-huyen'] },
  { id: 'thanh-ngan', spieler: ['dinh-quang-thanh', 'le-thi-thuy-ngan'] },
  // Gruppe DA-D
  { id: 'nguyet-huyen', spieler: ['nguyen-thi-minh-nguyet', 'bui-thi-thu-huyen'] },
  { id: 'ly-thuy', spieler: ['nguyen-my-ly', 'anna-thuy'] },
  { id: 'huyen-ha', spieler: ['nguyen-thu-huyen', 'do-viet-ha'] },
  { id: 'hien-ha', spieler: ['ngo-thi-minh-hien', 'vu-bich-ha'] },
  // ohne Gruppe
  { id: 'dung-kiem', spieler: ['nguyen-cong-dung', 'pham-van-kiem'] }
];
