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
                 [{ id: 'paar-id', punkte: 6, rang: 1 }]
                 Nicht gesetzte Werte werden aus den Spielergebnissen berechnet.
   K.-o.-Folien werden nur mit Spielen angezeigt, die bereits Namen/Paare, Court,
   Startzeit oder ein Ergebnis enthalten.
   ========================================================================== */
window.GRUPPEN = [

  /* ---------- Paare (turnier-paare.html) ---------- */
  {
    id: 'A', typ: 'gruppe', modus: 'doppel', weiter: 2,
    beschreibung: { de: 'Doppel · jeder gegen jeden', vn: 'Đánh đôi · đấu vòng tròn' },
    paare: ['linh-ten', 'chay-pho', 'dua-tobias', 'ly-no', 'map-anna', 'jonas-nem']
  },
  {
    id: 'B', typ: 'gruppe', modus: 'doppel', weiter: 2,
    beschreibung: { de: 'Doppel · jeder gegen jeden', vn: 'Đánh đôi · đấu vòng tròn' },
    paare: ['ngo-xoai', 'khoai-clara', 'bu-emma', 'tre-lo', 'lac-le']
  },
  {
    id: 'Mix', typ: 'gruppe', modus: 'doppel', weiter: 2, gemischt: true,
    beschreibung: {
      de: 'Mixed-Doppel · Dame und Herr',
      vn: 'Đánh đôi nam nữ · một nữ và một nam'
    },
    paare: ['tuyet-lac', 'hen-ben', 'le-bi', 'no-tre', 'anna-hung', 'nem-ly']
  },
  {
    id: 'P-HF', typ: 'halbfinale', modus: 'doppel',
    beschreibung: {
      de: 'Platz 1 und 2 jeder Gruppe',
      vn: 'Hạng 1 và 2 mỗi bảng'
    }
  },
  {
    id: 'P-F', typ: 'finale', modus: 'doppel',
    beschreibung: { de: 'Das Spiel um den Turniersieg im Doppel', vn: 'Trận tranh chức vô địch nội dung đôi' }
  },

  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    id: 'E1', typ: 'gruppe', modus: 'einzel', weiter: 2,
    beschreibung: { de: 'Einzel · jeder gegen jeden', vn: 'Đơn · đấu vòng tròn' },
    spieler: ['vo-van-chay', 'to-nhu-pho', 'banh-van-bu', 'emma-huong']
  },
  {
    id: 'E2', typ: 'gruppe', modus: 'einzel', weiter: 2,
    beschreibung: { de: 'Einzel · jeder gegen jeden', vn: 'Đơn · đấu vòng tròn' },
    spieler: ['ben-quang', 'hua-thi-hen', 'luu-van-ly', 'chu-thi-nem']
  },
  {
    id: 'E-HF', typ: 'halbfinale', modus: 'einzel',
    beschreibung: { de: 'Gruppenerste gegen Gruppenzweite', vn: 'Nhất bảng gặp nhì bảng' }
  },
  {
    id: 'E-P3', typ: 'platz3', modus: 'einzel',
    beschreibung: { de: 'Die Verlierer des Halbfinales', vn: 'Hai người thua ở bán kết' }
  },
  {
    id: 'E-F', typ: 'finale', modus: 'einzel',
    beschreibung: { de: 'Das Spiel um den Turniersieg im Einzel', vn: 'Trận tranh chức vô địch nội dung đơn' }
  }
];
