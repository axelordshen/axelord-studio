// Builds every page of the site in English (/) and Simplified Chinese (/zh/).
//   node src/build.mjs
// Edit the copy in src/content/, run this, then commit the result. No packages are needed.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'
import { site } from './content/site.mjs'; import { games, cast } from './content/games.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), LANGS = ['en', 'zh'], HTML = { en: 'en', zh: 'zh-Hans' }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const file = p => path.join(ROOT, p), has = p => fs.existsSync(file(p))
const ver = p => `/${p}?v=${createHash('sha256').update(fs.readFileSync(file(p))).digest('hex').slice(0, 8)}`

// width and height from a WebP header, so every picture reserves its space
function size(p) {
  const b = fs.readFileSync(file(p)), k = b.toString('latin1', 12, 16)
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1] }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
}
function img(p, alt, { sizes = '100vw', eager = false, cls = '', attrs = '' } = {}) {
  const big = `assets/img/${p}.webp`, small = `assets/img/${p}-s.webp`, [w, h] = size(big), set = has(small) ? `${ver(small)} ${size(small)[0]}w, ${ver(big)} ${w}w` : ''
  const tag = `<img src="${ver(big)}"${set ? ` srcset="${set}" sizes="${sizes}"` : ''} width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ''}${attrs}>`
  const avif = `assets/img/${p}.avif`
  return has(avif) ? `<picture><source type="image/avif" srcset="${ver(avif)}">${tag}</picture>` : tag
}
const depth = (g, n) => has(`assets/img/${g}/${n}-depth.webp`) ? ` data-depth="${ver(`assets/img/${g}/${n}-depth.webp`)}"` : ''

// the mark: a downward axe blade that reads as A, split by one diagonal cut
const L = 'M37.5 3H62.5L28.67 95.94C19.17 93.21 10.08 88.77 2 83C24 63 36.3 34 37.5 3Z', R = 'M63.81 16.95C67.66 42.59 79.34 66.03 98 83C84 93 67 99 50 99C44.82 99 39.63 98.44 34.53 97.38Z'
const mark = (cls = '') => `<svg class="mark ${cls}" viewBox="0 0 100 102" aria-hidden="true"><path d="${L}"/><path d="${R}"/></svg>`
const icon = {
  open: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  down: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg>',
  close: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M8 5v14M16 5v14"/><path class="i-play" d="M8 5l11 7-11 7z"/></svg>',
}

