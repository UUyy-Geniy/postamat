// Общие инструменты 3D: материалы, текстуры, свет, сцена
import * as T from './three.module.min.js';
export { T };
export const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const tex = (c, rx = 0, ry = rx, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } t.anisotropy = 8; return t; };
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// бесшовный шум 0..1
export function noise(n, base, oct = 4) {
  const o = new Float32Array(n * n); let amp = 1, sum = 0;
  for (let k = 0, f = base; k < oct; k++, f *= 2, amp *= .5) {
    const g = Array.from({ length: f * f }, rnd); sum += amp;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * f, v = y / n * f, i = u | 0, j = v | 0, s = (u - i) ** 2 * (3 - 2 * (u - i)), t = (v - j) ** 2 * (3 - 2 * (v - j)), i1 = (i + 1) % f, j1 = (j + 1) % f;
      o[y * n + x] += amp * ((g[j * f + i] * (1 - s) + g[j * f + i1] * s) * (1 - t) + (g[j1 * f + i] * (1 - s) + g[j1 * f + i1] * s) * t);
    }
  }
  return o.map(v => v / sum);
}
export const grey = (n, a, lo, hi, con = 1) => cvs(n, n, x => { const d = x.createImageData(n, n); a.forEach((v, i) => { const c = 255 * (lo + (hi - lo) * Math.min(1, Math.max(0, (v - .5) * con + .5))); d.data.set([c, c, c, 255], i * 4); }); x.putImageData(d, 0, 0); });
// коробка со скруглёнными рёбрами: блик на ребре и делает предмет настоящим
export function rbox(w, h, d, r = .02, s = 3) {
  const k = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, k, k, k), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, per = p.count / 6, hs = .5 / k;
  r = Math.min(r, w / 2, h / 2, d / 2); const b = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const q = [p.getX(i), p.getY(i), p.getZ(i)]; v.set(...q.map(a => a - Math.sign(a) * hs)).normalize(); n.setXYZ(i, v.x, v.y, v.z);
    const o = q.map((a, j) => b[j] * Math.sign(a) + v.getComponent(j) * r); p.setXYZ(i, ...o);
    const f = i / per | 0; u.setXY(i, ...(f < 2 ? [o[2], o[1]] : f < 4 ? [o[0], o[2]] : [o[0], o[1]]));
  }
  return g;
}
export const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; return o; };
export const phys = o => new T.MeshPhysicalMaterial(o), std = o => new T.MeshStandardMaterial(o), lit = (c, k = 1, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), ...o });
export const decal = (w, h, f, o = {}, ppu = 330) => { const t = tex(cvs(w * ppu | 0, h * ppu | 0, x => { x.scale(ppu, ppu); f(x, w, h); })); const m = new T.Mesh(new T.PlaneGeometry(w, h), std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .16, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, ...o })); m.receiveShadow = true; return m; };
// текст в мелких единицах сцены без кривых межбуквенных
export const say = (x, t, X, Y, size, weight, fam, max = 9) => { x.save(); x.translate(X, Y); x.scale(.01, .01); x.font = `${weight} ${size * 100}px ${fam}`; x.fillText(t, 0, 0, max * 100); const w = x.measureText(t).width / 100; x.restore(); return Math.min(w, max); };
let N; export const grain = () => N ||= { peel: tex(grey(256, noise(256, 32, 3), 0, 1), 3, 3, false), smudge: tex(grey(256, noise(256, 4, 5), .35, 1, 1.6), 1, 1, false), rough: tex(grey(256, noise(256, 16, 4), .3, 1, 1.5), 1, 1, false), brush: tex(cvs(256, 256, x => { for (let i = 0; i < 256; i++) { const c = 110 + rnd() * 110 | 0; x.fillStyle = `rgb(${c},${c},${c})`; x.fillRect(0, i, 256, 1); } }), 1, 1, false) };
// крашеный металл: лак сверху, лёгкая «апельсиновая корка» и потёртости в блеске
export const paint = (color, o = {}) => phys({ color, roughness: .5, metalness: .1, clearcoat: .7, clearcoatRoughness: .22, bumpMap: grain().peel, bumpScale: .35, roughnessMap: grain().smudge, ...o });
export const metal = (color = '#c8ccd2', o = {}) => std({ color, metalness: 1, roughness: .38, roughnessMap: grain().brush, ...o });
export const plastic = (color, o = {}) => phys({ color, roughness: .32, clearcoat: .4, clearcoatRoughness: .2, ...o });
export const glass = (o = {}) => phys({ color: '#ffffff', transparent: true, opacity: .13, roughness: .03, metalness: 0, envMapIntensity: 1.6, depthWrite: false, ...o });

