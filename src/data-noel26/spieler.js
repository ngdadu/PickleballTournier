/* ==========================================================================
   SPIELER-STAMMDATEN
   id            eindeutige Kennung, wird in paare.js, gruppen.js und spiele.js verwendet
   name          Anzeigename (muss nicht übersetzt werden), höchstens 40 Zeichen
   geschlecht    'w' (Frau) oder 'm' (Mann), wird für gemischte Gruppen geprüft und
                 bestimmt das Symbol im Avatar
   altersklasse  optional, Werte aus spieler-configs.js, z. B. 'U18', 'U30', 'U50'
   skill         optional, Werte aus spieler-configs.js, z. B. 'A', 'B+', 'B', 'C'
   beschreibung  optional, eine Zeile (höchstens 60 Zeichen), erscheint als Tooltip bei
                 Paaren, Spielen und Chips in den Admin-Seiten und in meinspiel.php und
                 auf den Präsentationsfolien als kleine blasse Zeile unter dem Namen
   Altersklasse und Skill erscheinen als kleine Marken hinter dem Namen
   (abschaltbar mit zeigeKlassen: false in turnier.js).

   Ein Spieler darf im Einzel und in Paaren mitspielen, er steht nur einmal in dieser Liste.

   Quelle: Anmeldeliste Weihnachtsturnier 2026. Altersklasse und Skill sind noch unbekannt.
   ========================================================================== */
window.SPIELER = [
  { slug: 'anna-thuy',              name: 'Anna Thúy',            geschlecht: 'w', beschreibung: '' },
  { slug: 'ben-vu',                 name: 'Ben Vũ',               geschlecht: 'm', beschreibung: '' },
  { slug: 'bill-bui-duc-long',      name: 'Bill Bùi Đức Long',    geschlecht: 'm', beschreibung: '' },
  { slug: 'bui-duc-hoa',            name: 'Bùi Đức Hòa',          geschlecht: 'm', beschreibung: 'Thầy Hòa' },
  { slug: 'bui-thi-thu-huyen',      name: 'Bùi Thị Thu Huyền',    geschlecht: 'w', beschreibung: '' },
  { slug: 'duc-tong',               name: 'Duc Tong',             geschlecht: 'm', beschreibung: '' },
  { slug: 'dinh-dung',              name: 'Đinh Dũng',            geschlecht: 'm', beschreibung: '' },
  { slug: 'dinh-huu-thi',           name: 'Đinh Hữu Thi',         geschlecht: 'm', beschreibung: '' },
  { slug: 'dinh-quang-thanh',       name: 'Đinh Quang Thanh',     geschlecht: 'm', beschreibung: '' },
  { slug: 'doan-van-minh',          name: 'Đoàn văn Minh',        geschlecht: 'm', beschreibung: 'Mr. Minh' },
  { slug: 'do-minh-chien',          name: 'Đỗ Minh Chiến',        geschlecht: 'm', beschreibung: '' },
  { slug: 'do-thuy-duong',          name: 'Đỗ Thùy Dương',        geschlecht: 'w', beschreibung: '' },
  { slug: 'do-viet-ha',             name: 'Đỗ Việt Hà',           geschlecht: 'w', beschreibung: '' },
  { slug: 'hanna-tran',             name: 'Hanna Trần',           geschlecht: 'w', beschreibung: '' },
  { slug: 'lam-chau',               name: 'Lam Chau',             geschlecht: 'w', beschreibung: '' },
  { slug: 'le-thi-thuy-ngan',       name: 'Lê Thị Thúy Ngân',     geschlecht: 'w', beschreibung: '' },
  { slug: 'le-van-sinh',            name: 'Lê Văn Sinh',          geschlecht: 'm', beschreibung: '' },
  { slug: 'linh-nguyen',            name: 'Linh Nguyễn',          geschlecht: 'm', beschreibung: '' },
  { slug: 'long-nguyen',            name: 'Long Nguyen',          geschlecht: 'm', beschreibung: '' },
  { slug: 'ngo-thi-minh-hien',      name: 'Ngô Thị Minh Hiển',    geschlecht: 'w', beschreibung: 'Schokola Hiển' },
  { slug: 'nguyen-cong-dung',       name: 'Nguyễn Công Dũng',     geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-cong-thanh',      name: 'Nguyễn Công Thành',    geschlecht: 'm', beschreibung: 'Chủ tịch CLB' },
  { slug: 'nguyen-dai-duong',       name: 'Nguyễn Đại Dương',     geschlecht: 'm', beschreibung: 'code writer' },
  { slug: 'nguyen-duc-phai',        name: 'Nguyễn Đức Phái',      geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-duc-phung',       name: 'Nguyễn Đức Phụng',     geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-my-ly',           name: 'Nguyễn My Ly',         geschlecht: 'w', beschreibung: '' },
  { slug: 'nguyen-ngoc-thien',      name: 'Nguyễn Ngọc Thiện',    geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-phi-hoang',       name: 'Nguyễn Phi Hoàng',     geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-quang-huy',       name: 'Nguyễn Quang Huy',     geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-quang-vinh',      name: 'Nguyễn Quang Vinh',    geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-quoc-quan',       name: 'Nguyễn Quốc Quân',     geschlecht: 'm', beschreibung: 'Quân Huyền' },
  { slug: 'nguyen-thi-minh-nguyet', name: 'Nguyễn T.Minh Nguyệt', geschlecht: 'w', beschreibung: '' },
  { slug: 'nguyen-tat-dat',         name: 'Nguyễn Tất Đạt',       geschlecht: 'm', beschreibung: 'Đạt Hà đeo kính' },
  { slug: 'giao-thien-nguyen',      name: 'Nguyễn Thiện Giao',    geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-thu-huyen',       name: 'Nguyễn Thu Huyền',     geschlecht: 'w', beschreibung: '' },
  { slug: 'nguyen-thu-huong',       name: 'Nguyễn Thu Hường',     geschlecht: 'w', beschreibung: '' },
  { slug: 'nguyen-trung-duc',       name: 'Nguyễn Trung Đức',     geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-xuan-anh-tu',     name: 'Nguyễn Xuân Anh Tú',   geschlecht: 'm', beschreibung: '' },
  { slug: 'pham-van-kiem',          name: 'Phạm Văn Kiêm',        geschlecht: 'm', beschreibung: '' },
  { slug: 'ta-hoang-hai',           name: 'Tạ Hoàng Hải',         geschlecht: 'm', beschreibung: 'Con trai của Toàn' },
  { slug: 'vu-bich-ha',             name: 'Vũ Bích Hà',           geschlecht: 'w', beschreibung: '' },
  { slug: 'phan-tien-dat',          name: 'Phan Tiến Đạt',        geschlecht: 'm', beschreibung: '' },
  { slug: 'nguyen-kim-ngan',        name: 'Nguyễn Kim Ngân',      geschlecht: 'w', beschreibung: '' }
];