function page(lang, route, { title, desc, body, cls = '', tone = 'light', og = 'home', ld, robots = '', preload = '' }) {
  const s = o => o[lang], url = l => site.url + (l === 'zh' ? '/zh' : '') + route, home = lang === 'zh' ? '/zh/' : '/', o = lang === 'zh' ? 'en' : 'zh'
  const nav = [['games', '#games'], ['log', '#log'], ['how', '#how'], ['contact', '#contact']].map(([k, h]) => `<a href="${route === '/' && !robots ? '' : home}${h}">${s(site.nav[k])}</a>`).join('')
  return `<!doctype html>
<html lang="${HTML[lang]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${robots || `<link rel="canonical" href="${url(lang)}">
<link rel="alternate" hreflang="en" href="${url('en')}">
<link rel="alternate" hreflang="zh-Hans" href="${url('zh')}">
<link rel="alternate" hreflang="x-default" href="${url('en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}">
<meta property="og:image" content="${site.url}/assets/img/og/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/grenze.woff2" as="font" type="font/woff2" crossorigin>
${preload}<link rel="stylesheet" href="${ver('assets/css/site.css')}">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="${ver('assets/js/site.js')}"></script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body class="${cls}">
<a class="skip" href="#main">${s(site.skip)}</a>
<header class="top" data-tone="${tone}">
<a class="brand" href="${home}">${mark()}<span>Axelord<i> Studio</i></span></a>
<nav aria-label="${lang === 'zh' ? '主导航' : 'Main'}">${nav}</nav>
<details class="menu"><summary>${lang === 'zh' ? '菜单' : 'Menu'}</summary><div>${nav}</div></details>
<a class="lang" href="${(o === 'zh' ? '/zh' : '') + route}" hreflang="${HTML[o]}" lang="${HTML[o]}">${site.other[lang]}</a>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
<div class="foot-in">
<a class="brand" href="${home}">${mark()}<span>Axelord<i> Studio</i></span></a>
<p>${s(site.foot)}</p>
<ul>${games.map(g => `<li><a href="${home}${g.slug}/">${s(g.name)}</a></li>`).join('')}</ul>
<p class="foot-end"><span>© 2026–2027 ${site.name}</span> <span>${s(site.contact.place)}</span> <a href="mailto:${site.email}">${site.email}</a></p>
</div>
</footer>
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "2e92917d294246f3a99e131231fc29ed"}'></script>
</body>
</html>
`
}

const day = (d, lang) => { const [y, m, n] = d.split('-').map(Number); return lang === 'zh' ? `${y} 年 ${m} 月 ${n} 日` : `${site.months.en[m - 1]} ${n}, ${y}` }
const time = (d, lang) => `<time datetime="${d}">${day(d, lang)}</time>`
const video = (src, lang, { cls = '', label } = {}) => `<video class="${cls}" muted loop playsinline preload="none" poster="${ver(`assets/video/${src}.webp`)}" data-src="${ver(`assets/video/${src}.mp4`)}" aria-hidden="${label ? 'false' : 'true'}"${label ? ` aria-label="${esc(label)}"` : ''} tabindex="-1" disablepictureinpicture></video>`

// large titles may carry a marked line break
const title = (g, lang) => g.broken?.[lang] || g.name[lang]

/* ---------------- home ---------------- */
function home(lang) {
  const s = o => o[lang], base = lang === 'zh' ? '/zh/' : '/'
  const world = (g, i) => {
    const h = g.home, last = g.versions.at(-1), media = h.video ? video(h.video, lang) : img(`${g.slug}/${h.img}`, '', { attrs: depth(g.slug, h.img) })
    return `<article class="world w-${g.theme}" id="${g.slug}" data-tone="${g.tone}" data-i="${i + 1}" aria-labelledby="t-${g.slug}">
<div class="world-media">${media}</div>
<div class="world-text">
<h2 id="t-${g.slug}">${title(g, lang)}</h2>
<p class="world-genre">${s(g.genre)}</p>
<p class="world-line">${s(g.line)}</p>
<p class="world-latest"><b>${s(site.latest)}</b> ${last.label ? `${s(last.label)}${lang === 'zh' ? '：' : ': '}` : ''}${s(last.title)}${lang === 'zh' ? '，' : ', '}${time(last.date, lang)}</p>
<a class="go" href="${base}${g.slug}/">${lang === 'zh' ? `${s(site.open)}《${s(g.name)}》` : `${s(site.open)} ${s(g.name)}`}${icon.open}</a>
</div>
${h.concept ? `<p class="world-note">${s(site.concept)}</p>` : ''}
</article>`
  }
  const all = games.flatMap((g, gi) => g.versions.map((v, i) => ({ g, v, k: `${v.date}-${String(i).padStart(2, '0')}-${9 - gi}` }))).sort((a, b) => a.k < b.k ? 1 : -1)
  const LOG_ORDER = games.map(g => g.slug)
  // interleave: newest day first, and within a day newest version of each game first
  const seen = {}; all.forEach(e => { const n = `${e.v.date}${e.g.slug}`; e.r = seen[n] = (seen[n] ?? 0) + 1 }); all.sort((a, b) => a.v.date === b.v.date ? a.r - b.r || LOG_ORDER.indexOf(a.g.slug) - LOG_ORDER.indexOf(b.g.slug) : a.v.date < b.v.date ? 1 : -1)
  const entry = ({ g, v }, i) => `<li class="entry t${g.temper}${i >= 10 ? ' more' : ''}" data-game="${g.slug}"${v.img ? ` data-img="${ver(`assets/img/${g.slug}/${v.img}${has(`assets/img/${g.slug}/${v.img}-s.webp`) ? '-s' : ''}.webp`)}"` : ''}>
