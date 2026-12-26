/* Persönliche Übersicht aus denselben Datendateien wie die Präsentation. */
(function () {
  const messages = {
    de: {
      title: 'Mein Spiel', subtitle: 'Pickleball-Turnier', player: 'Bitte Deinen Namen eingeben', help: 'Anleitung',
      welcomeTitle: 'Zum ersten Mal hier?', welcomeText: 'Gib Deinen Namen ein und wähle ihn aus der Liste. Brauchst Du Hilfe? Öffne die Anleitung.',
      welcomeStart: 'Namen eingeben', welcomeHelp: 'Hilfe',
      rank: n => 'Platz ' + n + ' in der Gruppe',
      placeholder: 'Name eingeben oder auswählen', hint: 'Name eingeben oder eine Person aus der Liste auswählen.',
      matches: n => n ? n + (n === 1 ? ' Person' : ' Personen') + ' zur Auswahl.' : 'Keine Person gefunden.',
      missing: files => 'Turnierdaten konnten nicht geladen werden: ' + files + '.',
      empty: 'Wähle eine Person aus, um ihre Paarungen, Gruppen und Spiele zu sehen.',
      pairs: 'Meine Paare', noPairs: 'Keine Paarzuweisung vorhanden.', noPartner: 'Partner nicht zugeordnet',
      group: 'Gruppe', noPairGroup: 'Noch keiner Gruppe zugeordnet', groups: 'Meine Gruppen',
      noGroups: 'Keine Gruppenzugehörigkeit vorhanden.', singles: 'Einzel', doubles: 'Doppel', doublesWith: 'Doppel mit',
      games: 'Meine Spiele', noGames: 'Keine Spiele zugeordnet.',
      noDate: 'Ohne Spieldatum',
      invalid: 'Ergebnis ungültig', versus: 'gegen',
      unknown: 'Unbekannt', unknownGroup: 'Unbekannte Gruppe', pending: 'Steht noch nicht fest', court: 'Court',
      upcoming: 'Upcoming', noUpcoming: 'Keine anstehenden Spiele.', noTime: 'Zeit offen',
      noCourt: 'Court offen', unscheduled: 'Offen', reload: 'Aktualisieren',
      rankingTitle: 'Spielregeln',
      adminNote: 'Paare, Gruppen und Spiele werden von der Turnierleitung festgelegt und können hier nicht selbst geändert werden.',
      adminNoteEdit: (nameBis, datenBis) => ' Name und Neuanmeldung sind bis ' + nameBis + ' möglich; Selbstbeschreibung, Altersklasse und Skill bis ' + datenBis + '.',
      rankingRule: [names => names ? 'Gespielt wird nach Zählweise: ' + names + '.' : 'Gespielt wird mit Side-Out-Zählweise bis 11 Punkte.', 'Sieg: 2 Punkte, Niederlage: 0 Punkte.',
        'Bei Gleichstand entscheiden nacheinander: mehr Siege, bessere Punktedifferenz (alle Spiele), mehr erzielte Punkte und der direkte Vergleich.',
        'Bleibt es danach gleich, entscheidet das Los.',
        names => 'Bei Wettbewerben ohne K.-o.-Runde entscheidet die Abschlusstabelle über die Platzierung: ' + names + '.'],
      fbTitle: 'Besuche uns auf Facebook',
      fbText: org => (org ? org + ': ' : '') + 'Neuigkeiten, Fotos und Termine. Schau vorbei!',
      edit: 'Meine Angaben ändern', editBtn: 'Angaben ändern', editName: 'Name', editDesc: 'Selbstbeschreibung',
      editAk: 'Altersklasse (Selbsteinschätzung)', editSk: 'Skill (Selbsteinschätzung)', cancel: 'Abbrechen', save: 'Speichern', del: 'Entwurf löschen',
      chars: (n, m) => n + ' / ' + m + ' Zeichen',
      editNote: bis => 'Deine Änderung wird zuerst geprüft und erst danach übernommen. Ändern ist bis ' + bis + ' möglich.',
      draftFrom: z => 'Gespeicherter Entwurf vom ' + z + '.',
      draftWaiting: z => 'Änderung vom ' + z + ' wartet auf Freigabe',
      unchanged: 'Keine Abweichung von den gespeicherten Angaben, deshalb kein Entwurf.',
      loading: 'Lade …', confirmDelete: 'Entwurf wirklich löschen?',
      notFound: q => '„' + q + '“ ist noch nicht angemeldet. ', newLink: 'Als neue Person anlegen',
      newTitle: 'Neue Person anmelden', gender: 'Geschlecht', woman: 'Frau', man: 'Mann',
      newNote: bis => 'Bitte den Namen so eintragen, wie er in der Liste erscheinen soll. Die Anmeldung wird zuerst geprüft. Möglich bis ' + bis + '.',
      nameLocked: 'Du bist schon Paaren, Gruppen oder Spielen zugeordnet. Der Name kann deshalb nur in der Schreibweise geändert werden (z. B. Akzente oder Groß-/Kleinschreibung).',
      newSaved: name => 'Anmeldung für „' + name + '“ gespeichert. Sie erscheint nach der Prüfung in der Liste.',
      pendingTag: 'neu angemeldet', draftTag: 'Änderung wartet', newWaiting: z => 'Anmeldung vom ' + z + ' wartet auf Freigabe',
      newEmpty: 'Nach der Freigabe erscheinen hier Paare, Gruppen und Spiele.', delNew: 'Anmeldung löschen',
      confirmDeleteNew: 'Anmeldung wirklich löschen?', newEditTitle: 'Anmeldung ändern',
      newEditNote: bis => 'Auch der Name kann noch geändert werden. Die Anmeldung wird zuerst geprüft. Möglich bis ' + bis + '.',
      errors: { NAME_FEHLT: 'Bitte einen Namen eingeben.', NAME_ZU_LANG: 'Der Name ist zu lang.',
        TEXT_ZU_LANG: 'Die Selbstbeschreibung ist zu lang.', FRIST_VORBEI: 'Änderungen sind nicht mehr möglich.',
        ALTERSKLASSE_UNGUELTIG: 'Diese Altersklasse gibt es nicht.', SKILL_UNGUELTIG: 'Diesen Skill gibt es nicht.',
        GESCHLECHT_FEHLT: 'Bitte Frau oder Mann wählen.', NAME_GESPERRT: 'Dieser Name würde die Kennung ändern. Bitte nur die Schreibweise anpassen.', SPIELER_EXISTIERT: 'Diese Person gibt es schon.',
        SCHON_ANGEMELDET: 'Diese Person wurde schon angemeldet und wartet auf Freigabe.', ZU_VIELE: 'Zurzeit sind keine weiteren Anmeldungen möglich.',
        PUNKTE_UNGUELTIG: 'Bitte nur ganze Zahlen von 0 bis 99 eingeben.', PUNKTE_FEHLEN: 'Bitte die Punkte beider Seiten eintragen.',
        UNENTSCHIEDEN: 'Ein Unentschieden ist nicht möglich.', ZU_WENIG: z => 'Eine Seite muss mindestens ' + z + ' Punkte haben.',
        SPIEL_UNBEKANNT: 'Dieses Spiel gibt es nicht (mehr).', ZEIT_FEHLT: 'Für dieses Spiel steht noch keine Startzeit fest.',
        ZU_FRUEH: t => 'Punkte lassen sich erst ab ' + t + ' Uhr eintragen.',
        SPIEL_UNVOLLSTAENDIG: 'Für dieses Spiel stehen Teams oder Court noch nicht fest.', PUNKTE_FIX: 'Die Punkte dieses Spiels stehen fest und können nicht mehr geändert werden.',
        other: 'Das hat nicht geklappt. Bitte später noch einmal versuchen.' },
      scoreLater: t => 'Punkte eintragen ab ' + t + ' Uhr',
      scoreBtn: 'Punkte eintragen', scoreTitle: 'Punkte eintragen', scoreDel: 'Entwurf löschen',
      scoreNote: z => 'Ganze Zahlen, eine Seite mindestens ' + z + ' Punkte, kein Unentschieden. Das Ergebnis wird zuerst geprüft und erst danach übernommen.',
      scoreDraftFrom: z => 'Gespeicherter Entwurf vom ' + z + '.',
      scoreWaiting: p => 'Ergebnis ' + p + ' wartet auf Freigabe',
      scoreUnchanged: 'Das gleiche Ergebnis ist schon eingetragen, deshalb kein Entwurf.',
      date: d => d.split('-').reverse().join('.')
    },
    vn: {
      title: 'Trận đấu của tôi', subtitle: 'Giải Pickleball', player: 'Điền họ tên của bạn', help: 'Hướng dẫn',
      welcomeTitle: 'Lần đầu bạn đến đây?', welcomeText: 'Hãy nhập họ tên và chọn tên của bạn trong danh sách. Nếu bạn cần trợ giúp, hãy mở hướng dẫn [?] để mình giới thiệu.',
      welcomeStart: 'Nhập họ tên', welcomeHelp: 'Trợ giúp',
      rank: n => 'Hạng ' + n + ' trong bảng',
      placeholder: 'Nhập tên hoặc chọn người chơi', hint: 'Nhập tên hoặc chọn người chơi từ danh sách.',
      matches: n => n ? 'Có ' + n + ' người chơi để chọn.' : 'Không tìm thấy người chơi.',
      missing: files => 'Không tải được dữ liệu giải đấu: ' + files + '.',
      empty: 'Chọn người chơi để xem cặp đôi, bảng đấu và các trận đấu.',
      pairs: 'Cặp đôi của tôi', noPairs: 'Chưa có cặp đôi.', noPartner: 'Chưa có bạn đánh đôi',
      group: 'Bảng', noPairGroup: 'Chưa được xếp vào bảng', groups: 'Bảng đấu của tôi',
      noGroups: 'Chưa được xếp vào bảng.', singles: 'Đơn', doubles: 'Đôi', doublesWith: 'Đôi với',
      games: 'Trận đấu của tôi', noGames: 'Chưa có trận đấu.',
      noDate: 'Chưa có ngày thi đấu',
      invalid: 'Kết quả không hợp lệ', versus: 'gặp',
      unknown: 'Không xác định', unknownGroup: 'Bảng không xác định', pending: 'Chưa xác định', court: 'Sân',
      upcoming: 'Sắp diễn ra', noUpcoming: 'Không có trận sắp tới.', noTime: 'Chưa có giờ',
      noCourt: 'Chưa có sân', unscheduled: 'Chưa xếp lịch', reload: 'Làm mới',
      rankingTitle: 'Luật thi đấu',
      adminNote: 'Cặp đôi, bảng đấu và trận đấu do ban tổ chức sắp xếp, bạn không thể tự thay đổi ở đây.',
      adminNoteEdit: (nameBis, datenBis) => ' Tên và đăng ký mới đến hết ngày ' + nameBis + '; tự giới thiệu, nhóm tuổi và trình độ đến hết ngày ' + datenBis + '.',
      rankingRule: [names => 'Thi đấu theo thể thức: ' + names + '.', 'Thắng: 2 điểm, thua: 0 điểm.',
        'Nếu bằng điểm, lần lượt xét: số trận thắng, hiệu số điểm (tất cả các trận), tổng điểm ghi được và kết quả đối đầu.',
        'Nếu vẫn bằng nhau, bốc thăm để phân định.',
        names => 'Ở các bảng không có vòng loại trực tiếp, kết quả cuối cùng được quyết định bằng thứ hạng của thành viên trong bảng. Đó là: ' + names + '.'],
      fbTitle: 'Ghé thăm chúng tôi trên Facebook',
      fbText: org => (org ? org + ': ' : '') + 'tin tức, hình ảnh và lịch thi đấu. Hẹn gặp bạn!',
      edit: 'Sửa thông tin của tôi', editBtn: 'Sửa thông tin', editName: 'Tên', editDesc: 'Tự giới thiệu',
      editAk: 'Nhóm tuổi (tự đánh giá)', editSk: 'Trình độ (tự đánh giá)', cancel: 'Hủy', save: 'Lưu', del: 'Xóa bản nháp',
      chars: (n, m) => n + ' / ' + m + ' ký tự',
      editNote: bis => 'Thay đổi của bạn sẽ được kiểm tra trước rồi mới áp dụng. Có thể sửa đến hết ngày ' + bis + '.',
      draftFrom: z => 'Bản nháp đã lưu lúc ' + z + '.',
      draftWaiting: z => 'Thay đổi lúc ' + z + ' đang chờ duyệt',
      unchanged: 'Không có gì khác với thông tin hiện tại nên không lưu bản nháp.',
      loading: 'Đang tải …', confirmDelete: 'Xóa bản nháp này?',
      notFound: q => '„' + q + '“ chưa có trong danh sách. ', newLink: 'Đăng ký người mới',
      newTitle: 'Đăng ký người mới', gender: 'Giới tính', woman: 'Nữ', man: 'Nam',
      newNote: bis => 'Vui lòng nhập tên đúng như muốn hiển thị trong danh sách. Đăng ký sẽ được kiểm tra trước. Có thể đăng ký đến hết ngày ' + bis + '.',
      nameLocked: 'Bạn đã được xếp vào cặp đôi, bảng đấu hoặc trận đấu. Vì vậy chỉ có thể sửa cách viết tên (ví dụ dấu hoặc chữ hoa/thường).',
      newSaved: name => 'Đã lưu đăng ký cho „' + name + '“. Người này sẽ xuất hiện sau khi được duyệt.',
      pendingTag: 'mới đăng ký', draftTag: 'thay đổi chờ duyệt', newWaiting: z => 'Đăng ký lúc ' + z + ' đang chờ duyệt',
      newEmpty: 'Sau khi được duyệt, cặp đôi, bảng đấu và trận đấu sẽ hiện ở đây.', delNew: 'Xóa đăng ký',
      confirmDeleteNew: 'Xóa đăng ký này?', newEditTitle: 'Sửa đăng ký',
      newEditNote: bis => 'Vẫn có thể đổi tên. Đăng ký sẽ được kiểm tra trước. Có thể sửa đến hết ngày ' + bis + '.',
      errors: { NAME_FEHLT: 'Vui lòng nhập tên.', NAME_ZU_LANG: 'Tên quá dài.',
        TEXT_ZU_LANG: 'Phần tự giới thiệu quá dài.', FRIST_VORBEI: 'Đã hết hạn thay đổi.',
        ALTERSKLASSE_UNGUELTIG: 'Nhóm tuổi không hợp lệ.', SKILL_UNGUELTIG: 'Trình độ không hợp lệ.',
        GESCHLECHT_FEHLT: 'Vui lòng chọn nam hoặc nữ.', NAME_GESPERRT: 'Tên này sẽ làm đổi mã người chơi. Chỉ được sửa cách viết.', SPIELER_EXISTIERT: 'Người này đã có trong danh sách.',
        SCHON_ANGEMELDET: 'Người này đã được đăng ký và đang chờ duyệt.', ZU_VIELE: 'Hiện không thể đăng ký thêm.',
        PUNKTE_UNGUELTIG: 'Chỉ nhập số nguyên từ 0 đến 99.', PUNKTE_FEHLEN: 'Vui lòng nhập điểm của cả hai bên.',
        UNENTSCHIEDEN: 'Không thể có kết quả hòa.', ZU_WENIG: z => 'Một bên phải đạt ít nhất ' + z + ' điểm.',
        SPIEL_UNBEKANNT: 'Trận đấu này không (còn) tồn tại.', ZEIT_FEHLT: 'Trận này chưa có giờ bắt đầu.',
        ZU_FRUEH: t => 'Chỉ có thể nhập điểm từ ' + t + '.',
        SPIEL_UNVOLLSTAENDIG: 'Trận này chưa xác định đội hoặc sân.', PUNKTE_FIX: 'Điểm của trận này đã được chốt, không thể thay đổi.',
        other: 'Không thực hiện được. Vui lòng thử lại sau.' },
      scoreLater: t => 'Nhập điểm từ ' + t,
      scoreBtn: 'Nhập điểm', scoreTitle: 'Nhập điểm', scoreDel: 'Xóa bản nháp',
      scoreNote: z => 'Chỉ nhập số nguyên, một bên ít nhất ' + z + ' điểm, không hòa. Kết quả sẽ được kiểm tra trước rồi mới áp dụng.',
      scoreDraftFrom: z => 'Bản nháp đã lưu lúc ' + z + '.',
      scoreWaiting: p => 'Kết quả ' + p + ' đang chờ duyệt',
      scoreUnchanged: 'Kết quả này đã có nên không lưu bản nháp.',
      date: d => d.split('-').reverse().join('/')
    }
  };
  const language = document.getElementById('language');
  const reload = document.getElementById('reload');
  const playerInput = document.getElementById('player');
  const error = document.getElementById('error');
  let scoringSystems = [];
  let rankingOnlyGroups = [];
  const params = new URLSearchParams(location.search);
  // Sprache: ?lang=vn|de, sonst die zuletzt gewählte (localStorage), sonst sprache aus turnier.js (Standard vn).
  // Gespeichert wird unter demselben Schlüssel, den auch die Anleitung in docs/ liest.
  const LANG_KEY = 'meinspiel-sprache';
  const langOf = v => { v = String(v || '').toLowerCase(); return v === 'de' || v === 'vn' ? v : ''; };
  const storedLang = () => { try { return langOf(localStorage.getItem(LANG_KEY)); } catch (e) { return ''; } };
  const saveLang = v => { try { localStorage.setItem(LANG_KEY, v); } catch (e) {} };
  language.value = langOf(params.get('lang')) || storedLang() || langOf(window.TURNIER && window.TURNIER.sprache) || 'vn';
  saveLang(language.value);
  let L = messages[language.value];
  let updateContent = () => {};
  // Sprache und gewählte Person stehen in der Adresse, damit "Aktualisieren" sie behält
  const setParam = (key, value) => {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    history.replaceState(null, '', url);
  };
  reload.addEventListener('click', () => {
    reload.classList.add('spin');
    reload.disabled = true;
    location.reload();
  });
  // Facebook-Link aus turnier.js (optional, nur http/https)
  const T = window.TURNIER && typeof window.TURNIER === 'object' ? window.TURNIER : {};
  const localText = v => v && typeof v === 'object' ? (v[language.value] || v.de || v.vn || '') : (v || '');
  const fbUrl = typeof T.facebook === 'string' && /^https?:\/\//i.test(T.facebook.trim()) ? T.facebook.trim() : '';
  if (fbUrl) {
    document.getElementById('fb').href = fbUrl;
    document.getElementById('footer').hidden = false;
  }
  const required = [['SPIELER', 'spieler.js'], ['GRUPPEN', 'gruppen.js'], ['SPIELE', 'spiele.js']];
  const missing = required.filter(([key]) => !Array.isArray(window[key])).map(([, file]) => file);
  if (!missing.length && !Array.isArray(window.PAARE) &&
      (window.GRUPPEN.some(g => g && Array.isArray(g.paare) && g.paare.length) ||
       window.SPIELE.some(g => g && g.modus === 'doppel' && [g.a, g.b].some(v => typeof v === 'string' && v)))) {
    missing.push('paare.js');
  }
  function updateLanguage() {
    L = messages[language.value];
    document.documentElement.lang = language.value === 'vn' ? 'vi' : 'de';
    document.title = L.title;
    document.getElementById('title').textContent = L.title;
    document.getElementById('subtitle').textContent = L.subtitle;
    document.getElementById('player-label').textContent = L.player;
    document.getElementById('ranking-rule-title').textContent = L.rankingTitle;
    // Hinweis, dass Paare, Gruppen und Spiele die Turnierleitung festlegt (mit Frist für eigene Angaben)
    const nameBisTag = typeof T.aenderungenBis === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(T.aenderungenBis) ? T.aenderungenBis : '';
    const datenBisTag = typeof T.angabenBis === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(T.angabenBis) ? T.angabenBis : nameBisTag;
    const todayTag = (d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'))(new Date());
    document.getElementById('admin-note').textContent = L.adminNote + (datenBisTag && /^https?:$/.test(location.protocol) && todayTag <= datenBisTag
      ? L.adminNoteEdit(L.date(nameBisTag), L.date(datenBisTag)) : '');
    const namesFor = list => [...new Set(list.map(g => String(localText(g.beschreibung) || g.anzeige || g.id).trim()).filter(Boolean))];
    const formatList = names => names.length > 1
      ? names.slice(0, -1).join(', ') + (language.value === 'vn' ? ' và ' : ' und ') + names[names.length - 1]
      : names[0] || '';
    const scoringNames = [...new Set(scoringSystems.map(system => {
      const name = String(localText(system.name) || '').trim();
      const points = Number(system.punkte);
      if (!name) return '';
      return language.value === 'vn'
        ? name + (points > 0 ? ' ' + points + ' điểm' : '')
        : name + (points > 0 ? ' (' + points + ')' : '');
    }).filter(Boolean))];
    const sideOutList = formatList(scoringNames);
    const rankingOnlyList = formatList(namesFor(rankingOnlyGroups));
    document.getElementById('ranking-rule-list').replaceChildren(...L.rankingRule.map((t, i) => {
      const li = document.createElement('li');
      li.textContent = typeof t === 'function' ? t(i === 0 ? sideOutList : rankingOnlyList) : t;
      return li;
    }));
    document.getElementById('language-text').textContent = language.value.toUpperCase();
    // Anleitung in der gewählten Sprache
    const help = document.getElementById('help');
    const helpUrl = new URL(turnierUrl('docs/meinspiel.html'));
    helpUrl.searchParams.set('lang', language.value);
    help.href = helpUrl.href;
    help.title = L.help;
    help.setAttribute('aria-label', L.help);
    document.getElementById('welcome-title').textContent = L.welcomeTitle;
    const welcomeText = document.getElementById('welcome-text');
    const [beforeIcon, afterIcon] = L.welcomeText.split('[?]');
    if (afterIcon === undefined) welcomeText.textContent = beforeIcon;
    else welcomeText.replaceChildren(beforeIcon, help.querySelector('svg').cloneNode(true), afterIcon);
    document.getElementById('welcome-start').textContent = L.welcomeStart;
    const welcomeHelp = document.getElementById('welcome-help');
    welcomeHelp.replaceChildren(help.querySelector('svg').cloneNode(true), L.welcomeHelp);
    welcomeHelp.href = help.href;
    playerInput.placeholder = L.placeholder;
    reload.title = L.reload;
    reload.setAttribute('aria-label', L.reload);
    if (fbUrl) {
      document.getElementById('fb-title').textContent = L.fbTitle;
      document.getElementById('fb-text').textContent = L.fbText(localText(T.veranstalter));
    }
    if (missing.length) {
      error.textContent = L.missing(missing.join(', '));
      document.getElementById('search-hint').textContent = L.hint;
      document.getElementById('result').textContent = '';
    }
    updateContent();
  }
  language.addEventListener('change', () => {
    setParam('lang', language.value);
    saveLang(language.value);
    updateLanguage();
  });
  // Eigene Sprachliste: Einträge so breit wie der Knopf und 48 px hoch (gut zum Antippen)
  const langBtn = document.getElementById('lang-btn');
  const langList = document.getElementById('lang-list');
  const langItems = [...langList.querySelectorAll('[role=option]')];
  function openLang() {
    langItems.forEach(li => li.setAttribute('aria-selected', String(li.dataset.value === language.value)));
    langList.hidden = false;
    langBtn.setAttribute('aria-expanded', 'true');
    (langItems.find(li => li.dataset.value === language.value) || langItems[0]).focus();
  }
  function closeLang(focusBtn) {
    langList.hidden = true;
    langBtn.setAttribute('aria-expanded', 'false');
    if (focusBtn) langBtn.focus();
  }
  function pickLang(value) {
    closeLang(true);
    if (value === language.value) return;
    language.value = value;
    language.dispatchEvent(new Event('change'));
  }
  langBtn.addEventListener('click', () => (langList.hidden ? openLang() : closeLang(false)));
  langList.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) pickLang(li.dataset.value); });
  langList.addEventListener('keydown', e => {
    const i = langItems.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); langItems[(i + (e.key === 'ArrowDown' ? 1 : -1) + langItems.length) % langItems.length].focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) pickLang(langItems[i].dataset.value); }
    else if (e.key === 'Escape' || e.key === 'Tab') closeLang(e.key === 'Escape');
  });
  document.addEventListener('click', e => { if (!langList.hidden && !e.target.closest('.lang-wrap')) closeLang(false); });
  if (missing.length) {
    error.hidden = false;
    playerInput.disabled = true;
    updateLanguage();
    return;
  }

  const players = window.SPIELER.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string');
  const pairs = Array.isArray(window.PAARE) ? window.PAARE.filter(p => p && Array.isArray(p.spieler)) : [];
  const groups = window.GRUPPEN.filter(g => g && typeof g.id === 'string');
  const games = window.SPIELE.filter(g => g && typeof g === 'object');
  const courts = Array.isArray(window.COURTS) ? window.COURTS : [];
  const playerById = new Map(players.map(p => [p.id, p]));
  const pairById = new Map(pairs.map(p => [p.id, p]));
  const groupById = new Map(groups.map(g => [g.id, g]));
  const scheduledGroupIds = [...new Set(games.map(game => game.gruppe).filter(id => {
    const group = groupById.get(id);
    return !!group;
  }))];
  const scheduledGroups = scheduledGroupIds.map(id => groupById.get(id));
  const configuredScoringSystems = Array.isArray(T.zaehlweisen) ? T.zaehlweisen : [];
  const defaultScoringSystem = configuredScoringSystems.find(system => system && system.standard) || configuredScoringSystems[0] || null;
  const usedScoringSystemIds = [...new Set(scheduledGroups.map(group => {
    const system = configuredScoringSystems.find(item => item && item.id === group.zaehlweise) || defaultScoringSystem;
    return system && system.id;
  }).filter(Boolean))];
  scoringSystems = usedScoringSystemIds.map(id => configuredScoringSystems.find(system => system && system.id === id)).filter(Boolean);
  rankingOnlyGroups = scheduledGroups.filter(group => group.typ === 'gruppe' && group.weiter === 0);
  const courtById = new Map(courts.filter(c => c && c.id != null).map(c => [c.id, c]));
  const text = value => value && typeof value === 'object' ? (value[language.value] || value.de || value.vn || '') : (value || '');
  // Name einer Gruppe für diese Seite: die Beschreibung (z. B. "Đôi nam 60+"), genau wie eingetragen,
  // denn "anzeige" ist nur der kurze Schriftzug der Präsentation ("60+") und bei Einzel und Doppel oft gleich.
  const groupName = id => {
    const group = groupById.get(id);
    if (!group) return id || L.unknownGroup;
    return String(text(group.beschreibung) || '').trim() || text(group.anzeige) || group.id;
  };
  const playerName = id => playerById.has(id) ? playerById.get(id).name : L.unknown + ' (' + id + ')';
  // Beschreibung aus spieler.js als Tooltip, bei Paaren "Name: Beschreibung" je Zeile
  const descOf = ids => ids.map(id => {
    const d = String((playerById.get(id) || {}).beschreibung || '').trim();
    return d ? (ids.length > 1 ? playerName(id) + ': ' : '') + d : '';
  }).filter(Boolean).join('\n');
  const sideIds = (value, mode) => {
    if (Array.isArray(value)) return value;
    if (typeof value !== 'string' || !value) return [];
    if (mode === 'doppel') return pairById.has(value) ? pairById.get(value).spieler : [];
    return [value];
  };
  const sideName = (value, mode) => {
    const ids = sideIds(value, mode);
    if (ids.length) return ids.map(playerName).join(' & ');
    return value ? L.unknown + ' (' + value + ')' : L.pending;
  };
  const isGroup = group => !group.typ || group.typ === 'gruppe';

  /* Tabelle einer Gruppe wie in der Präsentation (praesentation.js, standings):
     Sieg 2 Punkte, dann direkter Vergleich, Punktdifferenz, erzielte Punkte, Name; rangliste in gruppen.js geht vor.
     Liefert Seitenschlüssel (Paar-ID im Doppel, Spieler-ID im Einzel) -> Rang, nur für Seiten mit beendetem Spiel. */
  const pairKeyOf = ids => (pairs.find(p => sameMembers(p.spieler, ids)) || {}).id || ids.slice().sort().join('+');
  const sideKey = (value, mode) => typeof value === 'string' ? value
    : Array.isArray(value) && value.length ? (mode === 'doppel' ? pairKeyOf(value) : value[0]) : '';
  const finished = game => Array.isArray(game.punkte) && game.punkte.length === 2 && game.punkte.every(Number.isFinite) &&
    (game.punkte[0] > 0 || game.punkte[1] > 0);
  const rankCache = new Map();
  function groupRanks(group) {
    if (rankCache.has(group.id)) return rankCache.get(group.id);
    const gg = games.filter(x => x.gruppe === group.id);
    const pairMode = Array.isArray(group.paare) || gg.some(x => x.modus === 'doppel');
    const m = new Map();
    const row = (key, ids) => {
      if (!m.has(key)) m.set(key, { key, ids, gp: 0, pts: 0, scored: 0, diff: 0, direct: 0 });
      return m.get(key);
    };
    if (pairMode) (group.paare || []).forEach(pid => row(pid, pairById.has(pid) ? pairById.get(pid).spieler : []));
    else (group.spieler || []).forEach(id => row(id, [id]));
    const keyA = x => pairMode ? sideKey(x.a, x.modus) : sideIds(x.a, x.modus)[0];
    const keyB = x => pairMode ? sideKey(x.b, x.modus) : sideIds(x.b, x.modus)[0];
    gg.forEach(x => {
      const sa = pairMode ? [row(keyA(x), sideIds(x.a, x.modus))] : sideIds(x.a, x.modus).map(id => row(id, [id]));
      const sb = pairMode ? [row(keyB(x), sideIds(x.b, x.modus))] : sideIds(x.b, x.modus).map(id => row(id, [id]));
      if (!finished(x)) return;
      const [pa, pb] = x.punkte;
      const apply = (r, own, opp) => { r.gp++; r.scored += own; r.diff += own - opp; if (own > opp) r.pts += 2; };
      sa.forEach(r => apply(r, pa, pb));
      sb.forEach(r => apply(r, pb, pa));
    });
    const rows = [...m.values()].filter(r => r.key);
    const over = Array.isArray(group.rangliste) ? Object.fromEntries(group.rangliste.map(v => [String(v.id), v]))
      : (group.rangliste && typeof group.rangliste === 'object' ? group.rangliste : {});
    rows.forEach(r => {
      const o = over[r.key] || {};
      if (Number.isFinite(Number(o.punkte)) && String(o.punkte) !== '') r.pts = Number(o.punkte);
      if (Number.isFinite(Number(o.rang)) && String(o.rang) !== '') r.manual = Number(o.rang);
    });
    rows.forEach(r => {
      const tied = new Set(rows.filter(x => x.pts === r.pts).map(x => x.key));
      gg.filter(finished).forEach(x => {
        if (keyA(x) === r.key && tied.has(keyB(x))) r.direct += x.punkte[0] > x.punkte[1] ? 2 : 0;
        else if (keyB(x) === r.key && tied.has(keyA(x))) r.direct += x.punkte[1] > x.punkte[0] ? 2 : 0;
      });
    });
    const nm = r => (r.ids[0] && playerById.has(r.ids[0]) ? playerById.get(r.ids[0]).name : String(r.key));
    rows.sort((p, q) => q.pts - p.pts || q.direct - p.direct || q.diff - p.diff || q.scored - p.scored || nm(p).localeCompare(nm(q), 'de'));
    rows.forEach((r, i) => { r.auto = i + 1; });
    rows.sort((p, q) => (p.manual ?? p.auto) - (q.manual ?? q.auto) || p.auto - q.auto);
    const ranks = new Map();
    rows.forEach((r, i) => { if (r.gp > 0 || r.manual != null) ranks.set(r.key, r.manual ?? (i + 1)); });
    rankCache.set(group.id, ranks);
    return ranks;
  }
  // Platz als Kästchen, Platz 1 gold und Platz 2 silber wie in der Präsentation
  const rankBadge = (rank, cls) => {
    const el = document.createElement('span');
    el.className = cls + (rank === 1 ? ' r1' : rank === 2 ? ' r2' : '');
    el.textContent = String(rank);
    el.title = L.rank(rank);
    return el;
  };
  // Rang einer Spielseite in ihrer Gruppe (nur Gruppenspiele, die beendet sind), sonst 0
  const sideRank = (game, side) => {
    const group = groupById.get(game.gruppe);
    if (!group || !isGroup(group) || !finished(game)) return 0;
    const pairMode = Array.isArray(group.paare) || game.modus === 'doppel';
    const key = pairMode ? sideKey(side, game.modus) : sideIds(side, game.modus)[0];
    return groupRanks(group).get(key) || 0;
  };
  const ownGames = id => games.filter(game =>
    sideIds(game.a, game.modus).includes(id) || sideIds(game.b, game.modus).includes(id));
  const sameMembers = (a, b) => a.length === b.length && a.every(member => b.includes(member));
  const groupMatches = (group, id, pair) => games.some(game =>
    game.gruppe === group.id && game.modus === (pair ? 'doppel' : 'einzel') &&
    [game.a, game.b].some(side => pair
      ? (pair.id && side === pair.id) || (Array.isArray(side) && sameMembers(pair.spieler, side))
      : sideIds(side, game.modus).includes(id)));

  const options = document.getElementById('player-options');
  const hint = document.getElementById('search-hint');
  const result = document.getElementById('result');
  let selectedId = '', matches = [], active = -1, blurTimer;
  const normalize = value => value.toLocaleLowerCase('de').replace(/đ/g, 'd').normalize('NFD').replace(/\p{M}/gu, '');
  // Personensuche in dieser Reihenfolge: 1. Änderungswunsch (data/spieler-change), 2. spieler.js,
  // 3. neue Anmeldungen (data/spieler-neu). Die offenen Daten lädt spieler-aenderung.php?liste=1.
  let drafts = {}, pending = [];
  const pendingById = id => pending.find(n => n.id === id);
  // Anzeige-Daten einer Person: Änderungswunsch vor spieler.js, sonst Anmeldung
  const personData = id => drafts[id] ? Object.assign({}, playerById.get(id), drafts[id], { id, draft: true })
    : playerById.has(id) ? playerById.get(id) : (pendingById(id) ? Object.assign({ neu: true }, pendingById(id)) : null);
  let sorted = [];
  function rebuildList() {
    sorted = players.map(p => personData(p.id)).concat(pending.map(n => Object.assign({ neu: true }, n)))
      .sort((a, b) => a.name.localeCompare(b.name, 'de') || a.id.localeCompare(b.id));
  }
  rebuildList();
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const appendText = (parent, tag, className, value) => parent.appendChild(element(tag, className, value));
  // Symbol für Frau, Mann oder divers (Formen aus den SVG-Symbolen in meinspiel.php)
  const GENDER = { w: 'Frau', m: 'Mann', d: 'divers' };
  function genderIcon(id) {
    const g = String((playerById.get(id) || {}).geschlecht || '').toLowerCase();
    const k = g === 'w' || g === 'm' ? g : 'd';
    const span = element('span', 'av av-' + k);
    span.title = GENDER[k];
    const image = k === 'w' ? 'assets/woman.png' : k === 'm' ? 'assets/man.png' : '';
    span.innerHTML = image
      ? '<img src="' + image + '" alt="" aria-hidden="true">'
      : '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#ic-d"/></svg>';
    return span;
  }
  // Partner fett mit Geschlechtssymbol links vom Namen
  function appendPartners(parent, ids) {
    if (!ids.length) { parent.append(L.noPartner); return; }
    ids.forEach((id, i) => {
      if (i) parent.append(' & ');
      parent.append(genderIcon(id));
      const nameEl = appendText(parent, 'strong', 'partner-name', playerName(id));
      if (descOf([id])) nameEl.title = descOf([id]);
    });
  }
  function section(title, empty) {
    appendText(result, 'h2', '', title);
    const list = element('div', 'cards');
    result.appendChild(list);
    return {
      list,
      finish() { if (!list.children.length) appendText(list, 'p', 'empty', empty); }
    };
  }
  function datedGameSection(title, empty, entries, upcoming, renderGame) {
    appendText(result, 'h2', '', title);
    const now = new Date();
    const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');
    const dates = new Map();
    entries.forEach(entry => {
      const date = typeof entry.game.spielDatum === 'string' ? entry.game.spielDatum : '';
      if (!dates.has(date)) dates.set(date, []);
      dates.get(date).push(entry);
    });
    if (!dates.size) {
      appendText(result, 'p', 'empty', empty);
      return;
    }
    [...dates.entries()].sort((a, b) =>
      (!a[0] ? 1 : 0) - (!b[0] ? 1 : 0) || a[0].localeCompare(b[0])
    ).forEach(([date, gamesOnDate]) => {
      const block = element('section', 'game-day' + (date === today ? ' today' : ' flat'));
      appendText(block, 'h3', 'game-date', date ? L.date(date) : L.noDate);
      const list = element('div', 'cards');
      gamesOnDate.forEach(entry => list.appendChild(renderGame(entry.game, upcoming)));
      block.appendChild(list);
      result.appendChild(block);
    });
  }
  function closeOptions() {
    options.hidden = true;
    playerInput.setAttribute('aria-expanded', 'false');
    playerInput.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function showOptions(query) {
    const needle = normalize(query.trim());
    matches = sorted.filter(p => normalize(p.name).includes(needle) || normalize(p.id).includes(needle) ||
      (p.draft && normalize((playerById.get(p.id) || {}).name || '').includes(needle)));
    active = -1;
    options.replaceChildren();
    matches.forEach((p, i) => {
      const option = element('li', '', p.name);
      option.id = 'player-option-' + i;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.index = i;
      appendText(option, 'small', '', p.id + (p.neu ? ' · ' + L.pendingTag : p.draft ? ' · ' + L.draftTag : ''));
      options.appendChild(option);
    });
    options.hidden = matches.length === 0;
    playerInput.setAttribute('aria-expanded', String(!options.hidden));
    playerInput.removeAttribute('aria-activedescendant');
    setHint();
  }
  function choose(index) {
    const player = matches[index];
    if (player) selectPerson(player.id);
  }
  function render() {
    result.replaceChildren();
    const person = personData(selectedId);
    if (person && person.neu) { renderPending(person); return; }
    const player = playerById.get(selectedId);
    if (!player) {
      appendText(result, 'p', 'empty', L.empty);
      return;
    }
    const who = result.appendChild(element('div', 'who'));
    appendText(who, 'h2', 'selected', person.name);
    if (canEdit()) {
      const btn = who.appendChild(element('button', 'edit-btn'));
      btn.type = 'button';
      btn.title = L.editBtn;
      btn.setAttribute('aria-label', L.editBtn);
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
      btn.addEventListener('click', () => openEdit(player.id));
    }
    if (person.beschreibung) appendText(result, 'p', 'desc', person.beschreibung);
    const note = appendText(result, 'p', 'draft-note');
    note.hidden = true;
    if (canEdit()) loadDraftNote(player.id, note);
    const myGames = ownGames(player.id);
    const myPairs = pairs.filter(pair => pair.spieler.includes(player.id));
    myGames.filter(game => game.modus === 'doppel').forEach(game => {
      [game.a, game.b].filter(side => Array.isArray(side) && side.includes(player.id)).forEach(side => {
        if (!myPairs.some(pair => sameMembers(pair.spieler, side))) myPairs.push({ spieler: side });
      });
    });

    const pairSection = section(L.pairs, L.noPairs);
    myPairs.forEach(pair => {
      const card = element('article', 'card');
      const partners = pair.spieler.filter(id => id !== player.id);
      appendPartners(card.appendChild(element('h3', 'person')), partners);
      const assigned = groups.filter(g => isGroup(g) &&
        ((pair.id && Array.isArray(g.paare) && g.paare.includes(pair.id)) || groupMatches(g, player.id, pair)));
      appendText(card, 'p', 'meta', assigned.length ? L.group + ': ' + assigned.map(g => groupName(g.id)).join(', ') : L.noPairGroup);
      pairSection.list.appendChild(card);
    });
    pairSection.finish();

    const groupSection = section(L.groups, L.noGroups);
    groups.filter(isGroup).forEach(group => {
      const single = (Array.isArray(group.spieler) && group.spieler.includes(player.id)) ||
        groupMatches(group, player.id, null);
      const groupPairs = myPairs.filter(pair =>
        (pair.id && Array.isArray(group.paare) && group.paare.includes(pair.id)) || groupMatches(group, player.id, pair));
      if (!single && !groupPairs.length) return;
      const card = element('article', 'card');
      // Kopf: Gruppenname, rechts groß der aktuelle Tabellenplatz (erst nach dem ersten beendeten Spiel)
      const head = card.appendChild(element('div', 'group-head'));
      appendText(head, 'h3', '', groupName(group.id));
      const ranks = groupRanks(group);
      const keys = (single ? [player.id] : []).concat(groupPairs.map(pair => pair.id || pairKeyOf(pair.spieler)));
      keys.map(k => ranks.get(k)).filter(Boolean).forEach(rank => head.appendChild(rankBadge(rank, 'rank big')));
      if (single) appendText(card, 'p', 'meta', L.singles);
      groupPairs.forEach(pair => {
        const line = card.appendChild(element('p', 'meta person', L.doublesWith + ' '));
        appendPartners(line, pair.spieler.filter(id => id !== player.id));
      });
      groupSection.list.appendChild(card);
    });
    groupSection.finish();

    const gameState = game => {
      const valid = Array.isArray(game.punkte) && game.punkte.length === 2 && game.punkte.every(Number.isFinite);
      return { valid, open: game.punkte == null || (valid && game.punkte[0] === 0 && game.punkte[1] === 0) };
    };
    const startTime = game => typeof game.zeit === 'string' && game.zeit !== '00:00' && /^([01]\d|2[0-3]):[0-5]\d$/.test(game.zeit) ? game.zeit : '';
    function gameCard(game, upcoming) {
      const { valid, open } = gameState(game);
      const time = startTime(game);
      const court = courtById.get(game.court);
      const hasCourt = game.court !== undefined && game.court !== null && game.court !== '';
      const courtName = hasCourt ? (court && text(court.name)) || L.court + ' ' + game.court : '';
      const ownA = sideIds(game.a, game.modus).includes(player.id);
      const card = element('article', 'card' + (upcoming ? ' upcoming' : ''));
      const head = element('div', 'match-head');
      // Gespielt: nur das Ergebnis (eigene Punkte zuerst). Offen: Uhrzeit mit Court daneben, fehlt beides "Offen"
      const when = element('div', 'when');
      if (!open && valid) {
        const points = ownA ? game.punkte : [game.punkte[1], game.punkte[0]];
        if (points[0] !== points[1]) card.classList.add(points[0] > points[1] ? 'won' : 'lost');
        appendText(when, 'span', 'score', points[0] + ' : ' + points[1]);
      } else if (!open) {
        appendText(when, 'span', 'time none', L.invalid);
      } else if (time || courtName) {
        appendText(when, 'span', 'time' + (time ? '' : ' none'), time || L.noTime);
        appendText(when, 'span', 'court' + (courtName ? '' : ' none'), courtName || L.noCourt);
      } else {
        appendText(when, 'span', 'time none', L.unscheduled);
      }
      head.appendChild(when);
      appendText(head, 'span', 'badge', groupName(game.gruppe));
      card.appendChild(head);
      appendText(card, 'p', 'meta', game.modus === 'doppel' ? L.doubles : L.singles);
      // Eigene Seite immer links, Gegner rechts
      const teams = element('div', 'teams');
      const [own, opp] = ownA ? [game.a, game.b] : [game.b, game.a];
      // Beendete Gruppenspiele: aktueller Tabellenplatz vor dem Namen
      const named = (cls, side) => {
        const el = appendText(teams, 'span', cls);
        const rank = upcoming ? 0 : sideRank(game, side);
        if (rank) el.appendChild(rankBadge(rank, 'rank'));
        el.appendChild(document.createTextNode(sideName(side, game.modus)));
        return el;
      };
      const ownEl = named('', own);
      appendText(teams, 'span', 'versus', L.versus);
      const oppEl = named('opp', opp);
      [[ownEl, own], [oppEl, opp]].forEach(([el, side]) => { const t = descOf(sideIds(side, game.modus)); if (t) el.title = t; });
      card.appendChild(teams);
      // Punkte eintragen (Entwurf über spiel-punkte.php), wenn das Spiel dafür bereit ist
      if (scoreState(game) === 'spaeter') {
        appendText(card.appendChild(element('div', 'score-foot')), 'span', 'later', L.scoreLater(scoreFrom(game)));
      } else if (scoreEditable(game)) {
        const foot = card.appendChild(element('div', 'score-foot'));
        const draft = scoreDrafts[scoreKey(game)];
        if (draft) {
          const p = ownA ? [draft.pa, draft.pb] : [draft.pb, draft.pa];
          appendText(foot, 'span', 'draft-note', L.scoreWaiting(p[0] + ' : ' + p[1]));
        }
        const btn = foot.appendChild(element('button', 'score-btn', L.scoreBtn));
        btn.type = 'button';
        btn.addEventListener('click', () => openScore(game));
      }
      return card;
    }

    const gameSort = (p, q) =>
      (!p.date ? 1 : 0) - (!q.date ? 1 : 0) || p.date.localeCompare(q.date) ||
      (p.time ? 0 : 1) - (q.time ? 0 : 1) || p.time.localeCompare(q.time) ||
      String(p.game.court ?? '').localeCompare(String(q.game.court ?? ''), undefined, { numeric: true }) || p.k - q.k;

    // Pro Datum nur die früheste noch offene Startzeit; abgeschlossene Spiele sind hier ausgeschlossen.
    const openGames = myGames.map((game, k) => ({
      game, k, date: typeof game.spielDatum === 'string' ? game.spielDatum : '', time: startTime(game)
    }))
      .filter(x => gameState(x.game).open)
      .sort(gameSort);
    const nextTimeByDate = new Map();
    openGames.forEach(x => {
      if (!nextTimeByDate.has(x.date)) nextTimeByDate.set(x.date, x.time);
    });
    const upcoming = openGames.filter(x => x.time === nextTimeByDate.get(x.date));
    datedGameSection(L.upcoming, L.noUpcoming, upcoming, true, gameCard);

    const allGames = myGames.map((game, k) => ({
      game, k, date: typeof game.spielDatum === 'string' ? game.spielDatum : '', time: startTime(game)
    })).sort(gameSort);
    datedGameSection(L.games, L.noGames, allGames, false, gameCard);
  }
  playerInput.addEventListener('focus', () => {
    clearTimeout(blurTimer);
    showOptions(selectedId ? '' : playerInput.value);
  });
  playerInput.addEventListener('click', () => { if (options.hidden) showOptions(selectedId ? '' : playerInput.value); });
  playerInput.addEventListener('input', () => {
    if (selectedId) { selectedId = ''; setParam('p', ''); render(); }
    showOptions(playerInput.value);
  });
  playerInput.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (options.hidden) showOptions(selectedId ? '' : playerInput.value);
      if (!matches.length) return;
      active = active < 0 ? (event.key === 'ArrowDown' ? 0 : matches.length - 1) :
        (active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
      [...options.children].forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
      playerInput.setAttribute('aria-activedescendant', options.children[active].id);
      options.children[active].scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && !options.hidden && active >= 0) {
      event.preventDefault();
      choose(active);
    } else if (event.key === 'Escape') {
      closeOptions();
      hint.textContent = L.hint;
    }
  });
  playerInput.addEventListener('blur', () => { blurTimer = setTimeout(() => {
    closeOptions();
    setHint();
  }, 150); });
  options.addEventListener('mousedown', event => event.preventDefault());
  options.addEventListener('click', event => {
    const option = event.target.closest('[role=option]');
    if (option) choose(Number(option.dataset.index));
  });
  /* ---------- Eigene Angaben ändern (Entwurf über spieler-aenderung.php) ---------- */
  const deadline = typeof T.aenderungenBis === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(T.aenderungenBis) ? T.aenderungenBis : '';
  const detailsDeadline = typeof T.angabenBis === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(T.angabenBis) ? T.angabenBis : deadline;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // Stift nur bis zum Stichtag und nur über einen Webserver (der Server prüft den Stichtag noch einmal)
  const canEdit = () => !!detailsDeadline && today() <= detailsDeadline && /^https?:$/.test(location.protocol);
  const canEditName = () => !!deadline && today() <= deadline && /^https?:$/.test(location.protocol);
  const API = turnierUrl('spieler-aenderung.php');
  // Punkte eintragen: Spiel mit Gruppe, beiden Seiten (als ID), Court und Startzeit (nicht 00:00); punktefix sperrt, außer bei 0 : 0
  const SCORE_API = turnierUrl('spiel-punkte.php');
  const withQuery = (href, params) => {
    const url = new URL(href);
    new URLSearchParams(params).forEach((value, key) => url.searchParams.set(key, value));
    return url.href;
  };
  let scoreDrafts = {};
  const scoreKey = game => game.gruppe + '|' + game.a + '|' + game.b;
  const filled = v => v !== undefined && v !== null && v !== '';
  // Minuten nach der Startzeit, ab denen eingetragen werden darf (punkteNachMinuten in turnier.js)
  const AFTER_MIN = Number.isFinite(Number(T.punkteNachMinuten)) && Number(T.punkteNachMinuten) >= 0 ? Number(T.punkteNachMinuten) : 15;
  // Uhrzeit HH:mm, ab der Punkte eintragbar sind ('' ohne Startzeit oder bei 00:00)
  const scoreFrom = game => {
    const m = typeof game.zeit === 'string' && game.zeit !== '00:00' && /^([01]\d|2[0-3]):([0-5]\d)$/.exec(game.zeit);
    if (!m) return '';
    const t = Math.min(23 * 60 + 59, Number(m[1]) * 60 + Number(m[2]) + AFTER_MIN);
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  // '' = eintragbar, 'spaeter' = erst ab scoreFrom, 'nein' = nicht eintragbar
  const scoreState = game => {
    if (!/^https?:$/.test(location.protocol) || !filled(game.gruppe) || typeof game.a !== 'string' || game.a === '' ||
        typeof game.b !== 'string' || game.b === '' || !filled(game.court) || !scoreFrom(game)) return 'nein';
    if (game.punktefix && Array.isArray(game.punkte) && (Number(game.punkte[0]) !== 0 || Number(game.punkte[1]) !== 0)) return 'nein';
    return nowHM() < scoreFrom(game) ? 'spaeter' : '';
  };
  const scoreEditable = game => scoreState(game) === '';
  const dlg = document.getElementById('edit');
  const f = {
    form: document.getElementById('edit-form'), title: document.getElementById('edit-title'), note: document.getElementById('edit-note'),
    name: document.getElementById('edit-name'), desc: document.getElementById('edit-desc'), count: document.getElementById('edit-count'),
    ak: document.getElementById('edit-ak'), sk: document.getElementById('edit-sk'), msg: document.getElementById('edit-msg'),
    del: document.getElementById('edit-delete'), cancel: document.getElementById('edit-cancel'), save: document.getElementById('edit-save')
  };
  let officialName = '', nameLocked = false;   // zugeordnete Spieler: Name nur ohne ID-Änderung (gleiche Regel wie im Server)
  const idPart = t => String(t).trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/đ/g, 'd')
    .normalize('NFD').replace(/\p{Mn}+/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  let editId = '', maxDesc = 60, editMode = 'edit';   // 'edit' = eigene Angaben ändern, 'neu' = neue Person anmelden, 'neuEdit' = Anmeldung ändern
  const getJSON = query => {
    const params = new URLSearchParams(query);
    params.set('_', Date.now());
    return fetch(withQuery(API, params), { cache: 'no-store' })
      .then(r => r.json().catch(() => ({ ok: false, fehler: 'other' })));
  };
  // Offene Änderungswünsche und Anmeldungen laden und die Suche neu aufbauen
  function loadPending() {
    if (!/^https?:$/.test(location.protocol)) return Promise.resolve();
    const scores = fetch(withQuery(SCORE_API, { liste: 1, _: Date.now() }), { cache: 'no-store' }).then(r => r.json()).then(r => {
      scoreDrafts = {};
      if (r && r.ok && Array.isArray(r.entwuerfe)) r.entwuerfe.forEach(e => { scoreDrafts[e.gruppe + '|' + e.a + '|' + e.b] = e; });
    }).catch(() => {});
    return Promise.all([scores, getJSON('liste=1')]).then(([, r]) => {
      if (!r.ok) return;
      drafts = r.entwuerfe || {};
      pending = Array.isArray(r.neue) ? r.neue : [];
      rebuildList();
    }).catch(() => {});
  }
  // Ausgewählte neue Person: Name mit Stift, Beschreibung, Hinweis auf die Freigabe
  function renderPending(n) {
    const who = result.appendChild(element('div', 'who'));
    appendText(who, 'h2', 'selected', n.name);
    if (canEdit()) {
      const btn = who.appendChild(element('button', 'edit-btn'));
      btn.type = 'button';
      btn.title = L.editBtn;
      btn.setAttribute('aria-label', L.editBtn);
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
      btn.addEventListener('click', () => openNewEdit(n.id));
    }
    if (n.beschreibung) appendText(result, 'p', 'desc', n.beschreibung);
    appendText(result, 'p', 'draft-note', L.newWaiting(fmtZeit(n.zeit)));
    appendText(result, 'p', 'empty', L.newEmpty);
  }
  // Zuletzt gewählte Person im Browser merken und beim nächsten Öffnen wieder anzeigen
  const PERSON_KEY = 'meinspiel-person';
  const remember = id => { try { if (id) localStorage.setItem(PERSON_KEY, id); else localStorage.removeItem(PERSON_KEY); } catch (e) {} };
  const remembered = () => { try { return localStorage.getItem(PERSON_KEY) || ''; } catch (e) { return ''; } };
  const welcome = document.getElementById('welcome');
  let searchStarted = false;
  playerInput.addEventListener('focus', () => { searchStarted = true; });
  welcome.addEventListener('close', () => playerInput.focus());
  function selectPerson(id) {
    const person = personData(id);
    if (!person) return;
    selectedId = id;
    remember(id);
    setParam('p', id);
    playerInput.value = person.name;
    closeOptions();
    hint.textContent = L.hint;
    render();
  }
  const gRow = document.getElementById('edit-g-row');
  const gValue = () => (gRow.querySelector('input:checked') || {}).value || '';

  // Hinweis unter dem Suchfeld: Trefferzahl oder, wenn niemand passt, Link zum Anmelden einer neuen Person
  function setHint() {
    const q = playerInput.value.trim().replace(/\s+/g, ' ');
    hint.replaceChildren();
    if (selectedId || !q) { hint.textContent = L.hint; return; }
    if (matches.length || !canEditName()) { hint.textContent = L.matches(matches.length); return; }
    hint.append(L.notFound(q));
    const link = element('button', 'new-link', L.newLink);
    link.type = 'button';
    link.addEventListener('mousedown', e => e.preventDefault());   // Suchfeld nicht vorher schließen
    link.addEventListener('click', () => openNew(q));
    hint.appendChild(link);
  }
  const api = (method, body) => fetch(method === 'GET'
      ? withQuery(API, Object.assign(body === null ? { neu: 1 } : { id: body }, { _: Date.now() }))
      : API, method === 'GET'
      ? { cache: 'no-store' }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(r => r.json().catch(() => ({ ok: false, fehler: 'other' })));
  const showMsg = (text, ok) => { f.msg.textContent = text; f.msg.className = 'msg ' + (ok ? 'ok' : 'err'); f.msg.hidden = !text; };
  const errText = key => L.errors[key] || L.errors.other;
  // '2026-12-02 17:39' -> '02.12.2026 17:39' (DE) bzw. '02/12/2026 17:39' (VN)
  const fmtZeit = z => z ? L.date(String(z).slice(0, 10)) + ' ' + String(z).slice(11) : '';
  const fillSelect = (sel, list, value) => {
    sel.replaceChildren(new Option('–', ''));
    list.concat(value && !list.includes(value) ? [value] : []).forEach(v => sel.appendChild(new Option(v, v)));
    sel.value = value || '';
  };
  const updateCount = () => { f.count.textContent = L.chars(f.desc.value.length, maxDesc); };
  function editTexts() {
    f.title.textContent = L.edit;
    document.getElementById('edit-name-label').textContent = L.editName;
    document.getElementById('edit-desc-label').textContent = L.editDesc;
    document.getElementById('edit-ak-label').textContent = L.editAk;
    document.getElementById('edit-sk-label').textContent = L.editSk;
    document.getElementById('edit-g-label').textContent = L.gender;
    document.getElementById('edit-g-w').textContent = L.woman;
    document.getElementById('edit-g-m').textContent = L.man;
    f.cancel.textContent = L.cancel; f.save.textContent = L.save; f.del.textContent = L.del;
  }
  // Popup im Modus "neue Person": Name fest (daraus entsteht die ID), Geschlecht wählen, kein Löschen
  function openNew(name) {
    editMode = 'neu';
    editId = '';
    editTexts();
    f.title.textContent = L.newTitle;
    showMsg('', true);
    f.note.textContent = L.loading;
    f.del.hidden = true;
    gRow.hidden = false;
    gRow.querySelectorAll('input').forEach(i => { i.checked = false; });
    f.name.value = name;
    f.name.readOnly = false;   // beim Anlegen darf der Name noch angepasst werden
    f.desc.value = '';
    setBusy(true);
    closeOptions();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    api('GET', null).then(r => {
      setBusy(false);
      if (!r.ok) { f.note.textContent = ''; showMsg(errText(r.fehler), false); f.save.disabled = true; return; }
      maxDesc = (r.max && r.max.beschreibung) || 60;
      f.desc.maxLength = maxDesc;
      fillSelect(f.ak, r.altersklassen || [], '');
      fillSelect(f.sk, r.skills || [], '');
      updateCount();
      f.note.textContent = L.newNote(L.date(r.bis || deadline));
      if (!r.offen) { showMsg(errText('FRIST_VORBEI'), false); f.save.disabled = true; }
      f.name.maxLength = (r.max && r.max.name) || 40;
      f.name.focus();
    }).catch(() => { setBusy(false); f.note.textContent = ''; showMsg(L.errors.other, false); });
  }
  function setBusy(busy) { [f.save, f.del, f.cancel].forEach(b => { b.disabled = busy; }); }
  // Anmeldung einer neuen Person ändern: Daten aus data/spieler-neu, Name fest, Löschen zieht die Anmeldung zurück
  function openNewEdit(nid) {
    editMode = 'neuEdit';
    editId = nid;
    editTexts();
    f.title.textContent = L.newEditTitle;
    f.del.textContent = L.delNew;
    showMsg('', true);
    f.note.textContent = L.loading;
    f.del.hidden = true;
    gRow.hidden = false;
    f.name.readOnly = false;   // nach dem Anlegen darf der Name noch geändert werden (die ID folgt dem Namen)
    setBusy(true);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    getJSON('neu_id=' + encodeURIComponent(nid)).then(r => {
      setBusy(false);
      if (!r.ok) { f.note.textContent = ''; showMsg(errText(r.fehler), false); f.save.disabled = true; return; }
      maxDesc = (r.max && r.max.beschreibung) || 60;
      f.desc.maxLength = maxDesc;
      f.name.value = r.daten.name || '';
      f.name.readOnly = r.name_offen === false;
      f.desc.value = r.daten.beschreibung || '';
      gRow.querySelectorAll('input').forEach(i => { i.checked = i.value === r.daten.geschlecht; });
      fillSelect(f.ak, r.altersklassen || [], r.daten.altersklasse);
      fillSelect(f.sk, r.skills || [], r.daten.skill);
      updateCount();
      f.name.maxLength = (r.max && r.max.name) || 40;
      f.note.textContent = L.newEditNote(L.date(r.bis || detailsDeadline)) +
        (r.name_bis ? ' Name/Neuanmeldung bis ' + L.date(r.name_bis) + '.' : '');
      f.del.hidden = false;
      if (!r.offen) { showMsg(errText('FRIST_VORBEI'), false); f.save.disabled = true; f.del.disabled = true; }
      (f.name.readOnly ? f.desc : f.name).focus();
    }).catch(() => { setBusy(false); f.note.textContent = ''; showMsg(L.errors.other, false); });
  }
  function openEdit(id) {
    editMode = 'edit';
    editId = id;
    gRow.hidden = true;
    f.name.readOnly = false;
    editTexts();
    showMsg('', true);
    f.note.textContent = L.loading;
    f.del.hidden = true;
    setBusy(true);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    api('GET', id).then(r => {
      setBusy(false);
      if (!r.ok) { f.note.textContent = ''; showMsg(errText(r.fehler), false); f.save.disabled = true; return; }
      maxDesc = (r.max && r.max.beschreibung) || 60;
      f.desc.maxLength = maxDesc;
      f.name.maxLength = (r.max && r.max.name) || 40;
      f.name.value = r.daten.name || '';
      f.desc.value = r.daten.beschreibung || '';
      fillSelect(f.ak, r.altersklassen || [], r.daten.altersklasse);
      fillSelect(f.sk, r.skills || [], r.daten.skill);
      updateCount();
      officialName = (r.offiziell && r.offiziell.name) || '';
      nameLocked = !!r.zugeordnet;
      f.note.textContent = L.editNote(L.date(r.bis || detailsDeadline)) + (r.entwurf ? ' ' + L.draftFrom(fmtZeit(r.zeit)) : '') +
        (r.name_bis ? ' Name/Neuanmeldung bis ' + L.date(r.name_bis) + '.' : '') + (nameLocked ? ' ' + L.nameLocked : '');
      f.name.readOnly = r.name_offen === false || nameLocked && !canEditName();
      f.del.hidden = !r.entwurf;
      if (!r.offen) { showMsg(errText('FRIST_VORBEI'), false); f.save.disabled = true; f.del.disabled = true; }
      f.name.focus();
    }).catch(() => { setBusy(false); f.note.textContent = ''; showMsg(L.errors.other, false); });
  }
  function closeEdit() { if (dlg.open) dlg.close(); }
  // Hinweis unter dem Namen: wartet eine Änderung auf Freigabe?
  function afterChange(r) {
    const note = result.querySelector('.draft-note');
    if (note) { note.hidden = !r.entwurf; note.textContent = r.entwurf ? L.draftWaiting(fmtZeit(r.zeit)) : ''; }
  }
  function loadDraftNote(id, note) {
    api('GET', id).then(r => {
      if (!r.ok || selectedId !== id) return;
      note.hidden = !r.entwurf;
      note.textContent = r.entwurf ? L.draftWaiting(fmtZeit(r.zeit)) : '';
    }).catch(() => {});
  }
  f.desc.addEventListener('input', updateCount);
  f.cancel.addEventListener('click', closeEdit);
  f.form.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.name.value.trim()) { showMsg(errText('NAME_FEHLT'), false); f.name.focus(); return; }
    if (editMode === 'neu') {
      if (!gValue()) { showMsg(errText('GESCHLECHT_FEHLT'), false); gRow.querySelector('input').focus(); return; }
      setBusy(true);
      api('POST', { aktion: 'neu', name: f.name.value, geschlecht: gValue(), beschreibung: f.desc.value, altersklasse: f.ak.value, skill: f.sk.value })
        .then(r => {
          setBusy(false);
          if (!r.ok) { showMsg(errText(r.fehler), false); return; }
          closeEdit();
          loadPending().then(() => {
            selectPerson(r.id);
            hint.textContent = L.newSaved(r.daten.name);
          });
        }).catch(() => { setBusy(false); showMsg(L.errors.other, false); });
      return;
    }
    if (editMode === 'neuEdit') {
      if (!gValue()) { showMsg(errText('GESCHLECHT_FEHLT'), false); gRow.querySelector('input').focus(); return; }
      setBusy(true);
      api('POST', { aktion: 'neu_speichern', neu_id: editId, name: f.name.value, geschlecht: gValue(), beschreibung: f.desc.value, altersklasse: f.ak.value, skill: f.sk.value })
        .then(r => {
          setBusy(false);
          if (!r.ok) { showMsg(errText(r.fehler), false); return; }
          closeEdit();
          // Bei neuem Namen hat die Anmeldung eine neue ID: diese auswählen
          loadPending().then(() => selectPerson(r.id));
        }).catch(() => { setBusy(false); showMsg(L.errors.other, false); });
      return;
    }
    if ((nameLocked || !canEditName()) && idPart(f.name.value) !== idPart(officialName)) { showMsg(errText('NAME_GESPERRT'), false); f.name.focus(); return; }
    setBusy(true);
    api('POST', { aktion: 'speichern', id: editId, name: f.name.value, beschreibung: f.desc.value, altersklasse: f.ak.value, skill: f.sk.value })
      .then(r => {
        setBusy(false);
        if (!r.ok) { showMsg(errText(r.fehler), false); return; }
        afterChange(r);
        loadPending().then(render);
        if (r.unveraendert) { showMsg(L.unchanged, true); f.del.hidden = true; return; }
        closeEdit();
      }).catch(() => { setBusy(false); showMsg(L.errors.other, false); });
  });
  f.del.addEventListener('click', () => {
    const neu = editMode === 'neuEdit';
    if (!confirm(neu ? L.confirmDeleteNew : L.confirmDelete)) return;
    setBusy(true);
    api('POST', neu ? { aktion: 'neu_loeschen', neu_id: editId } : { aktion: 'loeschen', id: editId }).then(r => {
      setBusy(false);
      if (!r.ok) { showMsg(errText(r.fehler), false); return; }
      closeEdit();
      if (neu) {
        // Anmeldung zurückgezogen: Auswahl leeren
        selectedId = '';
        setParam('p', '');
        remember('');
        playerInput.value = '';
        loadPending().then(() => { render(); setHint(); });
        return;
      }
      afterChange(r);
      loadPending().then(render);
    }).catch(() => { setBusy(false); showMsg(L.errors.other, false); });
  });

  /* ---------- Punkte eines Spiels eintragen (Entwurf über spiel-punkte.php) ---------- */
  const sDlg = document.getElementById('score');
  const s = {
    form: document.getElementById('score-form'), title: document.getElementById('score-title'), info: document.getElementById('score-info'),
    nameA: document.getElementById('score-name-a'), nameB: document.getElementById('score-name-b'),
    a: document.getElementById('score-a'), b: document.getElementById('score-b'), note: document.getElementById('score-note'),
    msg: document.getElementById('score-msg'), del: document.getElementById('score-delete'),
    cancel: document.getElementById('score-cancel'), save: document.getElementById('score-save')
  };
  let scoreGame = null, scoreZiel = 0;
  const sMsg = (t, ok) => { s.msg.textContent = t; s.msg.className = 'msg ' + (ok ? 'ok' : 'err'); s.msg.hidden = !t; };
  const sErr = (key, ziel) => { const e = L.errors[key] || L.errors.other; return typeof e === 'function' ? e(ziel || scoreZiel) : e; };
  const sBusy = busy => { [s.save, s.del, s.cancel].forEach(b => { b.disabled = busy; }); };
  const scoreApi = body => fetch(body ? SCORE_API : withQuery(SCORE_API, {
      gruppe: scoreGame.gruppe, a: scoreGame.a, b: scoreGame.b, _: Date.now()
    }),
    body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ gruppe: scoreGame.gruppe, a: scoreGame.a, b: scoreGame.b }, body)) } : { cache: 'no-store' })
    .then(r => r.json().catch(() => ({ ok: false, fehler: 'other' })));
  // Zählweise der Gruppe (sonst Standard aus turnier.js): Name und Zielpunktzahl
  const zwOf = game => {
    const list = Array.isArray(T.zaehlweisen) ? T.zaehlweisen : [];
    const g = groupById.get(game.gruppe) || {};
    return list.find(z => z && z.id === g.zaehlweise) || list.find(z => z && z.standard) || list[0] || null;
  };
  // Gleiche Regeln wie im Server: ganze Zahlen 0–99, nicht 0 : 0, kein Unentschieden, eine Seite mindestens scoreZiel
  function scoreCheck() {
    const raw = [s.a.value.trim(), s.b.value.trim()];
    if (!raw.every(v => /^\d{1,2}$/.test(v))) return { key: 'PUNKTE_UNGUELTIG', bad: raw.map(v => !/^\d{1,2}$/.test(v)) };
    const [pa, pb] = raw.map(Number);
    if (pa === 0 && pb === 0) return { key: 'PUNKTE_FEHLEN', bad: [true, true] };
    if (pa === pb) return { key: 'UNENTSCHIEDEN', bad: [true, true] };
    if (scoreZiel && Math.max(pa, pb) < scoreZiel) return { key: 'ZU_WENIG', bad: [true, true] };
    return { key: '', pa, pb, bad: [false, false] };
  }
  const markScore = () => { const c = scoreCheck(); s.a.classList.toggle('bad', c.bad[0]); s.b.classList.toggle('bad', c.bad[1]); return c; };
  function openScore(game) {
    scoreGame = game;
    const zw = zwOf(game);
    scoreZiel = zw && Number(zw.punkte) > 0 ? Number(zw.punkte) : 0;
    const court = courtById.get(game.court);
    s.title.textContent = L.scoreTitle;
    s.info.textContent = [groupName(game.gruppe), zw ? text(zw.name) + (scoreZiel ? ' (' + scoreZiel + ')' : '') : '',
      (court && text(court.name)) || L.court + ' ' + game.court].filter(Boolean).join(' · ');
    s.nameA.textContent = sideName(game.a, game.modus);
    s.nameB.textContent = sideName(game.b, game.modus);
    const pts = Array.isArray(game.punkte) ? game.punkte : [0, 0];
    const has = Number(pts[0]) || Number(pts[1]);
    s.a.value = has ? pts[0] : ''; s.b.value = has ? pts[1] : '';
    [s.a, s.b].forEach(i => i.classList.remove('bad'));
    s.note.textContent = L.scoreNote(scoreZiel || '–');
    s.cancel.textContent = L.cancel; s.save.textContent = L.save; s.del.textContent = L.scoreDel;
    s.del.hidden = true;
    sMsg('', true);
    sBusy(true);
    if (typeof sDlg.showModal === 'function') sDlg.showModal(); else sDlg.setAttribute('open', '');
    scoreApi(null).then(r => {
      sBusy(false);
      if (!r.ok) { sMsg(sErr(r.fehler), false); s.save.disabled = true; return; }
      scoreZiel = r.ziel || scoreZiel;
      s.note.textContent = L.scoreNote(scoreZiel || '–') + (r.entwurf ? ' ' + L.scoreDraftFrom(fmtZeit(r.entwurf.zeit)) : '');
      if (r.entwurf) { s.a.value = r.entwurf.pa; s.b.value = r.entwurf.pb; }
      s.del.hidden = !r.entwurf;
      if (!r.eintragbar) { sMsg(sErr(r.sperre || 'PUNKTE_FIX', r.ab), false); s.save.disabled = true; s.del.disabled = true; return; }
      s.a.focus(); s.a.select();
    }).catch(() => { sBusy(false); sMsg(L.errors.other, false); });
  }
  const closeScore = () => { if (sDlg.open) sDlg.close(); };
  const afterScore = () => loadPending().then(render);
  [s.a, s.b].forEach(i => {
    // Zahlenfeld: Pfeiltasten hoch/runter ändern um 1; Zeichen wie e, +, -, Komma nicht zulassen.
    // Rot erst beim Verlassen der Punktfelder (wie in admin/spiele.php)
    i.addEventListener('keydown', e => { if (['e', 'E', '+', '-', '.', ','].includes(e.key)) e.preventDefault(); });
    i.addEventListener('input', () => {
      [s.a, s.b].forEach(x => x.classList.remove('bad'));
      sMsg('', true);
    });
  });
  // −/+ neben den Feldern (auch auf dem Handy bequem), leer zählt als 0, Bereich 0–99
  s.form.querySelectorAll('.step').forEach(btn => btn.addEventListener('click', () => {
    const i = document.getElementById(btn.dataset.for);
    const v = /^\d{1,2}$/.test(i.value) ? Number(i.value) : 0;
    i.value = Math.max(0, Math.min(99, v + Number(btn.dataset.d)));
    i.dispatchEvent(new Event('input'));
  }));
  const inScore = el => el === s.a || el === s.b || (el && el.classList && el.classList.contains('step'));
  s.form.addEventListener('focusout', e => {
    if (!inScore(e.target) || inScore(e.relatedTarget)) return;
    if (s.a.value !== '' && s.b.value !== '') markScore();
  });
  s.cancel.addEventListener('click', closeScore);
  s.form.addEventListener('submit', e => {
    e.preventDefault();
    const c = markScore();
    if (c.key) { sMsg(sErr(c.key), false); (c.bad[0] ? s.a : s.b).focus(); return; }
    sBusy(true);
    scoreApi({ aktion: 'speichern', pa: c.pa, pb: c.pb }).then(r => {
      sBusy(false);
      if (!r.ok) { sMsg(sErr(r.fehler, r.fehler === 'ZU_FRUEH' ? r.ab : r.ziel), false); return; }
      afterScore();
      if (r.unveraendert) { sMsg(L.scoreUnchanged, true); s.del.hidden = true; return; }
      closeScore();
    }).catch(() => { sBusy(false); sMsg(L.errors.other, false); });
  });
  s.del.addEventListener('click', () => {
    if (!confirm(L.confirmDelete)) return;
    sBusy(true);
    scoreApi({ aktion: 'loeschen' }).then(r => {
      sBusy(false);
      if (!r.ok) { sMsg(sErr(r.fehler), false); return; }
      closeScore();
      afterScore();
    }).catch(() => { sBusy(false); sMsg(L.errors.other, false); });
  });

  updateContent = () => {
    if (!options.hidden) showOptions(selectedId ? '' : playerInput.value);
    else setHint();
    render();
  };
  // Person aus der Adresse (?p=), sonst die zuletzt gewählte aus localStorage
  const startId = params.get('p') || remembered();
  if (playerById.has(startId)) {
    selectedId = startId;
    playerInput.value = personData(selectedId).name;
    setParam('p', startId);
    remember(startId);
  }
  updateLanguage();
  // Änderungswünsche und neue Anmeldungen nachladen; eine neue Person aus Adresse oder Speicher auswählen
  loadPending().then(() => {
    if (!searchStarted && startId && personData(startId)) {
      selectedId = startId; playerInput.value = personData(startId).name;
      setParam('p', startId); remember(startId);
    }
    updateContent();
    if (!selectedId && !searchStarted && !dlg.open && !sDlg.open) {
      if (typeof welcome.showModal === 'function') welcome.showModal(); else welcome.setAttribute('open', '');
    }
  });
  // Punkte-Knöpfe erscheinen mit der Zeit (punkteNachMinuten): jede halbe Minute prüfen und
  // neu zeichnen, wenn sich etwas geändert hat und gerade kein Fenster und keine Auswahlliste offen ist
  const scoreSig = () => selectedId ? ownGames(selectedId).map(scoreState).join(',') : '';
  let lastSig = scoreSig();
  setInterval(() => {
    const sig = scoreSig();
    if (sig === lastSig) return;
    if (sDlg.open || dlg.open || !options.hidden) return;
    lastSig = sig;
    render();
  }, 30000);
})();
