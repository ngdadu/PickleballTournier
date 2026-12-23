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
  { slug: 'vinh-chien', spieler: ['nguyen-quang-vinh', 'do-minh-chien'] },
  { slug: 'hoa-duong', spieler: ['bui-duc-hoa', 'nguyen-dai-duong'] },
  { slug: 'phai-thanh', spieler: ['nguyen-duc-phai', 'nguyen-cong-thanh'] },
  { slug: 'sinh-quan', spieler: ['le-van-sinh', 'nguyen-quoc-quan'] },
  { slug: 'phung-thi', spieler: ['nguyen-duc-phung', 'dinh-huu-thi'] },
  // Gruppe MX50
  { slug: 'vinh-ha', spieler: ['nguyen-quang-vinh', 'vu-bich-ha'] },
  { slug: 'hoa-nguyet', spieler: ['bui-duc-hoa', 'nguyen-thi-minh-nguyet'] },
  { slug: 'phai-hien', spieler: ['nguyen-duc-phai', 'ngo-thi-minh-hien'] },
  { slug: 'sinh-ha', spieler: ['le-van-sinh', 'do-viet-ha'] },
  { slug: 'kiem-thuy', spieler: ['pham-van-kiem', 'anna-thuy'] },
  { slug: 'phung-huyen', spieler: ['nguyen-duc-phung', 'bui-thi-thu-huyen'] },
  // Gruppe HO-D
  { slug: 'giao-nguyen', spieler: ['giao-thien-nguyen', 'linh-nguyen'] },
  { slug: 'doan-hai', spieler: ['doan-van-minh', 'ta-hoang-hai'] },
  { slug: 'dat-thanh', spieler: ['nguyen-tat-dat', 'dinh-quang-thanh'] },
  { slug: 'duc-tu', spieler: ['nguyen-trung-duc', 'nguyen-xuan-anh-tu'] },
  { slug: 'thien-huy', spieler: ['nguyen-ngoc-thien', 'nguyen-quang-huy'] },
  { slug: 'long-vu', spieler: ['bill-bui-duc-long', 'ben-vu'] },
  // Gruppe MXO
  { slug: 'giao-ly', spieler: ['giao-thien-nguyen', 'nguyen-my-ly'] },
  { slug: 'duc-huyen', spieler: ['nguyen-trung-duc', 'nguyen-thu-huyen'] },
  { slug: 'thanh-ngan', spieler: ['dinh-quang-thanh', 'le-thi-thuy-ngan'] },
  // Gruppe DA-D
  { slug: 'nguyet-huyen', spieler: ['nguyen-thi-minh-nguyet', 'bui-thi-thu-huyen'] },
  { slug: 'ly-thuy', spieler: ['nguyen-my-ly', 'anna-thuy'] },
  { slug: 'huyen-ha', spieler: ['nguyen-thu-huyen', 'do-viet-ha'] },
  { slug: 'hien-ha', spieler: ['ngo-thi-minh-hien', 'vu-bich-ha'] },
  // Gruppe H60-D
  { slug: 'dung-kiem', spieler: ['nguyen-cong-dung', 'pham-van-kiem'] },
  // Gruppe MXO
  { slug: 'long-chau', spieler: ['bill-bui-duc-long', 'lam-chau'] },
  // Gruppe DA-D
  { slug: 'ngan-chau', spieler: ['le-thi-thuy-ngan', 'lam-chau'] },
  // Gruppe MX50
  { slug: 'quan-tran', spieler: ['nguyen-quoc-quan', 'hanna-tran'] },
  { slug: 'dung-huong', spieler: ['nguyen-cong-dung', 'nguyen-thu-huong'] },
  { slug: 'chien-duong', spieler: ['do-minh-chien', 'do-thuy-duong'] },
  // Gruppe HO-D
  { slug: 'nguyen-tong', spieler: ['long-nguyen', 'duc-tong'] },
  // ohne Gruppe
  { slug: 'dat-ngan', spieler: ['phan-tien-dat', 'nguyen-kim-ngan'] }
];
