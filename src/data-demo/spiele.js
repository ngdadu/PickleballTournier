/* ==========================================================================
   SPIELE
   gruppe   ID aus gruppen.js (auch für Halbfinale, Finale usw.)
   modus    'einzel' (1 gegen 1) oder 'doppel' (2 gegen 2).
            Einzel-Spiele erscheinen in turnier-einzel.html,
            Doppel-Spiele in turnier-paare.html.
   a, b     die beiden Seiten
            einzel: Spieler-ID aus spieler.js, z. B. a: 'vo-van-chay'
            doppel: ID eines festen Paares aus paare.js, z. B. a: 'linh-ten'
            leer lassen (a: null) = steht noch nicht fest, Anzeige "Chờ kết quả"
   court    (optional) Court aus courts.js, z. B. court: 'A' (wird vor dem Spiel zugewiesen)
   spielDatum (optional) Spieldatum im Format yyyy-MM-dd, z. B. spielDatum: '2026-12-26'.
            Präsentationen können mit ?datum=2026-12-26 nach diesem Datum filtern.
   zeit     (optional) Startzeit im Format HH:mm, z. B. zeit: '14:30'.
            Weglassen oder '00:00' = Startzeit noch unbekannt.
            Solange das Spiel offen ist, zeigt die Präsentation sie auf der Spielkarte
            und auf der Folie "Nächste Spiele" zwischen Tabelle und Ergebnissen.
   punkte   Spielpunkte [Seite a, Seite b], z. B. [11, 7]
            [0, 0], null oder weglassen = noch nicht gespielt (Anzeige: "offen" / "chưa xong")

   Das Ergebnis (Sieg oder Niederlage) ergibt sich aus den Punkten.
   In der Tabelle gilt: Stand = Siege – Niederlagen, Punkte = Turnierpunkte
   (2 je Sieg, 0 je Niederlage). Bei Punktgleichstand entscheiden Direktvergleich,
   Punktedifferenz und anschließend die erzielten Spielpunkte.
   Doppel-Gruppen werden pro festem Paar gewertet, Einzel-Gruppen pro Spieler.
   ========================================================================== */
