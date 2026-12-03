/* Persönliche Übersicht aus denselben Datendateien wie die Präsentation. */
(function () {
  const messages = {
    de: {
      title: 'Mein Spiel', subtitle: 'Pickleball-Turnier', player: 'Person auswählen',
      placeholder: 'Name eingeben oder auswählen', hint: 'Name eingeben oder eine Person aus der Liste auswählen.',
      matches: n => n ? n + (n === 1 ? ' Person' : ' Personen') + ' zur Auswahl.' : 'Keine Person gefunden.',
      missing: files => 'Turnierdaten konnten nicht geladen werden: ' + files + '.',
      empty: 'Wähle eine Person aus, um ihre Paarungen, Gruppen und Spiele zu sehen.',
      pairs: 'Meine Paare', noPairs: 'Keine Paarzuweisung vorhanden.', noPartner: 'Partner nicht zugeordnet',
      group: 'Gruppe', noPairGroup: 'Noch keiner Gruppe zugeordnet', groups: 'Meine Gruppen',
      noGroups: 'Keine Gruppenzugehörigkeit vorhanden.', singles: 'Einzel', doubles: 'Doppel', doublesWith: 'Doppel mit',
      games: 'Meine Spiele', noGames: 'Keine Spiele zugeordnet.',
      invalid: 'Ergebnis ungültig', versus: 'gegen',
      unknown: 'Unbekannt', unknownGroup: 'Unbekannte Gruppe', pending: 'Steht noch nicht fest', court: 'Court',
      upcoming: 'Upcoming', noUpcoming: 'Keine anstehenden Spiele.', noTime: 'Zeit offen',
      noCourt: 'Court offen', unscheduled: 'Offen', reload: 'Aktualisieren',
      rankingTitle: 'Wertung der Gruppen',
      adminNote: 'Paare, Gruppen und Spiele werden von der Turnierleitung festgelegt und können hier nicht selbst geändert werden.',
      adminNoteEdit: bis => ' Selbst ändern lassen sich nur Name, Beschreibung, Altersklasse und Skill (bis ' + bis + ').',
      rankingRule: ['Sieg: 2 Punkte, Niederlage: 0 Punkte', 'Bei Punktgleichstand entscheidet zuerst der direkte Vergleich,',
        'dann die Punktedifferenz,', 'dann die erzielten Punkte.', 'Ohne manuelle Änderung wird der Rang automatisch so berechnet.'],
      fbTitle: 'Besuche uns auf Facebook',
      fbText: org => (org ? org + ': ' : '') + 'Neuigkeiten, Fotos und Termine. Schau vorbei!',
      edit: 'Meine Angaben ändern', editBtn: 'Angaben ändern', editName: 'Name', editDesc: 'Beschreibung',
      editAk: 'Altersklasse', editSk: 'Skill', cancel: 'Abbrechen', save: 'Speichern', del: 'Entwurf löschen',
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
        TEXT_ZU_LANG: 'Die Beschreibung ist zu lang.', FRIST_VORBEI: 'Änderungen sind nicht mehr möglich.',
        ALTERSKLASSE_UNGUELTIG: 'Diese Altersklasse gibt es nicht.', SKILL_UNGUELTIG: 'Diesen Skill gibt es nicht.',
        GESCHLECHT_FEHLT: 'Bitte Frau oder Mann wählen.', NAME_GESPERRT: 'Dieser Name würde die Kennung ändern. Bitte nur die Schreibweise anpassen.', SPIELER_EXISTIERT: 'Diese Person gibt es schon.',
        SCHON_ANGEMELDET: 'Diese Person wurde schon angemeldet und wartet auf Freigabe.', ZU_VIELE: 'Zurzeit sind keine weiteren Anmeldungen möglich.',
        other: 'Das hat nicht geklappt. Bitte später noch einmal versuchen.' },
      date: d => d.split('-').reverse().join('.')
    },
    vn: {
      title: 'Trận đấu của tôi', subtitle: 'Giải Pickleball', player: 'Chọn người chơi',
      placeholder: 'Nhập tên hoặc chọn người chơi', hint: 'Nhập tên hoặc chọn người chơi từ danh sách.',
      matches: n => n ? 'Có ' + n + ' người chơi để chọn.' : 'Không tìm thấy người chơi.',
      missing: files => 'Không tải được dữ liệu giải đấu: ' + files + '.',
      empty: 'Chọn người chơi để xem cặp đôi, bảng đấu và các trận đấu.',
      pairs: 'Cặp đôi của tôi', noPairs: 'Chưa có cặp đôi.', noPartner: 'Chưa có bạn đánh đôi',
      group: 'Bảng', noPairGroup: 'Chưa được xếp vào bảng', groups: 'Bảng đấu của tôi',
      noGroups: 'Chưa được xếp vào bảng.', singles: 'Đơn', doubles: 'Đôi', doublesWith: 'Đôi với',
      games: 'Trận đấu của tôi', noGames: 'Chưa có trận đấu.',
      invalid: 'Kết quả không hợp lệ', versus: 'gặp',
      unknown: 'Không xác định', unknownGroup: 'Bảng không xác định', pending: 'Chưa xác định', court: 'Sân',
      upcoming: 'Sắp diễn ra', noUpcoming: 'Không có trận sắp tới.', noTime: 'Chưa có giờ',
      noCourt: 'Chưa có sân', unscheduled: 'Chưa xếp lịch', reload: 'Làm mới',
      rankingTitle: 'Cách xếp hạng vòng bảng',
      adminNote: 'Cặp đôi, bảng đấu và trận đấu do ban tổ chức sắp xếp, bạn không thể tự thay đổi ở đây.',
      adminNoteEdit: bis => ' Bạn chỉ có thể tự sửa tên, giới thiệu, nhóm tuổi và trình độ (đến hết ngày ' + bis + ').',
      rankingRule: ['Thắng: 2 điểm, thua: 0 điểm', 'Khi bằng điểm, xét trước tiên kết quả đối đầu,',
        'sau đó là hiệu số,', 'rồi đến tổng điểm ghi được.', 'Nếu không chỉnh sửa thủ công, thứ hạng được tính tự động theo quy tắc này.'],
      fbTitle: 'Ghé thăm chúng tôi trên Facebook',
      fbText: org => (org ? org + ': ' : '') + 'tin tức, hình ảnh và lịch thi đấu. Hẹn gặp bạn!',
      edit: 'Sửa thông tin của tôi', editBtn: 'Sửa thông tin', editName: 'Tên', editDesc: 'Giới thiệu',
      editAk: 'Nhóm tuổi', editSk: 'Trình độ', cancel: 'Hủy', save: 'Lưu', del: 'Xóa bản nháp',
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
        TEXT_ZU_LANG: 'Giới thiệu quá dài.', FRIST_VORBEI: 'Đã hết hạn thay đổi.',
        ALTERSKLASSE_UNGUELTIG: 'Nhóm tuổi không hợp lệ.', SKILL_UNGUELTIG: 'Trình độ không hợp lệ.',
        GESCHLECHT_FEHLT: 'Vui lòng chọn nam hoặc nữ.', NAME_GESPERRT: 'Tên này sẽ làm đổi mã người chơi. Chỉ được sửa cách viết.', SPIELER_EXISTIERT: 'Người này đã có trong danh sách.',
        SCHON_ANGEMELDET: 'Người này đã được đăng ký và đang chờ duyệt.', ZU_VIELE: 'Hiện không thể đăng ký thêm.',
        other: 'Không thực hiện được. Vui lòng thử lại sau.' },
      date: d => d.split('-').reverse().join('/')
    }
  };
  const language = document.getElementById('language');
  const reload = document.getElementById('reload');
  const playerInput = document.getElementById('player');
  const error = document.getElementById('error');
  const params = new URLSearchParams(location.search);
  // Sprache: ?lang=vn|de, sonst sprache aus turnier.js (Standard vn)
  const langOf = v => { v = String(v || '').toLowerCase(); return v === 'de' || v === 'vn' ? v : ''; };
  language.value = langOf(params.get('lang')) || langOf(window.TURNIER && window.TURNIER.sprache) || 'vn';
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
    const bisTag = typeof T.aenderungenBis === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(T.aenderungenBis) ? T.aenderungenBis : '';
    const offenBis = bisTag && /^https?:$/.test(location.protocol) && (d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'))(new Date()) <= bisTag;
    document.getElementById('admin-note').textContent = L.adminNote + (offenBis ? L.adminNoteEdit(L.date(bisTag)) : '');
    document.getElementById('ranking-rule-list').replaceChildren(...L.rankingRule.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
    document.getElementById('language-text').textContent = language.value.toUpperCase();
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
      appendText(card, 'h3', '', groupName(group.id));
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
      const ownEl = appendText(teams, 'span', '', sideName(own, game.modus));
      appendText(teams, 'span', 'versus', L.versus);
      const oppEl = appendText(teams, 'span', 'opp', sideName(opp, game.modus));
      [[ownEl, own], [oppEl, opp]].forEach(([el, side]) => { const t = descOf(sideIds(side, game.modus)); if (t) el.title = t; });
      card.appendChild(teams);
      return card;
    }

    // Offene Spiele: mit Startzeit zuerst (früheste oben), dann ohne Zeit; danach Court und Reihenfolge in spiele.js
    const upcomingSection = section(L.upcoming, L.noUpcoming);
    myGames.map((game, k) => ({ game, k, time: startTime(game) }))
      .filter(x => gameState(x.game).open)
      .sort((p, q) => (p.time ? 0 : 1) - (q.time ? 0 : 1) || p.time.localeCompare(q.time) ||
        String(p.game.court ?? '').localeCompare(String(q.game.court ?? ''), undefined, { numeric: true }) || p.k - q.k)
      .forEach(x => upcomingSection.list.appendChild(gameCard(x.game, true)));
    upcomingSection.finish();

    const gameSection = section(L.games, L.noGames);
    myGames.forEach(game => gameSection.list.appendChild(gameCard(game, false)));
    gameSection.finish();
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
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // Stift nur bis zum Stichtag und nur über einen Webserver (der Server prüft den Stichtag noch einmal)
  const canEdit = () => !!deadline && today() <= deadline && /^https?:$/.test(location.protocol);
  const API = 'spieler-aenderung.php';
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
  let editId = '', maxDesc = 300, editMode = 'edit';   // 'edit' = eigene Angaben ändern, 'neu' = neue Person anmelden, 'neuEdit' = Anmeldung ändern
  const getJSON = query => fetch(API + '?' + query + '&_=' + Date.now(), { cache: 'no-store' })
    .then(r => r.json().catch(() => ({ ok: false, fehler: 'other' })));
  // Offene Änderungswünsche und Anmeldungen laden und die Suche neu aufbauen
  function loadPending() {
    if (!/^https?:$/.test(location.protocol)) return Promise.resolve();
    return getJSON('liste=1').then(r => {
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
  function selectPerson(id) {
    const person = personData(id);
    if (!person) return;
    selectedId = id;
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
    if (matches.length || !canEdit()) { hint.textContent = L.matches(matches.length); return; }
    hint.append(L.notFound(q));
    const link = element('button', 'new-link', L.newLink);
    link.type = 'button';
    link.addEventListener('mousedown', e => e.preventDefault());   // Suchfeld nicht vorher schließen
    link.addEventListener('click', () => openNew(q));
    hint.appendChild(link);
  }
  const api = (method, body) => fetch(API + (method === 'GET' ? (body === null ? '?neu=1' : '?id=' + encodeURIComponent(body)) + '&_=' + Date.now() : ''), method === 'GET'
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
      maxDesc = (r.max && r.max.beschreibung) || 300;
      f.desc.maxLength = maxDesc;
      fillSelect(f.ak, r.altersklassen || [], '');
      fillSelect(f.sk, r.skills || [], '');
      updateCount();
      f.note.textContent = L.newNote(L.date(r.bis || deadline));
      if (!r.offen) { showMsg(errText('FRIST_VORBEI'), false); f.save.disabled = true; }
      f.name.maxLength = (r.max && r.max.name) || 80;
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
      maxDesc = (r.max && r.max.beschreibung) || 300;
      f.desc.maxLength = maxDesc;
      f.name.value = r.daten.name || '';
      f.desc.value = r.daten.beschreibung || '';
      gRow.querySelectorAll('input').forEach(i => { i.checked = i.value === r.daten.geschlecht; });
      fillSelect(f.ak, r.altersklassen || [], r.daten.altersklasse);
      fillSelect(f.sk, r.skills || [], r.daten.skill);
      updateCount();
      f.name.maxLength = (r.max && r.max.name) || 80;
      f.note.textContent = L.newEditNote(L.date(r.bis || deadline));
      f.del.hidden = false;
      if (!r.offen) { showMsg(errText('FRIST_VORBEI'), false); f.save.disabled = true; f.del.disabled = true; }
      f.desc.focus();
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
      maxDesc = (r.max && r.max.beschreibung) || 300;
      f.desc.maxLength = maxDesc;
      f.name.maxLength = (r.max && r.max.name) || 80;
      f.name.value = r.daten.name || '';
      f.desc.value = r.daten.beschreibung || '';
      fillSelect(f.ak, r.altersklassen || [], r.daten.altersklasse);
      fillSelect(f.sk, r.skills || [], r.daten.skill);
      updateCount();
      officialName = (r.offiziell && r.offiziell.name) || '';
      nameLocked = !!r.zugeordnet;
      f.note.textContent = L.editNote(L.date(r.bis || deadline)) + (r.entwurf ? ' ' + L.draftFrom(fmtZeit(r.zeit)) : '') + (nameLocked ? ' ' + L.nameLocked : '');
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
    if (nameLocked && idPart(f.name.value) !== idPart(officialName)) { showMsg(errText('NAME_GESPERRT'), false); f.name.focus(); return; }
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
        playerInput.value = '';
        loadPending().then(() => { render(); setHint(); });
        return;
      }
      afterChange(r);
      loadPending().then(render);
    }).catch(() => { setBusy(false); showMsg(L.errors.other, false); });
  });

  updateContent = () => {
    if (!options.hidden) showOptions(selectedId ? '' : playerInput.value);
    else setHint();
    render();
  };
  if (playerById.has(params.get('p'))) {
    selectedId = params.get('p');
    playerInput.value = personData(selectedId).name;
  }
  updateLanguage();
  // Änderungswünsche und neue Anmeldungen nachladen; eine neue Person aus der Adresse auswählen
  loadPending().then(() => {
    const p = params.get('p');
    if (p && personData(p)) { selectedId = p; playerInput.value = personData(p).name; }
    updateContent();
  });
})();