<a href="${base}${g.slug}/#${v.id}"><span class="entry-game">${s(g.name)}</span><span class="entry-title">${s(v.title)}</span><span class="entry-sum">${s(v.summary)}</span><span class="entry-date">${v.label ? `${s(v.label)} <br>` : ''}${time(v.date, lang)}</span></a></li>`
  const body = `<section class="stage" id="games" style="--n:${games.length}">
<div class="pin">
<div class="hero" data-tone="light" data-i="0">
<div class="hero-media" role="img" aria-label="${esc(s(site.hero.alt))}">
<picture>
<source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="${ver('assets/img/studio/hero-tall.avif')}"><source media="(max-aspect-ratio: 4/5)" srcset="${ver('assets/img/studio/hero-tall.webp')}">
<source type="image/avif" srcset="${ver('assets/img/studio/hero-wide.avif')}"><img src="${ver('assets/img/studio/hero-wide.webp')}" width="2880" height="1620" alt="" fetchpriority="high" data-hero data-depth="${ver('assets/img/studio/hero-wide-depth.webp')}" data-depth-tall="${ver('assets/img/studio/hero-tall-depth.webp')}"></picture>
</div>
<div class="hero-text"><h1>${s(site.hero.h)}</h1><p>${s(site.hero.p)}</p></div>
</div>
${games.map(world).join('\n')}
<svg class="edges" aria-hidden="true"><line class="glow"/><line class="glow"/><line/><line/></svg>
<nav class="strip" aria-label="${s(site.nav.games)}">${games.map(g => `<a class="t${g.temper}" href="#${g.slug}" data-to="${g.slug}" aria-label="${esc(s(g.name))}"><span>${s(g.name)}</span></a>`).join('')}<p class="hint">${s(site.hero.scroll)}${icon.down}</p></nav>
</div>
</section>
<section class="log" id="log" data-tone="light">
<div class="log-head"><h2>${s(site.log.h)}</h2><p>${s(site.log.p)}</p>
<div class="filter" role="group" aria-label="${s(site.log.h)}"><button type="button" aria-pressed="true" data-f="">${s(site.log.all)}</button>${games.map(g => `<button type="button" class="t${g.temper}" aria-pressed="false" data-f="${g.slug}">${s(g.name)}</button>`).join('')}</div></div>
<div class="log-body"><ol class="entries">
${all.map(entry).join('\n')}
</ol><div class="peek" aria-hidden="true"><img src="${ver(`assets/img/${all[0].g.slug}/${all[0].v.img}-s.webp`)}" alt="" loading="lazy" decoding="async"></div></div>
<button type="button" class="more-btn">${s(site.log.more)}${lang === 'zh' ? `（${all.length} 条）` : ` (${all.length})`}</button>
</section>
<section class="how" id="how" data-tone="dark">
<div class="how-head"><h2>${s(site.how.h)}</h2><p>${s(site.how.lead)}</p></div>
<ol class="steps">${site.how.steps.map(q => `<li><figure>${img(q.img, '', { sizes: '(max-width: 900px) 90vw, 28vw' })}<figcaption>${s(q.cap)}</figcaption></figure><h3>${s(q.h)}</h3><p>${s(q.p)}</p></li>`).join('')}</ol>
</section>
<section class="contact" id="contact" data-tone="light">
<h2>${s(site.contact.h)}</h2>
<div><p>${s(site.contact.p)}</p><a class="mail" href="mailto:${site.email}">axelord@<wbr>axelordshen.com</a><p class="place">${s(site.contact.place)}</p></div>
</section>`
  return page(lang, '/', { title: s(site.title), desc: s(site.desc), body, cls: 'home', og: 'home', ld: { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url + '/', logo: site.url + '/apple-touch-icon.png', email: site.email, address: { '@type': 'PostalAddress', addressLocality: 'San Jose', addressRegion: 'CA', addressCountry: 'US' } } })
}

/* ---------------- one game ---------------- */
function game(g, lang) {
  const s = o => o[lang], base = lang === 'zh' ? '/zh/' : '/', P = site.page, sep = lang === 'zh' ? '：' : ': ', next = games[(games.indexOf(g) + 1) % games.length]
  const zoom = (n, alt, sizes) => `<a class="zoom" href="${ver(`assets/img/${g.slug}/${n}.webp`)}" aria-label="${esc(s(P.enlarge) + sep + alt)}">${img(`${g.slug}/${n}`, alt, { sizes })}</a>`
  const pillars = g.pillars.map((p, i) => `<section class="pillar p${i % 5}${p.whole ? ' whole' : ''}">${`<figure>${zoom(p.img, s(p.alt), i % 5 === 0 ? '100vw' : '(max-width: 900px) 100vw, 60vw')}</figure>`}<div><h2>${s(p.title)}</h2><p>${s(p.body)}</p></div></section>`)
  const viewer = g.viewer && `<section class="viewer" data-kind="${g.viewer.kind}"><div class="viewer-text"><h2>${s(g.viewer.title)}</h2><p>${s(g.viewer.body)}</p>
