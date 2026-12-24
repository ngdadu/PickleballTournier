/* ==========================================================================
   GRUPPEN UND RUNDEN — Weihnachtsturnier 2026
   Reihenfolge entspricht dem Ablauf des Spielplans.
   ========================================================================== */
window.GRUPPEN = [
  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    slug: 'H60-E-A', typ: 'gruppe', modus: 'einzel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'H60-E-HF' }, { platz: 2, gruppe: 'H60-E-HF' }], zaehlweise: 'SO11',
    anzeige: 'Gruppe A',
    beschreibung: { de: 'Herreneinzel 60+ · Gruppe A', vn: 'Đơn nam 60+ · Bảng A' },
    spieler: ['nguyen-phi-hoang', 'le-van-sinh', 'dinh-huu-thi', 'nguyen-cong-thanh']
  },
  {
    slug: 'H60-E-B', typ: 'gruppe', modus: 'einzel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'H60-E-HF' }, { platz: 2, gruppe: 'H60-E-HF' }], zaehlweise: 'SO11',
    anzeige: 'Gruppe B',
    beschreibung: { de: 'Herreneinzel 60+ · Gruppe B', vn: 'Đơn nam 60+ · Bảng B' },
    spieler: ['bui-duc-hoa', 'do-minh-chien', 'nguyen-duc-phai', 'nguyen-cong-dung', 'nguyen-quang-vinh']
  },
  {
    slug: 'H60-E-HF', typ: 'halbfinale', modus: 'einzel', weiterNach: [{ platz: 1, gruppe: 'H60-E-F' }, { platz: 2, gruppe: 'H60-E-P3' }, { platz: 3, gruppe: 'H60-E-F' }, { platz: 4, gruppe: 'H60-E-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel 60+ · Halbfinale',
    beschreibung: { de: 'Herreneinzel 60+ Halbfinal', vn: 'Bán kết Đơn nam 60+' },
    titel: 'Herreneinzel 60+ · Halbfinale'
  },
  {
    slug: 'H60-E-P3', typ: 'platz3', modus: 'einzel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel 60+ · Platz 3',
    beschreibung: { de: 'Herreneinzel 60+ Spiel um Platz 3', vn: 'Tranh giải 3 Đơn nam 60+' },
    titel: 'Herreneinzel 60+ · Platz 3'
  },
  {
    slug: 'H60-E-F', typ: 'finale', modus: 'einzel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel 60+ · Finale',
    beschreibung: { de: 'Herreneinzel 60+ Final', vn: 'Chung kết Đơn nam 60+' },
    titel: 'Herreneinzel 60+ · Finale'
  },
  {
    slug: 'HO-E-A', typ: 'gruppe', modus: 'einzel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'HO-E-HF' }, { platz: 2, gruppe: 'HO-E-HF' }], zaehlweise: 'SO11',
    anzeige: 'Gruppe A',
    beschreibung: { de: 'Herreneinzel Open · Gruppe A', vn: 'Đơn nam mở rộng · Bảng A' },
    spieler: ['giao-thien-nguyen', 'dinh-quang-thanh', 'nguyen-ngoc-thien', 'ta-hoang-hai']
  },
  {
    slug: 'HO-E-B', typ: 'gruppe', modus: 'einzel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'HO-E-HF' }, { platz: 2, gruppe: 'HO-E-HF' }], zaehlweise: 'SO11',
    anzeige: 'Gruppe B',
    beschreibung: { de: 'Herreneinzel Open · Gruppe B', vn: 'Đơn nam mở rộng · Bảng B' },
    spieler: ['nguyen-xuan-anh-tu', 'doan-van-minh', 'ben-vu', 'long-nguyen']
  },
  {
    slug: 'HO-E-HF', typ: 'halbfinale', modus: 'einzel', weiterNach: [{ platz: 1, gruppe: 'HO-E-F' }, { platz: 2, gruppe: 'HO-E-P3' }, { platz: 3, gruppe: 'HO-E-F' }, { platz: 4, gruppe: 'HO-E-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel Open · Halbfinale',
    beschreibung: { de: 'Herreneinzel Open Halbfinal', vn: 'Bán kết Đơn nam mở rộng' },
    titel: 'Herreneinzel Open · Halbfinale'
  },
  {
    slug: 'HO-E-P3', typ: 'platz3', modus: 'einzel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel Open · Platz 3',
    beschreibung: { de: 'Herreneinzel Open Spiel um Platz 3', vn: 'Tranh giải 3 Đơn nam mở rộng' },
    titel: 'Herreneinzel Open · Platz 3'
  },
  {
    slug: 'HO-E-F', typ: 'finale', modus: 'einzel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herreneinzel Open · Finale',
    beschreibung: { de: 'Herreneinzel Open Final', vn: 'Chung kết Đơn nam mở rộng' },
    titel: 'Herreneinzel Open · Finale'
  },
  {
    slug: 'DA-E', typ: 'gruppe', modus: 'einzel', weiter: 0, zaehlweise: 'SO11',
    anzeige: 'Damen',
    beschreibung: { de: 'Dameneinzel', vn: 'Đơn nữ' },
    spieler: ['nguyen-thi-minh-nguyet', 'nguyen-my-ly', 'bui-thi-thu-huyen', 'nguyen-thu-huyen']
  },

  /* ---------- Paare (turnier-paare.html) ---------- */
  {
    slug: 'H60-D', typ: 'gruppe', modus: 'doppel', weiter: 4, weiterNach: [{ platz: 1, gruppe: 'H60-D-HF' }, { platz: 2, gruppe: 'H60-D-HF' }, { platz: 3, gruppe: 'H60-D-HF' }, { platz: 4, gruppe: 'H60-D-HF' }], zaehlweise: 'SO11',
    anzeige: '60+',
    beschreibung: { de: 'Herrendoppel 60+', vn: 'Đôi nam 60+' },
    paare: ['hoa-duong', 'vinh-chien', 'phai-thanh', 'sinh-quan', 'phung-thi', 'dung-kiem']
  },
  {
    slug: 'H60-D-HF', typ: 'halbfinale', modus: 'doppel', weiterNach: [{ platz: 1, gruppe: 'H60-D-F' }, { platz: 2, gruppe: 'H60-D-P3' }, { platz: 3, gruppe: 'H60-D-F' }, { platz: 4, gruppe: 'H60-D-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Herrendoppel 60+ · Halbfinale',
    beschreibung: { de: 'Herrendoppel 60+ Halbfinal', vn: 'Bán kết Đôi nam 60+' },
    titel: 'Herrendoppel 60+ · Halbfinale'
  },
  {
    slug: 'H60-D-P3', typ: 'platz3', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herrendoppel 60+ · Platz 3',
    beschreibung: { de: 'Herrendoppel 60+ Spiel um Platz 3', vn: 'Tranh giải 3 Đôi nam 60+' },
    titel: 'Herrendoppel 60+ · Platz 3'
  },
  {
    slug: 'H60-D-F', typ: 'finale', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herrendoppel 60+ · Finale',
    beschreibung: { de: 'Herrendoppel 60+ Final', vn: 'Chung kết Đôi nam 60+' },
    titel: 'Herrendoppel 60+ · Finale'
  },
  {
    slug: 'DA-D', typ: 'gruppe', modus: 'doppel', weiter: 4, weiterNach: [{ platz: 1, gruppe: 'DA-D-HF' }, { platz: 2, gruppe: 'DA-D-HF' }, { platz: 3, gruppe: 'DA-D-HF' }, { platz: 4, gruppe: 'DA-D-HF' }], zaehlweise: 'SO11',
    anzeige: 'Damen',
    beschreibung: { de: 'Damendoppel', vn: 'Đôi nữ' },
    paare: ['nguyet-huyenb', 'ly-anna', 'huyenn-ha', 'hien-ha']
  },
  {
    slug: 'DA-D-HF', typ: 'halbfinale', modus: 'doppel', weiterNach: [{ platz: 1, gruppe: 'DA-D-F' }, { platz: 2, gruppe: 'DA-D-P3' }, { platz: 3, gruppe: 'DA-D-F' }, { platz: 4, gruppe: 'DA-D-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Damendoppel · Halbfinale',
    beschreibung: { de: 'Damendoppel Halbfinal', vn: 'Bán kết Đôi nữ' },
    titel: 'Damendoppel · Halbfinale'
  },
  {
    slug: 'DA-D-P3', typ: 'platz3', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Damendoppel · Platz 3',
    beschreibung: { de: 'Damendoppel Spiel umPlatz 3', vn: 'Tranh giải 3 Đôi nữ' },
    titel: 'Damendoppel · Platz 3'
  },
  {
    slug: 'DA-D-F', typ: 'finale', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Damendoppel · Finale',
    beschreibung: { de: 'Damendoppel Final', vn: 'Chung kết Đôi nữ' },
    titel: 'Damendoppel · Finale'
  },
  {
    slug: 'HO-D', typ: 'gruppe', modus: 'doppel', weiter: 4, weiterNach: [{ platz: 1, gruppe: 'HO-D-HF' }, { platz: 2, gruppe: 'HO-D-HF' }, { platz: 3, gruppe: 'HO-D-HF' }, { platz: 4, gruppe: 'HO-D-HF' }], zaehlweise: 'SO11',
    anzeige: 'Open',
    beschreibung: { de: 'Herrendoppel Open', vn: 'Đôi nam mở rộng' },
    paare: ['giao-linh', 'minh-hai', 'dat-thanh', 'duc-tu', 'thien-huy', 'bill-ben', 'long-duct']
  },
  {
    slug: 'HO-D-HF', typ: 'halbfinale', modus: 'doppel', weiterNach: [{ platz: 1, gruppe: 'HO-D-F' }, { platz: 2, gruppe: 'HO-D-P3' }, { platz: 3, gruppe: 'HO-D-F' }, { platz: 4, gruppe: 'HO-D-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Herrendoppel Open · Halbfinale',
    beschreibung: 'Bán kết Đôi nam mở rộng',
    titel: 'Herrendoppel Open · Halbfinale'
  },
  {
    slug: 'HO-D-P3', typ: 'platz3', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herrendoppel Open · Platz 3',
    beschreibung: 'Tranh giải 3 Đôi nam mở rộng',
    titel: 'Herrendoppel Open · Platz 3'
  },
  {
    slug: 'HO-D-F', typ: 'finale', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Herrendoppel Open · Finale',
    beschreibung: 'Chung kết Đôi nam mở rộng',
    titel: 'Herrendoppel Open · Finale'
  },

  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    slug: 'JUN-E', typ: 'gruppe', modus: 'einzel', weiter: 0, zaehlweise: 'SO11',
    anzeige: 'Junioren 10–12',
    beschreibung: { de: 'Junioren-Einzel (10–12 Jahre)', vn: 'Đơn thiếu niên (10–12 tuổi)' },
    spieler: ['nguyen-louis-hoang-nam', 'erdrich-hoang', 'hoang-xuan-albert-dung']
  },

  /* ---------- Paare (turnier-paare.html) ---------- */
  {
    slug: 'MX50-A', typ: 'gruppe', modus: 'doppel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'MX50-HF' }, { platz: 2, gruppe: 'MX50-HF' }], gemischt: true, zaehlweise: 'SO11',
    anzeige: 'Gruppe A',
    beschreibung: { de: 'Mixed 50+ · Gruppe A', vn: 'Đôi nam nữ 50+ · Bảng A' },
    paare: ['hoa-nguyet', 'vinh-ha', 'quan-hanna', 'phai-hien']
  },
  {
    slug: 'MX50-B', typ: 'gruppe', modus: 'doppel', weiter: 2, weiterNach: [{ platz: 1, gruppe: 'MX50-HF' }, { platz: 2, gruppe: 'MX50-HF' }], gemischt: true, zaehlweise: 'SO11',
    anzeige: 'Gruppe B',
    beschreibung: { de: 'Mixed 50+ · Gruppe B', vn: 'Đôi nam nữ 50+ · Bảng B' },
    paare: ['sinh-ha', 'phung-huyenb', 'chien-duong', 'kiem-anna']
  },
  {
    slug: 'MX50-HF', typ: 'halbfinale', modus: 'doppel', weiterNach: [{ platz: 1, gruppe: 'MX50-F' }, { platz: 2, gruppe: 'MX50-P3' }, { platz: 3, gruppe: 'MX50-F' }, { platz: 4, gruppe: 'MX50-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Mixed 50+ · Halbfinale',
    beschreibung: 'Bán kết Đôi nam nữ 50+',
    titel: 'Mixed 50+ · Halbfinale'
  },
  {
    slug: 'MX50-P3', typ: 'platz3', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Mixed 50+ · Platz 3',
    beschreibung: 'Tranh giải 3 Đôi nam nữ 50+',
    titel: 'Mixed 50+ · Platz 3'
  },
  {
    slug: 'MX50-F', typ: 'finale', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Mixed 50+ · Finale',
    beschreibung: 'Chung kết Đôi nam nữ 50+',
    titel: 'Mixed 50+ · Finale'
  },
  {
    slug: 'MXO', typ: 'gruppe', modus: 'doppel', weiter: 4, weiterNach: [{ platz: 1, gruppe: 'MXO-HF' }, { platz: 2, gruppe: 'MXO-HF' }, { platz: 3, gruppe: 'MXO-HF' }, { platz: 4, gruppe: 'MXO-HF' }], gemischt: true, zaehlweise: 'SO11',
    anzeige: 'Open',
    beschreibung: { de: 'Mixed Open', vn: 'Đôi nam nữ mở rộng' },
    paare: ['giao-ly', 'duc-huyenn', 'thanh-ngan', 'bill-chau', 'long-shinguu', 'tiendat-kimngan']
  },
  {
    slug: 'MXO-HF', typ: 'halbfinale', modus: 'doppel', weiterNach: [{ platz: 1, gruppe: 'MXO-F' }, { platz: 2, gruppe: 'MXO-P3' }, { platz: 3, gruppe: 'MXO-F' }, { platz: 4, gruppe: 'MXO-P3' }], spiele: 2, zaehlweise: 'SO11',
    anzeige: 'Mixed Open · Halbfinale',
    beschreibung: { de: 'Mixed Open Halbfinal', vn: 'Bán kết Đôi nam nữ mở rộng' },
    titel: 'Mixed Open · Halbfinale'
  },
  {
    slug: 'MXO-P3', typ: 'platz3', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Mixed Open · Platz 3',
    beschreibung: { de: 'Mixed Open Spiel um Platz 3', vn: 'Tranh giải 3 Đôi nam nữ mở rộng' },
    titel: 'Mixed Open · Platz 3'
  },
  {
    slug: 'MXO-F', typ: 'finale', modus: 'doppel', spiele: 1, zaehlweise: 'SO11',
    anzeige: 'Mixed Open · Finale',
    beschreibung: { de: 'Mixed Open Final', vn: 'Chung kết Đôi nam nữ mở rộng' },
    titel: 'Mixed Open · Finale'
  }
];
