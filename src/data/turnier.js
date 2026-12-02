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

  // Autoplay: blättert von selbst weiter. Ein dünner Balken am unteren Rand
  // zeigt die Restzeit der Folie. Ein Klick auf die Folie (oder P, oder der
  // Knopf unten rechts) hält an und setzt fort. Die Pfeiltasten springen
  // weiter, die Zeit beginnt dann neu.
  // Über die Adresse lässt sich der Start überschreiben: ?autoplay=0 oder ?autoplay=1
  autoplay: {
    aktiv: true,        // beim Öffnen sofort starten
    sekunden: 12,       // Standarddauer pro Folie in Sekunden
    sekundenProSpiel: 3, // lange Ergebnislisten (mehr als 6 Spiele) laufen langsam durch; jedes weitere Spiel verlängert die Folie um so viele Sekunden
    endeZeilen: 1,      // nach dem Durchlauf bleibt die Liste so lange stehen, wie so viele Zeilen zum Durchlaufen brauchen
    endePause: 1,       // zusätzliche Sekunden am Ende einer durchgelaufenen Liste (die letzte Zeile steht ohnehin so lange wie eine Zeile beim Durchlaufen braucht)
    schleife: true,     // nach der letzten Folie wieder bei der ersten beginnen
    // Dauer je Foliensorte in Sekunden (optional, nicht genannte Sorten nutzen "sekunden").
    // Sorten: titel, spielmodus, tabelle, spielplan, ergebnisse, ko, abschluss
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
  //   untertitel, infos, abschluss  wie oben
  ansichten: {
    einzel: {
      bezeichnung: { de: 'Einzel', vn: 'Đơn' },
      untertitel: {
        de: 'Einzel · Gruppenphase, Halbfinale und Finale',
        vn: 'Đơn · Vòng bảng, bán kết và chung kết'
      },
      infos: [
        {
          zahl: '2',
          titel: { de: 'Gruppen', vn: 'Bảng' },
          text: {
            de: 'E1 und E2 mit je vier Spielerinnen und Spielern, jeder gegen jeden.',
            vn: 'E1 và E2, mỗi bảng bốn vận động viên, đấu vòng tròn.'
          }
        },
        {
          zahl: '11',
          titel: { de: 'Punkte', vn: 'Điểm' },
          text: {
            de: 'pro Spiel, Sieg mit mindestens zwei Punkten Vorsprung.',
            vn: 'mỗi trận, thắng khi hơn đối thủ ít nhất hai điểm.'
          }
        },
        {
          zahl: '2',
          titel: { de: 'Weiter', vn: 'Đi tiếp' },
          text: {
            de: 'Platz 1 und 2 jeder Gruppe erreichen das Halbfinale.',
            vn: 'Hạng 1 và 2 mỗi bảng vào bán kết.'
          }
        },
        {
          zahl: '3',
          titel: { de: 'K.-o.-Spiele', vn: 'Loại trực tiếp' },
          text: {
            de: 'Halbfinale, Spiel um Platz 3 und Finale.',
            vn: 'Bán kết, tranh hạng ba và chung kết.'
          }
        }
      ]
    },
    paar: {
      bezeichnung: { de: 'Paare', vn: 'Đôi' },
      untertitel: {
        de: 'Doppel · Gruppenphase, Halbfinale und Finale',
        vn: 'Đánh đôi · Vòng bảng, bán kết và chung kết'
      },
      infos: [
        {
          zahl: '3',
          titel: { de: 'Gruppen', vn: 'Bảng' },
          text: {
            de: 'A, B und Mix mit je fünf bis sechs festen Paaren, jedes Paar spielt gegen jedes andere.',
            vn: 'A, B và Mix, mỗi bảng năm đến sáu cặp cố định, mỗi cặp đấu với tất cả các cặp còn lại.'
          }
        },
        {
          zahl: '11',
          titel: { de: 'Punkte', vn: 'Điểm' },
          text: {
            de: 'pro Spiel, Sieg mit mindestens zwei Punkten Vorsprung.',
            vn: 'mỗi trận, thắng khi hơn đối thủ ít nhất hai điểm.'
          }
        },
        {
          zahl: '6',
          titel: { de: 'Weiter', vn: 'Đi tiếp' },
          text: {
            de: 'Platz 1 und 2 jeder Gruppe erreichen das Halbfinale.',
            vn: 'Hạng 1 và 2 mỗi bảng vào bán kết.'
          }
        },
        {
          zahl: '2',
          titel: { de: 'K.-o.-Spiele', vn: 'Loại trực tiếp' },
          text: {
            de: 'Halbfinale und Finale.',
            vn: 'Bán kết và chung kết.'
          }
        }
      ]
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