<div class="picks" role="group" aria-label="${s(g.viewer.title)}">${g.viewer.models.map((m, i) => `<button type="button" data-model="${ver(`assets/models/${m.id}.glb`)}" aria-pressed="${!i}">${s(m.name)}</button>`).join('')}</div>
${g.viewer.clips ? `<div class="picks clips" role="group" aria-label="${lang === 'zh' ? '动作' : 'Movement'}">${g.viewer.clips.map(([c, n], i) => `<button type="button" data-clip="${c}" aria-pressed="${!i}">${s(n)}</button>`).join('')}</div>` : ''}</div>
<div class="viewer-stage" data-js="${ver('assets/js/viewer.js')}" data-loading="${s(P.loading)}" data-failed="${s(P.failed)}"><p role="status">${s(P.loading)}</p></div></section>`
  const slices = g.slices && `<section class="slices-wrap"><div class="slices-head"><h2>${s(g.slices.title)}</h2>${g.slices.note ? `<p>${s(g.slices.note)}</p>` : ''}</div>
<div class="slices" style="--k:${g.slices.items.length}">${g.slices.items.map((q, i) => `<button type="button" class="slice" aria-expanded="${!i}"><span class="slice-img">${img(`${g.slug}/${q.img}`, '', { sizes: '70vw' })}</span><span class="slice-text"><b>${s(q.name)}</b><span>${s(q.text)}</span></span></button>`).join('')}</div></section>`
  const c = g.compare, compare = c && `<section class="compare"><h2>${s(c.title)}</h2><div class="cmp" style="--x:50"><div class="cmp-b">${img(`${g.slug}/${c.b}`, s(c.lb), { sizes: '90vw' })}</div><div class="cmp-a">${img(`${g.slug}/${c.a}`, s(c.la), { sizes: '90vw' })}</div><span class="cmp-line"></span><input type="range" min="0" max="100" value="50" aria-label="${s(P.drag)}"></div><p class="cmp-cap"><span>${s(c.la)}</span><span>${s(c.lb)}</span></p></section>`
  const scar = g.scarcity, scarcity = scar && `<section class="scarcity" data-full="${esc(s(scar.full))}" data-held="${esc(s(scar.held))}"><div><h2>${s(scar.title)}</h2><p>${s(scar.body)}</p><p class="sc-say" aria-live="polite"></p></div><div class="sc-rig">${scar.inputs.map((n, i) => `<label><span>${s(n)}</span><input type="range" min="10" max="100" value="${[92, 78, 54, 86][i]}"><output></output></label>`).join('')}<div class="sc-out"><span>${s(scar.output)}</span><i><b></b></i><output></output></div></div></section>`
  const people = g.people && `<section class="people"><div><h2>${s(g.people.title)}</h2><p>${s(g.people.body)}</p></div><ul>${g.people.items.map(([n, cap]) => `<li><figure>${img(`${g.slug}/${n}`, '', { sizes: '(max-width: 900px) 45vw, 22vw' })}<figcaption>${s(cap)}</figcaption></figure></li>`).join('')}</ul></section>`
  const n3 = g.preview, reel = q => `<figure><div class="clip-frame">${video(q.video, lang, { label: s(q.cap) })}<button type="button" class="vbtn" data-pause="${s(P.pause)}" data-play="${s(P.play)}" aria-label="${s(P.pause)}">${icon.pause}</button></div><figcaption>${s(q.cap)}</figcaption></figure>`
  const preview = n3 && `<section class="clip preview"><div class="slices-head"><h2>${s(n3.title)}</h2><p>${s(n3.body)}</p></div>${reel(n3)}${n3.shots ? `<div class="preview-shots">${n3.shots.map(([n, alt]) => `<figure>${zoom(n, s(alt), '(max-width: 900px) 100vw, 33vw')}</figure>`).join('')}</div>` : ''}<div class="slices-head preview-more"><h3>${s(n3.more.title)}</h3><p>${s(n3.more.body)}</p></div>${reel(n3.more)}</section>`
  const clip = g.video && `<section class="clip"><figure><div class="clip-frame">${video(g.video.src, lang, { label: s(g.video.cap) })}<button type="button" class="vbtn" data-pause="${s(P.pause)}" data-play="${s(P.play)}" aria-label="${s(P.pause)}">${icon.pause}</button></div><figcaption>${s(g.video.cap)}</figcaption></figure></section>`
  const names = g.castTitle && `<section class="cast"><h2>${s(g.castTitle)}</h2><dl>${cast.map(q => `<div><dt>${s(q.name)}</dt><dd>${s(q.look)}</dd></div>`).join('')}</dl></section>`
  // points are grouped as new, improved, fixed and planned
  const notes = v => Object.keys(P.kinds).filter(k => v.points.some(q => q.k === k)).map(k => `<h4 class="k-${k}">${s(P.kinds[k])}</h4><ul>${v.points.filter(q => q.k === k).map(q => `<li>${s(q)}</li>`).join('')}</ul>`).join('')
  const hist = `<section class="history" id="history"><div class="history-head"><h2>${s(g.log.h)}</h2><p>${s(g.log.p)}</p></div>
