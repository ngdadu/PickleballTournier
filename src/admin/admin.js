/* ==========================================================================
   Gemeinsame Browser-Bausteine der Admin-Seiten
   - slug(): gleiche Regeln wie slug() in admin-lib.php
   - icon(): Symbol für Frau, Mann oder divers (Symbole kommen aus admin_kopf())
   - makePick(): Eingabefeld mit Vorschlägen beim Tippen und Auswahlliste
   - timeField(): Zeitfeld HH:mm mit automatischem Doppelpunkt, 00:00 = noch unbekannt
   ========================================================================== */
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const gKey = g => (g === 'w' || g === 'm') ? g : 'd';
  const GTEXT = { w: 'Frau', m: 'Mann', d: 'divers' };
  const icon = g => {
    const k = gKey(g), image = k === 'w' ? '../assets/woman.png' : k === 'm' ? '../assets/man.png' : '';
    return '<span class="av av-' + k + '" title="' + GTEXT[k] + '">' +
      (image ? '<img src="' + image + '" alt="">' : '<svg viewBox="0 0 64 64"><use href="#ic-d"/></svg>') +
    '</span>';
  };

  function slug(t) {
    let s = String(t).trim().toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/đ/g, 'd');
    s = s.normalize('NFD').replace(/\p{Mn}+/gu, '');
    return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // Treffer im Namen hervorheben (akzentunabhängig, Zeichen für Zeichen)
  function mark(name, q) {
    if (!q) return esc(name);
    const chars = [...name], norm = chars.map(c => slug(c) || '-');
    const at = norm.join('').indexOf(q);
    if (at < 0) return esc(name);
    let pos = 0, out = '';
    chars.forEach((c, i) => {
      const len = norm[i].length, hit = pos < at + q.length && pos + len > at;
      out += hit ? '<mark>' + esc(c) + '</mark>' : esc(c);
      pos += len;
    });
    return out;
  }

  /* ---------- Auswahlfeld ----------
     opts.items()   aktuelle Auswahl: [{ id, name, icons: ['w','m'], info, tip, sub }] (tip = Tooltip, z. B. Beschreibung;
                    sub = Text rechts in der Liste statt der ID, z. B. die Beschreibung)
     opts.value     vorgewählte ID
     opts.onChange  wird nach jeder Änderung aufgerufen
     Das Feld hat .value (gewählte ID), .set(id), .input, .wrap */
  const list = document.createElement('ul');
  list.className = 'list'; list.setAttribute('role', 'listbox'); list.id = 'pick-list'; list.hidden = true;
  let openPick = null;
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(list));
  if (document.body) document.body.appendChild(list);

  list.addEventListener('mousedown', e => {
    e.preventDefault();                       // Fokus im Eingabefeld behalten
    const li = e.target.closest('li[data-i]');
    if (li && openPick) openPick.choose(Number(li.dataset.i));
  });
  addEventListener('scroll', () => openPick && openPick.place(), true);
  addEventListener('resize', () => openPick && openPick.place());

  function makePick(opts) {
    const onChange = opts.onChange || (() => {});
    const wrap = document.createElement('div');
    wrap.className = 'pick';
    wrap.innerHTML = '<span class="ico"></span><input type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pick-list" autocomplete="off">';
    const input = wrap.querySelector('input'), ico = wrap.querySelector('.ico');
    input.placeholder = opts.placeholder || 'Name tippen oder wählen';
    const pick = { wrap, input, value: '', items: [], active: -1 };
    const find = id => (opts.all ? opts.all() : opts.items()).find(x => x.id === id);

    pick.set = id => {
      const it = id ? find(id) : null;
      pick.value = it ? id : '';
      input.value = it ? it.name : '';
      input.classList.remove('bad');
      ico.innerHTML = it ? it.icons.map(icon).join('') : '';
      wrap.classList.toggle('two', !!(it && it.icons.length > 1));
      // Tooltip: Name, ID und die Beschreibung aus spieler.js (falls vorhanden)
      input.title = it ? it.name + ' (' + id + ')' + (it.tip ? '\n' + it.tip : '') : '';
    };

    function render() {
      const q = slug(input.value);
      pick.items = opts.items().filter(x => !q || slug(x.name).includes(q) || x.id.includes(q));
      pick.active = pick.items.length ? Math.max(0, pick.items.findIndex(x => x.id === pick.value)) : -1;
      list.innerHTML = pick.items.length
        ? pick.items.map((x, i) => '<li role="option" id="opt-' + i + '" aria-selected="' + (i === pick.active) + '" data-i="' + i + '"' + (x.tip ? ' title="' + esc(x.tip) + '"' : '') + '>' +
            '<span class="icons">' + x.icons.map(icon).join('') + '</span><span class="nm">' + mark(x.name, q) + '</span>' +
            (x.sub ? '<small class="ds">' + esc(x.info ? x.info + ' · ' : '') + esc(x.sub) + '</small>'
                   : '<small>' + esc(x.info ? x.info + ' · ' : '') + esc(x.id) + '</small>') + '</li>').join('')
        : '<li class="none">Nichts gefunden</li>';
      input.setAttribute('aria-activedescendant', pick.active >= 0 ? 'opt-' + pick.active : '');
      const act = list.querySelector('[aria-selected=true]');
      if (act) act.scrollIntoView({ block: 'nearest' });
    }
    function place() {
      const r = input.getBoundingClientRect();
      // mindestens 680 px breit (Platz für Name und Beschreibung), aber innerhalb des Fensters
      const w = Math.min(Math.max(r.width, 680), innerWidth - 20);
      list.style.width = w + 'px'; list.style.left = Math.max(10, Math.min(r.left, innerWidth - w - 10)) + 'px';
      const below = innerHeight - r.bottom;
      if (below < 220 && r.top > below) { list.style.top = ''; list.style.bottom = (innerHeight - r.top) + 'px'; }
      else { list.style.bottom = ''; list.style.top = r.bottom + 'px'; }
    }
    function open() {
      openPick = pick; list.hidden = false; input.setAttribute('aria-expanded', 'true');
      render(); place();
    }
    pick.close = () => {
      if (openPick === pick) { list.hidden = true; openPick = null; }
      input.setAttribute('aria-expanded', 'false');
    };
    pick.choose = i => {
      const x = pick.items[i];
      if (!x) return;
      pick.set(x.id); pick.close(); onChange(pick);
    };
    pick.place = place;

    input.addEventListener('focus', () => { input.select(); open(); });
    input.addEventListener('input', () => { pick.value = ''; ico.innerHTML = ''; wrap.classList.remove('two'); open(); onChange(pick); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) { open(); return; }
        const n = pick.items.length; if (!n) return;
        pick.active = (pick.active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
        [...list.children].forEach((li, i) => li.setAttribute('aria-selected', i === pick.active));
        input.setAttribute('aria-activedescendant', 'opt-' + pick.active);
        list.children[pick.active].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        if (!list.hidden) { e.preventDefault(); pick.choose(pick.active); }
      } else if (e.key === 'Escape') {
        pick.close();
      } else if (e.key === 'Tab' && !list.hidden && input.value && !pick.value) {
        pick.choose(pick.active);
      }
    });
    input.addEventListener('blur', () => {
      pick.close();
      if (pick.value) { const it = find(pick.value); input.value = it ? it.name : ''; return; }
      if (!input.value.trim()) return;
      // genau ein passender Name: übernehmen, sonst als ungültig markieren
      const q = slug(input.value);
      const exact = opts.items().filter(x => slug(x.name) === q || x.id === q);
      if (exact.length === 1) { pick.set(exact[0].id); onChange(pick); }
      else input.classList.add('bad');
    });

    pick.set(opts.value || '');
    return pick;
  }

  /* ---------- Zeitfeld HH:mm ----------
     Ziffern tippen, der Doppelpunkt kommt von selbst (1530 -> 15:30, 930 -> 9:30).
     Beim Verlassen wird auf HH:mm ergänzt (9 -> 09:00), leer = 00:00 (noch unbekannt). */
  function formatTime(raw) {
    const v = String(raw);
    const i = v.indexOf(':');
    if (i >= 0) return v.slice(0, i).replace(/\D/g, '').slice(0, 2) + ':' + v.slice(i + 1).replace(/\D/g, '').slice(0, 2);
    const d = v.replace(/\D/g, '').slice(0, 4);
    const h = d[0] > '2' ? 1 : 2;   // erste Ziffer 3 bis 9: einstellige Stunde
    return d.length > h ? d.slice(0, h) + ':' + d.slice(h, h + 2) : d;
  }
  function normalizeTime(input) {
    const v = formatTime(input.value.trim());
    let out = '00:00';
    if (v) {
      let [h, m = ''] = v.split(':');
      h = (h || '0').padStart(2, '0');
      m = m.length === 0 ? '00' : m.length === 1 ? m + '0' : m;
      out = h + ':' + m;
    }
    const ok = /^([01]\d|2[0-3]):[0-5]\d$/.test(out);
    input.value = out;
    input.classList.toggle('bad', !ok);
    input.classList.toggle('unset', out === '00:00');
    return ok;
  }
  function timeField(input) {
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      const old = input.value, pos = input.selectionStart;
      const digits = old.slice(0, pos).replace(/\D/g, '').length;
      input.value = formatTime(old);
      // Cursor hinter dieselbe Ziffer setzen (und hinter einen selbst getippten Doppelpunkt)
      let p = 0;
      for (let n = 0; p < input.value.length && n < digits; p++) if (/\d/.test(input.value[p])) n++;
      if (input.value[p] === ':' && old[pos - 1] === ':') p++;
      input.setSelectionRange(p, p);
      input.classList.remove('bad', 'unset');
    });
    input.addEventListener('blur', () => normalizeTime(input));
    normalizeTime(input);
  }
  timeField.normalize = normalizeTime;

  window.Admin = { esc, slug, icon, gKey, makePick, timeField };
})();
