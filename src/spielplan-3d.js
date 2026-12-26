/* Spielplan als drehbare 3D-Projektion, ohne externe Bibliotheken. */
(function () {
  'use strict';

  const courtPalette = [
    { nameColor: 'Weiß', shades: ['#fff', '#f4f6f7', '#b0bbc3'] },
    { nameColor: 'Gelb', shades: ['#fff8b1', '#edbf00', '#957000'] },
    { nameColor: 'Schwarz', shades: ['#aaa', '#292929', '#000'] },
    { nameColor: 'Blau', shades: ['#b2ddff', '#2473c9', '#124274'] },
    { nameColor: 'Rot', shades: ['#ffd0d0', '#db3535', '#8a1717'] },
    { nameColor: 'Grün', shades: ['#c5f4c9', '#2f9e48', '#17602a'] },
    { nameColor: 'Violett', shades: ['#ebd0ff', '#9752bb', '#542470'] },
    { nameColor: 'Orange', shades: ['#ffe2b7', '#e88918', '#945000'] }
  ];
  const groupTypeStyles = {
    runde: { name: 'Runden', shades: ['#b2ddff', '#2473c9', '#124274'] },
    halbfinale: { name: 'Halbfinale', shades: ['#ffe2b7', '#e88918', '#945000'] },
    finale: { name: 'Finale', shades: ['#ffd0d0', '#db3535', '#8a1717'] }
  };
  const local = v => typeof v === 'object' && v ? (v.de || v.vn || '') : (v || '');
  const groupType = type => type === 'halbfinale' ? 'halbfinale' :
    ['achtelfinale', 'viertelfinale', 'platz3', 'finale'].includes(type) ? 'finale' : 'runde';
  const categoryCoordinate = (index, count, size) => -size / 2 + (index + 1) * size / (count + 1);
  function drawTimeLabel(ctx, point, radius, time) {
    ctx.save();
    ctx.font = 'bold 12px Segoe UI';
    ctx.fillStyle = '#243c50';
    ctx.textBaseline = 'middle';
    ctx.fillText(time, point.x + radius + 4, point.y);
    ctx.restore();
  }

  function courtEntries(data) {
    const configured = Array.isArray(data.COURTS) && data.COURTS.length
      ? data.COURTS : ['A', 'B', 'C'].map((id, i) => ({ id, name: 'Feld ' + (i + 1) }));
    const courts = new Map();
    const add = (id, name) => {
      if (typeof id !== 'string' || !id || courts.has(id)) return;
      courts.set(id, { id, name: local(name) || 'Court ' + id, ...courtPalette[courts.size % courtPalette.length] });
    };
    configured.forEach(c => add(c.slug || c.id, c.name));
    if (Array.isArray(data.SPIELE)) data.SPIELE.forEach(g => add(g.court, ''));
    return [...courts.values()];
  }

  function createDataset(data, mode = 'person') {
    for (const name of ['SPIELER', 'PAARE', 'GRUPPEN', 'SPIELE']) {
      if (!Array.isArray(data[name])) throw new Error('Turnierdaten fehlen: ' + name);
    }
    const players = new Map(data.SPIELER.map(p => [p.slug || p.id, p.name]));
    const pairs = new Map(data.PAARE.map(p => [p.slug || p.id, p.spieler]));
    const groups = new Map(data.GRUPPEN.map(g => [g.slug || g.id, g]));
    const courts = new Map(courtEntries(data).map(c => [c.id, c.name]));
    const label = id => {
      const g = groups.get(id);
      return local(g.beschreibung) || local(g.titel) || local(g.anzeige) || id;
    };
    const sides = (side, gameMode) => Array.isArray(side) ? side :
      typeof side === 'string' && side ? (gameMode === 'doppel' ? pairs.get(side) : [side]) : [];
    const points = [], warnings = [];
    let unknown = 0;
    data.SPIELE.forEach((g, index) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(g.spielDatum || '') ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(g.zeit || '') || g.zeit === '00:00' ||
          typeof g.court !== 'string' || !g.court.trim()) {
        warnings.push('Spiel ' + (index + 1) + ': Datum, Uhrzeit oder Feld fehlt.');
        return;
      }
      if (!groups.has(g.gruppe)) {
        warnings.push('Spiel ' + (index + 1) + ': Gruppe "' + g.gruppe + '" ist unbekannt.');
        return;
      }
      const a = sides(g.a, g.modus), b = sides(g.b, g.modus);
      if (!a || !b || [...a, ...b].some(id => !players.has(id))) {
        warnings.push('Spiel ' + (index + 1) + ': Person oder Paar ist unbekannt.');
        return;
      }
      if (!a.length) unknown++;
      if (!b.length) unknown++;
      const text = ids => ids.length ? ids.map(id => players.get(id)).join(' & ') : 'noch offen';
      const knockout = ['achtelfinale', 'viertelfinale', 'halbfinale', 'platz3', 'finale']
        .includes(groups.get(g.gruppe).typ);
      [a, b].forEach((side, sideIndex) => {
        if (knockout && sideIndex === 1 && !a.length && !b.length) return;
        const participants = !side.length
          ? [{ id: 'unknown:' + index + (knockout ? '' : ':' + sideIndex), open: true, members: [],
              name: (local(groups.get(g.gruppe).anzeige) || g.gruppe) +
              ' · ' + g.spielDatum.split('-').reverse().join('.') + ' ' + g.zeit +
              ' · ' + courts.get(g.court) +
              (knockout ? '' : ' · Seite ' + (sideIndex ? 'B' : 'A')) }]
          : mode === 'participant' && g.modus === 'doppel'
            ? [{ id: 'pair:' + [...side].sort().join(':'), name: text(side), members: [...side] }]
            : side.map(id => ({ id, name: players.get(id), members: [id] }));
        for (const participant of participants) points.push({
          ...participant, group: g.gruppe, groupName: label(g.gruppe),
          groupType: groupType(groups.get(g.gruppe).typ),
          date: g.spielDatum, time: g.zeit, court: g.court, gameId: index,
          match: text(a) + ' gegen ' + text(b)
        });
      });
    });
    return { points, unknown, warnings };
  }

  function createTimeAxis(times) {
    const minute = key => Number(key.slice(11, 13)) * 60 + Number(key.slice(14, 16));
    const dayOffsets = new Map();
    let offset = 0;
    for (const day of [...new Set(times.map(t => t.slice(0, 10)))]) {
      const dayTimes = times.filter(t => t.startsWith(day));
      const first = minute(dayTimes[0]), last = minute(dayTimes[dayTimes.length - 1]);
      dayOffsets.set(day, offset - first);
      offset += last - first + 60;
    }
    const position = key => dayOffsets.get(key.slice(0, 10)) + minute(key);
    const origin = new Date(Date.parse(times[0].replace(' ', 'T') + ':00Z') - 60 * 60 * 1000)
      .toISOString().slice(0, 16).replace('T', ' ');
    return { position, origin, min: position(times[0]) - 60, max: position(times[times.length - 1]) };
  }

  const collator = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
  function participantEntries(points) {
    return [...new Map(points.map(p => [p.id, p])).values()]
      .sort((a, b) => Number(!!a.open) - Number(!!b.open) ||
        (a.open ? a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.court.localeCompare(b.court) : 0) ||
        collator.compare(a.name, b.name) || collator.compare(a.id, b.id))
      .map(p => [p.id, p.name]);
  }

  function highlightMatcher(points, selection) {
    if (!selection) return () => true;
    if (selection.type === 'group') return point => point.group === selection.value;
    if (selection.type === 'court') return point => point.court === selection.value;
    if (selection.type === 'time') return point => point.date + ' ' + point.time === selection.value;
    const selected = points.find(point => point.id === selection.value);
    if (!selected) return () => false;
    if (!selected.members.length) return point => point.gameId === selected.gameId;
    if (selected.members.length === 1) return point => point.members.includes(selected.members[0]);
    return point => point.id === selected.id;
  }

  function participantTimeline(points, selection) {
    if (!selection || selection.type !== 'person') return [];
    const selected = points.find(point => point.id === selection.value);
    if (!selected || selected.open || !selected.members.length) return [];
    return points.filter(highlightMatcher(points, selection))
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.gameId - b.gameId);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createDataset, createTimeAxis, participantEntries, highlightMatcher, courtEntries, groupType, participantTimeline, categoryCoordinate, drawTimeLabel };
    return;
  }

  const $ = id => document.getElementById(id);
  const canvas = $('chart'), ctx = canvas.getContext('2d'), tooltip = $('tooltip');
  const dateSelect = $('date'), modeSelect = $('mode'), zAxisSelect = $('z-axis');
  const highlightSelect = $('highlight'), valueSelect = $('value');
  const courts = new Map(courtEntries(window).map(c => [c.id, c]));
  const option = (select, value, text) => select.add(new Option(text, value));
  const dateLabel = date => date.split('-').reverse().join('.');
  const timeKey = p => p.date + ' ' + p.time;
  const timeLabel = key => dateLabel(key.slice(0, 10)) + ' ' + key.slice(11);
  let dataset, points, hover = null, labelHits = [], hitPoints = [];
  let yaw = -.55, pitch = -.3, zoom = 1, panX = 0, panY = 0, moveMode = false, swapped = false, dragging = false;

  if (window.TURNIER && local(window.TURNIER.titel)) {
    $('subtitle').textContent = local(window.TURNIER.titel) + ' · Personen, Uhrzeiten und ' +
      (zAxisSelect.value === 'court' ? 'Spielfelder' : 'Gruppen');
    document.title = 'Spielplan in 3D · ' + local(window.TURNIER.titel);
  } else {
    $('error').textContent = 'Turnierkonfiguration oder Turniertitel fehlt. Bei lokalen Dateien den Turniercode mit ?turnier=… angeben.';
    $('error').hidden = false;
    return;
  }
  function updateLegend() {
    const legend = $('legend');
    legend.replaceChildren();
    const entries = zAxisSelect.value === 'court'
      ? [...new Set(dayPoints().map(p => p.groupType))]
        .sort((a, b) => Object.keys(groupTypeStyles).indexOf(a) - Object.keys(groupTypeStyles).indexOf(b))
        .map(type => [groupTypeStyles[type].name, groupTypeStyles[type]])
      : [...courts.values()].map(court => [court.name + ' · ' + court.nameColor, court]);
    entries.forEach(([name, style]) => {
      const item = document.createElement('span'), dot = document.createElement('i');
      dot.textContent = '●';
      dot.style.color = style.shades[1];
      item.append(dot, ' ' + name);
      legend.append(item);
    });
    $('subtitle').textContent = local(window.TURNIER.titel) + ' · Personen, Uhrzeiten und ' +
      (zAxisSelect.value === 'court' ? 'Spielfelder' : 'Gruppen');
  }

  function load() {
    try { dataset = createDataset(window, modeSelect.value); }
    catch (error) {
      $('error').textContent = error.message;
      $('error').hidden = false;
      return;
    }
    $('error').textContent = dataset.warnings.join(' ');
    $('error').hidden = !dataset.warnings.length;
    points = dataset.points;
    const previousDate = dateSelect.value;
    dateSelect.replaceChildren();
    option(dateSelect, '', 'Alle Spieltage');
    [...new Set(points.map(p => p.date))].sort().forEach(date => option(dateSelect, date, dateLabel(date)));
    if ([...dateSelect.options].some(o => o.value === previousDate)) dateSelect.value = previousDate;
    populateValues();
  }

  function dayPoints() {
    return points.filter(p => !dateSelect.value || p.date === dateSelect.value);
  }

  function populateValues() {
    const previous = valueSelect.value, type = highlightSelect.value, visible = dayPoints();
    updateLegend();
    valueSelect.replaceChildren();
    option(valueSelect, '', 'Keine Hervorhebung');
    let entries;
    if (type === 'person') entries = participantEntries(visible);
    else if (type === 'group') entries = [...new Map(visible.map(p => [p.group, p.groupName]))];
    else if (type === 'court') entries = [...new Map(visible.map(p => [p.court, courts.get(p.court).name]))];
    else entries = [...new Set(visible.map(timeKey))].sort().map(key => [key, timeLabel(key)]);
    if (type === 'group' || type === 'court') entries.sort((a, b) => collator.compare(a[1], b[1]));
    entries.forEach(([id, name]) => option(valueSelect, id, name));
    if ([...valueSelect.options].some(o => o.value === previous)) valueSelect.value = previous;
    hover = null;
    render();
  }

  function selectedHighlight() {
    return valueSelect.value ? { type: highlightSelect.value, value: valueSelect.value } : null;
  }

  function render() {
    tooltip.hidden = true;
    const rect = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    const visible = dayPoints(), active = selectedHighlight() || hover;
    const matches = highlightMatcher(visible, active);
    const highlighted = visible.filter(matches).length;
    $('status').textContent = visible.length + ' Kugeln' +
      (active ? ', davon ' + highlighted + ' hervorgehoben' : '') +
      '. Offene Spiele tragen die Spielbezeichnung.';
    labelHits = []; hitPoints = [];
    if (!visible.length) {
      ctx.fillStyle = '#405b70'; ctx.font = '16px Segoe UI';
      ctx.fillText('Keine Spiele für diese Auswahl.', 20, 35);
      return;
    }
    const people = participantEntries(visible);
    const groups = [...new Map(visible.map(p => [p.group, p.groupName]))]
      .sort((a, b) => collator.compare(a[1], b[1]));
    const zMode = zAxisSelect.value;
    const zEntries = zMode === 'court'
      ? [...new Map(visible.map(p => [p.court, courts.get(p.court).name]))]
        .sort((a, b) => collator.compare(a[1], b[1]))
      : groups;
    const times = [...new Set(visible.map(timeKey))].sort();
    const timeAxis = createTimeAxis(times);
    const axis = (i, n, size) => n === 1 ? 0 : -size / 2 + i * size / (n - 1);
    const xSize = Math.max(540, swapped ? times.length * 22 : people.length * 22);
    const ySize = Math.max(400, swapped ? people.length * 18 : times.length * 18);
    const zSize = Math.max(370, zEntries.length * 28);
    const personCoordinate = i => categoryCoordinate(i, people.length, swapped ? ySize : xSize);
    const timeCoordinate = value => axis(value - timeAxis.min, timeAxis.max - timeAxis.min + 1, swapped ? xSize : ySize);
    const scale = Math.min(rect.width / (xSize + zSize * .65 + 300), rect.height / (ySize + 350)) * zoom;
    function project(x, y, z) {
      const rx = x * Math.cos(yaw) - z * Math.sin(yaw);
      const rz = x * Math.sin(yaw) + z * Math.cos(yaw);
      const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
      return { x: rect.width / 2 + 60 + panX + rx * scale, y: rect.height / 2 - 35 + panY - ry * scale,
        depth: y * Math.sin(pitch) + rz * Math.cos(pitch) };
    }
    function line(a, b, color = '#b7cbd9') {
      const p = project(...a), q = project(...b);
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
    const labels = [];
    function label(text, p, type, value, angle = 0) {
      labels.push({ text, x: p.x, y: p.y, type, value, angle,
        isActive: !!active && active.type === type && active.value === value });
    }
    const left = -xSize / 2, bottom = -ySize / 2, back = -zSize / 2;
    line([left, bottom, back], [xSize / 2, bottom, back], '#526f84');
    line([left, bottom, back], [left, ySize / 2, back], '#526f84');
    line([left, bottom, back], [left, bottom, zSize / 2], '#526f84');
    ctx.fillStyle = '#243c50'; ctx.font = 'bold 13px Segoe UI';
    const xTitle = project(xSize / 2, bottom, back), yTitle = project(left, ySize / 2, back);
    const zTitle = project(left, bottom, zSize / 2);
    const personTitle = modeSelect.value === 'person' ? 'Personen' : 'Teilnehmer';
    ctx.fillText((swapped ? 'Uhrzeit' : personTitle) + ' (X)', xTitle.x + 8, xTitle.y);
    ctx.fillText((swapped ? personTitle : 'Uhrzeit') + ' (Y)', yTitle.x, yTitle.y - 20);
    ctx.fillText((zMode === 'court' ? 'Spielfelder' : 'Gruppen') + ' (Z)', zTitle.x + 8, zTitle.y - 20);
    ctx.font = '12px Segoe UI';
    people.forEach(([id, name], i) => {
      const coordinate = personCoordinate(i);
      const p = swapped ? project(left, coordinate, back) : project(coordinate, bottom, back);
      if (swapped) label(name, { x: p.x - ctx.measureText(name).width - 10, y: p.y + 4 }, 'person', id);
      else label(name, { x: p.x - 3, y: p.y + 13 }, 'person', id, Math.PI / 3);
    });
    zEntries.forEach(([id, name], i) => {
      const p = project(left, bottom, categoryCoordinate(i, zEntries.length, zSize));
      label(name, { x: p.x + 5, y: p.y - 5 }, zMode === 'court' ? 'court' : 'group', id, 1.15);
    });
    [timeAxis.origin, ...times].forEach((key, index) => {
      const coordinate = timeCoordinate(index ? timeAxis.position(key) : timeAxis.min);
      if (swapped) line([coordinate, bottom, back], [coordinate, ySize / 2, back], '#e3edf3');
      else line([left, coordinate, back], [xSize / 2, coordinate, back], '#e3edf3');
      const p = swapped ? project(coordinate, bottom, back) : project(left, coordinate, back);
      const type = index ? 'time' : null;
      if (swapped) label(timeLabel(key), { x: p.x - 3, y: p.y + 13 }, type, key, Math.PI / 3);
      else label(timeLabel(key), { x: p.x - 115, y: p.y + 4 }, type, key);
    });
    const positions = visible.map(p => {
      const person = personCoordinate(people.findIndex(v => v[0] === p.id));
      const time = timeCoordinate(timeAxis.position(timeKey(p)));
      const x = swapped ? time : person, y = swapped ? person : time;
      const zValue = zMode === 'court' ? p.court : p.group;
      const z = categoryCoordinate(zEntries.findIndex(v => v[0] === zValue), zEntries.length, zSize);
      return { data: p, projected: project(x, y, z) };
    }).sort((a, b) => a.projected.depth - b.projected.depth);
    const timeline = participantTimeline(visible, selectedHighlight());
    if (timeline.length > 1) {
      const projectedByPoint = new Map(positions.map(item => [item.data, item.projected]));
      ctx.save();
      ctx.strokeStyle = '#a00000';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      timeline.forEach((point, index) => {
        const position = projectedByPoint.get(point);
        if (!position) return;
        if (index === 0) ctx.moveTo(position.x, position.y);
        else ctx.lineTo(position.x, position.y);
      });
      ctx.stroke();
      ctx.restore();
    }
    const radius = Math.max(4, Math.min(14, 8 * scale));
    positions.forEach(item => {
      const p = item.projected, selected = matches(item.data);
      const shades = zMode === 'court'
        ? groupTypeStyles[item.data.groupType].shades
        : courts.get(item.data.court).shades;
      ctx.save();
      ctx.globalAlpha = active && !selected ? .15 : 1;
      if (active && selected) { ctx.shadowColor = shades[1] === '#f4f6f7' ? '#718693' : shades[1]; ctx.shadowBlur = 14; }
      const gradient = ctx.createRadialGradient(p.x - radius * .3, p.y - radius * .3, 0, p.x, p.y, radius);
      gradient.addColorStop(0, shades[0]); gradient.addColorStop(.45, shades[1]); gradient.addColorStop(1, shades[2]);
      ctx.fillStyle = gradient; ctx.strokeStyle = shades[1] === '#f4f6f7' ? '#758995' : '#fff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (active && selected) drawTimeLabel(ctx, p, radius, item.data.time);
      hitPoints.push({ x: p.x, y: p.y, radius: Math.max(radius, 8), data: item.data });
    });
    labels.sort((a, b) => Number(a.isActive) - Number(b.isActive)).forEach(item => {
      ctx.save(); ctx.translate(item.x, item.y); ctx.rotate(item.angle);
      ctx.font = item.isActive ? 'bold 14px Segoe UI' : '12px Segoe UI';
      const width = ctx.measureText(item.text).width;
      if (item.isActive) {
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.fillRect(-2, -15, width + 4, 19);
      }
      ctx.fillStyle = item.isActive ? '#a00000' : '#405b70';
      ctx.fillText(item.text, 0, 0); ctx.restore();
      if (item.type) labelHits.push({ ...item, width });
    });
  }

  function hitLabel(x, y) {
    let best, distance = Infinity;
    for (const p of labelHits) {
      const dx = x - p.x, dy = y - p.y;
      const localX = dx * Math.cos(p.angle) + dy * Math.sin(p.angle);
      const localY = -dx * Math.sin(p.angle) + dy * Math.cos(p.angle);
      if (localX >= -3 && localX <= p.width + 3 && localY >= -14 && localY <= 4 &&
          Math.abs(localY + 5) <= distance) {
        best = p;
        distance = Math.abs(localY + 5);
      }
    }
    return best;
  }

  function showPoint(x, y) {
    const hit = hitPoints.slice().reverse().find(p => Math.hypot(p.x - x, p.y - y) <= p.radius + 3);
    if (!hit) { tooltip.hidden = true; return false; }
    const p = hit.data;
    tooltip.textContent = p.name + '\n' + dateLabel(p.date) + ' ' + p.time + ' · ' + courts.get(p.court).name +
      '\n' + p.groupName + '\n' + p.match;
    tooltip.hidden = false;
    tooltip.style.left = Math.max(0, Math.min(canvas.clientWidth - tooltip.offsetWidth, x + 12)) + 'px';
    tooltip.style.top = Math.max(0, Math.min(canvas.clientHeight - tooltip.offsetHeight, y + 12)) + 'px';
    return true;
  }

  const pointers = new Map();
  let lastDistance = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) dragging = false;
    canvas.classList.add('dragging');
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]; lastDistance = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  canvas.addEventListener('pointermove', e => {
    const old = pointers.get(e.pointerId);
    if (!old) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (selectedHighlight()) {
        showPoint(x, y);
        return;
      }
      const hit = hitLabel(x, y);
      if ((hit?.type || '') !== (hover?.type || '') || (hit?.value || '') !== (hover?.value || '')) {
        hover = hit ? { type: hit.type, value: hit.value } : null;
        render();
      }
      if (!hit) showPoint(x, y);
      return;
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      const dx = e.clientX - old.x, dy = e.clientY - old.y;
      if (dx || dy) {
        if (moveMode || e.shiftKey) { panX += dx; panY += dy; }
        else { yaw += dx * .008; pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * .008)); }
        dragging = true;
      }
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastDistance) zoom = Math.max(.5, Math.min(8, zoom * d / lastDistance));
      lastDistance = d; dragging = true;
    }
    hover = null; render();
  });
  canvas.addEventListener('pointerup', e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) canvas.classList.remove('dragging');
    if (!dragging) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const hit = hitLabel(x, y);
      if (selectedHighlight() && showPoint(x, y)) {
        return;
      } else if (hit) {
        highlightSelect.value = hit.type;
        populateValues();
        valueSelect.value = hit.value;
        render();
      } else if (!showPoint(x, y)) {
        valueSelect.value = '';
        hover = null;
        render();
      }
    }
  });
  canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); if (!pointers.size) canvas.classList.remove('dragging'); });
  canvas.addEventListener('pointerleave', () => {
    if (!pointers.size) { hover = null; render(); }
  });
  const changeZoom = factor => { zoom = Math.max(.5, Math.min(8, zoom * factor)); render(); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); changeZoom(Math.exp(-e.deltaY * .001)); }, { passive: false });
  canvas.addEventListener('keydown', e => {
    if (e.key.startsWith('Arrow') && (e.shiftKey || moveMode)) {
      if (e.key === 'ArrowLeft') panX -= 20;
      if (e.key === 'ArrowRight') panX += 20;
      if (e.key === 'ArrowUp') panY -= 20;
      if (e.key === 'ArrowDown') panY += 20;
    } else if (e.key === 'ArrowLeft') yaw -= .12;
    else if (e.key === 'ArrowRight') yaw += .12;
    else if (e.key === 'ArrowUp') pitch = Math.max(-1.45, pitch - .12);
    else if (e.key === 'ArrowDown') pitch = Math.min(1.45, pitch + .12);
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); changeZoom(1.2); return; }
    else if (e.key === '-') { e.preventDefault(); changeZoom(1 / 1.2); return; }
    else return;
    e.preventDefault(); hover = null; render();
  });
  $('move').addEventListener('click', () => {
    moveMode = !moveMode;
    $('move').setAttribute('aria-pressed', String(moveMode));
    $('move').setAttribute('aria-label', moveMode ? 'Modus Verschieben, zum Drehen wechseln' : 'Modus Drehen, zum Verschieben wechseln');
    $('move-label').textContent = moveMode ? 'Verschieben' : 'Drehen';
  });
  const fullscreenTarget = document.querySelector('main');
  $('fullscreen').addEventListener('click', async () => {
    const errorBox = $('fullscreen-error');
    errorBox.hidden = true;
    try {
      if (document.fullscreenElement === fullscreenTarget) await document.exitFullscreen();
      else if (fullscreenTarget.requestFullscreen) await fullscreenTarget.requestFullscreen();
      else throw new Error('Der Browser unterstützt keinen Vollbildmodus.');
    } catch (error) {
      errorBox.textContent = 'Vollbild konnte nicht geändert werden: ' + error.message;
      errorBox.hidden = false;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const fullscreen = document.fullscreenElement === fullscreenTarget;
    $('fullscreen').setAttribute('aria-pressed', String(fullscreen));
    $('fullscreen').textContent = fullscreen ? 'Vollbild beenden' : 'Vollbild';
    render();
  });
  $('zoom-in').addEventListener('click', () => changeZoom(1.2));
  $('zoom-out').addEventListener('click', () => changeZoom(1 / 1.2));
  $('swap').addEventListener('click', () => {
    swapped = !swapped;
    $('swap').setAttribute('aria-pressed', String(swapped));
    hover = null;
    render();
  });
  $('reset').addEventListener('click', () => window.location.reload());
  dateSelect.addEventListener('change', populateValues);
  modeSelect.addEventListener('change', load);
  zAxisSelect.addEventListener('change', () => { hover = null; populateValues(); });
  highlightSelect.addEventListener('change', populateValues);
  valueSelect.addEventListener('change', () => { hover = null; render(); });
  window.addEventListener('resize', render);
  load();
}());
