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
    id: 'H60-D', typ: 'gruppe', modus: 'doppel', weiter: 2,
    anzeige: '60+',
    beschreibung: { de: 'Herren-Doppel 60+ · jeder gegen jeden', vn: 'Đôi nam 60+ · đấu vòng tròn' },
    paare: ['nguyen-chien', 'hoa-duong', 'phai-thanh', 'sinh-quan', 'phung-thi']
  },
  {
    id: 'MX50', typ: 'gruppe', modus: 'doppel', weiter: 2, gemischt: true,
    anzeige: 'Mix 50+',
    beschreibung: { de: 'Mixed 50+ · Dame und Herr', vn: 'Đôi nam nữ 50+ · một nữ và một nam' },
    paare: ['nguyen-ha', 'hoa-nguyet', 'phai-hien', 'sinh-ha', 'kiem-thuy', 'phung-huyen']
  },
  {
    id: 'HO-D', typ: 'gruppe', modus: 'doppel', weiter: 2,
    anzeige: { de: 'Open', vn: 'Mở rộng' },
    beschreibung: { de: 'Herren-Doppel Open · jeder gegen jeden', vn: 'Đôi nam mở rộng · đấu vòng tròn' },
    paare: ['giao-nguyen', 'minh-toan', 'dat-thanh', 'duc-tu', 'thien-huy', 'long-vu']
  },
  {
    id: 'MXO', typ: 'gruppe', modus: 'doppel', weiter: 2, gemischt: true,
    anzeige: 'Mix Open',
    beschreibung: { de: 'Mixed Open · Dame und Herr', vn: 'Đôi nam nữ mở rộng · một nữ và một nam' },
    paare: ['giao-ly', 'duc-huyen', 'thanh-ngan']
  },
  {
    id: 'DA-D', typ: 'gruppe', modus: 'doppel', weiter: 2,
    anzeige: { de: 'Damen A', vn: 'Nữ A' },
    beschreibung: { de: 'Damen-Doppel A · über 1 Jahr Erfahrung', vn: 'Đôi nữ A · chơi trên 1 năm' },
    paare: ['nguyet-huyen', 'ly-thuy', 'huyen-ha', 'hien-ha']
  },

  /* ---------- Einzel (turnier-einzel.html) ---------- */
  {
    id: 'H60-E', typ: 'gruppe', modus: 'einzel', weiter: 2,
    anzeige: '60+',
    beschreibung: { de: 'Herren-Einzel 60+ · jeder gegen jeden', vn: 'Đơn nam 60+ · đấu vòng tròn' },
    spieler: ['quang-vinh-nguyen', 'bui-duc-hoa', 'nguyen-duc-phai', 'nguyen-thanh-cong', 'do-minh-chien', 'le-van-sinh']
  },
  {
    id: 'HO-E', typ: 'gruppe', modus: 'einzel', weiter: 2,
    anzeige: { de: 'Open', vn: 'Mở rộng' },
    beschreibung: { de: 'Herren-Einzel Open · jeder gegen jeden', vn: 'Đơn nam mở rộng · đấu vòng tròn' },
    spieler: ['giao-thien-nguyen', 'linh-nguyen', 'mr-minh', 'nguyen-trung-duc', 'nguyen-xuan-anh-tu', 'nguyen-ngoc-thien', 'hai-con-trai-toan', 'dinh-quang-thanh']
  },
  {
    id: 'DA-E', typ: 'gruppe', modus: 'einzel', weiter: 2,
    anzeige: { de: 'Damen A', vn: 'Nữ A' },
    beschreibung: { de: 'Damen-Einzel A · über 1 Jahr Erfahrung', vn: 'Đơn nữ A · chơi trên 1 năm' },
    spieler: ['nguyen-thi-minh-nguyet', 'nguyen-my-ly', 'bui-thi-thu-huyen']
  }
];
