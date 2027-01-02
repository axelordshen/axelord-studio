// Axelord Studio: page behaviour. Everything here is an enhancement; the pages read fine without it.
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
const calm = matchMedia('(prefers-reduced-motion: reduce)'), TAN = Math.tan(20 * Math.PI / 180), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const root = document.documentElement

/* ---------- pictures with depth: the pointer moves near things more than far things ---------- */
const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D img,dep;uniform vec2 cover,pos,m;uniform float t,mist;uniform vec4 cut;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 u=vec2(v.x,1.-v.y)*cover+pos;vec2 q=u;for(int i=0;i<3;i++){q=u+m*(texture2D(dep,q).r-.3);}
q=clamp(q,.001,.999);vec3 c=texture2D(img,q).rgb;
if(mist>.5){float d=texture2D(dep,q).r;float cx=cut.x-(q.y-.5)*cut.y;float w=abs(q.x-cx);
 float f=fbm(vec2(q.x*5.-t*.035,q.y*9.+t*.012))*fbm(vec2(q.x*2.4+t*.02,q.y*5.));
 float band=smoothstep(.62,.8,q.y)*(1.-smoothstep(.93,1.,q.y));
 c=mix(c,mix(vec3(.62,.66,.66),vec3(1.,.87,.62),exp(-w*7.)),clamp(f*band*1.5,0.,.55));
 float g=exp(-w*26.)*smoothstep(cut.z,cut.z+.05,q.y);c+=vec3(1.,.8,.45)*g*(.09+.05*sin(t*.7)+.05*sin(t*1.9+q.y*9.));
 vec2 e=vec2(q.x*150.+sin(q.y*14.+t*.5),q.y*92.+t*1.1);vec2 ei=floor(e);float r1=h(ei);float s=step(.93,r1)*smoothstep(.16,.0,length(fract(e)-.5))*(.5+.5*sin(t*2.+r1*90.))*exp(-w*17.);c+=vec3(1.,.86,.55)*s*.55;}
