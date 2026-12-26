(function () {
  'use strict';

  const supplied = new URLSearchParams(location.search).get('turnier');
  const code = String(supplied || window.TURNIER_DEFAULT || '').trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(code)) {
    document.write('<p>Ungültiger oder fehlender Turniercode.</p>');
    throw new Error('Invalid tournament code');
  }

  window.TURNIER_CODE = code;
  window.turnierDataUrl = (file, prefix) => (prefix || '') + 'data-' + code + '/' + file;
  window.turnierUrl = path => {
    const url = new URL(path, location.href);
    if (code === window.TURNIER_DEFAULT) url.searchParams.delete('turnier');
    else url.searchParams.set('turnier', code);
    return url.href;
  };
  window.turnierPrepareData = () => {
    const visit = value => {
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') {
        if (value.id == null && value.slug != null) value.id = value.slug;
        Object.values(value).forEach(visit);
      }
      return value;
    };
    ['TURNIER', 'SPIELER', 'PAARE', 'COURTS', 'GRUPPEN', 'SPIELE'].forEach(name => visit(window[name]));
  };
}());
