// Everything on the page comes from data.json. Text is set with textContent,
// so nothing in the file is ever read as HTML.
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text != null) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

fetch('data.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(render)
  .catch(() => {
    $('main').prepend(el('p', 'Could not load data.json. Open this page through a web server, not as a file.', 'error'));
  });

function render(d) {
  document.title = d.name;
  document.querySelectorAll('[data-k]').forEach(e => { e.textContent = d[e.dataset.k] ?? ''; });
  (d.highlights || []).forEach(t => $('highlights').append(el('span', t)));

  // Download: one tab per APK. download/ is a Cloudflare function (functions/ at the repo root)
  // that streams the latest GitHub release, so the link never points at github.com.
  const base = 'download/';
  let sha = '';
  const pick = i => {
    const a = d.apks[i];
    $('btn').href = base + a.file;
    $('btn-meta').textContent = `${a.file} · ${a.size}`;
    sha = a.sha256;
    $('sha').hidden = true;
    [...$('tabs').children].forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
  };
  d.apks.forEach((a, i) => {
    const b = el('button', a.label);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.onclick = () => pick(i);
    $('tabs').append(b);
  });
  pick(0);
  $('btn2').href = base + d.apks[0].file;
  $('issues').href = `https://github.com/${d.releaseRepo}/issues`;
  $('tabs').hidden = d.apks.length < 2;

  $('copy').onclick = () => {
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(sha))
      .then(() => {
        $('copy').textContent = 'Copied ✓';
        $('copy').classList.add('done');
        setTimeout(() => {
          $('copy').textContent = 'Copy SHA-256';
          $('copy').classList.remove('done');
        }, 1500);
      })
      .catch(() => {
        // Clipboard blocked: show the hash so it can be selected by hand.
        $('sha').textContent = sha;
        $('sha').hidden = false;
      });
  };

  const date = new Date(d.released + 'T00:00:00');
  $('released').textContent = 'released ' + date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  d.whatsNew.forEach(r => {
    const ul = el('ul');
    r.items.forEach(t => ul.append(el('li', t)));
    $('whatsNew').append(el('h4', 'v' + r.version), ul);
  });

  // "New in" pill from the first What's new entry.
  const nb = el('b', 'NEW');
  $('new').append(nb, document.createTextNode(` Version ${d.version} is out`));

  d.features.forEach(f => {
    const card = el('div', null, 'feat card');
    const blob = el('div', null, 'blob');
    blob.style.background = f.color;
    const img = el('img');
    img.src = `img/bear/${f.bear}.webp`;
    img.alt = '';
    img.loading = 'lazy';
    // A wide sticker (the barbell bear) fits by its width and looks small: zoom lets it match the others.
    if (f.zoom) img.style.scale = f.zoom;
    blob.append(img);
    card.append(blob, el('h3', f.title), el('p', f.text));
    if (f.tags) {
      const tags = el('div', null, 'tags');
      f.tags.forEach(([t, c]) => { const s = el('span', t); s.style.background = c; tags.append(s); });
      card.append(tags);
    }
    $('features-grid').append(card);
  });

  d.moods.forEach(m => {
    const div = el('div', null, 'mood');
    const img = el('img');
    img.src = `img/icon/${m.icon}.webp`;
    img.alt = '';
    div.append(img, document.createTextNode(m.time));
    $('moods').append(div);
  });
  d.reminders.forEach(r => {
    const n = el('div', null, 'note');
    const t = el('div');
    t.append(el('small', r.time), el('b', r.title), document.createTextNode(r.text));
    const img = el('img');
    img.src = `img/bear/${r.img}.webp`;
    img.alt = '';
    n.append(t, img);
    $('reminders').append(n);
  });

  d.install.forEach(t => $('install').append(el('li', t)));

  d.faq.forEach(f => {
    const det = el('details', null, 'fold');
    det.append(el('summary', f.q), el('p', f.a, 'sub'));
    $('faqs').append(det);
  });
  d.privacy.forEach(t => $('privacy-list').append(el('li', t)));
  // A link to #privacy lands on it open.
  if (location.hash === '#privacy') {
    $('privacy').open = true;
    $('privacy').scrollIntoView();
  }

  const links = [
    { label: 'Releases', url: `https://github.com/${d.releaseRepo}/releases` },
    ...d.links
  ];
  links.forEach(l => {
    const a = el('a', l.label);
    a.href = l.url;
    a.rel = 'noopener';
    $('links').append(a);
  });
}
