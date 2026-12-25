/* Title, description, canonical address and structured data of every page.
   Used twice: by build.mjs, which writes them into each HTML page so search
   engines and social networks can read them, and by site.js on each page change. */
(root => {
  const ORIGIN = 'https://www.c19consulting.com';
  const HORSE = ['/assets/cheval.jpg', 'Black horse in motion inside a Fibonacci spiral, the image of C19 Consulting'];
  const short = slug => slug.replace(/^[pwf]-/, '');
  const lower = s => /^[A-Z][a-z]/.test(s) && !/^(French|English|Japanese|Paris)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const cut = (s, n = 200) => { s = s.replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 3)).replace(/[,;:.]$/, '') + '...'; };

  const MAIN = [
    ['/', 'C19 Consulting | Cultural Strategy for Fashion, Luxury and Beauty', 'C19 Consulting is a Paris-based cultural strategy practice working with fashion, luxury and beauty brands across cultural research, cultural market research, trend analysis, brand systems and creative direction.'],
    ['/information', 'About C19 Consulting | Cultural Strategy and Creative Direction', 'Discover C19 Consulting, founded by Cyana-Djoher Anaïs Hadjali, a cultural strategy practice working across fashion, aesthetics, archives, brand development and creative direction.'],
    ['/work', 'Selected Work | C19 Consulting', 'Explore selected work by C19 Consulting across cultural intelligence, systems thinking, archives, creative direction, brand development, wholesale and editorial production.'],
    ['/writing', 'Research and Editorial | C19 Consulting', "Explore C19 Consulting's editorial, research, interviews, independent writing, PhD research, conferences and cultural projects across fashion and contemporary culture."],
    ['/solutions', 'Solutions: Cultural Intelligence, Brand Development and Creative Direction', 'C19 Consulting offers cultural market research, trend analysis, brand development, cultural intelligence, archive research, wholesale strategy and creative direction for fashion, luxury and beauty brands.'],
    ['/contact', 'Contact | C19 Consulting', 'Write to C19 Consulting, a cultural strategy practice in Paris working with brands, artists, designers and cultural organisations.'],
    ['/legal', 'Legal Notice | C19 Consulting', 'Legal notice and privacy information for the C19 Consulting website: publisher, hosting, intellectual property and personal data.'],
  ];

  function pages(C) {
    const page = (path, title, description, image, alt) => ({ path, title, description, url: ORIGIN + path, image: ORIGIN + encodeURI(image || HORSE[0]), alt: image ? alt : HORSE[1] });
    const list = MAIN.map(m => page(...m));
    for (const [slug, p] of Object.entries(C.collection)) if (!p.hidden)
      list.push(page('/work/' + short(slug), p.title + ' | C19 Consulting', p.metaDescription || `C19 Consulting's work with ${p.client} across ${lower(p.services)}.`, p.image, p.title));
    /* same rule as site.js: PhD references and entries that link elsewhere have no page */
    for (const w of C.writing) if (!w.hidden && !w.href && w.kind !== 'research' && w.slug !== 'w-feral')
      list.push(page('/writing/' + short(w.slug), w.title + ' | C19 Consulting', w.metaDescription || cut(w.summary), w.image, w.title));
    for (const f of C.feral) if (!f.hidden)
      list.push(page('/writing/' + short(f.slug), f.title + ' | C19 Consulting', f.metaDescription || (f.summary.length < 70 ? `${f.title}${/[?.!]$/.test(f.title) ? ' Published' : ', published'} on FERAL.20290719, the independent editorial platform of Cyana-Djoher Anaïs Hadjali.` : cut(`${f.title}: ${f.summary}`)), f.image, f.title));
    return list;
  }

  const SAME = ['https://www.instagram.com/c19_consulting', 'https://www.instagram.com/notcyana', 'https://www.linkedin.com/in/cyana-ana%C3%AFs-hadjali-b0488521b'];
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['ProfessionalService', 'Organization'], '@id': ORIGIN + '/#organization', name: 'C19 Consulting', url: ORIGIN + '/',
        logo: ORIGIN + '/assets/logo.png', image: ORIGIN + HORSE[0],
        description: 'C19 Consulting is a cultural strategy practice working across fashion, luxury, beauty, technology and culture.',
        email: 'cyana@c19consulting.com', founder: { '@id': ORIGIN + '/#founder' },
        address: { '@type': 'PostalAddress', addressLocality: 'Paris', postalCode: '75009', addressCountry: 'FR' },
        areaServed: ['Paris', 'Tokyo', 'France', 'Japan', 'Europe', 'International'],
        serviceType: ['Cultural strategy', 'Cultural research', 'Cultural market research', 'Trend analysis', 'Systems thinking', 'Archive research', 'Brand development', 'Creative direction', 'Wholesale strategy', 'Editorial production'],
        sameAs: SAME,
      },
      { '@type': 'Person', '@id': ORIGIN + '/#founder', name: 'Cyana-Djoher Anaïs Hadjali', jobTitle: 'Founder and Cultural Strategist', url: ORIGIN + '/information', worksFor: { '@id': ORIGIN + '/#organization' }, sameAs: SAME.slice(1) },
      { '@type': 'WebSite', '@id': ORIGIN + '/#website', name: 'C19 Consulting', url: ORIGIN + '/', inLanguage: 'en', publisher: { '@id': ORIGIN + '/#organization' } },
    ],
  };

  const SEO = { ORIGIN, pages, structured };
  if (typeof module === 'object' && module.exports) module.exports = SEO; else root.SEO = SEO;
})(globalThis);
