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
   zeit     (optional) Startzeit im Format HH:mm, z. B. zeit: '14:30'.
            Weglassen oder '00:00' = Startzeit noch unbekannt.
            Solange das Spiel offen ist, zeigt die Präsentation sie auf der Spielkarte
            und auf der Folie "Nächste Spiele" zwischen Tabelle und Ergebnissen.
   punkte   Spielpunkte [Seite a, Seite b], z. B. [11, 7]
            [0, 0], null oder weglassen = noch nicht gespielt (Anzeige: "offen" / "chưa xong")
   punktefix (optional) true = Punkte stehen fest, Spieler können sie auf meinspiel.php nicht
            mehr eintragen. false oder weglassen: eintragbar, sobald Gruppe, a, b, court und
            zeit (nicht 00:00) feststehen (Entwurf in data/spiele-punkte, Übernahme in admin/spiele.php)

   Das Ergebnis (Sieg oder Niederlage) ergibt sich aus den Punkten.
   In der Tabelle gilt: Stand = Siege – Niederlagen, Punkte = Turnierpunkte
   (2 je Sieg, 0 je Niederlage). Bei Punktgleichstand entscheiden Direktvergleich,
   Punktedifferenz und anschließend die erzielten Spielpunkte.
   Doppel-Gruppen werden pro festem Paar gewertet, Einzel-Gruppen pro Spieler.
   ========================================================================== */
window.SPIELE = [
  /* ================= PAARE ================= */

  /* ---------- Gruppe H60-D ---------- */
  { gruppe: 'H60-D', modus: 'doppel', a: 'vinh-chien', b: 'hoa-duong', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'vinh-chien', b: 'phai-thanh', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'vinh-chien', b: 'sinh-quan', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'vinh-chien', b: 'phung-thi', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'vinh-chien', b: 'dung-kiem', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'hoa-duong', b: 'phai-thanh', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'hoa-duong', b: 'sinh-quan', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'hoa-duong', b: 'phung-thi', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'hoa-duong', b: 'dung-kiem', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'phai-thanh', b: 'sinh-quan', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'phai-thanh', b: 'phung-thi', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'phai-thanh', b: 'dung-kiem', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'sinh-quan', b: 'phung-thi', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'sinh-quan', b: 'dung-kiem', punkte: [0, 0] },
  { gruppe: 'H60-D', modus: 'doppel', a: 'phung-thi', b: 'dung-kiem', punkte: [0, 0] },

  /* ---------- Gruppe HO-D ---------- */
  { gruppe: 'HO-D', modus: 'doppel', a: 'giao-nguyen', b: 'doan-hai', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'giao-nguyen', b: 'dat-thanh', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'giao-nguyen', b: 'duc-tu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'giao-nguyen', b: 'thien-huy', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'giao-nguyen', b: 'long-vu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'doan-hai', b: 'dat-thanh', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'doan-hai', b: 'duc-tu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'doan-hai', b: 'thien-huy', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'doan-hai', b: 'long-vu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'dat-thanh', b: 'duc-tu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'dat-thanh', b: 'thien-huy', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'dat-thanh', b: 'long-vu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'duc-tu', b: 'thien-huy', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'duc-tu', b: 'long-vu', punkte: [0, 0] },
  { gruppe: 'HO-D', modus: 'doppel', a: 'thien-huy', b: 'long-vu', punkte: [0, 0] },

  /* ---------- Gruppe MX50 ---------- */
  { gruppe: 'MX50', modus: 'doppel', a: 'vinh-ha', b: 'hoa-nguyet', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'vinh-ha', b: 'phai-hien', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'vinh-ha', b: 'sinh-ha', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'vinh-ha', b: 'kiem-thuy', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'vinh-ha', b: 'phung-huyen', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'hoa-nguyet', b: 'phai-hien', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'hoa-nguyet', b: 'sinh-ha', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'hoa-nguyet', b: 'kiem-thuy', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'hoa-nguyet', b: 'phung-huyen', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'phai-hien', b: 'sinh-ha', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'phai-hien', b: 'kiem-thuy', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'phai-hien', b: 'phung-huyen', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'sinh-ha', b: 'kiem-thuy', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'sinh-ha', b: 'phung-huyen', punkte: [0, 0] },
  { gruppe: 'MX50', modus: 'doppel', a: 'kiem-thuy', b: 'phung-huyen', punkte: [0, 0] }
];
