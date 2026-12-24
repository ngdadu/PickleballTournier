/* ==========================================================================
   COURTS (optional)
   id     Kurzname, wird in spiele.js als  court: 'A'  verwendet
   name   (optional) Anzeigename, normaler Text oder { de: '…', vn: '…' }
          ohne Angabe heißt der Court "Court A" bzw. "Sân A"

   Die Courts werden den Spielen vor dem Beginn in spiele.js zugewiesen.
   Das Court-Kürzel erscheint klein über dem Ergebnis jeder Spielkarte.
   Diese Datei kann fehlen: dann wird die court-Angabe trotzdem angezeigt.
   ========================================================================== */
window.COURTS = [
  { slug: 'A', name: { de: 'Feld 1', vn: 'Sân 1' } },
  { slug: 'B', name: { de: 'Feld 2', vn: 'Sân 2' } },
  { slug: 'C', name: { de: 'Feld 3', vn: 'Sân 3' } }
];
