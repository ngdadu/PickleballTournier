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
    slug: 'A', typ: 'gruppe', modus: 'doppel', weiter: 2, zaehlweise: 'SO11', geschlossen: true,
    beschreibung: { de: 'Doppel A', vn: 'Đánh đôi A' },
    paare: ['linh-ten', 'chay-pho', 'dua-tobias', 'ly-no', 'map-anna', 'jonas-nem']
  },
  {
    slug: 'B', typ: 'gruppe', modus: 'doppel', weiter: 2, zaehlweise: 'SO11', geschlossen: true,
    beschreibung: { de: 'Doppel B', vn: 'Đánh đôi B' },
    paare: ['ngo-xoai', 'khoai-clara', 'bu-emma', 'tre-lo', 'lac-le']
  },
  {
    slug: 'Mix', typ: 'gruppe', modus: 'doppel', weiter: 2, gemischt: true, zaehlweise: 'SO11',
    beschreibung: { de: 'Mixed-Doppel', vn: 'Đánh đôi nam nữ' },
    paare: ['tuyet-lac', 'hen-ben', 'le-bi', 'no-tre', 'anna-hung', 'nem-ly']
  },
  {
    slug: 'P-HF', typ: 'halbfinale', modus: 'doppel', zaehlweise: 'SO11',
    beschreibung: { de: 'Platz 1 und 2 jeder Gruppe', vn: 'Hạng 1 và 2 mỗi bảng' }
  },
  {
    slug: 'P-F', typ: 'finale', modus: 'doppel', zaehlweise: 'SO11',
    beschreibung: { de: 'Das Spiel um den Turniersieg im Doppel', vn: 'Trận tranh chức vô địch nội dung đôi' }
  },

  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    slug: 'E1', typ: 'gruppe', modus: 'einzel', weiter: 2, zaehlweise: 'SO11',
    beschreibung: { de: 'Einzel E1', vn: 'Đơn E1' },
    spieler: ['vo-van-chay', 'to-nhu-pho', 'banh-van-bu', 'emma-huong']
  },
  {
    slug: 'E2', typ: 'gruppe', modus: 'einzel', weiter: 2, zaehlweise: 'SO11',
    beschreibung: { de: 'Einzel E2', vn: 'Đơn E2' },
    spieler: ['ben-quang', 'hua-thi-hen', 'luu-van-ly', 'chu-thi-nem']
  },
  {
    slug: 'E-HF', typ: 'halbfinale', modus: 'einzel', zaehlweise: 'SO11',
    beschreibung: { de: 'Gruppenerste gegen Gruppenzweite', vn: 'Nhất bảng gặp nhì bảng' }
  },
  {
    slug: 'E-P3', typ: 'platz3', modus: 'einzel', zaehlweise: 'SO11',
    beschreibung: { de: 'Die Verlierer des Halbfinales', vn: 'Hai người thua ở bán kết' }
  },
  {
    slug: 'E-F', typ: 'finale', modus: 'einzel', zaehlweise: 'SO11',
    beschreibung: { de: 'Das Spiel um den Turniersieg im Einzel', vn: 'Trận tranh chức vô địch nội dung đơn' }
  }
];
