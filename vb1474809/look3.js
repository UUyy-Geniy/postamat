// Окно, фото и карточки: дерево, иней и бумага вместо плоских заливок
import { T, cvs, noise, allowed, studio, indoor } from './kit3.js';
import { PARCEL } from './toys3.js';
if (allowed()) {
  const url = c => `url(${c.toDataURL('image/jpeg', .82)})`, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // доски: длинные волокна, вытянутые вдоль y
  const wood = (dark, light, planks) => cvs(512, 512, (x, w, h) => {
    const q = (a, X, Y) => { const i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, g = (p, k) => a[(k & 255) * 256 + (p & 255)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }, n = noise(256, 8, 4), f = noise(256, 64, 2), d = x.createImageData(w, h);
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
      const p = X * planks / w | 0, s = p * 57, a = q(n, X / 2 + s, Y / 8 + s), g = q(f, X * 1.5, Y / 16 + s);
      const r = .5 + .5 * Math.sin((X / 9 + a * 26)), e = (X * planks / w) % 1, gap = planks > 1 && (e < .012 || e > .988) ? .25 : 1, t = Math.min(1, Math.max(0, r * .4 + g * .5 + (p % 3) * .06)), c = mix(dark, light, t);
      d.data.set([c[0] * gap, c[1] * gap, c[2] * gap, 255], (Y * w + X) * 4);
    }
    x.putImageData(d, 0, 0);
  });
  const paper = cvs(256, 256, (x, w, h) => { const n = noise(256, 128, 1), d = x.createImageData(w, h); n.forEach((v, i) => { const c = 246 + v * 8; d.data.set([c, c - 3, c - 9, 255], i * 4); }); x.putImageData(d, 0, 0); });
  const st = document.documentElement.style; st.setProperty('--table', url(wood([52, 28, 17], [112, 66, 40], 3))); st.setProperty('--frame', url(wood([176, 160, 146], [246, 238, 228], 1))); st.setProperty('--paper', url(paper));
  document.documentElement.classList.add('real');
  // посылка медленно поворачивается на столе
  let room; const par = VIEW.parcel; VIEW.parcel = (c, b) => {
    const off = par(c, b), hero = b.querySelector('.hero'); if (!hero) return off;
    const S = indoor(), box = document.createElement('div'); box.className = 'box3'; hero.replaceWith(box);
    if (!room) {
      const s = new T.Scene(), g = PARCEL(), k = new T.DirectionalLight('#fff0dc', 3), fl = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ opacity: .5 })); g.rotation.y = 0;
      s.environment = studio(S.r, ['#6a5a78', '#8a6a5a', '#4a2c20'], [[-4, 6, 6, 5, 3, 9, '#fff1dc'], [6, 3, 4, 2, 5, 5, '#ffd9b8']]); s.environmentIntensity = .7; k.position.set(-3, 5, 4); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -1.500, right: 1.500, top: 1.500, bottom: -1.500 }); k.shadow.radius = 6; k.shadow.normalBias = .02; fl.rotation.x = -Math.PI / 2; fl.position.y = -.282; fl.receiveShadow = true; s.add(g, k, fl); room = { s, g };
    }
    S.scene = room.s; S.cam.fov = 26; S.r.shadowMap.autoUpdate = true; let t = 0; S.size = null;
    S.mount(box, () => { S.cam.position.set(0, 1.25, 3.1); S.cam.lookAt(0, .06, 0); }, d => { t += d; room.g.rotation.y = calm ? -.4 : -.35 + Math.sin(t * .6) * .5; });
    return () => { S.stop(); off?.(); };
  };
  // иней: плотный по краям, полупрозрачный к середине, с кристаллами
  const A = noise(256, 4, 5), B = noise(256, 32, 3);
  window.FROST = (x, w, h) => {
    const W = Math.ceil(w), H = Math.ceil(h), c = cvs(W, H, q => { const d = q.createImageData(W, H); for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const a = A[(Y >> 1 & 255) * 256 + (X >> 1 & 255)], b = B[(Y * 2 & 255) * 256 + (X * 2 & 255)], e = Math.max(Math.abs(X / W - .5), Math.abs(Y / H - .5)) * 2, k = Math.min(1, .3 + e * .5 + (a - .5) * .9), s = Math.max(0, b - .62) * 2.6; d.data.set([148 + k * 74 + s * 90, 176 + k * 58 + s * 70, 204 + k * 38 + s * 50, 255 * Math.min(1, .9 + k * .1)], (Y * W + X) * 4); } q.putImageData(d, 0, 0); });
    x.drawImage(c, 0, 0, w, h);
  };
  // из-под пальца стекают капли
  const win = VIEW.window; VIEW.window = (c, b) => {
    const off = win(c, b), cv = document.getElementById('cv'), x = cv.getContext('2d'); let on = true, down = false, last = 0; const drops = [];
    const full = b.querySelector('.full'); full.insertAdjacentHTML('beforeend', '<div class="sash"></div>');
    cv.addEventListener('pointerdown', () => down = true); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => down = false));
    cv.addEventListener('pointermove', e => { if (!down || calm || e.timeStamp - last < 170 || drops.length > 9) return; last = e.timeStamp; const r = cv.getBoundingClientRect(); drops.push({ x: e.clientX - r.left + Math.random() * 40 - 20, y: e.clientY - r.top + 22, v: 20 + Math.random() * 50, l: 50 + Math.random() * 150, r: 1.4 + Math.random() * 1.5 }); });
    let t0 = performance.now(); const run = t => { if (!on) return; const d = Math.min(.05, (t - t0) / 1000); t0 = t; for (let i = drops.length - 1; i >= 0; i--) { const o = drops[i], s = o.v * d * (Math.random() < .12 ? 0 : 1); x.globalAlpha = .8; x.lineWidth = o.r * 2; x.beginPath(); x.moveTo(o.x, o.y); o.x += Math.random() - .5; o.y += s; o.l -= s; x.lineTo(o.x, o.y + .01); x.stroke(); if (o.l < 0 || o.y > cv.clientHeight) drops.splice(i, 1); } requestAnimationFrame(run); }; requestAnimationFrame(run);
    return () => { on = false; off?.(); };
  };
}
