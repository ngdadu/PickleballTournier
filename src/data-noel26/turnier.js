/* ==========================================================================
   TURNIER-KONFIGURATION
   Wird von turnier-einzel.html und turnier-paare.html geladen
   (alle Dateien müssen im selben Ordner liegen).

   Sprache: Texte, die auf den Folien erscheinen, dürfen entweder ein normaler
   Text sein oder pro Sprache angegeben werden:
       { de: 'Weihnachtsturnier', vn: 'Giải Giáng sinh' }
   Fehlt eine Sprache, wird die andere verwendet. Namen von Spielern müssen
   nicht übersetzt werden. Die Standardsprache steht unten bei "sprache".
   Über die Adresse lässt sie sich für einen Aufruf überschreiben:
       turnier-einzel.html?lang=vn    Vietnamesisch
       turnier-einzel.html?lang=de    Deutsch
   ========================================================================== */
window.TURNIER = {
  // Standardsprache der Präsentation und von meinspiel.php: 'vn' (Vietnamesisch) oder 'de' (Deutsch)
  sprache: 'vn',

  // Turniername: kleine Zeile über dem Titel (dahinter steht die Ansicht, z. B. "Einzel")
  name: { de: 'Pickleball-Turnier', vn: 'Giải Pickleball' },

  // Titel: der große Schriftzug auf der ersten Folie
  titel: { de: 'Weihnachtsturnier 2026', vn: 'Giải Giáng sinh 2026' },

  // Veranstalter: erscheint auf der ersten und letzten Folie und in der Fußzeile
  veranstalter: 'CLB Pickleball Việt Nam - Berlin',

  // Ort und Datum: stehen auf der ersten und letzten Folie als Zeile unter dem Veranstalter,
  // z. B. "Berlin Lichtenberg, 26-27/12/2026". Auch pro Sprache möglich: { de: '…', vn: '…' }
  ort: 'Berlin Lichtenberg',
  datum: '26-27/12/2026',

  // Bis zu diesem Tag (einschließlich) können Spieler auf meinspiel.php ihren Namen, ihre
  // Beschreibung, Altersklasse und Skill selbst ändern (Format JJJJ-MM-TT, leer = nicht möglich).
  // Die Änderungen landen als Entwurf in data/spieler-change und werden in admin/spieler.php übernommen.
  aenderungenBis: '2026-12-24',

  // Punkte eintragen auf meinspiel.php: erst so viele Minuten nach der Startzeit des Spiels
  // (Spiele ohne Startzeit oder mit 00:00 lassen sich gar nicht eintragen).
  punkteNachMinuten: 20,

  // Facebook-Seite des Veranstalters (optional): erscheint unten in meinspiel.php mit einer
  // Einladung zum Besuch und auf der letzten Folie als QR-Code (statt des Logos).
  // Leer lassen oder weglassen = kein Link und Logo auf der letzten Folie.
  facebook: 'https://www.facebook.com/clbpickvibe/',

  // Logo des Veranstalters: Dateiname relativ zur HTML-Datei.
  // Solange die Datei fehlt, steht an dieser Stelle ein Platzhalter "LOGO".
  // logo: false  blendet das Logo ganz aus.
  logo: 'assets/logo.png',

  // Untertitel auf der Titelfolie (optional, pro Ansicht überschreibbar, siehe "ansichten")
  untertitel: {
    de: 'Gruppenphase · Tabellen und Ergebnisse',
    vn: 'Vòng bảng · Bảng xếp hạng và kết quả'
  },

  // Hintergrund aller Folien: verschneite Winterlandschaft mit roten Christbaumkugeln.
  //   bild        Bilddatei im Ordner der HTML-Datei (jpg, png, webp), z. B. 'hintergrund.jpg'.
  //               Das Bild wird immer auf die volle Folie gestreckt (Seitenverhältnis egal).
  //               Leer lassen oder Datei fehlt = eingebaute Tannen-Illustration.
  //   unschaerfe  Stärke der Unschärfe in Pixeln
  //   abdunkeln   0 bis 1, wie stark der Hintergrund abgedunkelt wird (Lesbarkeit)
  //   hintergrund: false  schaltet den Hintergrund ab (schlichtes Blau)
  hintergrund: {
    bild: 'assets/background.jpg',
    unschaerfe: 0,
    abdunkeln: 0.5
  },

  // Folie "Spielmodus" (Thể thức thi đấu) zeigen. false = Folie weglassen
  spielmodusFolie: false,

  // Automatisch neu laden, sobald Daten gespeichert wurden (z. B. über die Admin-Seiten).
  // Funktioniert nur, wenn die Präsentation über einen PHP-Server geöffnet ist (fragt stand.php ab).
  //   sekunden  wie oft nachgefragt wird
  //   neuLaden: false  schaltet es ab
  neuLaden: { sekunden: 5 },

  // Pro Gruppe zusätzlich eine Folie mit allen Spielergebnissen zeigen
  ergebnisFolien: true,

  // Pro Gruppe eine Folie "Nächste Spiele" zwischen Tabelle und Ergebnissen: offene Spiele
  // mit Startzeit (zeit in spiele.js), nach Zeit geordnet, mit Court. false = weglassen
  spielplanFolien: true,

  // Skill und Altersklasse der Spieler als kleine Marken neben dem Namen zeigen
  zeigeKlassen: true,
  // Skill und Altersklasse auch in den Gruppentabellen zeigen? (false = nur auf den Spielfolien)
  klassenInTabellen: false,

  // Altersklassen und Skills: Auswahl in den Comboboxen von admin/spieler.php und meinspiel.php
  // (Reihenfolge = Reihenfolge in der Liste). Steht bei einem Spieler ein anderer Wert,
  // erscheint in der Präsentation ein Datenhinweis.
  altersklassen: ['U18', 'U50', 'U60+'],
  skills: ['A', 'B+', 'B', 'C'],

  // Zählweisen (Scoring-Systeme): In admin/gruppen.php wird pro Gruppe oder K.-o.-Runde eine davon gewählt.
  //   id         Kurzzeichen, wird in gruppen.js gespeichert (zaehlweise: 'SO11')
  //   name       Name des Systems
  //   punkte     gespielt wird bis zu dieser Punktzahl
  //   vorsprung  so viele Punkte Vorsprung braucht der Sieg
  //   standard   true = gilt für Gruppen ohne eigene Auswahl (nur eine Zählweise)
  //   dauer      (optional) ungefähre Dauer eines Spiels in Minuten inkl. Wechsel, für die
  //              Zeitplanung im Excel-Export. Ohne Angabe: Punkte × 1,4, auf 5 Minuten gerundet.
  // Angezeigt wird "<name> (<punkte>)", z. B. "Side-Out Scoring (11)".
  zaehlweisen: [
    { slug: 'SO11', name: 'Side-Out Scoring', punkte: 11, vorsprung: 2, standard: true },
    { slug: 'SO15', name: 'Side-Out Scoring', punkte: 15, vorsprung: 2 },
    { slug: 'RS21', name: 'Rally Scoring', punkte: 21, vorsprung: 2 }
  ],

  // Autoplay: blättert von selbst weiter. Ein dünner Balken am unteren Rand
  // zeigt die Restzeit der Folie. Ein Klick auf die Folie (oder P, oder der
  // Knopf unten rechts) hält an und setzt fort. Die Pfeiltasten springen
  // weiter, die Zeit beginnt dann neu.
  // Über die Adresse lässt sich der Start überschreiben: ?autoplay=0 oder ?autoplay=1
  autoplay: {
    aktiv: true,        // beim Öffnen sofort starten
    sekunden: 12,       // Standarddauer pro Folie in Sekunden
    sekundenProSpiel: 3, // lange Listen (mehr als 6 Spiele) laufen durch, bis die letzte Karte oben verschwunden ist; so viele Sekunden pro Spiel
    schleife: true,     // nach der letzten Folie wieder bei der ersten beginnen
    // Dauer je Foliensorte in Sekunden (optional, nicht genannte Sorten nutzen "sekunden").
    // Sorten: titel, meinspiel, spielmodus, tabelle, spielplan, ergebnisse, ko, abschluss
    dauer: {
      titel: 8,
      spielmodus: 12,
      tabelle: 20,
      ergebnisse: 15,
      spielplan: 15,
      ko: 15,
      abschluss: 10
    }
    // Einzelne Gruppen können das zusätzlich mit  sekunden: 25  in gruppen.js überschreiben.
  },

  // Ansichten: turnier-einzel.html zeigt nur Einzel-Spiele, turnier-paare.html nur Doppel-Spiele.
  // Pro Ansicht lassen sich diese Angaben überschreiben:
  //   bezeichnung  Name der Ansicht (steht hinter dem Turniernamen)
  //   untertitel, abschluss  wie oben
  // Die Folie "Spielmodus" (spielmodusFolie: true) braucht keine Angaben: Gruppen, Zählweisen,
  // Weiterkommende und K.-o.-Runden werden aus gruppen.js berechnet.
  ansichten: {
    einzel: {
      bezeichnung: { de: 'Einzel', vn: 'Đơn' },
      untertitel: {
        de: 'Einzel · Gruppenphase, Halbfinale und Finale',
        vn: 'Đơn · Vòng bảng, bán kết và chung kết'
      }
    },
    paar: {
      bezeichnung: { de: 'Paare', vn: 'Đôi' },
      untertitel: {
        de: 'Doppel · Gruppenphase, Halbfinale und Finale',
        vn: 'Đánh đôi · Vòng bảng, bán kết và chung kết'
      }
    }
  },

  // Abschlussfolie (optional). Mit  abschluss: false  entfällt sie.
  // Ohne Angabe erscheint ein Standardtext in der gewählten Sprache.
  abschluss: {
    titel: { de: 'Frohe Weihnachten', vn: 'Giáng sinh vui vẻ' },
    text: {
      de: 'Danke fürs Mitspielen und gutes Spiel für alle.',
      vn: 'Cảm ơn mọi người đã tham gia và chúc những trận đấu hay.'
    }
  }
};
