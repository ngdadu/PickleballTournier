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
window.SPIELE = [];
