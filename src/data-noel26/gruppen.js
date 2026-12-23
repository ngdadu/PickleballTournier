/* ==========================================================================
   GRUPPEN UND RUNDEN
   Die Reihenfolge in dieser Liste ist die Reihenfolge der Folien.

   id            Kurzname, z. B. 'A', 'B', 'Mix' (wird in spiele.js als "gruppe" genutzt)
   modus         'einzel' oder 'doppel': bestimmt, in welcher HTML-Datei die Gruppe
                 erscheint (turnier-einzel.html oder turnier-paare.html).
                 Ohne Angabe richtet sich die Gruppe nach "paare" oder ihren Spielen.
   anzeige       (optional) Anzeigename statt der ID, auch pro Sprache möglich:
                 { de: 'Einzel', vn: 'Đơn' }
   beschreibung  Text auf der Folie, normaler Text oder { de: '…', vn: '…' }
   typ           'gruppe'         Tabelle mit Name, Stand, Punkte plus Ergebnisfolie
                 'achtelfinale'   K.-o.-Runde, zeigt nur die Spiele
                 'viertelfinale'  K.-o.-Runde
                 'halbfinale'     K.-o.-Runde
                 'platz3'         Spiel um Platz 3
                 'finale'         K.-o.-Runde, zeigt bei einem entschiedenen Spiel den Turniersieg
   paare         (Doppel-Gruppen) IDs der festen Paare aus paare.js. Die Tabelle
                 wertet pro Paar und zeigt beide Namen. Ein Paar ist auch ohne
                 Spiel schon in der Tabelle.
   spieler       (Einzel-Gruppen, optional) Spieler-IDs, damit die Tabelle schon vor dem
                 ersten Spiel vollständig ist. Wer in Spielen der Gruppe vorkommt,
                 wird auch ohne Eintrag hier aufgenommen.
   weiter        (nur Gruppen, optional, Standard 2) so viele Plätze kommen weiter
   gemischt      (nur Gruppen, optional) true: jedes Paar muss aus einer Dame
                 und einem Herrn bestehen, sonst gibt es einen Datenhinweis
   titel         (optional) überschreibt die Überschrift einer K.-o.-Folie
   sekunden      (optional) Anzeigedauer der Folien dieser Gruppe beim Autoplay
   spiele        (nur K.-o.-Runden, optional) Anzahl Spiele der Runde. Ohne Angabe:
                 Achtelfinale 8, Viertelfinale 4, Halbfinale 2, Platz 3 und Finale 1.
   rangliste     (optional) manuelle Korrekturen je Spieler/Paar:
                 [{ slug: 'paar-id', punkte: 6, rang: 1 }]
                 Nicht gesetzte Werte werden aus den Spielergebnissen berechnet.
   K.-o.-Folien werden nur mit Spielen angezeigt, die bereits Namen/Paare, Court,
   Startzeit oder ein Ergebnis enthalten.
   ========================================================================== */
window.GRUPPEN = [
  /* ---------- Paare (turnier-paare.html) ---------- */
  {
    slug: 'H60-D', typ: 'gruppe', modus: 'doppel', weiter: 2, zaehlweise: 'SO11',
    anzeige: '60+',
    beschreibung: { de: 'Herren-Doppel 60+', vn: 'Đôi nam 60+' },
    paare: ['vinh-chien', 'hoa-duong', 'phai-thanh', 'sinh-quan', 'phung-thi', 'dung-kiem']
  },
  {
    slug: 'HO-D', typ: 'gruppe', modus: 'doppel', weiter: 2, zaehlweise: 'SO11',
    anzeige: { de: 'Open', vn: 'Mở rộng' },
    beschreibung: { de: 'Herren-Doppel Open', vn: 'Đôi nam mở rộng' },
    paare: ['giao-nguyen', 'doan-hai', 'dat-thanh', 'duc-tu', 'thien-huy', 'long-vu', 'nguyen-tong']
  },
  {
    slug: 'MX50', typ: 'gruppe', modus: 'doppel', weiter: 2, gemischt: true, zaehlweise: 'SO11',
    anzeige: 'Mix 50+',
    beschreibung: { de: 'Mixed 50+', vn: 'Đôi nam nữ 50+' },
    paare: ['vinh-ha', 'hoa-nguyet', 'phai-hien', 'sinh-ha', 'kiem-thuy', 'phung-huyen', 'quan-tran', 'dung-huong', 'chien-duong']
  },
  {
    slug: 'MXO', typ: 'gruppe', modus: 'doppel', weiter: 2, gemischt: true, zaehlweise: 'SO11',
    anzeige: 'Mix Open',
    beschreibung: { de: 'Mixed Open', vn: 'Đôi nam nữ mở rộng' },
    paare: ['giao-ly', 'duc-huyen', 'thanh-ngan', 'long-chau']
  },
  {
    slug: 'DA-D', typ: 'gruppe', modus: 'doppel', weiter: 2, zaehlweise: 'SO11',
    anzeige: { de: 'Damen A', vn: 'Nữ A' },
    beschreibung: { de: 'Damen-Doppel A', vn: 'Đôi nữ A' },
    paare: ['nguyet-huyen', 'ly-thuy', 'huyen-ha', 'hien-ha', 'ngan-chau']
  },

  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    slug: 'H60-E', typ: 'gruppe', modus: 'einzel', weiter: 2, zaehlweise: 'SO11',
    anzeige: '60+',
    beschreibung: { de: 'Herren-Einzel 60+', vn: 'Đơn nam 60+' },
    spieler: ['nguyen-quang-vinh', 'bui-duc-hoa', 'nguyen-duc-phai', 'do-minh-chien', 'le-van-sinh', 'nguyen-cong-dung', 'nguyen-cong-thanh', 'nguyen-phi-hoang', 'dinh-huu-thi']
  },
  {
    slug: 'HO-E', typ: 'gruppe', modus: 'einzel', weiter: 2, zaehlweise: 'SO11',
    anzeige: { de: 'Open', vn: 'Mở rộng' },
    beschreibung: { de: 'Herren-Einzel Open', vn: 'Đơn nam mở rộng' },
    spieler: ['giao-thien-nguyen', 'linh-nguyen', 'doan-van-minh', 'nguyen-xuan-anh-tu', 'nguyen-ngoc-thien', 'ta-hoang-hai', 'dinh-quang-thanh', 'ben-vu', 'long-nguyen']
  },
  {
    slug: 'DA-E', typ: 'gruppe', modus: 'einzel', weiter: 2, zaehlweise: 'SO11',
    anzeige: { de: 'Damen A', vn: 'Nữ A' },
    beschreibung: { de: 'Damen-Einzel A', vn: 'Đơn nữ A' },
    spieler: ['nguyen-thi-minh-nguyet', 'nguyen-my-ly', 'bui-thi-thu-huyen', 'nguyen-thu-huyen']
  }
];