// Отражения: маленькая студия из светящихся панелей [x,y,z, ширина, высота, яркость, цвет]
export function studio(r, dome, panels) {
  const s = new T.Scene(), g = new T.SphereGeometry(20, 24, 16), c = [], a = new T.Color(dome[0]), m = new T.Color(dome[1]), z = new T.Color(dome[2]), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20, k = y > 0 ? m.clone().lerp(a, y ** .6) : m.clone().lerp(z, (-y) ** .4); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  panels.forEach(([x, y, z, w, h, k, col]) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), lit(col, k, { side: T.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); });
  const pm = new T.PMREMGenerator(r), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}
export class Stage {
  constructor(exposure = 1) {
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = exposure; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.needsUpdate = true;
    this.dpr = Math.min(devicePixelRatio || 1, 2); this.cam = new T.PerspectiveCamera(30, 1, .1, 120); this.scene = new T.Scene(); this.on = false; this.slow = 0;
    r.domElement.addEventListener('webglcontextlost', () => { try { sessionStorage.setItem('postamat-2d', 1); } catch {} location.reload(); });
  }
  mount(el, fit, frame) {
    const { r, cam } = this; this.stop(); this.el = el; el.append(r.domElement); r.domElement.classList.add('gl');
    this.size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setPixelRatio(this.dpr); r.setSize(w, h, false); cam.aspect = w / h; fit(w, h); cam.updateProjectionMatrix(); if (!this.on) r.render(this.scene, cam); };
    this.ro = new ResizeObserver(this.size); this.ro.observe(el); this.frame = frame; this.size(); this.play();
  }
  play() {
    if (this.on) return; this.on = true; let last = performance.now(), n = 0, sum = 0;
    const f = t => {
      if (!this.on) return; this.raf = requestAnimationFrame(f); const real = (t - last) / 1000, d = Math.min(.05, Math.max(0, real)); last = t;
      this.frame(d, t / 1000); this.r.render(this.scene, this.cam);
      // телефон не успевает: снижаем чёткость, а не плавность
      if (real < .2) { sum += real; if (++n > 14 && sum > .7) { if (sum / n > .024 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - .3); this.size(); } n = sum = 0; } }
    };
    this.raf = requestAnimationFrame(f);
  }
  pause() { this.on = false; cancelAnimationFrame(this.raf); }
  stop() { this.pause(); this.ro?.disconnect(); }
}
let hall; export const indoor = () => hall ||= new Stage(1); // одна сцена на все ячейки
export const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const sfx = (d, f, v = .2, type = 'bandpass') => { try { audio ||= new AudioContext(); const n = audio.sampleRate * d | 0, bf = audio.createBuffer(1, n, audio.sampleRate), D = bf.getChannelData(0); for (let i = 0; i < n; i++) D[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = audio.createBufferSource(), fl = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = bf; fl.type = type; fl.frequency.value = f; fl.Q.value = 2; g.gain.value = v; s.connect(fl).connect(g).connect(audio.destination); s.start(); } catch {} };
export const allowed = () => { try { return !sessionStorage.getItem('postamat-2d') && !location.search.includes('2d'); } catch { return true; } };
// мягкий расфокус без фильтров: рисуем мелко, растягиваем
export const blur = (c, k, w = c.width, h = c.height) => { let s = cvs(w / k, h / k, (x, a, b) => { x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, a, b); }); while (s.width < w) s = cvs(Math.min(w, s.width * 2), Math.min(h, s.height * 2), (x, a, b) => { x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, a, b); }); return s; };
export const bokeh = (x, X, Y, r, col, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, col); g.addColorStop(.82, col); g.addColorStop(.93, col); g.addColorStop(1, 'transparent'); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.globalAlpha = a * .7; x.strokeStyle = col; x.lineWidth = r * .07; x.beginPath(); x.arc(X, Y, r * .92, 0, 7); x.stroke(); x.globalAlpha = 1; };
