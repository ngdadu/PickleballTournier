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
      noGroups: 'Keine Gruppenzugehörigkeit vorhanden.', singles: 'Einzel', doubles: 'Doppel',
      games: 'Meine Spiele', noGames: 'Keine Spiele zugeordnet.',
      invalid: 'Ergebnis ungültig', versus: 'gegen',
      unknown: 'Unbekannt', unknownGroup: 'Unbekannte Gruppe', pending: 'Steht noch nicht fest', court: 'Court',
      upcoming: 'Upcoming', noUpcoming: 'Keine anstehenden Spiele.', noTime: 'Zeit offen',
      noCourt: 'Court offen', unscheduled: 'Offen', reload: 'Aktualisieren',
      rankingTitle: 'Wertung der Gruppen',
      rankingRule: '2 Punkte je Sieg, 0 je Niederlage. Bei Gleichstand entscheiden Direktvergleich, Punktedifferenz und anschließend die erzielten Punkte. Ohne manuelle Änderung wird der Rang automatisch so berechnet.',
      fbTitle: 'Besuche uns auf Facebook',
      fbText: org => (org ? org + ': ' : '') + 'Neuigkeiten, Fotos und Termine. Schau vorbei!'
    },
    vn: {
      title: 'Trận đấu của tôi', subtitle: 'Giải Pickleball', player: 'Chọn người chơi',
      placeholder: 'Nhập tên hoặc chọn người chơi', hint: 'Nhập tên hoặc chọn người chơi từ danh sách.',
      matches: n => n ? 'Có ' + n + ' người chơi để chọn.' : 'Không tìm thấy người chơi.',
      missing: files => 'Không tải được dữ liệu giải đấu: ' + files + '.',
      empty: 'Chọn người chơi để xem cặp đôi, bảng đấu và các trận đấu.',
      pairs: 'Cặp đôi của tôi', noPairs: 'Chưa có cặp đôi.', noPartner: 'Chưa có bạn đánh đôi',
      group: 'Bảng', noPairGroup: 'Chưa được xếp vào bảng', groups: 'Bảng đấu của tôi',
      noGroups: 'Chưa được xếp vào bảng.', singles: 'Đơn', doubles: 'Đôi',
      games: 'Trận đấu của tôi', noGames: 'Chưa có trận đấu.',
      invalid: 'Kết quả không hợp lệ', versus: 'gặp',
      unknown: 'Không xác định', unknownGroup: 'Bảng không xác định', pending: 'Chưa xác định', court: 'Sân',
      upcoming: 'Sắp diễn ra', noUpcoming: 'Không có trận sắp tới.', noTime: 'Chưa có giờ',
      noCourt: 'Chưa có sân', unscheduled: 'Chưa xếp lịch', reload: 'Làm mới',
      rankingTitle: 'Cách xếp hạng vòng bảng',
      rankingRule: '2 điểm cho mỗi trận thắng, 0 điểm cho trận thua. Khi bằng điểm sẽ xét đối đầu, hiệu số và sau đó là tổng điểm ghi được. Nếu không chỉnh sửa thủ công, thứ hạng được tính tự động theo quy tắc này.',
      fbTitle: 'Ghé thăm chúng tôi trên Facebook',
      fbText: org => (org ? org + ': ' : '') + 'tin tức, hình ảnh và lịch thi đấu. Hẹn gặp bạn!'
    }
  };
  const language = document.getElementById('language');
  const reload = document.getElementById('reload');
  const playerInput = document.getElementById('player');
  const error = document.getElementById('error');
  const params = new URLSearchParams(location.search);
  language.value = params.get('lang') === 'vn' ? 'vn' : 'de';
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
    document.getElementById('ranking-rule-text').textContent = L.rankingRule;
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
  const groupName = id => {
    const group = groupById.get(id);
    return group ? (text(group.anzeige) || group.id) : (id || L.unknownGroup);
  };
  const playerName = id => playerById.has(id) ? playerById.get(id).name : L.unknown + ' (' + id + ')';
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
  const sorted = players.slice().sort((a, b) => a.name.localeCompare(b.name, 'de') || a.id.localeCompare(b.id));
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
      appendText(parent, 'strong', 'partner-name', playerName(id));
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
    matches = sorted.filter(p => normalize(p.name).includes(needle) || normalize(p.id).includes(needle));
    active = -1;
    options.replaceChildren();
    matches.forEach((p, i) => {
      const option = element('li', '', p.name);
      option.id = 'player-option-' + i;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.index = i;
      appendText(option, 'small', '', p.id);
      options.appendChild(option);
    });
    options.hidden = matches.length === 0;
    playerInput.setAttribute('aria-expanded', String(!options.hidden));
    playerInput.removeAttribute('aria-activedescendant');
    hint.textContent = L.matches(matches.length);
  }
  function choose(index) {
    const player = matches[index];
    if (!player) return;
    selectedId = player.id;
    setParam('p', selectedId);
    playerInput.value = player.name;
    closeOptions();
    hint.textContent = L.hint;
    render();
  }
  function render() {
    result.replaceChildren();
    const player = playerById.get(selectedId);
    if (!player) {
      appendText(result, 'p', 'empty', L.empty);
      return;
    }
    appendText(result, 'h2', 'selected', player.name);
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
        const line = card.appendChild(element('p', 'meta person', L.doubles + ': '));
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
      appendText(teams, 'span', '', sideName(own, game.modus));
      appendText(teams, 'span', 'versus', L.versus);
      appendText(teams, 'span', 'opp', sideName(opp, game.modus));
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
    hint.textContent = playerInput.value && !selectedId ? L.matches(matches.length) : L.hint;
  }, 150); });
  options.addEventListener('mousedown', event => event.preventDefault());
  options.addEventListener('click', event => {
    const option = event.target.closest('[role=option]');
    if (option) choose(Number(option.dataset.index));
  });
  updateContent = () => {
    if (!options.hidden) showOptions(selectedId ? '' : playerInput.value);
    else hint.textContent = playerInput.value && !selectedId ? L.matches(matches.length) : L.hint;
    render();
  };
  if (playerById.has(params.get('p'))) {
    selectedId = params.get('p');
    playerInput.value = playerById.get(selectedId).name;
  }
  updateLanguage();
})();
