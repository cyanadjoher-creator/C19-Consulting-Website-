/* C19 Consulting. Every page has its own URL, and the browser's back and
   forward buttons work (History API). All content comes from /content.json,
   which the admin panel edits. */
(() => {
  'use strict';

  const EMAIL = 'cyana@c19consulting.com';
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#main'), header = $('#header'), footer = $('#footer');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (src, alt = '', eager) => src ? `<img src="${esc(src)}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">` : '';
  const short = slug => slug.replace(/^[pwf]-/, '');
  const byShort = (list, s) => list.find(x => short(x.slug) === s);

  let C = null;            // content.json
  let draft = {};          // values carried to the contact form, never put in the URL

  const NAV = [['/', 'Home'], ['/information', 'Information'], ['/work', 'Work'], ['/writing', 'Research and editorial'], ['/solutions', 'Solutions']];

  /* ---------- data ---------- */
  const projects = () => {
    const order = C.workOrder || [];
    const rest = Object.keys(C.collection).filter(k => !order.includes(k));
    return [...order, ...rest].filter(k => C.collection[k] && !C.collection[k].hidden).map(slug => ({ slug, ...C.collection[slug] }));
  };
  const feral = () => (C.feral || []).filter(f => !f.hidden);
  const writing = () => (C.writing || []).filter(w => !w.hidden);
  const label = cat => (C.workCategoryLabels || {})[cat] || cat;
  const inCat = (p, cat) => p.category === cat || (p.alsoIn || []).includes(cat);
  const gallery = e => (e.gallery || []).slice(Number(e.coverInGallery) || 0);

  /* ---------- shared parts ---------- */
  const links = list => (list || []).map(([t, u]) => `<a class="under" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('');
  const steps = list => `<ol class="approach">${(list || []).map(([t, x], i) => `<li><span>${String(i + 1).padStart(2, '0')}</span><span>${esc(t)}</span><span>${esc(x)}</span></li>`).join('')}</ol>`;
  const insta = (u, who, label = 'Instagram') => `<a href="${esc(u)}" target="_blank" rel="noopener" title="${who}" aria-label="${label}, ${who}">${label}</a>`;
  const social = (url, text) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>` : `<span>${text}</span>`;

  function renderHeader(path) {
    const section = '/' + path.split('/')[1];
    header.innerHTML = `
      <a class="brand" href="/"><img src="/assets/logo.png" alt=""><span>C19 Consulting</span></a>
      <button class="menu-btn" type="button" aria-label="Menu, main navigation" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav class="nav" id="nav" aria-label="Main">
        ${NAV.map(([h, t]) => `<a href="${h}"${h === section ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
        <span class="place">Paris / Tokyo</span>
        <a class="contact" href="/contact"${path === '/contact' ? ' aria-current="page"' : ''}>Contact</a>
      </nav>`;
    header.classList.remove('open');
  }

  function renderFooter() {
    const s = C.site;
    footer.innerHTML = `
      <div class="footer-cols">
        <div><h2>Contact</h2><ul><li><a href="mailto:${EMAIL}" aria-label="Mail, ${EMAIL}">Mail</a></li><li>${insta(s.c19InstagramUrl, '@c19_consulting', 'C19 Instagram')}</li><li>${insta(s.instagramUrl, '@notcyana')}</li><li>${social(s.linkedinUrl, 'LinkedIn')}</li></ul></div>
        <div><h2>Index</h2><ul>${NAV.slice(1).map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>
        <div><h2>Studio</h2><ul><li>C19 Consulting</li><li>75009 Paris</li><li>Paris / Tokyo</li></ul></div>
        <div><h2>Company</h2><ul><li><a href="/legal">Legal notice</a></li></ul></div>
      </div>
      <div class="footer-base"><span>Paris / Tokyo</span><span>© 2026 C19 Consulting</span></div>`;
  }

  /* ---------- pages ---------- */
  function home() {
    const s = C.site;
    const work = C.featuredSlugs.filter(k => C.collection[k]).map(slug => ({ slug, ...C.collection[slug] }));
    const pieces = (C.homeFeralSlugs || []).map(k => feral().find(f => f.slug === k)).filter(Boolean);
    return ['', `
      <h1 class="skip">C19 Consulting</h1>
      <section class="hero">
        <a class="cheval" href="/information" aria-label="Information">${img(s.heroImage, 'Black horse in motion inside a Fibonacci spiral', true)}</a>
        <div class="hero-cap"><p>${esc(s.heroCaption)}</p><a href="/information">&gt; Information</a></div>
      </section>
      <section class="intro"><p>About</p><p>${esc(s.heroHeadline)}</p></section>
      <section class="home-sec">
        <div class="sec-head"><h2>Selected work</h2><a href="/work" aria-label="View all selected work">&gt; View all</a></div>
        <div class="grid">${work.map(p => `
          <a class="tile" href="/work/${short(p.slug)}"><span class="im">${img(p.homeImage || p.image)}${p.logo && !p.homeImage ? `<img class="logo" src="${esc(p.logo)}" alt="">` : ''}</span>
            <span class="cap"><span>${esc(p.featuredTitle || p.title)}</span><span>${esc(p.featuredSubtitle || [p.client, p.year].filter(Boolean).join(', '))}</span></span></a>`).join('')}</div>
      </section>
      <section class="home-sec services">
        <div class="sec-head"><h2>What C19 Consulting does</h2><a href="/information">&gt; Information</a></div>
        <div class="grid">${C.services.map(v => `
          <div class="svc"><span class="im">${img(v.image, v.imageAlt)}</span>
            <div class="cap"><span>${esc(v.name)}</span><span>${esc(v.tags)}</span><span class="desc">${esc(v.desc)}</span>${v.link ? `<a class="more" href="${esc(v.link[1])}" aria-label="${esc(v.link[0])}: ${esc(v.name)}">&gt; ${esc(v.link[0])}</a>` : ''}</div></div>`).join('')}</div>
        <p class="approach-intro">${esc(C.approachIntro)}</p>
        ${steps(C.approach)}
      </section>
      <section class="home-sec">
        <div class="sec-head"><h2>Research and editorial</h2><a href="/writing" aria-label="View all research and editorial">&gt; View all</a></div>
        <div class="grid six">${pieces.map(f => `
          <a class="tile" href="/writing/${short(f.slug)}"><span class="im">${img(f.image)}</span><span class="cap"><span>${esc(f.homeTitle || f.title)}</span></span></a>`).join('')}</div>
      </section>
      <section class="cta">
        <p>${esc(s.closingCTA)}</p><p class="grey">${esc(s.collaborationLine)}</p>
        <form data-form="start"><label>Email<input type="email" name="email" autocomplete="email"></label><button type="submit">Get in touch</button></form>
      </section>`];
  }

  /* Sorting: "selection" is the hand-set order (workOrder). */
  function work(params) {
    const all = projects(), cats = C.workCategories;
    const cat = cats[Number(params.get('category')) - 1];
    const az = params.get('sort') === 'name';
    let list = cat ? all.filter(p => inCat(p, cat)) : all;
    if (az) list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    const url = (c, sort) => { const q = new URLSearchParams(); if (c) q.set('category', c); if (sort) q.set('sort', 'name'); return '/work' + (String(q) ? '?' + q : ''); };
    const cur = cat ? cats.indexOf(cat) + 1 : 0;
    const f = (i, name) => `<a href="${url(i, az)}" data-keep${i === cur ? ' aria-current="true"' : ''}>${esc(name)}</a>`;
    return ['Work', `
      <div class="bar"><h1>Work</h1>
        <span class="r"><a class="grey" href="${url(cur, !az)}" data-keep>Sort by: ${az ? 'name' : 'selection'}</a><button type="button" data-filter aria-expanded="true">Filter</button></span></div>
      <nav class="filters" aria-label="Filter projects">${f(0, 'All')}${cats.map((c, i) => f(i + 1, label(c))).join('')}</nav>
      ${cat && (C.workCategoryNotes || {})[cat] ? `<p class="note">${esc(C.workCategoryNotes[cat])}</p>` : ''}
      <div class="grid work">${list.map((p, i) => `
        <a class="tile" href="/work/${short(p.slug)}"><span class="im">${img(p.cardImage || p.image, '', i < 4)}</span>
          <span class="cap"><span>${esc(p.title)}</span><span>${esc(label(cat || p.category))}</span><span class="bul">${esc((p.cardBullets || []).join(', '))}</span></span></a>`).join('')}</div>`];
  }

  function detail(e, back, kind, rows, body) {
    return [e.title, `
      <article class="wrap">
        <a class="grey" href="${back[0]}" data-back>← Back to ${back[1]}</a>
        <div class="detail">
          <div class="cover"${e.image ? '' : ' style="aspect-ratio:3/4"'}>${img(e.image, e.title, true)}</div>
          <div>${e.logo ? `<img class="logo" src="${esc(e.logo)}" alt="FORM">` : ''}<p class="grey">${esc(kind)}</p><h1 class="title">${esc(e.title)}</h1>
            ${rows.length ? `<dl class="meta">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
            <p class="body">${esc(body)}</p>
            ${(e.process || []).length ? `<h2 class="process">Process</h2><dl class="meta">${e.process.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
            ${(e.links || []).length ? `<p class="links">${links(e.links)}</p>` : ''}</div>
        </div>
        ${e.video ? `<figure class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(e.video.id)}" title="${esc(e.video.title)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>${esc(e.video.title)}</figcaption></figure>` : ''}
        ${gallery(e).length ? `<div class="gallery${e.spreads ? ' spreads' : back[0] === '/work' ? ' small' : ''}">${gallery(e).map((u, i, a) => img(u, `${e.title}, ${e.spreads ? 'spread' : 'image'} ${i + 1} of ${a.length}`)).join('')}</div>` : ''}
      </article>`];
  }

  function project(s) {
    const p = byShort(projects(), s);
    if (!p) return missing();
    const rows = [['Client', p.client], ['Collaborator', p.collaborator], ['Year', p.year], ['Services', p.services], ['Location', p.location], ['Status', p.status]].filter(r => r[1]);
    return detail(p, ['/work', 'work'], [p.category, ...(p.alsoIn || [])].map(label).join(', '), rows, p.desc);
  }

  function piece(s) {
    const f = byShort(feral(), s);
    if (f) return detail(f, ['/writing#feral', 'FERAL.20290719'], 'Article', f.year ? [['Year', f.year]] : [], f.summary);
    const w = byShort(writing().filter(x => !x.href && x.kind !== 'research'), s);
    if (!w) return missing();
    return detail(w, ['/writing', 'research and editorial'], w.kind === 'research' ? 'Research' : 'Editorial work', [['Published', w.venue], ['Year', w.year]].filter(r => r[1]), w.summary);
  }

  function writingPage() {
    const rows = kind => writing().filter(w => (w.kind === 'research') === (kind === 'research')).map(w => {
      const cells = `<span>${esc(w.num)}</span><span>${esc(w.title)}</span><span>${esc(w.venue)}</span><span>${esc(w.year)}</span>`;
      /* PhD research is a list of references: no page behind it, so no link. */
      return kind === 'research' ? `<li><div class="row">${cells}</div></li>`
        : `<li><a class="row" href="${w.href || (w.slug === 'w-feral' ? '#feral' : '/writing/' + short(w.slug))}">${cells}</a></li>`;
    }).join('');
    return ['Research and editorial', `
      <section class="w-intro"><h1>Research and editorial</h1><p>${esc(C.site.writingIntro)}</p></section>
      <section class="rows"><h2>Editorial work</h2><ul>${rows('editorial')}</ul></section>
      <section class="feral" id="feral"><h2><span>FERAL.20290719</span><span class="grey">Independent editorial</span></h2>
        <div class="grid">${feral().map(f => `
          <a class="tile" href="/writing/${short(f.slug)}"><span class="im">${img(f.image)}</span><span class="cap"><span>${esc(f.title)}</span><span>${esc(f.year)}</span></span></a>`).join('')}</div></section>
      <section class="rows" style="margin-top:84px"><h2>PhD research, communication and speaking</h2><ul>${rows('research')}</ul></section>`];
  }

  function information() {
    const s = C.site, ps = keys => keys.map(k => s[k]).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
    const li = a => `<ul class="list">${(a || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return ['Information', `
      <div class="wrap info">
        <h1 class="title">${esc(s.aboutIntro)}</h1><p class="tag">${esc(s.quote)}</p>
        <div class="cols">
          <section class="txt"><div class="rule lined"></div><h2>About</h2>${ps(['aboutPara1', 'aboutPara2', 'aboutPara3', 'aboutPara4', 'aboutPara5'])}</section>
          <section><h2 class="lined">Selected clients</h2>${li(C.clients)}
            <h2 class="lined roles">Ongoing roles</h2><p class="grey" style="margin-top:20px">Projects Cyana-Djoher Anaïs Hadjali works within, not only for.</p>${li(C.collaborators)}</section>
        </div>
        <section class="founder"><div class="txt"><h2 class="lined">${esc(s.founderHeading)}</h2>${ps(['founderPara1', 'founderPara2', 'founderPara3'])}</div>
          <div class="pic">${img(s.founderPhoto, 'Cyana-Djoher Anaïs Hadjali')}</div></section>
      </div>`];
  }

  /* The contact section: at the foot of Solutions, and on its own at /contact. */
  function contactBlock(h) {
    const s = C.site;
    return `<section id="contact">
          <p class="grey">Contact</p><${h} class="title">${esc(s.closingCTA)}</${h}>
          <div class="contact-grid">
            <div class="st"><h3>Studio</h3><p>C19 Consulting<br>75009 Paris</p><p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
              <p>${insta(s.c19InstagramUrl, '@c19_consulting', 'C19 Instagram')}<br>${insta(s.instagramUrl, '@notcyana')}<br>${social(s.linkedinUrl, 'LinkedIn')}</p><p class="grey">Paris / Tokyo. Replies within five working days.</p></div>
            <form data-form="contact"><h3>Write to C19</h3>
              <label class="field">Name<input name="name" autocomplete="name" required></label>
              <label class="field">Company / organisation<input name="company" autocomplete="organization"></label>
              <label class="field">Email<input type="email" name="email" autocomplete="email" value="${esc(draft.email)}" required></label>
              <label class="field">Message<textarea name="message" required></textarea></label>
              <button class="under" type="submit">Get in touch</button><p class="status" role="status"></p>
            </form>
          </div>
        </section>`;
  }
  const contact = () => ['Contact', `<div class="wrap sol">${contactBlock('h1')}</div>`];

  function solutions() {
    const s = C.site;
    return ['Solutions for businesses', `
      <div class="wrap sol">
        <p class="grey">Solutions for businesses</p><h1 class="title">${esc(s.solutionsIntro)}</h1>
        <h2 class="label">01 · On request</h2>
        <div class="decks">${(C.decks || []).map((d, i) => `
          <section class="deck"><div class="im">${d.image ? img(d.image, d.title) : esc(d.placeholder)}</div><h3>${esc(d.title)}</h3><p>${esc(d.desc)}</p><a class="under" href="#contact" data-deck="${i}">&gt; ${esc(d.cta)}</a></section>`).join('')}</div>
        ${[['brand-management', C.management], ['cultural-intelligence', C.intelligence]].map(([id, m], i) => m ? `<section id="${id}" class="scope"><h2 class="label">${String(i + 2).padStart(2, '0')} · ${esc(m.title)}</h2><p class="approach-intro">${esc(m.intro)}</p>${steps(m.steps)}</section>` : '').join('')}
        ${contactBlock('h2')}
      </div>`];
  }

  const legal = () => ['Legal notice', `
    <div class="wrap legal"><p class="grey">Legal notice · mentions légales</p><h1 class="title">Legal notice and privacy.</h1>
      <dl>${(C.legal || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`];

  const missing = () => ['Page not found', `<div class="wrap legal"><p class="grey">404</p><h1 class="title">This page does not exist.</h1><p style="margin-top:24px"><a href="/">&gt; Home</a></p></div>`];

  /* ---------- router ---------- */
  const ROUTES = { '/': home, '/work': work, '/writing': writingPage, '/information': information, '/solutions': solutions, '/contact': contact, '/legal': legal };
  let shown = null;        // path + query currently on screen

  function render() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const [, section, slug, extra] = path.split('/');
    const page = ROUTES[path] ? ROUTES[path](new URLSearchParams(location.search))
      : !extra && section === 'work' ? project(slug)
      : !extra && section === 'writing' ? piece(slug)
      : missing();
    renderHeader(path);
    main.innerHTML = page[1];
    setHead(path, page[0]);
    shown = location.pathname + location.search;
  }

  /* The page arrives with its own tags (build.mjs); this keeps them right when
     the visitor moves from page to page without a reload. */
  function setHead(path, name) {
    const p = SEO.pages(C).find(x => x.path === path);
    document.title = p ? p.title : `${name} | C19 Consulting`;
    const set = (sel, attr, v) => { const el = $(sel, document.head); if (el) el.setAttribute(attr, v); };
    set('meta[name=robots]', 'content', p ? 'index, follow' : 'noindex');
    if (!p) return;
    set('link[rel=canonical]', 'href', p.url);
    set('meta[name=description]', 'content', p.description);
    for (const [k, v] of [['title', p.title], ['description', p.description], ['image', p.image]]) { set(`meta[property="og:${k}"]`, 'content', v); set(`meta[name="twitter:${k}"]`, 'content', v); }
    set('meta[property="og:url"]', 'content', p.url);
    set('meta[property="og:image:alt"]', 'content', p.alt);
  }

  const saveScroll = () => history.replaceState({ ...history.state, y: scrollY }, '');
  const toHash = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); return !!t; };

  function go(url, keep) {
    const u = new URL(url, location.href);
    if (u.href === location.href) { if (!toHash()) scrollTo(0, 0); return; }
    saveScroll();
    const y = scrollY, from = location.pathname;
    history.pushState({ from }, '', u);
    if (shown !== u.pathname + u.search) { render(); if (!keep) main.focus({ preventScroll: true }); }
    if (!toHash()) scrollTo(0, keep ? y : 0);
  }

  addEventListener('popstate', e => {
    if (!C) return;
    if (shown !== location.pathname + location.search) render();
    header.classList.remove('open');
    if (e.state && typeof e.state.y === 'number') scrollTo(0, e.state.y);
    else if (!toHash()) scrollTo(0, 0);
  });

  /* Keep each history entry's scroll position current, so that back and
     forward return to the same place on the page. */
  let timer;
  addEventListener('scroll', () => { clearTimeout(timer); const at = location.href; timer = setTimeout(() => { if (at === location.href) saveScroll(); }, 120); }, { passive: true });
  addEventListener('pagehide', saveScroll);

  document.addEventListener('click', e => {
    const menu = e.target.closest('.menu-btn');
    if (menu) { menu.setAttribute('aria-expanded', header.classList.toggle('open')); return; }
    const filter = e.target.closest('[data-filter]');
    if (filter) { const f = $('.filters'); f.hidden = !f.hidden; filter.setAttribute('aria-expanded', !f.hidden); return; }

    const a = e.target.closest('a[href]');
    if (!a || !C || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
    if (a.pathname.startsWith('/admin') || a.classList.contains('skip')) return;
    e.preventDefault();
    if (a.dataset.deck) {
      const d = C.decks[a.dataset.deck], f = $('[data-form=contact]');
      if (!f.elements.message.value) f.elements.message.value = `Hello, I would like to receive the ${d.title}.`;
    }
    // "Back to…" is a real back step when the visitor came from that page.
    if ('back' in a.dataset && history.state && history.state.from === a.pathname) { history.back(); return; }
    go(a.href, 'keep' in a.dataset);
  });

  document.addEventListener('submit', e => {
    const f = e.target;
    if (!f.dataset.form) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f));
    if (f.dataset.form === 'start') { draft = { email: v.email }; go('/contact'); return; }
    const subject = `Enquiry: ${v.company || v.name}`;
    const body = `${v.message}\n\n${v.name}${v.company ? '\n' + v.company : ''}\n${v.email}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('.status', f).textContent = `Your email app should open with this message ready to send. If it does not, write to ${EMAIL}.`;
  });

  /* ---------- start ---------- */
  history.scrollRestoration = 'manual';
  fetch('/content.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      C = data;
      renderFooter();
      render();
      const y = history.state && history.state.y;
      if (typeof y === 'number') scrollTo(0, y); else toHash();
    })
    .catch(err => { console.error(err); main.innerHTML = `<p style="padding:48px 16px">The site could not load. Please refresh, or write to ${EMAIL}.</p>`; });
})();
