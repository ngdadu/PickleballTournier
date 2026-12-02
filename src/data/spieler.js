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

   Beispieldaten: drei Viertel haben (erfundene, scherzhafte) vietnamesische Namen,
   ein Viertel gemischte vietnamesisch-deutsche Vornamen ohne Nachnamen.
   ========================================================================== */
window.SPIELER = [
  // vietnamesische Spaßnamen
  { id: 'ho-van-ten',     name: 'Hò Văn Tèn',     geschlecht: 'm', altersklasse: 'U50', skill: 'B+' },
  { id: 'do-thi-dua',     name: 'Đỗ Thị Dưa',     geschlecht: 'w', altersklasse: 'U50', skill: 'B'  },
  { id: 'mac-van-khoai',  name: 'Mạc Văn Khoai',  geschlecht: 'm', altersklasse: 'U30', skill: 'A'  },
  { id: 'ngo-van-ngo',    name: 'Ngô Văn Ngố',    geschlecht: 'm', altersklasse: 'U18', skill: 'C'  },
  { id: 'mai-thi-xoai',   name: 'Mai Thị Xoài',   geschlecht: 'w', altersklasse: 'U30', skill: 'A'  },
  { id: 'bach-nhu-tuyet', name: 'Bạch Như Tuyết', geschlecht: 'w', altersklasse: 'U50', skill: 'A'  },
  { id: 'bui-nhu-lac',    name: 'Bùi Như Lạc',    geschlecht: 'm', altersklasse: 'U50', skill: 'B'  },
  { id: 'luong-thi-le',   name: 'Lương Thị Lẹ',   geschlecht: 'w', altersklasse: 'U30', skill: 'C'  },
  { id: 'dac-nhu-bi',     name: 'Đặc Như Bí',     geschlecht: 'm', altersklasse: 'U50', skill: 'B+' },
  { id: 'vo-van-chay',    name: 'Võ Văn Chạy',    geschlecht: 'm', altersklasse: 'U30', skill: 'A'  },
  { id: 'to-nhu-pho',     name: 'Tô Như Phở',     geschlecht: 'w', altersklasse: 'U18', skill: 'B+' },
  { id: 'banh-van-bu',    name: 'Bành Văn Bự',    geschlecht: 'm', altersklasse: 'U50', skill: 'C'  },
  { id: 'hua-thi-hen',    name: 'Hứa Thị Hẹn',    geschlecht: 'w', altersklasse: 'U30', skill: 'A'  },
  { id: 'luu-van-ly',     name: 'Lưu Văn Ly',     geschlecht: 'm', altersklasse: 'U18', skill: 'B'  },
  { id: 'chu-thi-nem',    name: 'Chu Thị Nem',    geschlecht: 'w', altersklasse: 'U50', skill: 'C'  },
  { id: 'pham-van-map',   name: 'Phạm Văn Mập',   geschlecht: 'm', altersklasse: 'U50', skill: 'C'  },
  { id: 'tran-van-tre',   name: 'Trần Văn Trễ',   geschlecht: 'm', altersklasse: 'U30', skill: 'B'  },
  { id: 'nguyen-thi-no',  name: 'Nguyễn Thị Nở',  geschlecht: 'w', altersklasse: 'U30', skill: 'B+' },
  { id: 'ly-thi-lo',      name: 'Lý Thị Lơ',      geschlecht: 'w', altersklasse: 'U50', skill: 'C'  },

  // gemischte vietnamesisch-deutsche Vornamen, ohne Nachnamen
  { id: 'lena-linh',      name: 'Lena Linh',      geschlecht: 'w', altersklasse: 'U30', skill: 'A'  },
  { id: 'minh-tobias',    name: 'Minh Tobias',    geschlecht: 'm', altersklasse: 'U30', skill: 'B'  },
  { id: 'thao-clara',     name: 'Thảo Clara',     geschlecht: 'w', altersklasse: 'U18', skill: 'B+' },
  { id: 'ben-quang',      name: 'Ben Quang',      geschlecht: 'm', altersklasse: 'U30', skill: 'B+' },
  { id: 'emma-huong',     name: 'Emma Hương',     geschlecht: 'w', altersklasse: 'U18', skill: 'B'  },
  { id: 'jonas-hung',     name: 'Jonas Hùng',     geschlecht: 'm', altersklasse: 'U30', skill: 'B+' },
  { id: 'anna-mai',       name: 'Anna Mai',       geschlecht: 'w', altersklasse: 'U30', skill: 'B'  }
];