<div class="history-body"><nav class="hist-nav" aria-label="${s(P.history)}"><ol>${g.versions.map(v => `<li><a href="#${v.id}">${v.label ? `<b>${s(v.label)}</b> ` : ''}${s(v.title)}</a></li>`).join('')}</ol></nav>
<ol class="hist">${g.versions.map(v => `<li id="${v.id}" class="${v.img ? '' : 'noimg'}"><p class="hist-when">${v.label ? `<b>${s(v.label)}</b> ` : ''}${time(v.date, lang)}${v.current ? ` <span class="cur">${s(P.current)}</span>` : ''}</p><h3>${s(v.title)}</h3><p class="hist-sum">${s(v.summary)}</p>${v.clip ? `<figure class="hist-clip"><div class="clip-frame">${video(v.clip, lang, { label: s(v.title) })}<button type="button" class="vbtn" data-pause="${s(P.pause)}" data-play="${s(P.play)}" aria-label="${s(P.pause)}">${icon.pause}</button></div></figure>` : v.img ? `<figure>${zoom(v.img, s(v.title), '(max-width: 900px) 100vw, 55vw')}</figure>` : ''}<div class="notes">${notes(v)}</div></li>`).join('\n')}</ol></div></section>`
  // whole-city maps: pick a city, pick a landmark
  const pinTag = q => { const at = ` style="--x:${q.x.toFixed(2)}%;--y:${q.y.toFixed(2)}%" class="atlas-pin${q.left ?? q.x > 86 ? ' flip' : ''}"`, has1 = q.shot && has(`assets/img/${g.slug}/city-${q.shot}.webp`)
    return has1 ? `<button type="button"${at} data-shot="${q.shot}"><span>${s(q.name)}</span></button>` : `<p${at}><span>${s(q.name)}</span></p>` }
  const shotTag = q => q.shot && has(`assets/img/${g.slug}/city-${q.shot}.webp`) ? `<figure class="shot" id="shot-${q.shot}">${img(`${g.slug}/city-${q.shot}`, s(q.name), { sizes: '(max-width: 900px) 100vw, 75vw' })}<figcaption>${s(q.name)}</figcaption></figure>` : ''
  const atlas = g.atlas && `<section class="atlas"><div class="slices-head"><h2>${s(g.atlas.title)}</h2><p>${s(g.atlas.body)}</p></div>
