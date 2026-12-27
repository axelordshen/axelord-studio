// The 3D stage on the game pages. Bundled to assets/js/viewer.js, loaded only when it scrolls into view.
import { AnimationMixer, Box3, DirectionalLight, DoubleSide, HemisphereLight, LoopRepeat, Mesh, MeshBasicMaterial, PerspectiveCamera, CircleGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer, CanvasTexture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

export async function mount(box, calm) {
  const stage = box.querySelector('.viewer-stage'), note = stage.querySelector('p'), person = box.dataset.kind === 'person'
  const r = new WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = SRGBColorSpace
  const scene = new Scene(), cam = new PerspectiveCamera(person ? 24 : 26, 1, .05, 100), ctl = new OrbitControls(cam, r.domElement)
  Object.assign(ctl, { enablePan: false, enableZoom: false, enableDamping: true, autoRotate: !calm, autoRotateSpeed: person ? .9 : 1.3, minPolarAngle: person ? 1.25 : .7, maxPolarAngle: person ? 1.55 : 1.5 }); r.domElement.style.touchAction = 'pan-y'
  scene.add(new HemisphereLight('#ffffff', '#4a5258', 2.3)); for (const [c, i, x, y, z] of [['#fff0d6', 3, 4, 7, 5], ['#a9c4d6', 1.6, -6, 3, -4]]) { const l = new DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l) }
  // a soft contact shadow under the model
  const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d'), q = g.createRadialGradient(128, 128, 8, 128, 128, 126); q.addColorStop(0, `rgba(0,0,0,${person ? .3 : .6})`); q.addColorStop(.55, `rgba(0,0,0,${person ? .1 : .25})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256)
  const shade = new Mesh(new CircleGeometry(1, 48), new MeshBasicMaterial({ map: new CanvasTexture(k), transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; scene.add(shade)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map(); let then = 0; let cur, clip = box.querySelector('[data-clip][aria-pressed=true]')?.dataset.clip, seen = true, ask = 0

  async function get(url) {
    if (cache.has(url)) return cache.get(url)
    const f = await loader.loadAsync(url), o = f.scene, m = { o, mix: f.animations.length ? new AnimationMixer(o) : null, clips: f.animations }
    o.traverse(x => { if (x.isMesh) { x.frustumCulled = false; if (person) x.material = new MeshBasicMaterial({ map: x.material.map, side: DoubleSide }); else if (x.material.map) x.material.map.anisotropy = 8 } })
    if (!person) { const b = new Box3().setFromObject(o), s = b.getSize(new Vector3()), c = b.getCenter(new Vector3()), z = 3.1 / Math.max(s.x, s.y, s.z); o.scale.multiplyScalar(z); o.position.set(-c.x * z, -b.min.y * z, -c.z * z); m.h = s.y * z }
    cache.set(url, m); return m
  }
  function act(name, fade = .35) { clip = name; if (!cur?.mix) return; const a = cur.clips.find(c => c.name === name); if (!a) return; const n = cur.mix.clipAction(a).setLoop(LoopRepeat); if (cur.act === n) return; n.reset().play(); if (cur.act) n.crossFadeFrom(cur.act, fade); cur.act = n }
  function frame() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
  function aim() { const y = person ? .84 : (cur?.h ?? 1) * .46, t = Math.tan(cam.fov * Math.PI / 360), d = person ? Math.max(1.06 / t, .75 / t / cam.aspect) : Math.max(1.12 / t, 1.72 / t / cam.aspect); ctl.target.set(0, y, 0); cam.position.set(...(person ? [d * .34, y + .28, d * .94] : [d * .72, y + d * .36, d * .62])); shade.scale.setScalar(person ? .5 : 1.9); ctl.update() }
  async function pick(url) {
    const id = ++ask; note.textContent = stage.dataset.loading; note.hidden = false
    try { const m = await get(url); if (id !== ask) return; if (cur) scene.remove(cur.o); const was = cur?.clips?.length; cur = m; scene.add(m.o); m.act = null; m.mix?.stopAllAction(); if (clip) act(clip, 0); if (!was) aim(); note.hidden = true } catch { if (id === ask) note.textContent = stage.dataset.failed }
  }
  const press = (b, q) => box.querySelectorAll(q).forEach(o => o.setAttribute('aria-pressed', o === b))
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.model) { press(b, '[data-model]'); pick(b.dataset.model) } if (b.dataset.clip) { press(b, '[data-clip]'); act(b.dataset.clip) } })
  stage.append(r.domElement); r.domElement.setAttribute('aria-hidden', 'true'); frame(); new ResizeObserver(() => { frame(); if (cur) aim() }).observe(stage)
  new IntersectionObserver(es => { seen = es[0].isIntersecting }).observe(stage)
  const loop = () => { const t = performance.now(), d = Math.min((t - then) / 1000, .1); then = t; if (seen) { cur?.mix?.update(calm ? 0 : d); ctl.update(); r.render(scene, cam) } requestAnimationFrame(loop) }
  await pick(box.querySelector('[data-model][aria-pressed=true]').dataset.model); loop()
}
