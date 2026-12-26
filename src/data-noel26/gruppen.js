/* ==========================================================================
   GRUPPEN UND RUNDEN — Weihnachtsturnier 2026
   Reihenfolge entspricht dem Ablauf des Spielplans.
   ========================================================================== */
window.GRUPPEN = [
  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    slug: 'H60-E-A', typ: 'gruppe', modus: 'einzel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'H60-E-HF' }, { platz: 2, gruppe: 'H60-E-HF' }], zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Gruppe A',
    beschreibung: { de: 'Herreneinzel 60+ · Gruppe A', vn: 'Đơn nam 60+ · Bảng A' },
    spieler: ['nguyen-phi-hoang', 'le-van-sinh', 'dinh-huu-thi', 'nguyen-cong-thanh']
  },
  {
    slug: 'H60-E-B', typ: 'gruppe', modus: 'einzel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'H60-E-HF' }, { platz: 2, gruppe: 'H60-E-HF' }], zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Gruppe B',
    beschreibung: { de: 'Herreneinzel 60+ · Gruppe B', vn: 'Đơn nam 60+ · Bảng B' },
    spieler: ['bui-duc-hoa', 'do-minh-chien', 'nguyen-duc-phai', 'nguyen-cong-dung', 'nguyen-quang-vinh']
  },
  {
    slug: 'H60-E-HF', typ: 'halbfinale', modus: 'einzel', weiterNach: [{ platz: 1, gruppe: 'H60-E-F' }, { platz: 2, gruppe: 'H60-E-P3' }, { platz: 3, gruppe: 'H60-E-F' }, { platz: 4, gruppe: 'H60-E-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel 60+ · Halbfinale',
    titel: 'Herreneinzel 60+ · Halbfinale'
  },
  {
    slug: 'H60-E-P3', typ: 'platz3', modus: 'einzel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel 60+ · Platz 3',
    titel: 'Herreneinzel 60+ · Platz 3'
  },
  {
    slug: 'H60-E-F', typ: 'finale', modus: 'einzel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel 60+ · Finale',
    titel: 'Herreneinzel 60+ · Finale'
  },
  {
    slug: 'HO-E', typ: 'gruppe', modus: 'einzel', weiter: 0, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Open',
    beschreibung: { de: 'Herreneinzel Open', vn: 'Đơn nam mở rộng' },
    spieler: ['giao-thien-nguyen', 'doan-van-minh', 'nguyen-xuan-anh-tu', 'nguyen-ngoc-thien', 'ta-hoang-hai', 'dinh-quang-thanh', 'long-nguyen']
  },
  {
    slug: 'DA-E', typ: 'gruppe', modus: 'einzel', weiter: 0, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Damen',
    beschreibung: { de: 'Dameneinzel', vn: 'Đơn nữ' },
    spieler: ['nguyen-thi-minh-nguyet', 'nguyen-my-ly', 'bui-thi-thu-huyen', 'nguyen-thu-huyen']
  },

  /* ---------- Paare (turnier-paare.html) ---------- */
  {
    slug: 'H60-D', typ: 'gruppe', modus: 'doppel', weiter: 0, zaehlweise: 'SO11', geschlossen: true,
    anzeige: '60+',
    beschreibung: { de: 'Herrendoppel 60+', vn: 'Đôi nam 60+' },
    paare: ['hoa-duong', 'vinh-chien', 'phai-thanh', 'sinh-quan', 'phung-thi', 'dung-kiem']
  },
  {
    slug: 'DA-D', typ: 'gruppe', modus: 'doppel', weiter: 0, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Damen',
    beschreibung: { de: 'Damendoppel', vn: 'Đôi nữ' },
    paare: ['nguyet-huyenb', 'ly-anna', 'huyenn-ha', 'hien-ha']
  },
  {
    slug: 'HO-D', typ: 'gruppe', modus: 'doppel', weiter: 0, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Open',
    beschreibung: { de: 'Herrendoppel Open', vn: 'Đôi nam mở rộng' },
    paare: ['giao-linh', 'minh-hai', 'dat-thanh', 'duc-tu', 'thien-huy', 'bill-ben', 'long-duct']
  },

  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    slug: 'JUN-E', typ: 'gruppe', modus: 'einzel', weiter: 0, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Junioren 10–12',
    beschreibung: { de: 'Junioren-Einzel (10–12 Jahre)', vn: 'Đơn thiếu niên (10–12 tuổi)' },
    spieler: ['nguyen-louis-hoang-nam', 'erdrich-hoang', 'hoang-xuan-albert-dung']
  },

  /* ---------- Paare (turnier-paare.html) ---------- */
  {
    slug: 'MX50-A', typ: 'gruppe', modus: 'doppel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'MX50-HF' }, { platz: 2, gruppe: 'MX50-HF' }], gemischt: true, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Gruppe A',
    beschreibung: { de: 'Mixed 50+ · Gruppe A', vn: 'Đôi nam nữ 50+ · Bảng A' },
    paare: ['hoa-nguyet', 'vinh-ha', 'quan-hanna', 'phai-hien']
  },
  {
    slug: 'MX50-B', typ: 'gruppe', modus: 'doppel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'MX50-HF' }, { platz: 2, gruppe: 'MX50-HF' }], gemischt: true, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Gruppe B',
    beschreibung: { de: 'Mixed 50+ · Gruppe B', vn: 'Đôi nam nữ 50+ · Bảng B' },
    paare: ['sinh-ha', 'phung-huyenb', 'chien-duong', 'kiem-anna', 'linh-hong']
  },
  {
    slug: 'MX50-HF', typ: 'halbfinale', modus: 'doppel', weiterNach: [{ platz: 1, gruppe: 'MX50-F' }, { platz: 2, gruppe: 'MX50-P3' }, { platz: 3, gruppe: 'MX50-F' }, { platz: 4, gruppe: 'MX50-P3' }], gemischt: true, spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Mixed 50+ · Halbfinale',
    titel: 'Mixed 50+ · Halbfinale'
  },
  {
    slug: 'MX50-P3', typ: 'platz3', modus: 'doppel', gemischt: true, spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Mixed 50+ · Platz 3',
    titel: 'Mixed 50+ · Platz 3'
  },
  {
    slug: 'MX50-F', typ: 'finale', modus: 'doppel', gemischt: true, spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Mixed 50+ · Finale',
    titel: 'Mixed 50+ · Finale'
  },
  {
    slug: 'MXO', typ: 'gruppe', modus: 'doppel', weiter: 0, gemischt: true, zaehlweise: 'SO11', geschlossen: true,
    anzeige: 'Open',
    beschreibung: { de: 'Mixed Open', vn: 'Đôi nam nữ mở rộng' },
    paare: ['giao-ly', 'duc-huyenn', 'thanh-ngan', 'bill-chau', 'long-shinguu', 'tiendat-kimngan']
  }
];