<div class="atlas-body"><div class="atlas-tabs" role="tablist" aria-label="${esc(s(g.atlas.title))}">${g.atlas.cities.map((c, i) => `<button type="button" role="tab" id="tab-${c.id}" aria-controls="city-${c.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><b>${s(c.name)}</b><span>${s(c.text)}</span></button>`).join('')}</div>
<div class="atlas-panels">${g.atlas.cities.map(c => `<div class="atlas-panel" role="tabpanel" id="city-${c.id}" aria-labelledby="tab-${c.id}"><div class="atlas-map">${img(`${g.slug}/city-${c.id}`, s(g.atlas.alt).replace('%', s(c.name)), { sizes: '(max-width: 900px) 100vw, 75vw' })}${c.pins.map(pinTag).join('')}</div>${c.pins.map(shotTag).join('')}</div>`).join('')}<button type="button" class="atlas-back" hidden>${s(g.atlas.back)}</button></div></div></section>`
  const mid = [preview, atlas, viewer, slices, scarcity, people, clip].filter(Boolean), flow = []
  pillars.forEach((p, i) => { flow.push(p); if (i % 2 === 1 && mid.length) flow.push(mid.shift()) }); flow.push(...mid)
  const body = `<section class="g-hero" data-tone="${g.tone}">
