/* ==========================================================================
   SPIELER-STAMMDATEN
   id            eindeutige Kennung, wird in paare.js, gruppen.js und spiele.js verwendet
   name          Anzeigename (muss nicht übersetzt werden)
   geschlecht    'w' (Frau) oder 'm' (Mann), wird für gemischte Gruppen geprüft und
                 bestimmt das Symbol im Avatar
   altersklasse  optional, Werte aus spieler-configs.js, z. B. 'U18', 'U30', 'U50'
   skill         optional, Werte aus spieler-configs.js, z. B. 'A', 'B+', 'B', 'C'
   beschreibung  optional, kurzer Text (höchstens 300 Zeichen), erscheint als Tooltip bei
                 Paaren, Spielen und Chips in den Admin-Seiten und in meinspiel.php
   Altersklasse und Skill erscheinen als kleine Marken hinter dem Namen
   (abschaltbar mit zeigeKlassen: false in turnier.js).

   Ein Spieler darf im Einzel und in Paaren mitspielen, er steht nur einmal in dieser Liste.

   Quelle: Anmeldeliste Weihnachtsturnier 2026. Altersklasse und Skill sind noch unbekannt.
   ========================================================================== */
window.SPIELER = [
  { id: 'anna-thuy',              name: 'Anna Thúy',              geschlecht: 'w', beschreibung: '' },
  { id: 'ben-vu',                 name: 'Ben Vũ',                 geschlecht: 'm', beschreibung: '' },
  { id: 'bill-bui-duc-long',      name: 'Bill Bùi Đức Long',      geschlecht: 'm', beschreibung: '' },
  { id: 'bui-duc-hoa',            name: 'Bùi Đức Hòa',            geschlecht: 'm', beschreibung: 'Thầy Hòa' },
  { id: 'bui-thi-thu-huyen',      name: 'Bùi Thị Thu Huyền',      geschlecht: 'w', beschreibung: '' },
  { id: 'dinh-dung',              name: 'Đinh Dũng',              geschlecht: 'm', beschreibung: '' },
  { id: 'dinh-huu-thi',           name: 'Đinh Hữu Thi',           geschlecht: 'm', beschreibung: '' },
  { id: 'dinh-quang-thanh',       name: 'Đinh Quang Thanh',       geschlecht: 'm', beschreibung: '' },
  { id: 'do-minh-chien',          name: 'Đỗ Minh Chiến',          geschlecht: 'm', beschreibung: '' },
  { id: 'do-viet-ha',             name: 'Đỗ Việt Hà',             geschlecht: 'w', beschreibung: '' },
  { id: 'hai-con-trai-toan',      name: 'Hải con trai Toàn',      geschlecht: 'm', beschreibung: 'Con trai của Toàn' },
  { id: 'hanna-tran',             name: 'Hanna Trần',             geschlecht: 'w', beschreibung: '' },
  { id: 'le-thi-thuy-ngan',       name: 'Lê Thị Thúy Ngân',       geschlecht: 'w', beschreibung: '' },
  { id: 'le-van-sinh',            name: 'Lê Văn Sinh',            geschlecht: 'm', beschreibung: '' },
  { id: 'linh-nguyen',            name: 'Linh Nguyễn',            geschlecht: 'm', beschreibung: '' },
  { id: 'mr-minh',                name: 'Mr. Minh',               geschlecht: 'm', beschreibung: '' },
  { id: 'ngo-thi-minh-hien',      name: 'Ngô Thị Minh Hiển',      geschlecht: 'w', beschreibung: 'Schokola Hiển' },
  { id: 'nguyen-cong-dung',       name: 'Nguyễn Công Dũng',       geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-cong-thanh',      name: 'Nguyễn Công Thành',      geschlecht: 'm', beschreibung: 'Chủ tịch CLB' },
  { id: 'nguyen-dai-duong',       name: 'Nguyễn Đại Dương',       geschlecht: 'm', beschreibung: 'code writer' },
  { id: 'nguyen-duc-phai',        name: 'Nguyễn Đức Phái',        geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-duc-phung',       name: 'Nguyễn Đức Phụng',       geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-my-ly',           name: 'Nguyễn My Ly',           geschlecht: 'w', beschreibung: '' },
  { id: 'nguyen-ngoc-thien',      name: 'Nguyễn Ngọc Thiện',      geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-quang-huy',       name: 'Nguyễn Quang Huy',       geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-quoc-quan',       name: 'Nguyễn Quốc Quân',       geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-tat-dat',         name: 'Nguyễn Tất Đạt',         geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-thanh-cong',      name: 'Nguyễn Thành Công',      geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-thi-minh-nguyet', name: 'Nguyễn T.Minh Nguyệt',   geschlecht: 'w', beschreibung: '' },
  { id: 'giao-thien-nguyen',      name: 'Nguyễn Thiện Giao',      geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-thu-huyen',       name: 'Nguyễn Thu Huyền',       geschlecht: 'w', beschreibung: '' },
  { id: 'nguyen-trung-duc',       name: 'Nguyễn Trung Đức',       geschlecht: 'm', beschreibung: '' },
  { id: 'nguyen-xuan-anh-tu',     name: 'Nguyễn Xuân Anh Tú',     geschlecht: 'm', beschreibung: '' },
  { id: 'pham-van-kiem',          name: 'Phạm Văn Kiêm',          geschlecht: 'm', beschreibung: '' },
  { id: 'quang-vinh-nguyen',      name: 'Quang Vinh Nguyễn',      geschlecht: 'm', beschreibung: '' },
  { id: 'vu-bich-ha',             name: 'Vũ Bích Hà',             geschlecht: 'w', beschreibung: '' }
];
