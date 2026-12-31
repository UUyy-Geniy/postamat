// Постамат на вечерней улице. Логика вся в app.js: здесь только вид и нажатия
import { T, cvs, tex, noise, rnd, rbox, mesh, phys, std, lit, decal, grain, paint, metal, plastic, glass, studio, Stage, ease, sfx, allowed, blur, bokeh, grey, say } from './kit3.js';
import { PARCEL, CAPY, ORANGE } from './toys3.js';
const F = '"Golos Text",system-ui,sans-serif', U = `Unbounded,${F}`;
function build() {
  const S = new Stage(.98), { scene, cam } = S, host = document.createElement('div'); host.id = 'world'; host.setAttribute('aria-hidden', 'true');
  scene.environment = studio(S.r, ['#39406e', '#d98fa0', '#8d93b8'], [[-6, 7, 7, 3, 5, 14, '#ffd9a8'], [7, 3, 6, 2.5, 7, 5, '#ffc7b0'], [0, 9, 3, 9, 2, 7, '#fff1e0'], [-9, 2, 1, 2, 6, 3, '#8fb0ff'], [2, 1, 10, 7, .7, 3, '#ffe3c0']]);
  scene.environmentIntensity = .42;
  // ---- улица в расфокусе
  const back = cvs(2048, 1280, (x, w, h) => {
    const sm = cvs(1024, 640, (q, W, H) => {
      const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b4684'); g.addColorStop(.35, '#8f74b0'); g.addColorStop(.6, '#ef9fa6'); g.addColorStop(.8, '#ffd0a8'); q.fillStyle = g; q.fillRect(0, 0, W, H);
      [[-20, 250, 210, '#4d4577'], [215, 180, 150, '#5b4c7e'], [390, 300, 130, '#64527f'], [560, 200, 170, '#544877'], [760, 270, 140, '#62507f'], [920, 170, 140, '#4d4577']].forEach(([X, y, b, c]) => { q.fillStyle = c; q.fillRect(X, y, b, H); for (let v = y + 18; v < H - 70; v += 27) for (let u = X + 12; u < X + b - 16; u += 25) if (rnd() > .38) { q.fillStyle = ['#ffd58a', '#ffbf6e', '#ffe9c4', '#ffa878', '#cfe0ff'][rnd() * 5 | 0]; q.globalAlpha = .6 + rnd() * .4; q.fillRect(u, v, 13, 15); q.globalAlpha = 1; } });
      q.fillStyle = '#e6dcec'; q.fillRect(0, H - 66, W, 66);
    });
    x.drawImage(blur(sm, 14, w, h), 0, 0);
    for (let i = 0; i < 150; i++) bokeh(x, rnd() * w, h * (.44 + rnd() * .44), 9 + rnd() * 26, ['#ffc36b', '#ffe2ac', '#ff7a5c', '#ffb0a0', '#9fd0ff', '#ff5470'][rnd() * 6 | 0], .1 + rnd() * .26);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 22; i++) { const t = i / 21; bokeh(x, w * (s + t) / 4, h * (.4 + s % 2 * .04) + Math.sin(t * 3.14) * 70, 11, '#ffe0a0', .55); }
  });
  const bp = new T.Mesh(new T.PlaneGeometry(27, 16.9), lit('#ffffff', .92, { map: tex(back) })); bp.position.set(-.5, 4.9, -12); scene.add(bp);
  // ---- снег
  const sn = noise(128, 3, 5), at = (u, v) => sn[((v * 128 | 0) & 127) * 128 + ((u * 128 | 0) & 127)];
  const snowMat = std({ color: '#f3f1fb', roughness: .86, bumpMap: tex(grey(256, noise(256, 48, 3), 0, 1), 5, 5, false), bumpScale: .5, envMapIntensity: 1.1 });
  const ground = new T.PlaneGeometry(40, 24, 160, 110); ground.rotateX(-Math.PI / 2); { const p = ground.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), path = Math.exp(-(((Z - 2.4) / 1.1) ** 2)); let y = (at((X + 20) / 7, (Z + 12) / 7) - .5) * .5 * (1 - path * .75) - path * .1; y += Math.exp(-(((Z - .25) / .3) ** 2)) * (.12 + at(X / 3 + 9, .3) * .22); p.setY(i, y - .06); } ground.computeVertexNormals(); }
  scene.add(mesh(ground, snowMat, 0, 0, 0));
  const foot = std({ color: '#c3bfd6', roughness: 1, transparent: true, opacity: .75, depthWrite: false }); for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.CircleGeometry(.12, 14), foot); f.scale.set(.75, 1.7, 1); f.rotation.set(-Math.PI / 2, 0, .15 - i * .05); f.position.set(-.55 + i * .16 + (i % 2) * .3, .0, 3.9 - i * .42); scene.add(f); }
  const snowcap = (w, d, h, seedx) => { const g = new T.PlaneGeometry(w, d, 70, 26); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), e = Math.min(1, Math.min(w / 2 - Math.abs(X), d / 2 - Math.abs(Z)) / .2), k = Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)); p.setY(i, k * h * (.72 + at(X / 3 + seedx, Z / 3 + 4) * .7)); if (e < .5) { p.setZ(i, Z + (at(X * 1.3 + seedx, .5) - .5) * .12); } } g.computeVertexNormals(); return g; };
  // ---- постамат
  const W = 2.5, D = .95, red = paint('#b0132c'), dark = paint('#6d0a1c', { clearcoat: .3 }), steel = metal('#aab0b8'), black = plastic('#15141a', { roughness: .4 });
  const inside = std({ color: '#8b8f98', roughness: .6, metalness: .4, side: T.BackSide, emissive: '#fff0dc', emissiveIntensity: .0, emissiveMap: tex(cvs(64, 64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#777'); g.addColorStop(1, '#333'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); })) });
  const Y = [.16, 1.2, 2.0, 2.8, 3.66, 4.7, 5.12], body = new T.Group(); scene.add(body);
  const bar = (x, y, w, h, m = red, d = D, z = -D / 2) => body.add(mesh(rbox(w, h, d, .012), m, x, y, z));
  const frame = cx => { [-W / 2, W / 2].forEach(s => bar(cx + s, (Y[0] + Y[6]) / 2, .055, Y[6] - Y[0])); Y.slice(0, 6).forEach(y => bar(cx, y, W, .05)); bar(cx, (Y[1] + Y[4 - steps.length % 2]) / 2, .05, Y[4 - steps.length % 2] - Y[1]); bar(cx, Y[0] / 2, W + .05, Y[0], black, D - .1, -D / 2 - .02); body.add(mesh(new T.PlaneGeometry(W, Y[6]), dark, cx, Y[6] / 2, -D)); };
  frame(0);
  const groove = (x, w, h) => { // выштамповка, царапины и прорези на дверце
    x.lineWidth = .012; x.strokeStyle = '#0006'; x.strokeRect(.055, .055, w - .11, h - .11); x.strokeStyle = '#ffffff2e'; x.strokeRect(.065, .065, w - .11, h - .11);
    x.lineWidth = .004; for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(255,235,230,${.05 + rnd() * .1})`; const X = rnd() * w, y = rnd() * h; x.beginPath(); x.moveTo(X, y); x.lineTo(X + (rnd() - .5) * .3, y + (rnd() - .5) * .12); x.stroke(); }
    const g = x.createLinearGradient(0, h * .7, 0, h); g.addColorStop(0, '#0000'); g.addColorStop(1, '#2a060c55'); x.fillStyle = g; x.fillRect(0, h * .7, w, h * .3);
  };
  const vents = (x, X, y) => { for (let i = 0; i < 3; i++) { x.fillStyle = '#1a0409'; x.beginPath(); x.roundRect(X, y + i * .045, .2, .018, .009); x.fill(); x.fillStyle = '#ffffff30'; x.fillRect(X, y + i * .045 + .018, .2, .005); } };
  // соседние секции, чтобы постамат был большим, как на улице
  const side = paint('#a01127'), plain = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]];
  [-3, -2, -1].forEach(m => { const cx = m * (W + .06); frame(cx); plain.forEach(([a, b], r) => [-1, 1].forEach(s => { const w = W / 2 - .06, h = Y[b] - Y[a] - .07, d = mesh(rbox(w, h, .05, .018), side, cx + s * W / 4, (Y[a] + Y[b]) / 2, .02); body.add(d); const q = decal(w, h, x => { groove(x, w, h); vents(x, w - .3, h - .2); x.fillStyle = '#ffe9e4'; say(x, String(40 + m * 10 + r * 2 + (s > 0)), .13, .27, .15, 800, U); }, {}, 130); q.position.set(d.position.x, d.position.y, .0465); body.add(q); })); });
  // ---- ячейки
  const box = {}, hits = [];
  const items = {
    window() { const g = new T.Group(), w = std({ color: '#f4efe8', roughness: .55 }); [[0, .3, .56, .05], [0, -.3, .56, .05], [-.255, 0, .05, .6], [.255, 0, .05, .6], [0, 0, .5, .035], [0, 0, .035, .6]].forEach(([x, y, a, b]) => g.add(mesh(rbox(a, b, .06, .01), w, x, y))); g.add(mesh(new T.PlaneGeometry(.5, .58), phys({ color: '#a9cfe6', emissive: '#6fa7cc', emissiveIntensity: .5, roughness: .35 }), 0, 0, -.01)); g.rotation.set(-.08, .25, 0); return g; },
    zoom() { const g = new T.Group(); g.add(mesh(new T.TorusGeometry(.2, .025, 14, 44), metal('#d9b36a', { roughness: .25 }), 0, .08)); g.add(mesh(new T.CircleGeometry(.19, 40), glass({ opacity: .35, color: '#cfe8ff' }), 0, .08)); const h = mesh(new T.CapsuleGeometry(.032, .24, 6, 14), std({ color: '#4a2417', roughness: .4 }), .2, -.17); h.rotation.z = .78; g.add(h); g.rotation.set(-.15, -.3, 0); return g; },
    lie() { const g = new T.Group(); g.add(mesh(rbox(.66, .46, .3, .05), paint('#e2d3b2'))); const d = decal(.52, .3, x => { x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(0, 0, .52, .3, .03); x.fill(); x.lineWidth = .035; [['#3b8f62', 3.3, 4.7], ['#c5162f', 4.75, 6.12]].forEach(([c, a, b]) => { x.strokeStyle = c; x.beginPath(); x.arc(.26, .27, .19, a, b); x.stroke(); }); x.strokeStyle = '#1c0d10'; x.lineWidth = .016; x.beginPath(); x.moveTo(.26, .27); x.lineTo(.38, .12); x.stroke(); }); d.position.set(0, .03, .152); g.add(d); g.add(mesh(new T.CylinderGeometry(.09, .1, .04, 24), black, 0, .25)); g.add(mesh(new T.SphereGeometry(.08, 24, 14), phys({ color: '#d3142c', emissive: '#ff1c30', emissiveIntensity: .7, roughness: .2 }), 0, .29)); g.rotation.set(-.05, .22, 0); return g; },
    nap() { const o = CAPY(1500), g = new T.Group(), m = ORANGE(); o.g.scale.setScalar(.38); m.scale.setScalar(.38); m.position.set(-.13, .35, .17); g.add(o.g, m); return g; },
    game() { const g = new T.Group(); [[.62, .28, .3, '#23666b', -.17], [.4, .15, .26, '#c5162f', .05], [.3, .13, .24, '#4f8a4c', .19]].forEach(([w, h, d, c, y], i) => { const m = mesh(rbox(w, h, d, .03), i ? std({ color: c, roughness: .6 }) : plastic(c), i * .02, y); m.rotation.y = .3 - i * .25; g.add(m); }); return g; },
    gacha() { const g = new T.Group(), r = .25; g.add(mesh(new T.SphereGeometry(r, 40, 20, 0, 6.3, 1.57, 1.57), plastic('#e8203c'))); g.add(mesh(new T.SphereGeometry(r, 40, 20, 0, 6.3, 0, 1.57), glass({ opacity: .32 }), 0, 0, 0, false)); const t = mesh(new T.TorusGeometry(r, .012, 10, 50), plastic('#fff')); t.rotation.x = 1.57; g.add(t); g.add(mesh(new T.SphereGeometry(.11, 20, 14), plastic('#ffd43b'), 0, .06)); g.rotation.set(.25, 0, -.3); return g; },
    parcel: PARCEL
  };
  cells.forEach((c, i) => {
    const parcel = c.type === 'parcel', lone = steps.length % 2, wide = parcel || (lone && !i), row = parcel ? 0 : lone ? (i ? 3 - (i + 1 >> 1) : 3) : 3 - (i >> 1), right = !wide && (i + lone) % 2 === 1;
    const y0 = Y[row], y1 = Y[row + 1], w = (wide ? W : W / 2) - .06, h = y1 - y0 - .06, x = wide ? 0 : right ? W / 4 : -W / 4, y = (y0 + y1) / 2, g = new T.Group(); g.position.set(x, y, 0); scene.add(g);
    const im = inside.clone(), inn = mesh(new T.BoxGeometry(w, h, D - .1), im, 0, 0, -D / 2 + .02); inn.castShadow = false; g.add(inn);
    const led = new T.Mesh(rbox(w * .8, .02, .03, .008), lit('#fff1da', 0)); led.position.set(0, h / 2 - .025, -.12); g.add(led);
    const it = items[c.type](); it.scale.setScalar(parcel ? 1.12 : wide ? 1.1 : .92); it.position.z = -.42; it.updateMatrixWorld(true); it.position.y = -h / 2 + .02 - new T.Box3().setFromObject(it).min.y; it.visible = false; g.add(it);
    const piv = new T.Group(), s = right ? 1 : -1; piv.position.set(s * w / 2, 0, .02); g.add(piv);
    const door = mesh(rbox(w - .015, h - .015, .055, .018, 4), red, -s * w / 2, 0, 0); piv.add(door);
    const dc = decal(w, h, q => {
      groove(q, w, h); if (wide) vents(q, w - .31, h - .19); q.fillStyle = '#fff6f1'; const nw = say(q, parcel ? 'Посылка' : String(c.n), .13, .33, parcel ? .21 : .25, 800, U);
      if (c.coins) { const t = `+${c.coins * 100} ¥`, X = .13 + nw + .08; q.fillStyle = '#ffd43b'; q.beginPath(); q.roundRect(X, .16, .5, .175, .03); q.fill(); q.fillStyle = '#3b0b16'; say(q, t, X + .06, .287, .115, 600, F, .38); }
      q.fillStyle = '#fff0ea'; say(q, parcel ? (C.parcel.code ? 'Приехала! Открывай' : 'Самая большая ячейка') : c.hint, .13, .52, wide ? .14 : .132, 600, F, w - .2);
    }); dc.position.set(-s * w / 2, 0, .0285); piv.add(dc);
    const lamp = mesh(new T.CylinderGeometry(.034, .034, .02, 20), std({ color: '#2a0a10', emissive: '#ffc62b', emissiveIntensity: 0, roughness: .3 }), -s * w / 2 + (w / 2 - .14), h / 2 - .15, .034, false); lamp.rotation.x = Math.PI / 2; piv.add(lamp); const rim = mesh(new T.TorusGeometry(.04, .009, 8, 24), steel, lamp.position.x, lamp.position.y, .034, false); piv.add(rim);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: halo, color: '#ffc040', blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); glow.scale.setScalar(.55); glow.position.set(lamp.position.x, lamp.position.y, .07); piv.add(glow);
    const tag = new T.Mesh(new T.PlaneGeometry(.62, .17), std({ transparent: true, roughness: .7 })); tag.position.set(0, -h / 2 + .12, .0); tag.visible = false; g.add(tag);
    g.traverse(o => o.userData.id = c.id); hits.push(g); box[c.id] = { c, g, piv, s, w, h, im, led, it, lamp, glow, tag, a: 0, to: 0, rattle: 0 };
  });
  function halo0() { return tex(cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffffff66'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); })); }
  // ---- терминал с экраном
  const sy = (Y[4] + Y[5]) / 2, sh = Y[5] - Y[4] - .06; body.add(mesh(rbox(W - .06, sh, .07, .02), black, 0, sy, .01));
  const sc = cvs(1100, 420, () => {}), st = tex(sc), scr = new T.Mesh(new T.PlaneGeometry(2.2, .84), lit('#ffffff', 1.25, { map: st })); scr.position.set(0, sy - .0, .047); body.add(scr);
  const gl = new T.Mesh(new T.PlaneGeometry(2.24, .88), glass({ opacity: .1, roughness: .08, clearcoat: 1 })); gl.position.set(0, sy, .052); body.add(gl);
  const cam0 = mesh(new T.SphereGeometry(.035, 20, 14), phys({ color: '#08080c', roughness: .05, clearcoat: 1 }), 0, sy + sh / 2 - .035, .04, false); body.add(cam0);
  // вывеска
  const sgn = (Y[5] + Y[6]) / 2; body.add(mesh(rbox(W - .06, .37, .1, .02), std({ color: '#2a0810', roughness: .5 }), 0, sgn, .03));
  const sign = new T.Mesh(new T.PlaneGeometry(2.3, .34), lit('#ffffff', 2.1, { map: tex(cvs(1150, 170, (x, w, h) => { x.fillStyle = '#ffe9cf'; x.textAlign = 'center'; x.font = `800 98px ${U}`; x.fillText('ПОСТАМАТ', w / 2, 120, w - 60); })), transparent: true, depthWrite: false })); sign.position.set(0, sgn, .085); body.add(sign);
  const sg = new T.Sprite(new T.SpriteMaterial({ map: halo0(), color: '#ff8a40', blending: T.AdditiveBlending, transparent: true, opacity: .16, depthWrite: false })); sg.scale.set(4.2, 1.5, 1); sg.position.set(0, sgn, .15); body.add(sg);
  // козырёк, снег, сосульки, подсветка
  const L = 4 * (W + .06) + .5, LX = -1.5 * (W + .06) + .25; body.add(mesh(rbox(L, .13, 1.9, .03), dark, LX, 5.24, -.15)); const cap = mesh(snowcap(L + .1, 2.0, .3, 2), snowMat, LX, 5.29, -.15); scene.add(cap);
  const lip = mesh(new T.CapsuleGeometry(.075, L, 8, 60), snowMat, LX, 5.32, .8); lip.rotation.z = Math.PI / 2; { const p = lip.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = .75 + at(p.getY(i) / 2 + 3, .7) * .9; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } lip.geometry.computeVertexNormals(); } scene.add(lip);
  const ice = phys({ color: '#dcecff', roughness: .06, transparent: true, opacity: .62, clearcoat: 1, envMapIntensity: 2 }); for (let i = 0; i < 44; i++) { const l = .07 + rnd() ** 2.4 * .3, c = mesh(new T.ConeGeometry(.016 + l * .05, l, 9), ice, 1.7 - rnd() * 7, 5.2 - l / 2, .78 + rnd() * .03, false); c.rotation.x = Math.PI; scene.add(c); }
  body.add(mesh(rbox(L, .03, .06, .01), lit('#ffe2b8', 3.2), LX, 5.165, .55, false));
  // торец постамата
  body.add(mesh(rbox(.06, Y[6] - .1, D, .015), red, W / 2 + .05, Y[6] / 2 + .05, -D / 2)); const st1 = decal(.62, .8, x => { x.fillStyle = '#fff3ea'; x.beginPath(); x.roundRect(0, 0, .62, .8, .04); x.fill(); x.fillStyle = '#b0132c'; say(x, 'С Новым', .08, .2, .1, 800, U, .46); say(x, 'годом!', .08, .34, .1, 800, U, .46); x.fillStyle = '#3b0b16'; ['Выдача чудес', 'круглосуточно,', 'без паспорта'].forEach((t, i) => say(x, t, .08, .48 + i * .1, .068, 600, F, .48)); }); st1.rotation.y = Math.PI / 2; st1.position.set(W / 2 + .083, 3.2, -.46); body.add(st1);
  // ёлка во дворе и фонарь
  const fir = new T.Group(); fir.position.set(2.35, 0, -4.4); const needles = std({ color: '#3a6b52', roughness: 1, bumpMap: grain().rough, bumpScale: 6 }); for (let i = 0; i < 6; i++) { const R = 1.65 - i * .25, g = new T.ConeGeometry(R, 1.25, 36, 5), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const k = 1 + (rnd() - .5) * .22; p.setX(j, p.getX(j) * k); p.setZ(j, p.getZ(j) * k); } g.computeVertexNormals(); fir.add(mesh(g, needles, 0, .95 + i * .62, 0)); const c = snowcap(R * 1.1, R * 1.1, .12, i); const s = mesh(c, snowMat, (rnd() - .5) * .5, .95 + i * .62 - .1, R * .42); s.rotation.x = .75; s.scale.set(.7, .7, .45); s.position.y += .06; fir.add(s); } scene.add(fir);
  const gl2 = halo0(); for (let i = 0; i < 70; i++) { const t = i / 70, R = 1.62 * (1 - t) + .1, a = i * 1.05, q = new T.Sprite(new T.SpriteMaterial({ map: gl2, color: ['#ffc861', '#ff6a55', '#ffe3a8', '#7fc4ff'][i % 4], blending: T.AdditiveBlending, depthWrite: false, transparent: true })); q.position.set(Math.cos(a) * R, .55 + t * 3.9, Math.sin(a) * R + .15); q.scale.setScalar(.34); fir.add(q); }
  const star = new T.Sprite(new T.SpriteMaterial({ map: gl2, color: '#ffd98a', blending: T.AdditiveBlending, depthWrite: false })); star.position.y = 4.75; star.scale.setScalar(1.3); fir.add(star);
  // ---- свет
  scene.add(new T.HemisphereLight('#7f8ad0', '#d9a7b4', .4));
  const lampL = new T.SpotLight('#ffc98c', 150, 34, .6, .9, 2); lampL.position.set(-3.6, 6.4, 8.2); lampL.target.position.set(.2, 2.3, 0); lampL.castShadow = true; lampL.shadow.mapSize.set(2048, 2048); lampL.shadow.camera.near = 4; lampL.shadow.camera.far = 22; lampL.shadow.bias = -.0004; lampL.shadow.normalBias = .02; lampL.shadow.radius = 5; scene.add(lampL, lampL.target);
  const under = new T.PointLight('#ffdcb0', 3.2, 6, 1.7); under.position.set(0, 4.75, 1.25); scene.add(under);
  const rimL = new T.DirectionalLight('#8ea6ff', 1.1); rimL.position.set(8, 4, 1); scene.add(rimL);
  const cell = new T.PointLight('#ffe8c8', 0, 2.4, 1.5); scene.add(cell);
  // ---- снегопад
  const NF = 340, fp = new Float32Array(NF * 3), fv = []; for (let i = 0; i < NF; i++) { fp.set([(rnd() - .5) * 11, rnd() * 7.5, rnd() * 9 - .2], i * 3); fv.push([.35 + rnd() * .5, rnd() * 6.3]); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const flakes = new T.Points(fg, new T.PointsMaterial({ map: halo0(), color: '#ffffff', size: .085, transparent: true, opacity: .95, depthWrite: false })); flakes.frustumCulled = false; scene.add(flakes);

  // ---- экран: тот же текст, что в разметке
  const msg = $('msg'), hi = $('hi'), purse = document.querySelector('.screen .bag');
  function screen() {
    const x = sc.getContext('2d'), w = sc.width, h = sc.height, g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a0f1d'); g.addColorStop(1, '#1a0710'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff6ee'; x.font = `800 74px ${U}`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; const t = hi.textContent.split(', '); x.fillText(t[0] + (t[1] ? ',' : ''), 56, 116, 640); if (t[1]) x.fillText(t[1], 56, 200, 980);
    if (!purse.hidden) { x.textAlign = 'right'; x.fillStyle = '#ffd43b'; x.font = `600 56px ${F}`; x.fillText(purse.textContent, w - 56, 112); const a = w - 56 - x.measureText(purse.textContent).width - 44; x.fillStyle = '#d9dde3'; x.beginPath(); x.arc(a, 93, 27, 0, 7); x.fill(); x.fillStyle = '#4b515b'; x.textAlign = 'center'; x.font = `600 36px ${F}`; x.fillText('¥', a, 106); }
    x.textAlign = 'left'; x.fillStyle = '#ffd9cc'; x.font = `500 50px ${F}`; let l = '', y = 288; for (const q of msg.textContent.split(' ')) { if (x.measureText(l + q).width > w - 112) { x.fillText(l, 56, y); l = ''; y += 62; } l += q + ' '; } x.fillText(l, 56, y);
    x.fillStyle = '#ffffff06'; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1); st.needsUpdate = true;
  }
  new MutationObserver(screen).observe(document.querySelector('.screen'), { childList: true, subtree: true, characterData: true, attributes: true }); screen();

  let fly = null, k = 0, shadow = 3, px = 0, py = 0, tx = 0, ty = 0, dist = 11, time = 0; const home = new T.Vector3(), look = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3();
  S.r.shadowMap.autoUpdate = false;
  const fit = (w, h) => { dist = Math.max(6.35 / 2, 3.3 / 2 / (w / h)) / Math.tan(15 * Math.PI / 180) + .4; };
  const api = {
    sync() { for (const id in box) { const o = box[id], el = $(id); if (!el) continue; const open = el.classList.contains('open'), rest = el.querySelector('.left'); o.to = open ? 1 : 0; o.ready = el.classList.contains('ready'); if (open) o.it.visible = true; o.tag.visible = open && !rest.hidden; if (o.tag.visible && o.txt !== rest.textContent) { o.txt = rest.textContent; o.tag.material.map?.dispose(); o.tag.material.map = tex(cvs(372, 102, (x, w, h) => { x.fillStyle = '#ffd43b'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 16); x.fill(); x.fillStyle = '#3b0b16'; x.font = `600 54px ${F}`; x.textAlign = 'center'; x.fillText(o.txt, w / 2, 70, w - 30); })); o.tag.material.needsUpdate = true; } } shadow = 90; },
    fly(id) { fly = box[id]; api.sync(); sfx(.12, 420, .6); setTimeout(() => sfx(.3, 240, .25), 120); }, home() { fly = null; shadow = 90; S.play(); },
    shake(id) { box[id].rattle = .45; sfx(.07, 520, .7); setTimeout(() => sfx(.06, 460, .5), 110); }, pause() { S.pause(); }, S, box
  };
  const tick = (d, t) => {
    time += d; px += (tx - px) * Math.min(1, d * 3); py += (ty - py) * Math.min(1, d * 3);
    k += ((fly ? 1 : 0) - k) * (1 - Math.exp(-d * (calm ? 60 : fly ? 3.6 : 4.5))); const sway = calm ? 0 : 1;
    home.set(2.5 + px * 1.5 + Math.sin(time * .25) * .16 * sway, 2.35 + py * .5 + Math.sin(time * .19) * .05 * sway, dist * .975); look.set(.2 + px * .12, 2.58, 0);
    if (fly || k > .001) { const o = fly || api.last; if (o) { api.last = o; A.copy(o.g.position); B.set(A.x * .92, A.y + .06, Math.max(o.h, o.w / cam.aspect * .92) * 1.75 + .2); home.lerp(B, k); look.lerp(A, k); } }
    cam.position.copy(home); cam.lookAt(look);
    for (const id in box) {
      const o = box[id]; if (Math.abs(o.to - o.a) > .001) { o.v = (o.v || 0) + ((o.to - o.a) * 42 - (o.v || 0) * 8.4) * d; o.a += o.v * d; if (calm) { o.a = o.to; o.v = 0; } shadow = 6; }
      if (o.to < .5 && o.a < .02) o.it.visible = false; o.rattle = Math.max(0, o.rattle - d); o.piv.rotation.y = o.s * Math.min(1.12, o.a) * (o.w > 2 ? 1.72 : 1.95) + Math.sin(o.rattle * 60) * o.rattle * .06; if (o.rattle) shadow = 3;
      const on = Math.min(1, Math.max(0, o.a)); o.im.emissiveIntensity = on * .62; o.led.material.color.set('#fff1da').multiplyScalar(on * 3); const b = o.ready && o.to < 1 ? .55 + .45 * Math.sin(time * 5) : 0; o.lamp.material.emissiveIntensity = b * 5; o.glow.material.opacity = b * .95;
      if (o.to) o.it.rotation.y += calm ? 0 : Math.sin(time * .9 + o.w) * d * .09;
    }
    const lo = fly || (k > .05 && api.last); cell.intensity = lo ? k * 2.2 * lo.a : 0; if (lo) cell.position.set(lo.g.position.x, lo.g.position.y + lo.h * .32, -.12);
    if (!calm) { for (let i = 0; i < NF; i++) { const j = i * 3; fp[j + 1] -= fv[i][0] * d; fp[j] += Math.sin(time * .8 + fv[i][1]) * .13 * d + .06 * d; if (fp[j + 1] < 0) { fp[j + 1] = 7.4; fp[j] = (Math.random() - .5) * 11; } } fg.attributes.position.needsUpdate = true; }
    if (shadow-- > 0) S.r.shadowMap.needsUpdate = true;
  };
  document.documentElement.classList.add('d3'); $('scene').prepend(host); S.mount(host, fit, tick);
  // нажатия: луч из камеры в ячейку, дальше обычная кнопка
  const ray = new T.Raycaster(), m2 = new T.Vector2(); let sx = 0, sY = 0, drag = false; const el = S.r.domElement;
  el.onpointerdown = e => { sx = e.clientX; sY = e.clientY; drag = false; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (e.buttons || e.pointerType === 'mouse') { if (Math.hypot(e.clientX - sx, e.clientY - sY) > 10) drag = true; const r = el.getBoundingClientRect(); if (e.buttons) { tx = Math.max(-1.6, Math.min(1.6, tx - e.movementX / r.width * 3)); ty = Math.max(-1, Math.min(1.2, ty + e.movementY / r.height * 3)); } else { tx = ((e.clientX - r.left) / r.width - .5) * .5; ty = -((e.clientY - r.top) / r.height - .5) * .3; } } };
  el.onpointerup = e => { if (drag && Math.hypot(e.clientX - sx, e.clientY - sY) > 10) return; const r = el.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(m2, cam); const h = ray.intersectObjects(hits, true).find(q => q.object.visible); if (h) $(h.object.userData.id).click(); };
  document.addEventListener('visibilitychange', () => document.hidden || $('dlg').open ? S.pause() : S.play());
  window.L3 = api; api.sync();
}
const halo = tex(cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffffff66'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
if (allowed()) { try { await Promise.race([Promise.all([document.fonts.load('800 40px Unbounded', 'Постамат'), document.fonts.load('500 20px "Golos Text"', 'Ячейка')]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]); build(); } catch (e) { console.error('3D выключено:', e); document.documentElement.classList.remove('d3'); $('world')?.remove(); window.L3 = null; } }
document.documentElement.classList.remove('wait');
