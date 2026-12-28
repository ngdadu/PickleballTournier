/* ==========================================================================
   Gemeinsames Programm von turnier.html, turnier-einzel.html, turnier-paare.html und turnier-summary.html.
   Die HTML-Datei setzt vorher  window.ANSICHT = 'einzel' | 'paar' | 'alle' | 'summary'  und lädt
   turnier.js, spieler.js, gruppen.js und spiele.js. Hier steht keine Turnierdatei.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Sprache: ?lang=vn|de, sonst sprache aus turnier.js (Standard vn) ---------- */
  const qs = new URLSearchParams(location.search);
  const fullscreenRequested = String(qs.get('fullscreen') || '').toLowerCase() === 'true';
  const langOf = v => { v = String(v || '').toLowerCase(); return v === 'de' || v === 'vn' ? v : ''; };
  const lang = langOf(qs.get('lang')) || langOf(window.TURNIER && window.TURNIER.sprache) || 'vn';
  document.documentElement.lang = lang === 'de' ? 'de' : 'vi';

  const I18N = {
    de: {
      fmt: 'Turnierformat', mode: 'Spielmodus', group: 'Gruppe',
      name: 'Name', team: 'Paar', played: 'Spiele', record: 'Stand', points: 'Punkte', tbd: 'Ergebnis ausstehend',
      playedDesc: 'bereits gespielte Spiele', recordDesc: 'Siege – Niederlagen', pointsDesc: 'Turnierpunkte (2 je Sieg)', tiebreak: 'Gleichstand: Direktvergleich · Differenz · erzielte Punkte',
      advance: n => n === 1 ? 'Platz 1 kommt weiter' : n === 2 ? 'Platz 1 und 2 kommen weiter' : 'Platz 1 bis ' + n + ' kommen weiter',
      topThree: 'Die besten drei Plätze',
      podiumWinners: 'Die besten drei',
      semiWinners: 'Sieger der Halbfinale',
      thirdWinner: 'Sieger des Spiels um Platz 3',
      gold: 'Gold', silver: 'Silber', bronze: 'Bronze',
      count: (n, pairs) => n + (pairs ? (n === 1 ? ' Paar' : ' Paare') : ' Spieler'),
      results: 'Ergebnisse', openGames: (n, total) => n ? 'Noch ' + n + ' offene Spiele' : total === 1 ? '1 Spiel der Gruppe beendet' : 'Alle ' + total + ' Spiele der Gruppe beendet', ko: 'K.-o.-Runde', champion: 'Gratulation an den Sieger', championTeam: 'Gratulation an das Siegerteam',
      upcoming: 'Nächste Spiele', upcomingSub: 'Wer spielt wann auf welchem Court',
      page: (i, n) => 'Seite ' + i + ' von ' + n,
      typ: { gruppe: 'Gruppe', achtelfinale: 'Achtelfinale', viertelfinale: 'Viertelfinale', halbfinale: 'Halbfinale', platz3: 'Spiel um Platz 3', finale: 'Finale' },
      viewEinzel: 'Einzel', viewPaar: 'Paare',
      autoGroups: 'Gruppen', autoPlayers: 'Spieler', autoPlayersText: 'insgesamt am Turnier beteiligt.',
      autoGames: 'Spiele', autoPlayed: n => n + ' davon bereits gespielt.', autoKo: 'K.-o.-Runden',
      roundRobin: 'jeder gegen jeden', advanceTile: 'Weiter', advanceText: 'die Besten jeder Gruppe',
      lead: n => 'Sieg mit ' + n + (n === 1 ? ' Punkt' : ' Punkten') + ' Vorsprung',
      endTitle: 'Viel Erfolg', endText: 'Gutes Spiel und faire Punkte für alle.',
      fbTitle: 'Besuche uns auf Facebook', fbText: 'Neuigkeiten, Fotos und Termine. Einfach scannen und vorbeischauen!',
      meEyebrow: 'Für alle Spielerinnen und Spieler', meTitle: 'Dein Turnier auf dem Handy',
      meText: 'Auf „Mein Spiel“ findest du alles, was dich betrifft: Namen suchen, fertig.',
      mePoints: ['Deine Paare und Gruppen mit aktuellem Platz', 'Nächste Spiele mit Uhrzeit und Court', 'Ergebnisse direkt nach dem Spiel eintragen', 'Eigene Angaben ändern oder neu anmelden'],
      meScan: 'Scannen und loslegen',
      hint: '← → blättern · Klick Pause · F Vollbild · P Autoplay · R neu laden',
      prev: 'Vorherige Folie', next: 'Nächste Folie', full: 'Vollbild umschalten', fullError: 'Vollbildmodus konnte nicht aktiviert werden.', reload: 'Seite neu laden',
      play: 'Autoplay starten', pause: 'Autoplay anhalten', paused: 'Pause', open: 'offen', court: 'Court', versus: 'gegen',
      switchLang: 'Sprache wechseln', warnBtn: 'Datenhinweise anzeigen',
      fatalTitle: 'Daten fehlen',
      fatalA: 'Diese Dateien fehlen, sind fehlerhaft oder sind in der HTML-Datei nicht eingebunden: ',
      fatalB: '. Sie müssen im selben Ordner wie die HTML-Datei liegen.',
      defaultTitle: 'Pickleball Turnier'
    },
    vn: {
      fmt: 'Thể thức giải đấu', mode: 'Thể thức thi đấu', group: 'Bảng',
      name: 'Tên', team: 'Cặp đôi', played: 'Số trận', record: 'Thành tích', points: 'Điểm', tbd: 'Chờ kết quả',
      playedDesc: 'số trận đã thi đấu', recordDesc: 'số trận thắng – thua', pointsDesc: 'điểm xếp hạng (2 mỗi trận thắng)', tiebreak: 'Bằng điểm: đối đầu · hiệu số · điểm ghi được',
      advance: n => n === 1 ? 'Hạng 1 đi tiếp' : n === 2 ? 'Hạng 1 và 2 đi tiếp' : 'Hạng 1 đến ' + n + ' đi tiếp',
      topThree: 'Ba vị trí dẫn đầu',
      podiumWinners: 'Ba vị trí dẫn đầu',
      semiWinners: 'Những người chiến thắng bán kết',
      thirdWinner: 'Người thắng tranh hạng ba',
      gold: 'Vàng', silver: 'Bạc', bronze: 'Đồng',
      count: (n, pairs) => n + (pairs ? ' cặp' : ' người'),
      results: 'Kết quả', openGames: (n, total) => n ? 'Còn ' + n + ' trận chưa hoàn tất' : 'Tất cả ' + total + ' trận trong bảng đã kết thúc', ko: 'Vòng loại trực tiếp', champion: 'Chúc mừng nhà vô địch', championTeam: 'Chúc mừng cặp đôi vô địch',
      upcoming: 'Trận sắp tới', upcomingSub: 'Ai thi đấu lúc nào, ở sân nào',
      page: (i, n) => 'Trang ' + i + '/' + n,
      typ: { gruppe: 'Bảng', achtelfinale: 'Vòng 1/8', viertelfinale: 'Tứ kết', halbfinale: 'Bán kết', platz3: 'Tranh hạng ba', finale: 'Chung kết' },
      viewEinzel: 'Đơn', viewPaar: 'Đôi',
      autoGroups: 'Bảng', autoPlayers: 'Vận động viên', autoPlayersText: 'tham gia giải đấu.',
      autoGames: 'Trận đấu', autoPlayed: n => n + ' trận đã thi đấu.', autoKo: 'Loại trực tiếp',
      roundRobin: 'đấu vòng tròn', advanceTile: 'Đi tiếp', advanceText: 'những người dẫn đầu mỗi bảng',
      lead: n => 'thắng khi hơn ít nhất ' + n + ' điểm',
      endTitle: 'Chúc thi đấu tốt', endText: 'Chúc mọi người những trận đấu hay và tinh thần fair-play.',
      fbTitle: 'Ghé thăm chúng tôi trên Facebook', fbText: 'Tin tức, hình ảnh và lịch thi đấu. Quét mã và ghé thăm nhé!',
      meEyebrow: 'Dành cho tất cả vận động viên', meTitle: 'Giải đấu trong điện thoại của bạn',
      meText: 'Trang „Trận đấu của tôi“ có mọi thông tin dành cho bạn: chỉ cần tìm tên mình.',
      mePoints: ['Cặp đôi và bảng đấu cùng thứ hạng hiện tại', 'Trận sắp tới với giờ và sân', 'Tự nhập kết quả ngay sau trận', 'Sửa thông tin cá nhân hoặc đăng ký mới'],
      meScan: 'Quét mã và bắt đầu',
      hint: '← → chuyển slide · Nhấp: tạm dừng · F toàn màn hình · P tự chạy · R tải lại',
      prev: 'Slide trước', next: 'Slide sau', full: 'Bật/tắt toàn màn hình', fullError: 'Không thể bật chế độ toàn màn hình.', reload: 'Tải lại trang',
      play: 'Bật tự động chạy', pause: 'Tạm dừng tự động chạy', paused: 'Tạm dừng', open: 'chưa xong', court: 'Sân', versus: 'gặp',
      switchLang: 'Đổi ngôn ngữ', warnBtn: 'Xem cảnh báo dữ liệu',
      fatalTitle: 'Thiếu dữ liệu',
      fatalA: 'Các tệp sau bị thiếu, bị lỗi hoặc chưa được khai báo trong tệp HTML: ',
      fatalB: '. Các tệp phải nằm cùng thư mục với tệp HTML.',
      defaultTitle: 'Giải Pickleball'
    }
  };
  const L = I18N[lang];

  const validDate = value => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m || Number(m[1]) === 0) return false;
    const d = new Date(0);
    d.setUTCFullYear(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
  };
  const requestedDate = qs.get('datum');
  if (requestedDate !== null && !validDate(requestedDate)) {
    document.body.textContent = lang === 'de'
      ? 'Ungültiger Parameter datum. Bitte ein gültiges Datum im Format yyyy-MM-dd angeben.'
      : 'Tham số datum không hợp lệ. Hãy nhập ngày theo định dạng yyyy-MM-dd.';
    return;
  }
  let dateFilter = requestedDate;

  // Text oder { de: '…', vn: '…' } in die gewählte Sprache auflösen
  const tr = v => {
    if (v && typeof v === 'object') {
      if (v[lang] !== undefined) return v[lang];
      if (v.de !== undefined) return v.de;
      if (v.vn !== undefined) return v.vn;
      return '';
    }
    return v === undefined || v === null ? '' : v;
  };

  /* ---------- Datendateien vorhanden? ---------- */
  const NEEDED = [
    ['TURNIER', 'turnier.js', 'object'],
    ['SPIELER', 'spieler.js', 'array'],
    ['GRUPPEN', 'gruppen.js', 'array'],
    ['SPIELE',  'spiele.js',  'array']
  ];
  const missing = NEEDED.filter(([key, , kind]) => {
    const v = window[key];
    return kind === 'array' ? !Array.isArray(v) : !(v && typeof v === 'object');
  });
  /* paare.js ist Pflicht, sobald Paare gebraucht werden (nicht in der Einzel-Ansicht) */
  if (!missing.length && window.ANSICHT !== 'einzel' && !Array.isArray(window.PAARE)) {
    const usesPairs = window.GRUPPEN.some(g => g && g.paare) ||
      window.SPIELE.some(s => s && s.modus === 'doppel' && (typeof s.a === 'string' || typeof s.b === 'string'));
    if (usesPairs) missing.push(['PAARE', 'paare.js']);
  }
  if (missing.length) {
    document.body.innerHTML =
      '<div class="fatal"><h1>' + L.fatalTitle + '</h1><p>' + L.fatalA + '<b>' +
      missing.map(m => m[1]).join(', ') + '</b>' + L.fatalB + '</p></div>';
    return;
  }

  const T = window.TURNIER;
  const TYP = L.typ;
  // So viele Spiele hat eine K.-o.-Runde, wenn gruppen.js nichts anderes sagt (spiele: 4)
  const KO_GAMES = { achtelfinale: 8, viertelfinale: 4, halbfinale: 2, platz3: 1, finale: 1 };

  /* ---------- Ansicht: Einzel, Paare (oder alles) ---------- */
  const viewKey = String(window.ANSICHT || '').toLowerCase();
  const SUMMARY = viewKey === 'summary';
  const VIEW = /^e/.test(viewKey) ? 'einzel' : /^(p|d)/.test(viewKey) ? 'paar' : 'alle';
  const VMODE = VIEW === 'einzel' ? 'einzel' : VIEW === 'paar' ? 'doppel' : '';
  const normMode = m => { m = String(m || '').toLowerCase(); return /^e/.test(m) ? 'einzel' : /^(d|p)/.test(m) ? 'doppel' : ''; };
  const AV = (T.ansichten && T.ansichten[VIEW]) || {};
  const cfg = key => AV[key] !== undefined ? AV[key] : T[key];

  /* ---------- Zählweisen (turnier.js: zaehlweisen, gruppen.js: zaehlweise) ---------- */
  const ZW = (Array.isArray(T.zaehlweisen) ? T.zaehlweisen : []).filter(z => z && z.id);
  const ZW_STD = ZW.find(z => z.standard === true) || ZW[0] || null;
  // Anzeigename "<name> (<punkte>)", z. B. "Side-Out Scoring (11)"
  const zwName = z => z ? tr(z.name) + (z.punkte ? ' (' + z.punkte + ')' : '') : '';
  const zwOf = g => ZW.find(z => z.id === g.zaehlweise) || ZW_STD;
  const viewLabel = tr(AV.bezeichnung) || (VIEW === 'einzel' ? L.viewEinzel : VIEW === 'paar' ? L.viewPaar : '');

  /* ---------- Daten aufbereiten und prüfen (Hinweise für die Turnierleitung, Deutsch) ---------- */
  const warn = [];
  const P = {};
  window.SPIELER.forEach(p => {
    if (P[p.id]) warn.push('Spieler-ID doppelt: ' + p.id);
    if (Array.isArray(T.skills) && p.skill && !T.skills.includes(p.skill))
      warn.push('Spieler ' + p.id + ': skill "' + p.skill + '" steht nicht in der Liste skills (turnier.js)');
    if (Array.isArray(T.altersklassen) && p.altersklasse && !T.altersklassen.includes(p.altersklasse))
      warn.push('Spieler ' + p.id + ': altersklasse "' + p.altersklasse + '" steht nicht in der Liste altersklassen (turnier.js)');
    P[p.id] = p;
  });
  const G = {};
  window.GRUPPEN.forEach(g => {
    if (G[g.id]) warn.push('Gruppen-ID doppelt: ' + g.id);
    if (g.typ && !TYP[g.typ]) warn.push('Gruppe ' + g.id + ': unbekannter typ "' + g.typ + '"');
    if (g.modus && !normMode(g.modus)) warn.push('Gruppe ' + g.id + ': modus muss "einzel" oder "doppel" sein');
    G[g.id] = g;
  });

  // 0 : 0 gilt wie null als noch nicht gespielt
  const played = x => Array.isArray(x.punkte) && x.punkte.length === 2 && x.punkte.every(Number.isFinite) && (x.punkte[0] > 0 || x.punkte[1] > 0);
  // Startzeit HH:mm (optional), wird nur bei offenen Spielen gezeigt. 00:00 = noch unbekannt
  const validTime = x => typeof x.zeit === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.zeit);
  const startTime = x => validTime(x) && x.zeit !== '00:00' ? x.zeit : '';
  /* Feste Paare (paare.js): Doppel-Spiele verweisen auf Paar-IDs */
  const PAIRS = {};
  const PAIR_OF_PLAYERS = {};
  const pairKey = ids => ids.slice().sort().join('+');
  (Array.isArray(window.PAARE) ? window.PAARE : []).forEach(pr => {
    if (PAIRS[pr.id]) warn.push('Paar-ID doppelt: ' + pr.id);
    const ids = Array.isArray(pr.spieler) ? pr.spieler : [];
    if (ids.length !== 2) warn.push('Paar ' + pr.id + ': spieler braucht genau 2 Spieler-IDs');
    ids.forEach(id => { if (!P[id]) warn.push('Paar ' + pr.id + ': Spieler-ID "' + id + '" fehlt in spieler.js'); });
    PAIRS[pr.id] = { id: pr.id, spieler: ids };
    PAIR_OF_PLAYERS[pairKey(ids)] = pr.id;
  });

  /* Courts (courts.js, optional): Spiele werden vor Beginn einem Court zugewiesen (court: 'A') */
  const COURTS = {};
  (Array.isArray(window.COURTS) ? window.COURTS : []).forEach(c => {
    if (!c || c.id === undefined || c.id === '') { warn.push('courts.js: Eintrag ohne id'); return; }
    if (COURTS[c.id]) warn.push('Court-ID doppelt: ' + c.id);
    COURTS[c.id] = c;
  });
  const courtLabel = id => {
    if (id === undefined || id === null || id === '') return '';
    const c = COURTS[id];
    return (c && tr(c.name)) || (L.court + ' ' + id);
  };

  // Jede Seite eines Spiels wird zu Spieler-IDs (a, b) und einer Paar-ID (pa, pb)
  const ALL_GAMES = window.SPIELE.map((x, k) => {
    const tag = 'Spiel ' + (k + 1) + ' (Gruppe ' + x.gruppe + ')';
    const side = v => {
      if (v === undefined || v === null || v === '') return { ids: [], pair: null };   // noch nicht entschieden
      if (typeof v === 'string') {
        if (x.modus === 'doppel') {
          if (!PAIRS[v]) { warn.push(tag + ': Paar-ID "' + v + '" fehlt in paare.js'); return { ids: [], pair: v }; }
          return { ids: PAIRS[v].spieler.slice(), pair: v };
        }
        return { ids: [v], pair: null };
      }
      const ids = Array.isArray(v) ? v.slice() : [];
      if (x.modus !== 'doppel') return { ids: ids, pair: null };
      const pair = PAIR_OF_PLAYERS[pairKey(ids)] || null;
      if (!pair && ids.length) warn.push(tag + ': ' + ids.join(' + ') + ' ist kein festes Paar in paare.js');
      return { ids: ids, pair: pair || pairKey(ids) };
    };
    const sa = side(x.a), sb = side(x.b);
    return Object.assign({}, x, { a: sa.ids, b: sb.ids, pa: sa.pair, pb: sb.pair });
  });

  // Paare in Gruppen: bekannt, nicht doppelt, bei gemischten Gruppen aus Dame und Herr
  window.GRUPPEN.forEach(g => {
    if (!Array.isArray(g.paare)) return;
    const seen = {};
    g.paare.forEach(pid => {
      if (!PAIRS[pid]) { warn.push('Gruppe ' + g.id + ': Paar-ID "' + pid + '" fehlt in paare.js'); return; }
      PAIRS[pid].spieler.forEach(id => {
        if (seen[id]) warn.push('Gruppe ' + g.id + ': Spieler ' + id + ' steht in zwei Paaren (' + seen[id] + ', ' + pid + ')');
        seen[id] = pid;
      });
      if (g.gemischt) {
        const gs = PAIRS[pid].spieler.map(id => P[id] && P[id].geschlecht);
        if (gs[0] === gs[1]) warn.push('Gruppe ' + g.id + ': Paar ' + pid + ' ist nicht gemischt');
      }
    });
  });
  // Doppel-Spiele in Gruppen mit Paarliste: das Paar muss zur Gruppe gehören
  ALL_GAMES.forEach((x, k) => {
    const g = G[x.gruppe];
    if (x.modus === 'doppel' && g && Array.isArray(g.paare)) {
      [x.pa, x.pb].forEach(pid => {
        if (pid && PAIRS[pid] && !g.paare.includes(pid))
          warn.push('Spiel ' + (k + 1) + ' (Gruppe ' + x.gruppe + '): Paar ' + pid + ' gehört nicht zur Gruppe (paare in gruppen.js)');
      });
    }
  });

  ALL_GAMES.forEach((x, k) => {
    const tag = 'Spiel ' + (k + 1) + ' (Gruppe ' + x.gruppe + ')';
    if (!G[x.gruppe]) warn.push(tag + ': Gruppe unbekannt');
    x.a.concat(x.b).forEach(id => { if (!P[id]) warn.push(tag + ': Spieler-ID "' + id + '" fehlt in spieler.js'); });
    const size = x.modus === 'einzel' ? 1 : 2;
    if (x.court !== undefined && x.court !== null && x.court !== '' && Array.isArray(window.COURTS) && !COURTS[x.court])
      warn.push(tag + ': Court "' + x.court + '" fehlt in courts.js');
    if (x.modus !== 'einzel' && x.modus !== 'doppel') warn.push(tag + ': modus muss "einzel" oder "doppel" sein');
    else if ((x.a.length && x.a.length !== size) || (x.b.length && x.b.length !== size)) warn.push(tag + ': ' + x.modus + ' braucht ' + size + ' Spieler je Seite');
    if (x.punkte != null && !(Array.isArray(x.punkte) && x.punkte.length === 2 && x.punkte.every(Number.isFinite))) warn.push(tag + ': punkte muss [a, b] mit Zahlen sein oder null');
    if (x.spielDatum !== undefined && x.spielDatum !== null && x.spielDatum !== '' && (typeof x.spielDatum !== 'string' || !validDate(x.spielDatum)))
      warn.push(tag + ': spielDatum muss ein gültiges Datum im Format yyyy-MM-dd sein');
    if (x.zeit !== undefined && x.zeit !== null && x.zeit !== '' && !validTime(x)) warn.push(tag + ': zeit muss im Format HH:mm stehen, z. B. \'14:30\'');
    const gm = G[x.gruppe] && normMode(G[x.gruppe].modus);
    if (gm && x.modus && gm !== x.modus) warn.push(tag + ': Spiel ist "' + x.modus + '", die Gruppe aber "' + G[x.gruppe].modus + '"');
    if (G[x.gruppe] && G[x.gruppe].gemischt && size === 2) {
      [x.a, x.b].forEach(team => {
        const gs = team.map(id => P[id] && P[id].geschlecht);
        if (gs[0] === gs[1]) warn.push(tag + ': Team ' + team.join(' + ') + ' ist nicht gemischt');
      });
    }
  });

  // Standardansichten wählen den nächsten/anstehenden Tag automatisch.
  // Die Zusammenfassung bleibt bewusst turniergesamt und nimmt alle Tage auf.
  if (dateFilter === null && !SUMMARY) {
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')].join('-');
    dateFilter = [...new Set(ALL_GAMES
      .filter(x => (!VMODE || x.modus === VMODE) && validDate(x.spielDatum) && x.spielDatum >= today)
      .map(x => x.spielDatum))]
      .sort()[0] || null;
  }

  // Nur das zeigen, was zur Ansicht passt
  const GAMES = ALL_GAMES.filter(x => (!VMODE || x.modus === VMODE) &&
    (dateFilter === null || x.spielDatum === dateFilter));
  const GRUPPEN = VMODE
    ? window.GRUPPEN.filter(g => g.modus
        ? normMode(g.modus) === VMODE
        : Array.isArray(g.paare)
          ? VMODE === 'doppel'
          : ALL_GAMES.some(x => x.gruppe === g.id && x.modus === VMODE))
    : window.GRUPPEN;
  if (VMODE) {
    window.GRUPPEN.forEach(g => {
      if (!g.modus && !Array.isArray(g.paare) && !ALL_GAMES.some(x => x.gruppe === g.id))
        warn.push('Gruppe ' + g.id + ': weder modus noch paare noch Spiele, sie erscheint in keiner Ansicht.');
    });
  }

  const gamesOf = id => GAMES.filter(x => x.gruppe === id);
  const player = id => P[id] || { id: id, name: id, geschlecht: '', bild: '' };
  const gname = g => tr(g.anzeige) || g.id;
  const formatGameDate = date => validDate(date)
    ? (lang === 'de' ? date.split('-').reverse().join('.') :
      date.slice(8) + '/' + date.slice(5, 7) + '/' + date.slice(0, 4))
    : '';
  const lastGameDate = g => ALL_GAMES.filter(x =>
    x.gruppe === g.id && validDate(x.spielDatum))
    .map(x => x.spielDatum)
    .sort()
    .at(-1) || '';
  const summaryDateStamp = g => {
    const date = lastGameDate(g);
    return date ? '<span class="pg title-clock" data-date="' + esc(formatGameDate(date)) + '">' +
      esc(formatGameDate(date)) + '</span>' : '';
  };

  /* ---------- Tabelle aus den Spielen berechnen ---------- */
  // Doppel-Gruppen werden pro festem Paar gewertet, Einzel-Gruppen pro Spieler
  const isPairGroup = g => Array.isArray(g.paare) || gamesOf(g.id).some(x => x.modus === 'doppel');

  function standings(g) {
    const pairMode = isPairGroup(g);
    const m = new Map();
    const row = (key, ids) => {
      if (!m.has(key)) m.set(key, { key: key, ids: ids, gp: 0, w: 0, l: 0, pts: 0, scored: 0, diff: 0, direct: 0 });
      return m.get(key);
    };
    const apply = (r, own, opp) => {
      r.gp++; r.scored += own; r.diff += own - opp;
      if (own > opp) { r.w++; r.pts += 2; }
      else if (own < opp) r.l++;
    };
    if (pairMode) (g.paare || []).forEach(pid => row(pid, PAIRS[pid] ? PAIRS[pid].spieler : []));
    else (g.spieler || []).forEach(id => row(id, [id]));
    gamesOf(g.id).forEach(x => {
      const sa = pairMode ? [row(x.pa, x.a)] : x.a.map(id => row(id, [id]));
      const sb = pairMode ? [row(x.pb, x.b)] : x.b.map(id => row(id, [id]));
      if (!played(x)) return;
      const pa = x.punkte[0], pb = x.punkte[1];
      sa.forEach(r => apply(r, pa, pb));
      sb.forEach(r => apply(r, pb, pa));
    });
    const rows = [...m.values()];
    const overrides = dateFilter !== null ? {} : Array.isArray(g.rangliste)
      ? Object.fromEntries(g.rangliste.map(v => [String(v.id), v]))
      : (g.rangliste && typeof g.rangliste === 'object' ? g.rangliste : {});
    rows.forEach(r => {
      const o = overrides[r.key] || {};
      if (Number.isFinite(Number(o.punkte)) && String(o.punkte) !== '') r.pts = Number(o.punkte);
      if (Number.isFinite(Number(o.rang)) && String(o.rang) !== '') r.manualRank = Number(o.rang);
    });
    const getKey = x => pairMode ? x.pa : x.a[0];
    const getOppKey = x => pairMode ? x.pb : x.b[0];
    const byKey = new Map(rows.map(r => [r.key, r]));
    rows.forEach(r => {
      const tied = new Set(rows.filter(x => x.pts === r.pts).map(x => x.key));
      gamesOf(g.id).filter(played).forEach(x => {
        if (getKey(x) === r.key && tied.has(getOppKey(x))) r.direct += x.punkte[0] > x.punkte[1] ? 2 : 0;
        else if (getOppKey(x) === r.key && tied.has(getKey(x))) r.direct += x.punkte[1] > x.punkte[0] ? 2 : 0;
      });
    });
    const nm = r => (r.ids[0] ? player(r.ids[0]).name : String(r.key));
    const autoSorted = rows.sort((p, q) =>
      q.pts - p.pts || q.direct - p.direct || q.diff - p.diff || q.scored - p.scored ||
      nm(p).localeCompare(nm(q), 'de'));
    autoSorted.forEach((r, i) => { r.autoRank = i + 1; });
    const sorted = autoSorted.sort((p, q) =>
      (p.manualRank ?? p.autoRank) - (q.manualRank ?? q.autoRank) || p.autoRank - q.autoRank);
    sorted.forEach((r, i) => { r.rank = r.manualRank ?? (i + 1); });
    return sorted;
  }

  /* ---------- Bausteine ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chunk = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
  // Initialen aus erstem und letztem Wort (bei "Hò Văn Tèn" also H und T, bei "Lena Linh" L und L)
  // Avatar: Symbol für Frau (w), Mann (m) oder neutral (d / ohne Angabe), keine Fotos
  function avatar(id) {
    const g = String(player(id).geschlecht || '').toLowerCase();
    const k = g === 'w' ? 'w' : g === 'm' ? 'm' : 'd';
    const image = k === 'w' ? 'assets/woman.png' : k === 'm' ? 'assets/man.png' : '';
    return '<span class="av av-' + k + '">' +
      (image ? '<img src="' + image + '" alt="">' : '<svg viewBox="0 0 64 64"><use href="#ic-d"/></svg>') +
    '</span>';
  }

  // Skill (gefüllt) und Altersklasse (Umriss) als kleine Marken hinter dem Namen
  const showTags = T.zeigeKlassen !== false;
  function tags(id) {
    if (!showTags) return '';
    const p = player(id), t = [];
    if (p.skill) t.push('<span class="tg">' + esc(p.skill) + '</span>');
    if (p.altersklasse) t.push('<span class="tg age">' + esc(p.altersklasse) + '</span>');
    return t.length ? '<span class="tags">' + t.join('') + '</span>' : '';
  }
  // Name, darunter (falls vorhanden) die Beschreibung als kleine blasse Zeile
  const nameBlock = (id, classesInDescription = false) => {
    const p = player(id);
    const d = [
      ...(classesInDescription && showTags ? [p.skill, p.altersklasse] : []),
      p.beschreibung
    ].filter(Boolean).map(s => String(s).trim()).filter(Boolean).join(' · ');
    return d
      ? '<span class="nb"><span class="name-scroll"><span class="nm">' + esc(p.name) + '</span></span><span class="ds">' + esc(d) + '</span></span>'
      : '<span class="name-scroll"><span class="nm">' + esc(p.name) + '</span></span>';
  };
  const who = (id, withTags, classesInDescription = false) =>
    '<span class="who">' + nameBlock(id, classesInDescription) + (withTags && !classesInDescription ? tags(id) : '') + '</span>';

  // Tabellenzeile eines festen Paares: zwei Zeilen mit Bild, Name und Marken
  function pairNames(ids, rh, withTags) {
    const avl = Math.max(30, Math.min(60, Math.floor((rh - 30) / 2)));
    const fs = Math.min(46, Math.round(avl * 0.8));
    const tg = Math.max(14, Math.round(fs * 0.5));
    return '<span class="names" style="--av:' + avl + 'px;--pfs:' + fs + 'px;--tgs:' + tg + 'px">' +
      ids.map(id => '<span class="pl">' + avatar(id) + who(id, withTags) + '</span>').join('') + '</span>';
  }

  // Schriftgröße für Titel: längstes Wort muss passen, der ganze Titel soll in etwa zwei Zeilen stehen
  function fitTitle(text, max) {
    const t = String(text);
    const longest = Math.max(1, ...t.split(/\s+/).map(w => w.length));
    return Math.round(Math.max(90, Math.min(max, 1300 / (longest * 0.52), 2600 / (Math.max(t.length, 1) * 0.52))));
  }

  /* ---------- Veranstalter und Logo ---------- */
  const org = tr(T.veranstalter);
  // Ort und Datum aus turnier.js als Zeile unter dem Veranstalter, z. B. "Berlin Lichtenberg, 26-27/12/2026"
  const orgSub = [tr(T.ort), tr(T.datum)].map(s => String(s).trim()).filter(Boolean).join(', ');
  const logoFile = T.logo === undefined ? 'assets/logo.png' : T.logo;
  // Das Logo steht groß auf der gelben Scheibe, hier nur der Name des Veranstalters.
  // withLogo: Logo klein links vom Namen (letzte Folie, wenn dort der QR-Code steht)
  function orgBlock(withLogo) {
    if (!org && !orgSub) return '';
    return '<div class="org">' + (withLogo ? logoDisc('org-logo') : '') +
      '<div class="org-t">' + (org ? '<span>' + esc(org) + '</span>' : '') +
      (orgSub ? '<small>' + esc(orgSub) + '</small>' : '') + '</div></div>';
  }
  // Logo auf runder, ballgelber Scheibe (Titel/Abschluss groß, Fußzeile klein).
  // Fehlt die Datei, bleibt der gezeichnete Ball stehen.
  function logoDisc(cls) {
    const ball = '<svg viewBox="0 0 200 200"><use href="#ball"/></svg>';
    if (logoFile === false || logoFile === '') return '<span class="disc ' + cls + '">' + ball + '</span>';
    return '<span class="disc ' + cls + '">' + ball +
      `<img src="${esc(encodeURI(logoFile))}" alt="" onload="this.parentNode.classList.add('has')" onerror="this.remove()"></span>`;
  }

  /* ---------- Facebook-Seite als QR-Code (letzte Folie) ----------
     Der QR-Code entsteht im Browser aus turnier.js (facebook) mit qrcode.js. */
  const fbUrl = typeof T.facebook === 'string' && /^https?:\/\//i.test(T.facebook.trim()) ? T.facebook.trim() : '';
  if (T.facebook && !fbUrl) warn.push('turnier.js: facebook muss eine Adresse mit https:// sein');
  function qrSvg(text, what) {
    if (typeof window.qrcode !== 'function') { warn.push('qrcode.js fehlt, QR-Codes können nicht angezeigt werden'); return ''; }
    try {
      const q = window.qrcode(0, 'M');
      q.addData(text);
      q.make();
      const n = q.getModuleCount();
      let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      // Vier Module weißer Rand (Ruhezone), damit Handys den Code auch von weitem lesen
      return '<svg class="qr-code" viewBox="-4 -4 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0b1a28" d="' + d + '"/></svg>';
    } catch (e) {
      warn.push('QR-Code für ' + (what || 'facebook') + ' konnte nicht erzeugt werden: ' + e);
      return '';
    }
  }
  // QR-Code und Adresse sind anklickbar (für alle, die die Präsentation selbst auf Handy oder Laptop sehen):
  // öffnet in einem neuen Tab, der Klick hält das Autoplay nicht an
  const qrLink = (href, inner, label) => '<a class="qr-link" href="' + esc(href) + '" target="_blank" rel="noopener"' +
    (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + inner + '</a>';
  function facebookBlock() {
    if (!fbUrl) return '';
    const qr = qrSvg(fbUrl);
    if (!qr) return '';
    const shortUrl = fbUrl.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
    return '<div class="fbq">' +
      qrLink(fbUrl, '<div class="qr-frame"><div class="qr-in">' + qr + '</div></div>', L.fbTitle) +
      '<div class="fbq-t"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877f2"/>' +
        '<path fill="#fff" d="M13.4 19.5v-6.1h2.1l.3-2.4h-2.4V9.5c0-.7.2-1.2 1.2-1.2h1.3V6.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3V11H8.7v2.4h2.1v6.1z"/></svg>' +
        '<span>' + esc(L.fbTitle) + '</span></div>' +
      '<p class="fbq-s">' + esc(L.fbText) + '</p>' +
      '<p class="fbq-u">' + qrLink(fbUrl, esc(shortUrl)) + '</p>' +
    '</div>';
  }

  /* ---------- Vorstellung von meinspiel.php (2. Folie) ----------
     Die direkte URL vermeidet eine Abhängigkeit von mod_rewrite. */
  function meinspielSlide() {
    if (T.meinspielFolie === false) return null;
    const url = new URL(window.turnierUrl('meinspiel.php'));
    const meUrl = url.href;
    // Sprache der Präsentation an meinspiel.php weitergeben
    url.searchParams.set('lang', lang);
    const qr = qrSvg(url.href, 'meinspiel.php');
    if (!qr) return null;
    const shortUrl = meUrl.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
    return {
      cls: 's-me', kind: 'meinspiel',
      inner:
        '<div class="me-wrap">' +
          '<div class="eyebrow">' + esc(L.meEyebrow) + '</div>' +
          // lange Titel (z. B. vietnamesisch) kleiner, damit die Liste über der Fußzeile bleibt
          '<h2 class="me-title' + (L.meTitle.length > 26 ? ' long' : '') + '">' + esc(L.meTitle) + '</h2>' +
          '<p class="me-text">' + esc(L.meText) + '</p>' +
          '<ul class="me-list">' + L.mePoints.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
        '</div>' +
        '<div class="fbq meq">' +
          qrLink(url.href, '<div class="qr-frame"><div class="qr-in">' + qr + '</div></div>', L.meTitle) +
          '<div class="fbq-t"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="1.5" width="12" height="21" rx="2.6" fill="#f4f7f5"/>' +
            '<rect x="7.6" y="4.2" width="8.8" height="14.6" rx=".8" fill="#3d6488"/><circle cx="12" cy="20.6" r=".9" fill="#3d6488"/></svg>' +
            '<span>' + esc(L.meScan) + '</span></div>' +
          '<p class="fbq-u">' + qrLink(url.href, esc(shortUrl)) + '</p>' +
        '</div>'
    };
  }

  /* ---------- Hintergrund: unscharfe, geschmückte Tanne (eigene Illustration) ---------- */
  function treeSvg() {
    let seed = 20261224;
    const rnd = () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pick = a => a[Math.floor(rnd() * a.length)];
    const f = n => n.toFixed(1);
    const cx = 1430;
    const tiers = [];
    for (let k = 0; k < 6; k++) { const t = 140 + k * 150; tiers.push({ t: t, b: t + 270, w: 120 + k * 78 }); }

    const tierPath = c => {
      const n = 7;
      let d = 'M ' + cx + ' ' + c.t + ' L ' + (cx + c.w) + ' ' + (c.b - 18);
      for (let i = 0; i < n; i++) {
        const x0 = cx + c.w - (2 * c.w * i) / n, x1 = cx + c.w - (2 * c.w * (i + 1)) / n;
        d += ' Q ' + f((x0 + x1) / 2) + ' ' + (c.b + 22) + ' ' + f(x1) + ' ' + (c.b - 18);
      }
      return d + ' Z';
    };
    const light = (x, y) =>
      '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="26" fill="url(#tlight)"/>' +
      '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="5" fill="#fffbe6"/>';
    const star = (x, y, R, r) => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
        p.push(f(x + Math.cos(a) * rad) + ',' + f(y + Math.sin(a) * rad));
      }
      return p.join(' ');
    };
    const decorate = (c, k) => {
      let g = '';
      const y1 = c.t + (c.b - c.t) * (0.5 + 0.08 * (k % 2));
      const hw = c.w * (y1 - c.t) / (c.b - c.t) * 0.92;
      const x0 = cx - hw, x1 = cx + hw, qy = y1 + 54;
      g += '<path d="M ' + f(x0) + ' ' + f(y1) + ' Q ' + f(cx) + ' ' + f(qy) + ' ' + f(x1) + ' ' + f(y1) +
           '" fill="none" stroke="#e7c35a" stroke-width="7" stroke-linecap="round" opacity=".85"/>';
      for (let i = 1; i <= 8; i++) {
        const t = i / 9;
        g += light((1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
                   (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * qy + t * t * y1);
      }
      for (let i = 0; i < 4 + k; i++) {
        const y = c.t + 50 + rnd() * (c.b - c.t - 90);
        const hwy = c.w * (y - c.t) / (c.b - c.t);
        const x = cx + (rnd() * 2 - 1) * hwy * 0.78;
        const r = 17 + rnd() * 14;
        g += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' +
             pick(['#d93a45', '#e9b93b', '#3f7fd0', '#cfd9e2', '#b02a6a']) + '"/>' +
             '<circle cx="' + f(x - r * 0.3) + '" cy="' + f(y - r * 0.3) + '" r="' + f(r * 0.32) + '" fill="#fff" opacity=".55"/>';
      }
      for (let i = 0; i < 9 + k * 2; i++) {
        const y = c.t + 30 + rnd() * (c.b - c.t - 60);
        const hwy = c.w * (y - c.t) / (c.b - c.t);
        g += light(cx + (rnd() * 2 - 1) * hwy * 0.85, y);
      }
      return g;
    };

    let s = '<svg class="bg-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs>' +
      '<linearGradient id="tbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06172a"/><stop offset="1" stop-color="#0a2b30"/></linearGradient>' +
      '<radialGradient id="tglow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffc870" stop-opacity=".32"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tfir" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b3b28"/><stop offset=".45" stop-color="#18804c"/><stop offset="1" stop-color="#0a3224"/></linearGradient>' +
      '<radialGradient id="tlight" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6cc"/><stop offset=".35" stop-color="#ffd985" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    s += '<rect width="1920" height="1080" fill="url(#tbg)"/>';
    s += '<ellipse cx="' + cx + '" cy="620" rx="820" ry="620" fill="url(#tglow)"/>';
    for (let i = 0; i < 34; i++) {
      s += '<circle cx="' + f(rnd() * 1920) + '" cy="' + f(rnd() * 1080) + '" r="' + f(25 + rnd() * 70) + '" fill="' +
           pick(['#ffd27a', '#ff8a5c', '#7fd6a4', '#ffe9b0', '#8fb8ff']) + '" opacity="' + (0.05 + rnd() * 0.12).toFixed(2) + '"/>';
    }
    s += '<rect x="' + (cx - 52) + '" y="980" width="104" height="120" fill="#3a2416"/>';
    for (let k = tiers.length - 1; k >= 0; k--) {
      s += '<path d="' + tierPath(tiers[k]) + '" fill="url(#tfir)"/>' + decorate(tiers[k], k);
    }
    s += '<circle cx="' + cx + '" cy="125" r="190" fill="url(#tlight)" opacity=".9"/>';
    s += '<polygon points="' + star(cx, 120, 62, 27) + '" fill="#ffe27a"/>';
    for (let i = 0; i < 12; i++) {
      s += '<circle cx="' + f(rnd() * 1920) + '" cy="' + f(rnd() * 1080) + '" r="' + f(40 + rnd() * 70) + '" fill="' +
           pick(['#ffd27a', '#ff8a5c', '#ffe9b0']) + '" opacity="' + (0.06 + rnd() * 0.08).toFixed(2) + '"/>';
    }
    return s + '</svg>';
  }

  const BG = Object.assign({ bild: '', unschaerfe: 4.5, abdunkeln: 0.62 }, T.hintergrund && typeof T.hintergrund === 'object' ? T.hintergrund : {});
  const bgHtml = T.hintergrund === false
    ? '<div class="bg plain" aria-hidden="true"></div>'
    : '<div class="bg" aria-hidden="true" style="--blur:' + (Number(BG.unschaerfe) || 0) + 'px;--shade:' + (Number(BG.abdunkeln) || 0) + '">' +
        treeSvg() +
        (BG.bild ? '<img class="bg-img bg-img-default" src="' + esc(encodeURI(BG.bild)) + '" alt="" onerror="this.remove()">' : '') +
        '<img class="bg-img bg-img-portrait" src="assets/background-hoch.jpg" alt="" onerror="this.remove()">' +
        '<div class="bg-shade"></div></div>';

  /* ---------- Seitengerüst ---------- */
  document.body.innerHTML =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      // Personensymbole für die Avatare: Mann, Frau (mit langem Haar), neutral
      '<symbol id="ic-m" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M10 64c0-15 10-24 22-24s22 9 22 24z"/></symbol>' +
      '<symbol id="ic-w" viewBox="0 0 64 64"><path d="M18 30c0-14 6-20 14-20s14 6 14 20c0 7 2 11 5 14H13c3-3 5-7 5-14z" opacity=".55"/>' +
        '<circle cx="32" cy="25" r="10"/><path d="M13 64c0-14 8-22 19-22s19 8 19 22z"/></symbol>' +
      '<symbol id="ic-d" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M12 64c0-14 9-23 20-23s20 9 20 23z"/></symbol>' +
      // Pickleball-Spielfeld von oben: 44 x 20 ft, Netz in der Mitte, Kitchen 7 ft links und rechts
      '<symbol id="court" viewBox="0 0 440 200">' +
        '<rect x="150" y="0" width="140" height="200" fill="var(--kitchen)" fill-opacity=".55"/>' +
        '<g fill="none" stroke="currentColor" stroke-width="2.6">' +
          '<rect x="1.3" y="1.3" width="437.4" height="197.4"/>' +
          '<line x1="150" y1="0" x2="150" y2="200"/><line x1="290" y1="0" x2="290" y2="200"/>' +
          '<line x1="1" y1="100" x2="150" y2="100"/><line x1="290" y1="100" x2="439" y2="100"/>' +
          '<line x1="220" y1="-6" x2="220" y2="206" stroke-width="4" stroke-dasharray="7 5"/>' +
        '</g></symbol>' +
      '<symbol id="ball" viewBox="0 0 200 200">' +
        '<circle cx="100" cy="100" r="96" fill="#dfeb3a" stroke="#b7c52a" stroke-width="4"/>' +
        '<g fill="#8f9d18" fill-opacity=".55">' +
          '<circle cx="100" cy="38" r="8"/><circle cx="58" cy="60" r="8"/><circle cx="142" cy="60" r="8"/>' +
          '<circle cx="34" cy="104" r="8"/><circle cx="100" cy="98" r="8"/><circle cx="166" cy="104" r="8"/>' +
          '<circle cx="62" cy="144" r="8"/><circle cx="138" cy="144" r="8"/><circle cx="100" cy="168" r="8"/>' +
        '</g></symbol>' +
    '</defs></svg>' +
    '<div class="stage" id="stage">' + bgHtml +
      '<div class="bar" id="bar"></div><div id="deck"></div><div class="cd" id="cd"></div>' +
      '<div class="flash" id="flash"></div><div class="pausebadge" id="pausebadge" hidden></div>' +
    '</div>' +
    '<div class="ctl" id="ctl"><span class="hint" id="hint"></span>' +
      '<button id="chk" hidden></button><button id="lang"></button><button id="play"></button>' +
      '<button id="prev">←</button><button id="next">→</button><button id="reload">↻</button><button id="full">⛶</button></div>' +
    '<div class="dbg" id="dbg" hidden></div>';

  /* ---------- Folien aufbauen ---------- */
  const slides = [];   // { cls, kind, inner, foot, sec }
  const tName = tr(T.name), tTitel = tr(T.titel);

  // Titel
  slides.push({
    cls: 's-title', kind: 'titel', foot: false,
    inner:
      logoDisc('ball') +
      '<div class="t-wrap">' +
        '<div class="eyebrow">' + esc([tName, viewLabel].filter(Boolean).join(' · ')) + '</div>' +
        '<h1 class="t-title" style="font-size:' + fitTitle(tTitel, 310) + 'px">' + esc(tTitel) + '</h1>' +
        (tr(cfg('untertitel')) ? '<p class="t-sub">' + esc(tr(cfg('untertitel'))) + '</p>' : '') +
      '</div>' + orgBlock()
  });

  // Vorstellung von meinspiel.php mit QR-Code
  const meSlide = meinspielSlide();
  if (meSlide) slides.push(meSlide);

  // Spielmodus
  (function () {
    if (T.spielmodusFolie === false) return;
    const groupsOnly = GRUPPEN.filter(g => (g.typ || 'gruppe') === 'gruppe');
    const koTypes = [...new Set(GRUPPEN.filter(g => g.typ && g.typ !== 'gruppe').map(g => TYP[g.typ]))];
    const ids = new Set();
    GRUPPEN.forEach(g => {
      (g.spieler || []).forEach(id => ids.add(id));
      (g.paare || []).forEach(pid => PAIRS[pid] && PAIRS[pid].spieler.forEach(id => ids.add(id)));
    });
    GAMES.forEach(x => x.a.concat(x.b).forEach(id => ids.add(id)));
    // Kacheln: Gruppen, je Zählweise eine Kachel mit der Punktzahl, Weiterkommende, K.-o.-Runden
    const koRounds = GRUPPEN.filter(g => g.typ && g.typ !== 'gruppe');
    const weiter = groupsOnly.reduce((n, g) => n + (g.weiter !== undefined && g.weiter !== '' && Number.isFinite(Number(g.weiter)) ? Number(g.weiter) : 2), 0);
    const systems = new Map();   // Zählweise -> Gruppen und Runden, die sie nutzen
    GRUPPEN.forEach(g => { const z = zwOf(g); if (z) systems.set(z, (systems.get(z) || []).concat(g)); });
    const infos = [];
    if (groupsOnly.length) infos.push({ zahl: groupsOnly.length, titel: L.autoGroups, text: L.roundRobin });
    systems.forEach((list, z) => infos.push({
      zahl: z.punkte, titel: L.points,
      text: zwName(z) + (z.vorsprung ? ', ' + L.lead(Number(z.vorsprung)) : '') +
        (systems.size > 1 ? ': ' + list.map(g => (g.typ || 'gruppe') === 'gruppe' ? gname(g) : TYP[g.typ]).join(', ') : '')
    }));
    if (groupsOnly.length && weiter) infos.push({ zahl: weiter, titel: L.advanceTile, text: L.advanceText });
    if (koRounds.length) infos.push({ zahl: koRounds.length, titel: L.autoKo, text: koTypes.join(', ') });
    if (!infos.length) return;
    slides.push({
      cls: 's-info', kind: 'spielmodus',
      inner:
        '<div class="h-wrap"><div class="eyebrow">' + esc([L.fmt, viewLabel].filter(Boolean).join(' · ')) +
        '</div><h2 class="h2">' + esc(L.mode) + '</h2></div>' +
        '<div class="facts" style="--n:' + infos.length + '">' +
          infos.map(f =>
            '<div class="fact"><div class="num">' + esc(tr(f.zahl)) + '</div><div class="lbl">' + esc(tr(f.titel)) +
            '</div><p class="det">' + esc(tr(f.text)) + '</p></div>').join('') +
        '</div>'
    });
  })();

  // Tabellenfolie einer Gruppe
  function tableSlide(g) {
    const inTables = T.klassenInTabellen === true;
    const rows = standings(g);
    const n = Math.max(rows.length, 1);
    const pairMode = isPairGroup(g);
    const rh = Math.min(pairMode ? 160 : 140, Math.floor(780 / n));
    const av = Math.min(68, rh - 24);
    const nfs = Math.min(56, Math.round(rh * 0.46));
    const weiter = g.weiter === undefined ? 2 : g.weiter;
    const label = String(gname(g));
    const len = label.length;
    const size = ({ 1: 400, 2: 260, 3: 190, 4: 150, 5: 125 })[len] || 110;

    // Rang erst nach dem ersten beendeten Spiel (oder wenn er in rangliste fest eingetragen ist)
    const ranked = r => r.gp > 0 || r.manualRank != null;
    const noKo = weiter === 0;
    const body = rows.map((r, i) => {
      const medal = noKo && ranked(r) && r.rank >= 1 && r.rank <= 3;
      const qualify = noKo ? medal : i < weiter && ranked(r);
      return '<tr class="r' + r.rank + (qualify ? ' q' : '') + '" style="--i:' + i + '">' +
        '<td><div class="namecell"><span class="rk">' + (ranked(r) ? r.rank : '') + '</span>' +
        (r.ids.length > 1 ? pairNames(r.ids, rh, inTables) : (r.ids[0] ? avatar(r.ids[0]) + who(r.ids[0], inTables && rh >= 100) : '')) +
        '</div></td>' +
        '<td class="c-gp"><span class="sd">' + r.gp + '</span></td>' +
        '<td class="c-stand"><span class="sd">' + r.w + ' – ' + r.l + '</span></td>' +
        '<td class="c-pts"><span class="pt">' + r.pts + '</span></td>' +
      '</tr>';
    }).join('');

    const desc = tr(g.beschreibung);
    return {
      cls: 's-group', kind: 'tabelle', sec: g.sekunden,
      dateStamp: SUMMARY ? summaryDateStamp(g) : '',
      inner:
        '<div class="g-left">' +
          '<div class="eyebrow">' + esc(L.group) + '</div>' +
          '<div class="g-letter' + (len === 1 ? ' one' : '') + '" style="font-size:' + size + 'px">' + esc(label) + '</div>' +
          (desc ? '<p class="g-desc">' + esc(desc) + '</p>' : '') +
          (zwOf(g) ? '<p class="g-score">' + esc(zwName(zwOf(g))) + '</p>' : '') +
          '<p class="g-legend"><b>' + esc(L.played) + '</b> ' + esc(L.playedDesc) +
            '<br><b>' + esc(L.record) + '</b> ' + esc(L.recordDesc) +
            '<br><b>' + esc(L.points) + '</b> ' + esc(L.pointsDesc) +
            '<br>' + esc(L.tiebreak) + '</p>' +
          (noKo
            ? '<p class="g-key"><span class="chip c1"></span><span class="chip c2"></span><span class="chip c3"></span>' + esc(L.topThree) + '</p>'
            : weiter > 0 ? '<p class="g-key"><span class="chip c1"></span><span class="chip c2"></span>' + esc(L.advance(weiter)) + '</p>' : '') +
        '</div>' +
        '<div class="g-right"><div class="panel" style="--rh:' + rh + 'px;--av:' + av + 'px;--nfs:' + nfs + 'px;--tgs:' + Math.min(26, Math.round(rh * 0.2)) + 'px">' +
          '<table class="board' + (pairMode ? ' pairs' : '') + '">' +
            '<thead><tr><th>' + esc(pairMode ? L.team : L.name) + '</th><th class="c-gp">' + esc(L.played) + '</th><th class="c-stand">' + esc(L.record) + '</th><th class="c-pts">' + esc(L.points) + '</th></tr></thead>' +
            '<tbody>' + body + '</tbody>' +
          '</table>' +
        '</div></div>'
    };
  }

  // Spielkarte (Einzel oder Doppel)
  function card(x, h, i, ko) {
    const dbl = x.a.length > 1 || x.b.length > 1;
    const ok = played(x);
    const pa = ok ? x.punkte[0] : null, pb = ok ? x.punkte[1] : null;
    const wa = ok && pa > pb, wb = ok && pb > pa;
    let av, inline = false;
    if (dbl) {
      if (h >= 140) av = Math.min(isPortraitLayout() ? 74 : 60, Math.floor((h - 34) / 2));
      else { inline = true; av = Math.min(44, h - 26); }
    } else {
      av = Math.min(88, Math.max(40, h - 36));
    }
    const fs = inline ? Math.min(48, Math.round(h * 0.42)) : Math.min(60, Math.round(av * 0.72));
    const sc = Math.min(96, Math.round(h * 0.5));
    const cn = courtLabel(x.court);
    const team = (ids, side, win, loss) =>
      '<div class="team ' + side + (win ? ' win' : '') + (win && SUMMARY ? ' summary-winner' : '') + (loss ? ' loss' : '') + (inline ? ' inline' : '') + '">' +
        (ids.length === 2 && inline
          // Doppel in einer Zeile: Name, beide Symbole in der Mitte, Name
          ? '<div class="pl duo">' + who(ids[0], false, ko) + '<span class="avs">' + avatar(ids[0]) + avatar(ids[1]) + '</span>' + who(ids[1], false, ko) + '</div>'
          : ids.length
          ? ids.map(id => '<div class="pl">' + avatar(id) + who(id, !inline, ko) + '</div>').join('')
          : '<div class="pl"><span class="nm tbd">' + esc(L.tbd) + '</span></div>') +
      '</div>';
    const tm = ok ? '' : startTime(x);
    const score = ok
      ? '<span class="' + (wa ? 'w' : 'l') + '">' + pa + '</span><i>:</i><span class="' + (wb ? 'w' : 'l') + '">' + pb + '</span>'
      : tm ? '<span class="tm">' + esc(tm) + '</span>'
      : '<span class="vs">' + esc(L.open) + '</span>';
    return '<div class="mc" style="--h:' + h + 'px;--av:' + av + 'px;--fs:' + fs + 'px;--sc:' + sc + 'px;--tgs:' + Math.max(16, Math.round(fs * 0.5)) + 'px;--i:' + i + '">' +
      team(x.a, 'a', wa, wb) + '<div class="score' + (ok ? '' : ' open') + '">' + (cn ? '<em class="ct">' + esc(cn) + '</em>' : '') + score + '</div>' + team(x.b, 'b', wb, wa) + '</div>';
  }

  // Maße der Spielliste: Im Handy-Hochformat bleiben Namen und Punkte lesbar,
  // statt die gesamte 16:9-Bühne stark zu verkleinern.
  const isPortraitLayout = () => innerWidth <= 900 && innerHeight > innerWidth;
  const matchListLayout = () => isPortraitLayout()
    ? { viewH: 1320, gap: 26, rollH: 260 }
    : { viewH: 680, gap: 18, rollH: 100 };

  // Doppel im Querformat: doppelt hohe Karten, beide Namen untereinander statt in einer Zeile
  const PAIR_ROW_H = 200;
  const isPairList = list => list.some(x => x.a.length > 1 || x.b.length > 1);
  const tallPairs = list => !isPortraitLayout() && isPairList(list);
  function needsRoll(list, extra = 0) {
    const n = list.length + extra;
    if (!tallPairs(list)) return n > 6;
    const { viewH, gap } = matchListLayout();
    return n * PAIR_ROW_H + (n - 1) * gap > viewH;
  }
  // Zeilen für die Folienzeit: eine doppelt hohe Karte zählt wie zwei
  const rollRows = list => tallPairs(list) ? list.length * 2 : list.length;

  // Spielkarten untereinander; mit roll laufen lange Listen langsam durch
  function cardGrid(list, roll, openText, ko = false, championPair = false) {
    const n = list.length + (openText === undefined ? 0 : 1), layout = matchListLayout(), gap = layout.gap;
    if (tallPairs(list)) layout.rollH = PAIR_ROW_H;
    const maxHeight = isPortraitLayout() ? (n === 1 ? 420 : 320) : (championPair ? 220 : n === 1 ? 300 : 240);
    const pairMode = list.some(x => x.a.length > 1 || x.b.length > 1);
    const portraitMin = pairMode ? 280 : 210;
    const available = Math.floor((layout.viewH - (n - 1) * gap) / Math.max(n, 1));
    const h = roll ? layout.rollH : isPortraitLayout()
      ? Math.min(maxHeight, Math.max(portraitMin, available))
      : Math.min(maxHeight, available);
    const cards = list.map((x, i) => card(x, h, i, ko)).join('') +
      (openText === undefined ? '' : '<div class="open-games" style="--h:' + h + 'px">' + esc(openText) + '</div>');
    if (!roll) return '<div class="mc-grid">' + cards + '</div>';
    // Die Liste läuft so weit, bis auch die letzte Karte oben aus dem Bild verschwunden ist
    const dist = n * h + (n - 1) * gap;
    return '<div class="mc-grid mc-view"><div class="mc-roll" data-step="' + (h + gap) + '" style="--dist:' + dist + 'px">' + cards + '</div></div>';
  }

  // Folie "Nächste Spiele": offene Spiele einer Gruppe mit Startzeit, nach Zeit und Court geordnet
  function scheduleSlide(g, list) {
    const roll = needsRoll(list);
    return {
      cls: 's-games s-plan', kind: 'spielplan', sec: g.sekunden, rows: roll ? rollRows(list) : 0,
      inner:
        '<div class="h-wrap">' +
          '<div class="eyebrow">' + esc(L.group + ' ' + gname(g)) + '</div>' +
          '<h2 class="h2">' + esc(L.upcoming) + '</h2>' +
          '<p class="h-sub">' + esc(L.upcomingSub) + '</p>' +
        '</div>' + cardGrid(list, roll)
    };
  }
  const upcomingOf = list => list
    .map((x, k) => [x, k])
    .filter(([x]) => !played(x) && startTime(x))
    .sort((p, q) => startTime(p[0]).localeCompare(startTime(q[0])) ||
      String(courtLabel(p[0].court)).localeCompare(String(courtLabel(q[0].court)), undefined, { numeric: true }) || p[1] - q[1])
    .map(p => p[0]);

  const champion = ids => '<div class="champ"><div class="eyebrow">' +
    esc(ids.length > 1 ? L.championTeam : L.champion) + '</div><div class="big' + (ids.length > 1 ? ' pair' : '') + '">' +
    ids.map(id => esc(player(id).name)).join('<br>&amp;<br>') + '</div></div>';
  const summaryPodium = rows => '<div class="champ"><div class="eyebrow">' + esc(L.podiumWinners) +
    '</div><div class="podium-list">' + rows.map((r, i) =>
      '<div class="podium-entry medal-' + (i + 1) + '"><span>' + esc([L.gold, L.silver, L.bronze][i]) +
      '</span><strong>' + r.ids.map(id => esc(player(id).name)).join(' &amp; ') + '</strong></div>').join('') +
    '</div></div>';
  const summaryWinner = (ids, eyebrow) => '<div class="champ"><div class="eyebrow">' + esc(eyebrow) +
    '</div><div class="big' + (ids.length > 1 ? ' pair' : '') + '">' +
    ids.map(id => esc(player(id).name)).join('<br>&amp;<br>') + '</div></div>';

  // Ergebnisfolie (Gruppe oder K.-o.-Runde)
  function gamesSlide(g, list, page, pages, openText) {
    const typ = g.typ || 'gruppe';
    const ko = typ !== 'gruppe';
    const n = list.length;
    // Lange Gruppenlisten einschließlich des Balkens laufen langsam durch.
    const roll = !ko && needsRoll(list, 1);

    let sub = [tr(g.beschreibung), zwName(zwOf(g))].filter(Boolean).join(' · ');
    if (pages > 1) sub += (sub ? ' · ' : '') + L.page(page + 1, pages);

    let champ = '', championPair = false;
    if (typ === 'finale' && n === 1 && played(list[0]) && list[0].punkte[0] !== list[0].punkte[1]) {
      const x = list[0];
      const win = x.punkte[0] > x.punkte[1] ? x.a : x.b;
      championPair = win.length > 1;
      champ = champion(win);
    }

    return {
      cls: 's-games' + (ko ? ' s-ko' : ''), kind: ko ? 'ko' : 'ergebnisse', sec: g.sekunden, rows: roll ? rollRows(list) : 0,
      dateStamp: SUMMARY ? summaryDateStamp(g) : '',
      inner:
        '<div class="h-wrap">' +
          '<div class="eyebrow">' + esc(ko ? L.ko : L.group + ' ' + gname(g)) + '</div>' +
          '<h2 class="h2">' + esc(ko ? (tr(g.titel) || TYP[typ]) : L.results) + '</h2>' +
          // Gruppen: Anzahl der Teams bzw. Spieler links von der Beschreibung
          (ko ? (sub ? '<p class="h-sub">' + esc(sub) + '</p>' : '')
              : '<p class="h-sub"><span class="cnt">' + esc(L.count(standings(g).length, isPairGroup(g))) + '</span>' + esc(sub) + '</p>') +
        '</div>' + (champ
          ? '<div class="final-showcase' + (championPair ? ' pair-champion' : '') + '">' + champ + cardGrid(list, roll, undefined, ko, championPair) + '</div>'
          : cardGrid(list, roll, openText, ko))
    };
  }

  // Gruppenspiele, die noch nicht in spiele.js stehen, erscheinen als offene Begegnung ("vs"),
  // damit auch noch nicht eingeplante Begegnungen als offen gezählt werden.
  function withOpenGames(g, list) {
    const pairMode = isPairGroup(g);
    const members = pairMode ? (g.paare || []) : (g.spieler || []);
    if (members.length < 2) return list;
    const done = new Set(list.map(x => (pairMode ? [x.pa, x.pb] : [x.a[0], x.b[0]]).sort().join('|')));
    const open = [];
    for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) {
      if (done.has([members[i], members[j]].sort().join('|'))) continue;
      const side = m => pairMode ? (PAIRS[m] ? PAIRS[m].spieler.slice() : []) : [m];
      open.push({ gruppe: g.id, modus: pairMode ? 'doppel' : 'einzel', a: side(members[i]), b: side(members[j]),
                  pa: pairMode ? members[i] : null, pb: pairMode ? members[j] : null, punkte: null });
    }
    // Reihenfolge: Name der linken Seite, gespielte vor offenen Spielen, dann Name der rechten Seite
    const coll = new Intl.Collator(lang === 'de' ? 'de' : 'vi', { sensitivity: 'base', numeric: true });
    const nm = ids => ids.map(id => player(id).name).join(' & ');
    const isOpen = x => (played(x) ? 0 : 1);
    return list.concat(open).map((x, k) => [x, k]).sort((p, q) =>
      coll.compare(nm(p[0].a), nm(q[0].a)) || isOpen(p[0]) - isOpen(q[0]) || coll.compare(nm(p[0].b), nm(q[0].b)) || p[1] - q[1]
    ).map(p => p[0]);
  }

  // Ergebnisfolie einer Gruppe: jedes Team (Paar oder Spieler) erscheint nacheinander links
  // mit allen seinen Spielen. Jedes Spiel steht dadurch zweimal da, einmal aus Sicht jeder Seite.
  // Teams nach Tabellenplatz und Spielenamen sortieren.
  function perTeam(g, list) {
    const pairMode = isPairGroup(g);
    const coll = new Intl.Collator(lang === 'de' ? 'de' : 'vi', { sensitivity: 'base', numeric: true });
    const nm = ids => ids.map(id => player(id).name).join(' & ');
    const keyA = x => pairMode ? x.pa : x.a[0], keyB = x => pairMode ? x.pb : x.b[0];
    const swap = x => Object.assign({}, x, { a: x.b, b: x.a, pa: x.pb, pb: x.pa, punkte: Array.isArray(x.punkte) ? [x.punkte[1], x.punkte[0]] : x.punkte });
    const teams = new Map();   // Schlüssel -> Spieler-IDs (für den Namen)
    list.forEach(x => { teams.set(keyA(x), x.a); teams.set(keyB(x), x.b); });
    const rank = new Map(standings(g).map((r, i) => [r.key, i]));
    const order = [...teams.entries()].sort((p, q) =>
      (rank.get(p[0]) ?? 1e9) - (rank.get(q[0]) ?? 1e9) || coll.compare(nm(p[1]), nm(q[1])));
    const out = [];
    order.forEach(([key]) => {
      const own = list.filter(x => keyA(x) === key || keyB(x) === key).map(x => keyA(x) === key ? x : swap(x));
      own.sort((p, q) => (played(p) ? 0 : 1) - (played(q) ? 0 : 1) || coll.compare(nm(p.b), nm(q.b)));
      out.push(...own);
    });
    return out;
  }

  function isCompleteGroup(g, visible) {
    const pairMode = isPairGroup(g);
    const members = pairMode ? g.paare : g.spieler;
    if (!Array.isArray(members) || members.length < 2 || new Set(members).size !== members.length) return false;
    const all = ALL_GAMES.filter(x => x.gruppe === g.id);
    if (!all.length || all.length !== visible.length) return false;
    if (withOpenGames(g, all).some(x => {
      const a = pairMode ? x.pa : x.a[0], b = pairMode ? x.pb : x.b[0];
      return !members.includes(a) || !members.includes(b) || a === b ||
        ![x.a, x.b].every(ids => ids.length === (pairMode ? 2 : 1) && ids.every(id => P[id] && P[id].name)) ||
        !played(x) || x.punktefix !== true || x.punkte[0] === x.punkte[1];
    })) return false;
    return true;
  }

  function groupChampion(g, visible) {
    if (g.weiter !== 0 || (Array.isArray(g.weiterNach) && g.weiterNach.length) || !isCompleteGroup(g, visible)) return null;
    const winner = standings(g)[0];
    return winner && winner.rank === 1 ? winner.ids : null;
  }

  GRUPPEN.forEach(g => {
    const typ = g.typ || 'gruppe';
    let list = gamesOf(g.id);
    if (SUMMARY && typ === 'gruppe') {
      const all = ALL_GAMES.filter(x => x.gruppe === g.id);
      if (!isCompleteGroup(g, all) || (dateFilter !== null && !all.every(x => list.includes(x)))) return;
      list = all;
    }
    if (SUMMARY && typ !== 'gruppe' && typ !== 'halbfinale' && typ !== 'platz3' && typ !== 'finale') return;
    if (dateFilter !== null && !list.length) return;
    if (typ === 'gruppe') {
      const upcoming = upcomingOf(list);
      const winner = groupChampion(g, list);
      if (dateFilter === null) list = withOpenGames(g, list);
      slides.push(tableSlide(g));
      if (T.spielplanFolien !== false && upcoming.length) slides.push(scheduleSlide(g, upcoming));
      if (T.ergebnisFolien !== false && !SUMMARY) {
        const fixed = x => played(x) && x.punktefix === true;
        const openCount = list.filter(x => !fixed(x)).length;
        slides.push(gamesSlide(g, perTeam(g, list.filter(fixed)), 0, 1, L.openGames(openCount, list.length)));
        if (winner) slides.push({
          cls: 's-games s-group-champion', kind: 'gruppensieger',
          dateStamp: SUMMARY ? summaryDateStamp(g) : '',
          inner: '<div class="h-wrap"><div class="eyebrow">' + esc(L.group + ' ' + gname(g)) +
            '</div><h2 class="h2">' + esc(tr(g.beschreibung) || L.results) + '</h2></div>' + champion(winner)
        });
      } else if (SUMMARY && winner) {
        slides.push({
          cls: 's-games s-group-champion', kind: 'gruppensieger',
          dateStamp: summaryDateStamp(g),
          inner: '<div class="h-wrap"><div class="eyebrow">' + esc(L.group + ' ' + gname(g)) +
            '</div><h2 class="h2">' + esc(tr(g.beschreibung) || L.results) + '</h2></div>' + champion(winner)
        });
      }
    } else {
      // K.-o.-Folien erst zeigen, wenn wenigstens eine Angabe zum Spiel vorhanden ist.
      list = list.filter(x =>
        x.a.length || x.b.length || x.court !== undefined && x.court !== null && x.court !== '' ||
        startTime(x) || played(x));
      if (!list.length) return;
      const parts = chunk(list, 6);
      parts.forEach((part, i) => slides.push(gamesSlide(g, part, i, parts.length)));
    }
  });

  const dayGames = dateFilter === null ? ALL_GAMES : ALL_GAMES.filter(x => x.spielDatum === dateFilter);
  const hasOpenGames = dayGames.some(x => !played(x));

  // Abschluss
  if (SUMMARY || cfg('abschluss') !== false) {
    const a = cfg('abschluss') || {};
    const endTitle = tr(a.titel) || L.endTitle;
    const text = hasOpenGames && a.textOffen !== undefined ? a.textOffen : a.text;
    const endText = text === undefined && !a.titel ? L.endText : tr(text);
    // Mit Facebook-Seite (turnier.js): QR-Code mit Regenbogenrahmen statt des Logos
    const fb = facebookBlock();
    slides.push({
      cls: 's-end' + (fb ? ' with-qr' : ''), kind: 'abschluss', foot: false,
      inner:
        (fb || logoDisc('ball')) +
        '<div class="t-wrap">' +
          '<div class="eyebrow">' + esc(tTitel) + '</div>' +
          '<h2 class="t-title" style="font-size:' + Math.round(fitTitle(endTitle, 270) * (fb ? 0.78 : 1)) + 'px">' + esc(endTitle) + '</h2>' +
          (endText ? '<p class="t-sub">' + esc(endText) + '</p>' : '') +
        '</div>' + orgBlock(!!fb)
    });
  }

  if (SUMMARY) {
    const summaryKinds = new Set(['titel', 'tabelle', 'gruppensieger', 'ko', 'abschluss']);
    for (let i = slides.length - 1; i >= 0; i--) {
      if (!summaryKinds.has(slides[i].kind)) slides.splice(i, 1);
    }
  }

  // Uhrzeit in der Fußzeile (HH:mm), statt Foliennummer
  const clockText = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const titleDate = dateFilter
    ? (lang === 'de' ? dateFilter.split('-').reverse().join('.') :
      dateFilter.slice(8) + '/' + dateFilter.slice(5, 7) + '/' + dateFilter.slice(0, 4))
    : '';
  const showClock = SUMMARY ? false : (dateFilter === null || !dayGames.length || hasOpenGames);
  const dateStamp = '<span class="pg title-clock" data-date="' + esc(titleDate) + '">' + esc(titleDate) + '</span>';
  const titleFoot = '<footer class="foot"><span class="pg' + (showClock ? ' clock' : '') + ' title-clock" data-date="' + esc(titleDate) +
    '">' + esc([titleDate, showClock ? clockText() : ''].filter(Boolean).join(' ')) + '</span></footer>';
  const footText = [org, tTitel].filter(Boolean).join(' · ');
  const tickerGames = ALL_GAMES.filter(x =>
    !played(x) && startTime(x) && x.court !== undefined && x.court !== null && x.court !== '' &&
    (x.modus === 'einzel' || x.modus === 'doppel') &&
    [x.a, x.b].every(ids => ids.length === (x.modus === 'einzel' ? 1 : 2) &&
      ids.every(id => P[id] && P[id].name)) &&
    (dateFilter === null || x.spielDatum === dateFilter))
    .map((x, i) => ({ game: x, order: i }))
    .sort((a, b) => {
      const date = x => typeof x.spielDatum === 'string' && validDate(x.spielDatum) ? x.spielDatum : '9999-99-99';
      return date(a.game).localeCompare(date(b.game)) ||
        startTime(a.game).localeCompare(startTime(b.game)) || a.order - b.order;
    });
  const nextByCourt = new Map();
  tickerGames.forEach(({ game }) => {
    if (!nextByCourt.has(game.court)) nextByCourt.set(game.court, game);
  });
  const tickerItems = [...nextByCourt.values()]
    .sort((a, b) => courtLabel(a.court).localeCompare(courtLabel(b.court), lang === 'de' ? 'de' : 'vi', { numeric: true }))
    .map(x => {
      const team = ids => ids.map(id => player(id).name).join(' & ');
      const group = G[x.gruppe] ? (tr(G[x.gruppe].beschreibung) || gname(G[x.gruppe])) : x.gruppe;
      return {
        heading: courtLabel(x.court) + ': ' + startTime(x),
        match: (group ? group + ' · ' : '') + team(x.a) + ' ' + L.versus + ' ' + team(x.b)
      };
    });
  const tickerLength = tickerItems.map(x => x.heading + ' ' + x.match).join('   •   ').length;
  const ticker = !SUMMARY && showClock && tickerItems.length
    ? '<span class="ticker"><span class="ticker-text" style="--ticker-duration:' + Math.max(20, Math.ceil(tickerLength * 0.2)) + 's">' +
      tickerItems.map(x => '<strong class="ticker-heading">' + esc(x.heading) + '</strong> ' + esc(x.match)).join('   •   ') + '</span></span>'
    : '';
  const foot = k =>
    '<footer class="foot"><span class="ft">' + logoDisc('mini') + '<span>' + esc(footText) + '</span></span>' +
    (SUMMARY
      ? (slides[k].dateStamp || '')
      : ticker + (showClock ? '<span class="pg clock">' + clockText() + '</span>' : dateStamp)) + '</footer>';

  document.title = [tTitel, viewLabel || org].filter(Boolean).join(' · ') || L.defaultTitle;
  document.getElementById('deck').innerHTML = slides.map((s, k) =>
    '<section class="slide ' + s.cls + '"><svg class="court-bg"><use href="#court"/></svg>' +
    s.inner + (s.foot === false ? (k === 0 || !showClock ? titleFoot : '') : foot(k)) + '</section>').join('');

  document.querySelectorAll('.board .name-scroll').forEach(wrap => {
    const name = wrap.firstElementChild;
    const distance = Math.max(0, name.scrollWidth - wrap.clientWidth);
    if (distance > 1) {
      const seconds = Math.max(6, distance / 22 + 2);
      name.animate([
        { transform: 'translateX(0)', offset: 0 },
        { transform: 'translateX(0)', offset: 1 / seconds },
        { transform: 'translateX(' + (-distance) + 'px)', offset: 1 - 1 / seconds },
        { transform: 'translateX(' + (-distance) + 'px)', offset: 1 }
      ], { duration: seconds * 1000, easing: 'ease-in-out', iterations: Infinity });
    }
  });

  /* ---------- Bedienelemente beschriften ---------- */
  const $ = id => document.getElementById(id);
  $('hint').textContent = L.hint;
  $('prev').setAttribute('aria-label', L.prev);
  $('next').setAttribute('aria-label', L.next);
  $('full').setAttribute('aria-label', L.full);
  $('full').title = L.full;
  $('reload').setAttribute('aria-label', L.reload);
  $('reload').title = L.reload;
  $('lang').textContent = lang === 'de' ? 'VN' : 'DE';
  $('lang').setAttribute('aria-label', L.switchLang);
  $('lang').title = L.switchLang;
  $('pausebadge').textContent = '⏸ ' + L.paused;

  /* ---------- Datenhinweise ---------- */
  const dbg = $('dbg');
  const chk = $('chk');
  if (warn.length) {
    console.warn('Datenhinweise:\n- ' + warn.join('\n- '));
    dbg.innerHTML = '<h3>Datenhinweise</h3><ul>' + warn.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul>';
    chk.hidden = false;
    chk.textContent = '⚠ ' + warn.length;
    chk.setAttribute('aria-label', L.warnBtn);
  }
  const toggleDbg = () => { if (warn.length) dbg.hidden = !dbg.hidden; };
  chk.onclick = toggleDbg;

  /* ---------- Navigation und Autoplay ---------- */
  const stage = $('stage');
  const nodes = [...document.querySelectorAll('.slide')];
  const bar = $('bar');
  const cd = $('cd');
  const playBtn = $('play');
  const flashEl = $('flash');
  const badge = $('pausebadge');

  const AP = Object.assign({ aktiv: false, sekunden: 15, schleife: true, dauer: {} }, T.autoplay || {});
  if (qs.has('autoplay')) AP.aktiv = !['0', 'false', 'off', 'aus'].includes(String(qs.get('autoplay')).toLowerCase());

  let playing = !!AP.aktiv;
  let manualPause = false;       // true, wenn die Person selbst angehalten hat (zeigt das Pause-Abzeichen)
  let timer = null;
  let cur = 0;
  let transitionTimer = null;

  // Sekunden, die die Laufliste pro Zeile braucht (sekundenProSpiel in turnier.js)
  const rowSec = () => (Number(AP.sekundenProSpiel) > 0 ? Number(AP.sekundenProSpiel) : 3);

  const secFor = k => {
    const s = slides[k] || {};
    // Laufliste: die Folie dauert genau so lange, bis die letzte Karte oben verschwunden ist
    if (s.rollEnd) return s.rollEnd;
    const d = AP.dauer || {};
    let v = s.sec !== undefined ? s.sec : (d[s.kind] !== undefined ? d[s.kind] : AP.sekunden);
    const seconds = Number(v) > 0 ? Number(v) : 15;
    return s.kind === 'gruppensieger' ? Math.max(8, seconds) : seconds;
  };

  function renderPlayState() {
    playBtn.textContent = playing ? '⏸' : '▶';
    playBtn.setAttribute('aria-label', playing ? L.pause : L.play);
    playBtn.title = playing ? L.pause : L.play;
    badge.hidden = !(manualPause && !playing);
    stage.classList.toggle('is-paused', !playing);
  }

  // Millisekunden, bis alle endlichen Animationen einer Folie (Zeilen, Karten, Laufliste) fertig
  // und danach weitere 500 ms vergangen sind; 0, wenn das schon vorbei ist.
  // Endlos laufende Effekte (z. B. der Regenbogenrahmen) zählen nicht.
  const AFTER_ANIM = 500;
  function animRest(slide) {
    if (!slide || !slide.getAnimations) return 0;
    // Laufliste: Wechsel sofort, wenn die letzte Karte oben verschwunden ist, ohne Wartezeit
    const after = slide.querySelector('.mc-roll') ? 0 : AFTER_ANIM;
    const now = document.timeline.currentTime;
    let rest = 0;
    slide.getAnimations({ subtree: true }).forEach(a => {
      const end = a.effect && a.effect.getComputedTiming().endTime;
      if (!Number.isFinite(end)) return;
      const rate = Math.abs(a.playbackRate) || 1;
      const left = a.startTime !== null && now !== null
        ? a.startTime + end / rate - now          // laufend oder fertig: Ende auf der Zeitachse
        : (end - (a.currentTime || 0)) / rate;    // angehalten: Restdauer
      rest = Math.max(rest, left + after);
    });
    return Math.max(0, Math.ceil(rest));
  }

  function schedule(delay = 0) {
    clearTimeout(timer);
    cd.style.transition = 'none';
    cd.style.transform = 'scaleX(0)';
    cd.style.opacity = playing ? '1' : '0';
    if (!playing) return;
    const ms = secFor(cur) * 1000;
    void cd.offsetWidth;                       // Neustart der Animation erzwingen
    cd.style.transitionDelay = delay + 'ms';
    cd.style.transition = 'transform ' + ms + 'ms linear ' + delay + 'ms';
    cd.style.transform = 'scaleX(1)';
    timer = setTimeout(function advance() {
      // Erst wechseln, wenn alle Zeilen-Animationen der Folie fertig sind und danach 500 ms vergangen sind
      const rest = animRest(nodes[cur]);
      if (rest > 0) { timer = setTimeout(advance, rest); return; }
      if (cur >= nodes.length - 1) {
        if (AP.schleife !== false) reloadPage(0); else setPlaying(false);
      } else {
        go(cur + 1);
      }
    }, ms + delay);
  }

  // manual = true: Person hat angehalten oder fortgesetzt (Klick, Taste P, Knopf)
  function setPlaying(v, manual) {
    playing = !!v;
    if (manual) manualPause = !playing;
    else if (playing) manualPause = false;
    renderPlayState();
    schedule();
  }

  // Kurzes Symbol in der Mitte zeigt, was der Klick bewirkt hat
  function flash() {
    flashEl.textContent = playing ? '▶' : '⏸';
    flashEl.classList.remove('go');
    void flashEl.offsetWidth;
    flashEl.classList.add('go');
  }
  const togglePlay = () => { setPlaying(!playing, true); flash(); };

  function go(n, immediate = false) {
    const target = Math.max(0, Math.min(nodes.length - 1, n));
    if (transitionTimer) return;
    const outgoing = nodes[cur];
    const hasTransition = !immediate && outgoing && target !== cur;

    clearTimeout(timer);
    if (hasTransition) {
      outgoing.classList.add('is-leaving');
      cd.style.transition = 'none';
      cd.style.transform = 'scaleX(0)';
      cd.style.opacity = '0';
      transitionTimer = setTimeout(() => {
        outgoing.classList.remove('is-leaving');
        transitionTimer = null;
        activate(target);
      }, 900);
      return;
    }
    activate(target);
  }

  function activate(target) {
    cur = target;
    nodes.forEach((s, k) => {
      s.classList.toggle('is-active', k === cur);
      s.classList.toggle('is-past', k < cur);
    });
    $('bar').style.width = ((cur + 1) / Math.max(nodes.length, 1) * 100) + '%';
    try { history.replaceState(null, '', '#' + (cur + 1)); } catch (e) {}
    schedule();
  }
  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);

  let fittedPortrait = null;
  function fit() {
    const portrait = isPortraitLayout();
    stage.classList.toggle('is-portrait', portrait);
    document.body.classList.toggle('touch-portrait', portrait);
    // Bildschirm immer ganz füllen, ohne Ränder und ohne Verzerrung:
    // Die Bühne (mindestens 1920x1080, hochkant 1080x1920) wird in einer Richtung verlängert, bis sie
    // das Seitenverhältnis des Bildschirms hat (z. B. 4:3 -> 1920x1440). So bleibt der ganze Inhalt sichtbar
    // und der Hintergrund füllt alles. Nur extreme Formate (breiter als 21:9 bzw. 9:21, schmaler als 4:3 bzw. 3:4)
    // werden auf diese Grenzen gesetzt; der Rest ragt über den Rand und wird mittig abgeschnitten.
    const baseW = portrait ? 1080 : 1920, baseH = portrait ? 1920 : 1080;
    const [minA, maxA] = portrait ? [9 / 21, 3 / 4] : [4 / 3, 21 / 9];
    const a = Math.min(maxA, Math.max(minA, innerWidth / innerHeight));
    let width = baseW, height = baseH;
    if (a > baseW / baseH) width = Math.round(baseH * a); else height = Math.round(baseW / a);
    const s = Math.max(innerWidth / width, innerHeight / height);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
    stage.style.width = width + 'px';
    stage.style.height = height + 'px';

    // Drehungen laden dieselbe Folie im passenden Kartenlayout neu.
    if (fittedPortrait !== null && fittedPortrait !== portrait) {
      const u = new URL(location.href);
      u.searchParams.set('autoplay', playing ? '1' : '0');
      u.hash = String(cur + 1);
      location.replace(u.href);
      return;
    }
    fittedPortrait = portrait;
  }
  function reportFullscreenError(error) {
    $('full').title = L.fullError;
    console.warn(L.fullError, error);
  }
  function enterFullscreen(reportError = true) {
    if (document.fullscreenElement) return Promise.resolve(true);
    const request = document.documentElement.requestFullscreen;
    if (typeof request !== 'function') {
      if (reportError) reportFullscreenError(new Error('Fullscreen API wird nicht unterstützt.'));
      return Promise.resolve(false);
    }
    try {
      return Promise.resolve(request.call(document.documentElement)).then(
        () => { $('full').title = L.full; return true; },
        error => { if (reportError) reportFullscreenError(error); return false; }
      );
    } catch (error) {
      if (reportError) reportFullscreenError(error);
      return Promise.resolve(false);
    }
  }
  let fullscreenPending = fullscreenRequested;
  function toggleFull() {
    fullscreenPending = false;
    if (document.fullscreenElement) {
      if (typeof document.exitFullscreen !== 'function') {
        reportFullscreenError(new Error('Fullscreen API wird nicht unterstützt.'));
        return;
      }
      Promise.resolve(document.exitFullscreen()).catch(reportFullscreenError);
    } else {
      enterFullscreen();
    }
  }
  function switchLang() {
    const u = new URL(location.href);
    u.searchParams.set('lang', lang === 'de' ? 'vn' : 'de');
    u.searchParams.set('autoplay', playing ? '1' : '0');
    location.href = u.href;
  }
  // Neu laden und Folie, Sprache sowie Autoplay erhalten
  function reloadPage(slide = cur) {
    const u = new URL(location.href);
    u.searchParams.set('autoplay', playing ? '1' : '0');
    u.hash = String(slide + 1);
    history.replaceState(null, '', u.href);
    location.reload();
  }

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fit, 100);
  });
  addEventListener('keydown', e => {
    if (fullscreenPending && !['f', 'F'].includes(e.key)) {
      fullscreenPending = false;
      enterFullscreen();
    }
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
      case 'Home': go(0); break;
      case 'End': go(nodes.length - 1); break;
      case 'f': case 'F': toggleFull(); break;
      case 'r': case 'R': if (!e.ctrlKey && !e.metaKey) reloadPage(); break;
      case 'p': case 'P': togglePlay(); break;
      case 'd': case 'D': toggleDbg(); break;
    }
  });

  let x0 = null;
  let ignoreStageClick = false;
  addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) {
      ignoreStageClick = true;
      (dx < 0 ? next : prev)();
      setTimeout(() => { ignoreStageClick = false; }, 400);
    }
    x0 = null;
  }, { passive: true });

  // Klick auf die Folie = Pause oder Fortsetzen (die Bedienknöpfe liegen außerhalb der Bühne)
  stage.addEventListener('click', e => { if (!ignoreStageClick && !e.target.closest('a')) togglePlay(); });

  $('next').onclick = next;
  $('prev').onclick = prev;
  $('full').onclick = toggleFull;
  $('reload').onclick = reloadPage;
  $('lang').onclick = switchLang;
  playBtn.onclick = () => { setPlaying(!playing, true); flash(); };

  if (fullscreenRequested) {
    // Browsers may require a user gesture, so retry on the first interaction if needed.
    document.addEventListener('pointerdown', e => {
      if (!fullscreenPending || (e.target && e.target.closest && e.target.closest('#full'))) return;
      fullscreenPending = false;
      enterFullscreen();
    }, { once: true });
    enterFullscreen(false).then(entered => { if (entered) fullscreenPending = false; });
  }

  const ctl = $('ctl');
  let idle;
  // Bedienknöpfe nach Mausbewegung oder Antippen zeigen, nach kurzer Zeit wieder ausblenden
  // (auf dem Handy etwas länger, damit man sie nach dem Antippen noch erreicht)
  const touchUI = matchMedia('(hover:none),(pointer:coarse)').matches;
  function wake() {
    ctl.classList.add('show');
    clearTimeout(idle);
    idle = setTimeout(() => ctl.classList.remove('show'), touchUI ? 4000 : 2600);
  }
  addEventListener('mousemove', wake);
  addEventListener('touchstart', wake, { passive: true });

  // Laufliste: Dauer setzen und jede Karte erst dann umklappen lassen, wenn sie unten ins Bild rollt.
  // Zeitplan der Folie: erst klappen die sichtbaren Karten auf (rollDelay), dann läuft die Liste linear,
  // bis auch die letzte Karte oben aus dem Bild verschwunden ist. Danach folgt sofort die nächste Folie.
  // Geschwindigkeit: eine Zeile pro sekundenProSpiel (doppelt hohe Doppel-Karten zählen wie zwei Zeilen);
  // mit "sekunden" an der Gruppe wird stattdessen die ganze Folie auf diese Dauer gesetzt.
  const VIEW_H = matchListLayout().viewH;
  const CARD_GAP = matchListLayout().gap;
  nodes.forEach((n, k) => n.querySelectorAll('.mc-roll').forEach(r => {
    const dist = parseFloat(r.style.getPropertyValue('--dist')) || 0;
    const step = Number(r.dataset.step) || 0;
    const cards = [...r.querySelectorAll('.mc')];
    const cardH = Math.max(0, step - CARD_GAP);
    const visibleCards = step > 0
      ? Math.max(1, Math.min(cards.length, Math.floor((VIEW_H - cardH) / step) + 1))
      : cards.length;
    const cardEntranceEnd = visibleCards
      ? 0.3 + (visibleCards - 1) * 0.14 + 0.7
      : 0;
    const rollDelay = slides[k].kind === 'ergebnisse'
      ? Math.max(1.5, cardEntranceEnd + 0.5)
      : 0;
    const perCard = cards.length && slides[k].rows ? slides[k].rows / cards.length : 1;
    const own = Number(slides[k].sec) > 0 ? Number(slides[k].sec) : 0;
    const rollDur = Math.max(0.1, own
      ? own - rollDelay
      : (step > 0 ? dist / step : cards.length) * perCard * rowSec());
    slides[k].rollEnd = rollDelay + rollDur;
    r.style.setProperty('--roll-delay', rollDelay + 's');
    r.style.setProperty('--dur', rollDur + 's');
    if (dist <= 0 || step <= 0) return;
    r.querySelectorAll('.mc').forEach((c, i) => {
      const bottom = i * step + cardH;
      if (bottom <= VIEW_H) return;                    // schon zu Beginn ganz sichtbar: normale Staffelung
      // Erst umklappen, wenn die Karte ganz im Bild ist, sonst passiert es unsichtbar unter dem Rand
      const p = Math.min(1, (bottom - VIEW_H) / dist);
      c.classList.add('late');
      c.style.setProperty('--fd', (rollDelay + rollDur * p).toFixed(2) + 's');
    });
  }));
  renderPlayState();
  fit();
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0, true);

  // Uhr in den Fußzeilen jede Sekunde nachführen (geändert wird nur beim Minutenwechsel)
  setInterval(() => {
    const t = clockText();
    document.querySelectorAll('.foot .clock').forEach(el => {
      const text = [el.dataset.date, t].filter(Boolean).join(' ');
      if (el.textContent !== text) el.textContent = text;
    });
  }, 1000);

  /* ---------- Neu laden, wenn Daten gespeichert wurden ----------
     Fragt stand.php regelmäßig ab (nur wenn die Seite über einen PHP-Server läuft).
     Ändert sich der Stand, lädt die Seite neu und bleibt auf derselben Folie,
     Autoplay und Sprache bleiben erhalten. */
  const NL = T.neuLaden === false ? null : Object.assign({ sekunden: 5 }, typeof T.neuLaden === 'object' ? T.neuLaden : {});
  if (NL && /^https?:$/.test(location.protocol)) {
    let stand = null, aus = false;
    const frage = () => {
      const url = new URL(turnierUrl('stand.php'));
      url.searchParams.set('_', Date.now());
      return fetch(url.href, { cache: 'no-store' })
        .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(j => {
          if (!j || !j.stand) throw new Error('kein Stand');
          if (stand === null) { stand = j.stand; return; }
          if (j.stand === stand) return;
          const u = new URL(location.href);
          u.searchParams.set('autoplay', playing ? '1' : '0');
          u.hash = String(cur + 1);
          if (u.href === location.href) location.reload(); else location.replace(u.href);
        })
        .catch(() => { if (stand === null) aus = true; });   // kein PHP (z. B. als Datei geöffnet): Abfrage beenden
    };
    frage();
    const timer = setInterval(() => { if (aus) clearInterval(timer); else frage(); }, Math.max(2, Number(NL.sekunden) || 5) * 1000);
  }
})();
