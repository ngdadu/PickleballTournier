/* ==========================================================================
   GRUPPEN UND RUNDEN — Weihnachtsturnier 2026
   Reihenfolge entspricht dem Ablauf des Spielplans.
   ========================================================================== */
window.GRUPPEN = [
  { slug: 'H60-E-A', typ: 'gruppe', modus: 'einzel', anzeige: 'Gruppe A', beschreibung: { de: 'Herreneinzel 60+ · Gruppe A', vn: 'Đơn nam 60+ · Bảng A' }, spieler: ['nguyen-phi-hoang', 'le-van-sinh', 'dinh-huu-thi', 'nguyen-cong-thanh'], zaehlweise: 'SO11', weiter: 2 },
  { slug: 'H60-E-B', typ: 'gruppe', modus: 'einzel', anzeige: 'Gruppe B', beschreibung: { de: 'Herreneinzel 60+ · Gruppe B', vn: 'Đơn nam 60+ · Bảng B' }, spieler: ['bui-duc-hoa', 'do-minh-chien', 'nguyen-duc-phai', 'nguyen-cong-dung', 'nguyen-quang-vinh'], zaehlweise: 'SO11', weiter: 2 },
  { slug: 'H60-E-HF', typ: 'halbfinale', modus: 'einzel', anzeige: 'Herreneinzel 60+ · Halbfinale', titel: 'Herreneinzel 60+ · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'H60-E-P3', typ: 'platz3', modus: 'einzel', anzeige: 'Herreneinzel 60+ · Platz 3', titel: 'Herreneinzel 60+ · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'H60-E-F', typ: 'finale', modus: 'einzel', anzeige: 'Herreneinzel 60+ · Finale', titel: 'Herreneinzel 60+ · Finale', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'HO-E-A', typ: 'gruppe', modus: 'einzel', anzeige: 'Gruppe A', beschreibung: { de: 'Herreneinzel Open · Gruppe A', vn: 'Đơn nam mở rộng · Bảng A' }, spieler: ['giao-thien-nguyen', 'dinh-quang-thanh', 'nguyen-ngoc-thien', 'ta-hoang-hai'], zaehlweise: 'SO11', weiter: 2 },
  { slug: 'HO-E-B', typ: 'gruppe', modus: 'einzel', anzeige: 'Gruppe B', beschreibung: { de: 'Herreneinzel Open · Gruppe B', vn: 'Đơn nam mở rộng · Bảng B' }, spieler: ['nguyen-xuan-anh-tu', 'doan-van-minh', 'ben-vu', 'long-nguyen'], zaehlweise: 'SO11', weiter: 2 },
  { slug: 'HO-E-HF', typ: 'halbfinale', modus: 'einzel', anzeige: 'Herreneinzel Open · Halbfinale', titel: 'Herreneinzel Open · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'HO-E-P3', typ: 'platz3', modus: 'einzel', anzeige: 'Herreneinzel Open · Platz 3', titel: 'Herreneinzel Open · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'HO-E-F', typ: 'finale', modus: 'einzel', anzeige: 'Herreneinzel Open · Finale', titel: 'Herreneinzel Open · Finale', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'DA-E', typ: 'gruppe', modus: 'einzel', anzeige: 'Damen', beschreibung: {'de': 'Dameneinzel', vn: 'Đơn nữ' }, spieler: ['nguyen-thi-minh-nguyet', 'nguyen-my-ly', 'bui-thi-thu-huyen', 'nguyen-thu-huyen'], zaehlweise: 'SO11', weiter: 0 },
  { slug: 'H60-D', typ: 'gruppe', modus: 'doppel', anzeige: '60+', beschreibung: {'de': 'Herrendoppel 60+', vn: 'Đôi nam 60+' }, paare: ['hoa-duong', 'vinh-chien', 'phai-thanh', 'sinh-quan', 'phung-thi', 'dung-kiem'], zaehlweise: 'SO11', weiter: 4 },
  { slug: 'H60-D-HF', typ: 'halbfinale', modus: 'doppel', anzeige: 'Herrendoppel 60+ · Halbfinale', titel: 'Herrendoppel 60+ · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'H60-D-P3', typ: 'platz3', modus: 'doppel', anzeige: 'Herrendoppel 60+ · Platz 3', titel: 'Herrendoppel 60+ · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'H60-D-F', typ: 'finale', modus: 'doppel', anzeige: 'Herrendoppel 60+ · Finale', titel: 'Herrendoppel 60+ · Finale', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'DA-D', typ: 'gruppe', modus: 'doppel', anzeige: 'Damen', beschreibung: {'de': 'Damendoppel', vn: 'Đôi nữ' }, paare: ['nguyet-huyenb', 'ly-anna', 'huyenn-ha', 'hien-ha'], zaehlweise: 'SO11', weiter: 4 },
  { slug: 'DA-D-HF', typ: 'halbfinale', modus: 'doppel', anzeige: 'Damendoppel · Halbfinale', titel: 'Damendoppel · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'DA-D-P3', typ: 'platz3', modus: 'doppel', anzeige: 'Damendoppel · Platz 3', titel: 'Damendoppel · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'DA-D-F', typ: 'finale', modus: 'doppel', anzeige: 'Damendoppel · Finale', titel: 'Damendoppel · Finale', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'HO-D', typ: 'gruppe', modus: 'doppel', anzeige: 'Open', beschreibung: {'de': 'Herrendoppel Open', vn: 'Đôi nam mở rộng' }, paare: ['giao-linh', 'minh-hai', 'dat-thanh', 'duc-tu', 'thien-huy', 'bill-ben', 'long-duct'], zaehlweise: 'SO11', weiter: 4 },
  { slug: 'HO-D-HF', typ: 'halbfinale', modus: 'doppel', anzeige: 'Herrendoppel Open · Halbfinale', titel: 'Herrendoppel Open · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'HO-D-P3', typ: 'platz3', modus: 'doppel', anzeige: 'Herrendoppel Open · Platz 3', titel: 'Herrendoppel Open · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'HO-D-F', typ: 'finale', modus: 'doppel', anzeige: 'Herrendoppel Open · Finale', titel: 'Herrendoppel Open · Finale', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'JUN-E', typ: 'gruppe', modus: 'einzel', anzeige: 'Junioren 10–12', beschreibung: { de: 'Junioren-Einzel (10–12 Jahre)', vn: 'Đơn thiếu niên (10–12 tuổi)' }, spieler: ['nguyen-louis-hoang-nam', 'erdrich-hoang', 'hoang-xuan-albert-dung'], zaehlweise: 'SO11', weiter: 0 },
  { slug: 'MX50-A', typ: 'gruppe', modus: 'doppel', anzeige: 'Gruppe A', beschreibung: {'de': 'Mixed 50+ · Gruppe A', vn: 'Đôi nam nữ 50+ · Bảng A' }, paare: ['hoa-nguyet', 'vinh-ha', 'quan-hanna', 'phai-hien'], zaehlweise: 'SO11', weiter: 2, gemischt: true },
  { slug: 'MX50-B', typ: 'gruppe', modus: 'doppel', anzeige: 'Gruppe B', beschreibung: {'de': 'Mixed 50+ · Gruppe B', vn: 'Đôi nam nữ 50+ · Bảng B' }, paare: ['sinh-ha', 'phung-huyenb', 'chien-duong', 'kiem-anna'], zaehlweise: 'SO11', weiter: 2, gemischt: true },
  { slug: 'MX50-HF', typ: 'halbfinale', modus: 'doppel', anzeige: 'Mixed 50+ · Halbfinale', titel: 'Mixed 50+ · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'MX50-P3', typ: 'platz3', modus: 'doppel', anzeige: 'Mixed 50+ · Platz 3', titel: 'Mixed 50+ · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'MX50-F', typ: 'finale', modus: 'doppel', anzeige: 'Mixed 50+ · Finale', titel: 'Mixed 50+ · Finale', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'MXO', typ: 'gruppe', modus: 'doppel', anzeige: 'Open', beschreibung: {'de': 'Mixed Open', vn: 'Đôi nam nữ mở rộng' }, paare: ['giao-ly', 'duc-huyenn', 'thanh-ngan', 'bill-chau', 'long-shinguu', 'tiendat-kimngan'], zaehlweise: 'SO11', weiter: 4, gemischt: true },
  { slug: 'MXO-HF', typ: 'halbfinale', modus: 'doppel', anzeige: 'Mixed Open · Halbfinale', titel: 'Mixed Open · Halbfinale', zaehlweise: 'SO11', spiele: 2 },
  { slug: 'MXO-P3', typ: 'platz3', modus: 'doppel', anzeige: 'Mixed Open · Platz 3', titel: 'Mixed Open · Platz 3', zaehlweise: 'SO11', spiele: 1 },
  { slug: 'MXO-F', typ: 'finale', modus: 'doppel', anzeige: 'Mixed Open · Finale', titel: 'Mixed Open · Finale', zaehlweise: 'SO11', spiele: 1 }
];