gl_FragColor=vec4(c,1.);}`
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
class Depth {
  constructor(img) { this.img = img; this.hero = 'hero' in img.dataset; this.on = false; this.x = this.y = this.tx = this.ty = 0; this.start() }
  async start() {
    try {
      const { img } = this, tall = this.hero && matchMedia('(max-aspect-ratio: 4/5)').matches
      await img.decode(); const d = await load(tall ? img.dataset.depthTall : img.dataset.depth), c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
      if (!gl) return
      c.className = 'depth'; c.setAttribute('aria-hidden', 'true'); this.c = c; this.gl = gl; this.tall = tall
      const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o) }
      gl.linkProgram(pr); gl.useProgram(pr); this.u = k => gl.getUniformLocation(pr, k)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
      ;[img, d].forEach((p, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, p); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v) })
      gl.uniform1i(this.u('img'), 0); gl.uniform1i(this.u('dep'), 1); gl.uniform1f(this.u('mist'), this.hero ? 1 : 0)
      gl.uniform4f(this.u('cut'), ...(this.hero ? (tall ? [.589, .736, .375, 0] : [.7056, .2243, .11, 0]) : [0, 0, 0, 0]))
      this.iw = img.naturalWidth; this.ih = img.naturalHeight; this.size(); this.t0 = performance.now(); this.ready = true; this.draw(performance.now()); (img.closest('picture') ?? img).after(c); new ResizeObserver(() => { this.size(); this.draw(performance.now()) }).observe(c)
    } catch (e) { this.c?.remove(); this.ready = false }
  }
  size() {
    const { c, gl } = this, b = this.img.getBoundingClientRect(), W = this.img.clientWidth || b.width, H = this.img.clientHeight || b.height, r = Math.min(devicePixelRatio, 1.5) * quality; c.width = Math.max(1, W * r); c.height = Math.max(1, H * r); gl.viewport(0, 0, c.width, c.height)
    const s = Math.max(W / this.iw, H / this.ih), cw = W / s / this.iw, ch = H / s / this.ih, [px, py] = getComputedStyle(this.img).objectPosition.split(' ').map(q => parseFloat(q) / 100)
    gl.uniform2f(this.u('cover'), cw, ch); gl.uniform2f(this.u('pos'), (1 - cw) * px, (1 - ch) * py)
  }
  draw(now) { const { gl } = this; this.x += (this.tx - this.x) * .06; this.y += (this.ty - this.y) * .06; const t = (now - this.t0) / 1000, k = this.hero ? .011 : .02; gl.uniform2f(this.u('m'), (this.x + Math.sin(t * .23) * .35) * k, (this.y + Math.cos(t * .19) * .3) * k); gl.uniform1f(this.u('t'), t); gl.drawArrays(gl.TRIANGLES, 0, 3) }
}
const deep = [], touch = matchMedia('(pointer: coarse)').matches; let quality = touch ? .7 : 1
if (!calm.matches) {
  const seen = new IntersectionObserver(es => es.forEach(e => { let d = e.target._depth; if (e.isIntersecting && !d) deep.push(d = e.target._depth = new Depth(e.target)); if (d) d.on = e.isIntersecting }), { rootMargin: '10%' })
  const begin = () => (window.requestIdleCallback ?? setTimeout)(() => $$('img[data-depth]').forEach(i => seen.observe(i))); document.readyState === 'complete' ? begin() : addEventListener('load', begin)
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1; for (const d of deep) { d.tx = x; d.ty = y } }, { passive: true })
  // draw only while a picture is on screen; on a slow device lower the resolution a little once, then stop and keep the sharp still picture
  let last = 0, odd = false, slow = 0, count = 0
  const tick = now => {
    const live = deep.filter(d => d.on && d.ready && !d.off), gap = now - last; last = now; odd = !odd
    if (live.length && !(touch && odd)) live.forEach(d => d.draw(now))
    if (live.length && gap < 500 && !document.hidden) { slow += gap; if (++count === 24) { if (slow / 24 > 42) { if (quality > .8) { quality = .75; deep.forEach(d => { if (d.ready) { d.size(); d.draw(now) } }) } else { deep.forEach(d => { d.ready = false; d.c?.remove() }); return } } slow = count = 0 } }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

/* ---------- videos load and play only while they can be seen ---------- */
const run = (v, on) => { if (on && !v.src) v.src = v.dataset.src; if (on && !v.dataset.held) v.play().catch(() => {}); else if (!v.paused) v.pause() }
const vids = new IntersectionObserver(es => es.forEach(e => run(e.target, e.isIntersecting)), { rootMargin: '15%' })
$$('.clip video, .hist-clip video').forEach(v => {
  const b = v.parentNode.querySelector('.vbtn'), set = off => { b.classList.toggle('off', off); b.setAttribute('aria-label', off ? b.dataset.play : b.dataset.pause); if (off) v.dataset.held = 1; else delete v.dataset.held }
  if (calm.matches) set(true); vids.observe(v); b.addEventListener('click', () => { const off = !v.dataset.held; set(off); if (!v.src) v.src = v.dataset.src; off ? v.pause() : v.play() })
})

/* ---------- the stage: each game opens through the cut ---------- */
const top = $('.top'), stage = $('.stage')
let here = -1
if (stage && !calm.matches && innerHeight > 420) {
  root.classList.add('motion')
  const worlds = $$('.world', stage), hero = $('.hero', stage), heroImg = $('.hero-media img', stage), lines = $$('.edges line', stage), links = $$('.strip a', stage), pin = $('.pin', stage)
  const LEAD = .12, OPEN = .88, STAY = .62, STEP = OPEN + STAY; let W = 0, H = 0, X = []
  const measure = () => {
    W = pin.clientWidth; H = pin.clientHeight
    // where the cut in the hero picture sits on this screen, at mid height
    const tall = innerWidth / innerHeight <= .8, iw = tall ? 1088 : 2048, ih = tall ? 2200 : 1262, s = Math.max(W / iw, H / ih), [px, py] = getComputedStyle(heroImg).objectPosition.split(' ').map(q => parseFloat(q) / 100), ox = (W - iw * s) * px, oy = (H - ih * s) * py
    const [lx, ly] = tall ? [742, 822] : [1474, 559]; X = [ox + lx * s - TAN * (H / 2 - (oy + ly * s)), W * .64, W * .34, W * .6, W * .42, W * .3]
  }
  const at = i => stage.offsetTop + (LEAD + (i - 1) * STEP + OPEN + STAY * .3) * H
  const ease = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2
  const render = () => {
    const y = scrollY - stage.offsetTop, ps = worlds.map((_, k) => clamp((y / H - LEAD - k * STEP) / OPEN)); let now = 0, live = -1
    worlds.forEach((w, k) => {
      const p = ps[k], x = X[k] ?? W / 2, full = Math.max(x, W - x) + TAN * H / 2 + 12, half = p <= 0 ? 0 : full * (.012 * clamp(p / .18) + .988 * ease(clamp((p - .1) / .9))), dx = TAN * H / 2, covered = ps[k + 1] >= 1
      if (p > .5) now = k + 1
      w.style.clipPath = p <= 0 ? '' : p >= 1 ? 'none' : `polygon(${x + dx - half}px 0,${x + dx + half}px 0,${x - dx + half}px 100%,${x - dx - half}px 100%)`
      w.style.opacity = covered ? 0 : 1; w.style.pointerEvents = k + 1 === now ? 'auto' : ''; w.style.setProperty('--p', ease(p))
      const v = $('video', w); if (v) run(v, p > 0 && !covered && y < stage.offsetHeight)
      const d = $('img[data-depth]', w)?._depth; if (d) d.off = p <= 0 || covered
      if (p > 0 && p < 1) { live = k; const a = clamp(p / .06) * clamp((1 - p) / .12); lines.forEach((l, i) => { const q = i % 2 ? half : -half; l.setAttribute('x1', x + dx + q); l.setAttribute('y1', 0); l.setAttribute('x2', x - dx + q); l.setAttribute('y2', H); l.style.opacity = (i < 2 ? .28 : 1) * a }) }
    })
    if (live < 0) lines.forEach(l => { l.style.opacity = 0 })
    if (heroImg._depth) heroImg._depth.off = ps[0] >= 1
    worlds.forEach((w, k) => { w.style.pointerEvents = k + 1 === now ? 'auto' : 'none' })
    if (now !== here) { here = now; links.forEach((a, k) => k + 1 === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')) }
    return now ? worlds[now - 1].dataset.tone : hero.dataset.tone
  }
  const go = (id, smooth = true) => { const k = worlds.findIndex(w => w.id === id); if (k < 0) return false; scrollTo({ top: at(k + 1), behavior: smooth ? 'smooth' : 'instant' }); return true }
  links.forEach(a => a.addEventListener('click', e => { if (go(a.dataset.to)) { e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.to) } }))
  worlds.forEach((w, k) => w.addEventListener('focusin', () => { pin.scrollTop = 0; if (here !== k + 1) scrollTo({ top: at(k + 1), behavior: 'instant' }) }))
  pin.addEventListener('scroll', () => { pin.scrollTop = 0; pin.scrollLeft = 0 })
  stage._render = render; measure(); if (location.hash) requestAnimationFrame(() => go(location.hash.slice(1), false))
  addEventListener('hashchange', () => go(location.hash.slice(1), false)); addEventListener('resize', () => { measure(); paint() })
} else $$('.world video').forEach(v => { if (!calm.matches) vids.observe(v) })

/* ---------- header colour follows what is under it ---------- */
const toned = $$('main [data-tone]').filter(e => !e.closest('.pin')), heroG = $('.g-hero')
function paint() {
  let tone, solid = true
  if (stage && scrollY < stage.offsetTop + stage.offsetHeight - 130) { solid = false; tone = stage._render?.() ?? $$('.hero, .world', stage).find(w => w.getBoundingClientRect().bottom > 40)?.dataset.tone }
  else { const u = toned.findLast(e => { const b = e.getBoundingClientRect(); return b.top <= 40 && b.bottom > 40 }); tone = u?.dataset.tone ?? top.dataset.base; if (heroG && heroG.getBoundingClientRect().bottom > 90) solid = false; if (u?.classList.contains('next')) solid = false }
  if (tone && top.dataset.tone !== tone) top.dataset.tone = tone; top.classList.toggle('solid', solid && !document.body.classList.contains('lost'))
}
top.dataset.base = top.dataset.tone
let due = false; addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; paint() }) } }, { passive: true }); paint(); addEventListener('load', paint)

/* ---------- build log ---------- */
const log = $('.log')
if (log) {
  const items = $$('.entry', log), pic = $('.peek img', log), show = e => { if (e?.dataset.img && !pic.src.endsWith(e.dataset.img)) pic.src = e.dataset.img }
  const first = () => show(items.find(e => !e.hidden && e.dataset.img && (e.offsetParent || !log.classList.contains('open'))))
  $('.more-btn', log).addEventListener('click', () => { const n = items.find(e => e.classList.contains('more')); log.classList.add('open'); $('a', n)?.focus({ preventScroll: true }) })
  $$('.filter button', log).forEach(b => b.addEventListener('click', () => { $$('.filter button', log).forEach(o => o.setAttribute('aria-pressed', o === b)); const f = b.dataset.f; items.forEach(e => { e.hidden = !!f && e.dataset.game !== f }); log.classList.toggle('filtered', !!f); log.classList.toggle('open', !!f || log.dataset.all === '1'); first() }))
  $('.more-btn', log).addEventListener('click', () => { log.dataset.all = '1' })
  for (const t of ['pointerover', 'focusin']) $('.entries', log).addEventListener(t, e => show(e.target.closest('.entry')))
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { first(); o.disconnect() } }, { rootMargin: '60%' }).observe(log)
}

/* ---------- game pages ---------- */
$$('.slices').forEach(s => { const all = $$('.slice', s), open = b => all.forEach(o => o.setAttribute('aria-expanded', o === b)); all.forEach(b => { b.addEventListener('click', () => open(b)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(b) }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) open(b) }) }) })
// city maps
$$('.atlas').forEach(at => {
  const tabs = $$('[role=tab]', at), panels = $$('.atlas-panel', at), back = $('.atlas-back', at); let cur = 0, last
  // hidden maps and landmark pictures load only when someone reaches for them
  const ready = box => { const im = $('img', box); box.classList.add('load'); im.loading = 'eager'; return Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1800))]) }
  const early = (el, box) => ['pointerenter', 'focus'].forEach(e => el.addEventListener(e, () => ready(box), { once: true }))
  at.classList.add('on'); panels[0].classList.add('show', 'load'); panels.forEach((p, i) => { p.inert = i > 0 })
  const rise = () => { const p = panels[cur]; if (!p.classList.contains('dive')) return; p.classList.remove('dive'); $('.shot.up', p)?.classList.remove('up'); back.hidden = true; $('.atlas-map', p).inert = false; last?.focus({ preventScroll: true }) }
  const pick = async (i, focus) => {
    if (i === cur) return; last = null; rise(); const a = $('.atlas-panel.show', at), b = panels[i]; cur = i
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1 }); if (focus) tabs[i].focus()
    await ready(b); if (cur !== i || a === b) return
    panels.forEach(p => { p.classList.remove('show', 'was'); p.inert = p !== b; p.getAnimations().forEach(x => x.cancel()) }); a.classList.add('was'); b.classList.add('show')
    if (calm.matches) return a.classList.remove('was')
    b.animate({ clipPath: ['polygon(128% 0, 128% 0, 100% 100%, 100% 100%)', 'polygon(0 0, 128% 0, 100% 100%, -28% 100%)'] }, { duration: 750, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.then(() => a.classList.remove('was'), () => {})
  }
  tabs.forEach((t, i) => { early(t, panels[i]); t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true) } }) })
  $$('button.atlas-pin', at).forEach(b => {
    const p = b.closest('.atlas-panel'), m = $('.atlas-map', p), shot = document.getElementById('shot-' + b.dataset.shot); early(b, shot)
    b.addEventListener('click', async () => { last = b; await ready(shot); if (last !== b || p !== panels[cur]) return; m.style.setProperty('--zx', b.style.getPropertyValue('--x')); m.style.setProperty('--zy', b.style.getPropertyValue('--y')); shot.classList.add('up'); p.classList.add('dive'); m.inert = true; back.hidden = false; back.focus() })
  })
  back.addEventListener('click', rise); at.addEventListener('keydown', e => { if (e.key === 'Escape') rise() })
})
$$('.cmp').forEach(c => $('input', c).addEventListener('input', e => c.style.setProperty('--x', e.target.value)))
$$('.scarcity').forEach(s => {
  const rows = $$('label', s), bar = $('.sc-out b', s), out = $('.sc-out output', s), say = $('.sc-say', s), zh = root.lang.startsWith('zh')
  const calc = () => { const v = rows.map(r => +$('input', r).value), m = Math.min(...v), k = v.indexOf(m); rows.forEach((r, i) => { $('output', r).value = v[i] + '%'; r.classList.toggle('short', i === k && m < 100) }); bar.style.transform = `scaleX(${m / 100})`; out.value = m + '%'; const n = $('span', rows[k]).textContent; say.textContent = m === 100 ? s.dataset.full : zh ? `产量 ${m}%，${s.dataset.held}${n}。` : `Output ${m}%. ${s.dataset.held} ${n.toLowerCase()}.` }
  s.addEventListener('input', calc); calc()
})
const box = $('.light')
if (box) {
  const pic = $('img', box); let from
  $$('.zoom').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); from = a; pic.src = a.href; pic.alt = $('img', a).alt; box.showModal() }))
  box.addEventListener('click', () => box.close()); box.addEventListener('close', () => { from?.focus({ preventScroll: true }) })
}
const nav = $('.hist-nav')
if (nav) { const by = new Map($$('a', nav).map(a => [a.hash.slice(1), a])), o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { by.forEach(a => a.removeAttribute('aria-current')); by.get(e.target.id)?.setAttribute('aria-current', 'true') } }), { rootMargin: '-20% 0px -65%' }); $$('.hist > li').forEach(l => o.observe(l)) }
$$('.viewer-stage').forEach(s => new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); import(s.dataset.js).then(m => m.mount(s.closest('.viewer'), calm.matches)).catch(() => { $('p', s).textContent = s.dataset.failed }) } }, { rootMargin: '30%' }).observe(s))