<div class="g-media" role="img" aria-label="${esc(s(g.hero.alt))}">${img(`${g.slug}/${g.hero.img}`, '', { eager: true, attrs: g.hero.depth ? depth(g.slug, g.hero.img) : '' })}</div>
<div class="g-title"><h1>${title(g, lang)}</h1><p>${s(g.line)}</p></div>
${g.hero.concept ? `<p class="world-note">${s(site.concept)}</p>` : ''}
</section>
<section class="g-intro" data-tone="${g.tone}"><p class="g-lead">${s(g.intro)}</p>
<dl class="facts" aria-label="${s(P.facts)}">${g.facts.map(([a, b]) => `<div><dt>${s(a)}</dt><dd>${s(b)}</dd></div>`).join('')}</dl></section>
${flow.join('\n')}
${names || ''}
${compare || ''}
${hist}
${g.legal ? `<p class="legal">${s(g.legal)}</p>` : ''}
<a class="next w-${next.theme}" href="${base}${next.slug}/" data-tone="${next.tone}"><span class="next-img">${img(next.home.video ? `${next.slug}/${next.hero.img}` : `${next.slug}/${next.home.img}`, '', { sizes: '100vw' })}</span><span class="next-text"><span>${s(P.next)}</span><b>${title(next, lang)}</b></span></a>
<dialog class="light" aria-label="${s(P.enlarge)}"><img alt=""><button type="button" aria-label="${s(P.close)}">${icon.close}</button></dialog>`
  const pageTitle = lang === 'zh' ? `${s(g.name)}：${s(g.genre)} | ${site.name}` : `${s(g.name)}: ${s(g.genre).toLowerCase().replace('three kingdoms', 'Three Kingdoms')} | ${site.name}`
  return page(lang, `/${g.slug}/`, { title: pageTitle, desc: s(g.line), body, cls: `game w-${g.theme} is-${g.tone}`, tone: g.tone, og: g.slug, ld: { '@context': 'https://schema.org', '@type': 'VideoGame', name: s(g.name), description: s(g.line), genre: s(g.genre), url: `${site.url}${lang === 'zh' ? '/zh' : ''}/${g.slug}/`, image: `${site.url}/assets/img/og/${g.slug}.jpg`, author: { '@type': 'Organization', name: site.name, url: site.url + '/' } } })
}

/* ---------------- write ---------------- */
// skip pages that did not change; on Windows a scanner can hold a file for a moment, so try again
const out = (p, s) => {
  if (has(p) && fs.readFileSync(file(p), 'utf8') === s) return
  fs.mkdirSync(path.dirname(file(p)), { recursive: true })
  for (let i = 0; ; i++) try { return fs.writeFileSync(file(p), s) } catch (e) { if (i === 9) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300) }
}
for (const lang of LANGS) { const d = lang === 'zh' ? 'zh/' : ''; out(`${d}index.html`, home(lang)); for (const g of games) out(`${d}${g.slug}/index.html`, game(g, lang)) }
const nf = site.notFound; out('404.html', page('en', '/', { title: `${nf.h.en} | ${site.name}`, desc: nf.p.en, cls: 'lost', robots: '<meta name="robots" content="noindex">', body: `<section class="lost-in" data-tone="light">${mark('big')}<h1>${nf.h.en}</h1><p>${nf.p.en}</p><p lang="zh-Hans">${nf.p.zh}</p><p><a class="go" href="/">${nf.a.en}${icon.open}</a> <a class="go" href="/zh/" lang="zh-Hans">${nf.a.zh}${icon.open}</a></p></section>` }))
const routes = ['/', ...games.map(g => `/${g.slug}/`)], last = games.flatMap(g => g.versions.map(v => v.date)).sort().at(-1)
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${routes.flatMap(r => ['', '/zh'].map(l => `<url><loc>${site.url}${l}${r}</loc><lastmod>${last}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${site.url}${r}"/><xhtml:link rel="alternate" hreflang="zh-Hans" href="${site.url}/zh${r}"/></url>`)).join('\n')}\n</urlset>\n`)
// pages that have moved: the old address sends visitors on
const MOVED = { 'conflict-2028-alpha': 'red-axe' }
for (const [from, to] of Object.entries(MOVED)) for (const l of ['', '/zh']) { const u = `${l}/${to}/`, name = games.find(g => g.slug === to).name[l ? 'zh' : 'en']; out(`${l ? 'zh/' : ''}${from}/index.html`, `<!doctype html><html lang="${l ? 'zh-Hans' : 'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name}</title><meta name="robots" content="noindex"><link rel="canonical" href="${site.url}${u}"><meta http-equiv="refresh" content="0; url=${u}"><p><a href="${u}">${name}</a></p></html>\n`) }
out('robots.txt', `User-agent: *\nAllow: /\nDisallow: /src/\n\nSitemap: ${site.url}/sitemap.xml\n`)
const m = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 102">${c}</svg>`
out('favicon.svg', m(`<style>path{fill:#16242b}@media(prefers-color-scheme:dark){path{fill:#dfe4e5}}</style><path d="${L}"/><path d="${R}"/>`))
console.log(`built ${routes.length * 2 + 1} pages`)