window.SPIELE = [
  /* ================= PAARE ================= */

  /* ---------- Gruppe A ---------- */
  { gruppe: 'A', modus: 'doppel', court: 'A', zeit: '15:30', a: 'chay-pho', b: 'linh-ten', punkte: [0, 0] },
  { gruppe: 'A', modus: 'doppel', zeit: '15:50', a: 'dua-tobias', b: 'linh-ten', punkte: [0, 0] },
  { gruppe: 'A', modus: 'doppel', court: 'C', zeit: '15:30', a: 'linh-ten', b: 'ly-no', punkte: [0, 0] },
  { gruppe: 'A', modus: 'doppel', court: 'A', zeit: '16:00', a: 'map-anna', b: 'linh-ten', punkte: [0, 0] },
  { gruppe: 'A', modus: 'doppel', court: 'B', zeit: '16:00', a: 'jonas-nem', b: 'linh-ten', punkte: [0, 0] },
  { gruppe: 'A', modus: 'doppel', court: 'C', a: 'dua-tobias', b: 'chay-pho', punkte: [6, 11], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'A', a: 'chay-pho', b: 'ly-no', punkte: [11, 9], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'B', a: 'chay-pho', b: 'map-anna', punkte: [11, 6], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'C', a: 'jonas-nem', b: 'chay-pho', punkte: [3, 11], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'A', a: 'ly-no', b: 'dua-tobias', punkte: [8, 11], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'B', a: 'map-anna', b: 'dua-tobias', punkte: [7, 11], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'C', a: 'jonas-nem', b: 'dua-tobias', punkte: [6, 11], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'A', a: 'ly-no', b: 'map-anna', punkte: [7, 11], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'B', a: 'ly-no', b: 'jonas-nem', punkte: [11, 7], punktefix: true },
  { gruppe: 'A', modus: 'doppel', court: 'C', a: 'map-anna', b: 'jonas-nem', punkte: [11, 7], punktefix: true },

  /* ---------- Gruppe B ---------- */
  { gruppe: 'B', modus: 'doppel', court: 'B', zeit: '15:30', a: 'ngo-xoai', b: 'khoai-clara', punkte: [0, 0] },
  { gruppe: 'B', modus: 'doppel', a: 'bu-emma', b: 'ngo-xoai', punkte: [0, 0] },
  { gruppe: 'B', modus: 'doppel', court: 'C', a: 'ngo-xoai', b: 'tre-lo', punkte: [11, 9] },
  { gruppe: 'B', modus: 'doppel', court: 'A', a: 'lac-le', b: 'ngo-xoai', punkte: [6, 11] },
  { gruppe: 'B', modus: 'doppel', court: 'B', a: 'bu-emma', b: 'khoai-clara', punkte: [4, 11] },
  { gruppe: 'B', modus: 'doppel', court: 'C', a: 'khoai-clara', b: 'tre-lo', punkte: [11, 8] },
  { gruppe: 'B', modus: 'doppel', court: 'A', a: 'lac-le', b: 'khoai-clara', punkte: [3, 11] },
  { gruppe: 'B', modus: 'doppel', court: 'B', a: 'tre-lo', b: 'bu-emma', punkte: [6, 11] },
  { gruppe: 'B', modus: 'doppel', court: 'C', a: 'lac-le', b: 'bu-emma', punkte: [6, 11] },
  { gruppe: 'B', modus: 'doppel', a: 'lac-le', b: 'tre-lo', punkte: [0, 0] },

  /* ---------- Gruppe Mix ---------- */
  { gruppe: 'Mix', modus: 'doppel', court: 'B', a: 'tuyet-lac', b: 'hen-ben', punkte: [11, 5] },
  { gruppe: 'Mix', modus: 'doppel', court: 'C', a: 'le-bi', b: 'tuyet-lac', punkte: [4, 11] },
  { gruppe: 'Mix', modus: 'doppel', court: 'A', a: 'tuyet-lac', b: 'no-tre', punkte: [11, 3] },
  { gruppe: 'Mix', modus: 'doppel', court: 'B', a: 'tuyet-lac', b: 'anna-hung', punkte: [11, 9] },
  { gruppe: 'Mix', modus: 'doppel', court: 'C', a: 'nem-ly', b: 'tuyet-lac', punkte: [3, 11] },
  { gruppe: 'Mix', modus: 'doppel', court: 'A', a: 'hen-ben', b: 'le-bi', punkte: [11, 6] },
  { gruppe: 'Mix', modus: 'doppel', court: 'B', a: 'no-tre', b: 'hen-ben', punkte: [3, 11] },
  { gruppe: 'Mix', modus: 'doppel', court: 'C', a: 'hen-ben', b: 'anna-hung', punkte: [11, 3] },
  { gruppe: 'Mix', modus: 'doppel', court: 'A', a: 'hen-ben', b: 'nem-ly', punkte: [11, 3] },
  { gruppe: 'Mix', modus: 'doppel', court: 'B', a: 'le-bi', b: 'no-tre', punkte: [11, 8] },
  { gruppe: 'Mix', modus: 'doppel', court: 'C', a: 'anna-hung', b: 'le-bi', punkte: [3, 11] },
  { gruppe: 'Mix', modus: 'doppel', court: 'A', a: 'nem-ly', b: 'le-bi', punkte: [4, 11] },
  { gruppe: 'Mix', modus: 'doppel', court: 'B', a: 'anna-hung', b: 'no-tre', punkte: [11, 5] },
  { gruppe: 'Mix', modus: 'doppel', court: 'C', a: 'no-tre', b: 'nem-ly', punkte: [11, 5] },
  { gruppe: 'Mix', modus: 'doppel', court: 'A', a: 'nem-ly', b: 'anna-hung', punkte: [6, 11] },

  /* ---------- Halbfinale (P-HF) ---------- */
  { gruppe: 'P-HF', modus: 'doppel', court: 'B', zeit: '17:30', a: 'linh-ten', b: null, punkte: [0, 0] },
  { gruppe: 'P-HF', modus: 'doppel', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (P-F) ---------- */
  { gruppe: 'P-F', modus: 'doppel', a: null, b: null, punkte: [0, 0] },

  /* ================= EINZEL ================= */

  /* ---------- Gruppe E1 ---------- */
  { gruppe: 'E1', modus: 'einzel', court: 'B', a: 'vo-van-chay', b: 'to-nhu-pho', punkte: [11, 7] },
  { gruppe: 'E1', modus: 'einzel', court: 'C', a: 'vo-van-chay', b: 'banh-van-bu', punkte: [11, 9] },
  { gruppe: 'E1', modus: 'einzel', court: 'A', a: 'vo-van-chay', b: 'emma-huong', punkte: [11, 4] },
  { gruppe: 'E1', modus: 'einzel', court: 'B', a: 'to-nhu-pho', b: 'banh-van-bu', punkte: [11, 8] },
  { gruppe: 'E1', modus: 'einzel', court: 'C', a: 'to-nhu-pho', b: 'emma-huong', punkte: [11, 6] },
  { gruppe: 'E1', modus: 'einzel', court: 'A', a: 'banh-van-bu', b: 'emma-huong', punkte: [7, 11] },

  /* ---------- Gruppe E2 ---------- */
  { gruppe: 'E2', modus: 'einzel', court: 'B', a: 'ben-quang', b: 'hua-thi-hen', punkte: [11, 9] },
  { gruppe: 'E2', modus: 'einzel', court: 'C', a: 'ben-quang', b: 'luu-van-ly', punkte: [8, 11] },
  { gruppe: 'E2', modus: 'einzel', court: 'A', a: 'ben-quang', b: 'chu-thi-nem', punkte: [11, 5] },
  { gruppe: 'E2', modus: 'einzel', court: 'B', a: 'hua-thi-hen', b: 'luu-van-ly', punkte: [11, 6] },
  { gruppe: 'E2', modus: 'einzel', court: 'C', a: 'hua-thi-hen', b: 'chu-thi-nem', punkte: [11, 7] },
  { gruppe: 'E2', modus: 'einzel', court: 'A', a: 'luu-van-ly', b: 'chu-thi-nem', punkte: [11, 9] },

  /* ---------- Halbfinale (E-HF) ---------- */
  { gruppe: 'E-HF', modus: 'einzel', court: 'B', a: 'vo-van-chay', b: 'ben-quang', punkte: [11, 6] },
  { gruppe: 'E-HF', modus: 'einzel', court: 'C', a: 'hua-thi-hen', b: 'to-nhu-pho', punkte: [9, 11] },

  /* ---------- Spiel um Platz 3 (E-P3) ---------- */
  { gruppe: 'E-P3', modus: 'einzel', court: 'A', a: 'ben-quang', b: 'hua-thi-hen', punkte: [11, 7] },

  /* ---------- Finale (E-F) ---------- */
  { gruppe: 'E-F', modus: 'einzel', court: 'B', a: 'vo-van-chay', b: 'to-nhu-pho', punkte: [11, 8] }
];
