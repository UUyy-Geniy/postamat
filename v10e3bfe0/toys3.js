// Фигурки из капсул. Каждая примерно в кубе 1×1×1
import { T, cvs, tex, rbox, mesh, phys, std, plastic, metal, rnd, grain, decal, say } from './kit3.js';
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 36, 24), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const eye = (g, x, y, z, r = .032) => { g.add(ball(r, phys({ color: '#0b0709', roughness: .05, clearcoat: 1 }), x, y, z)); g.add(ball(r * .32, new T.MeshBasicMaterial({ color: '#fff' }), x - r * .25, y + r * .4, z + r * .85)); };
export const TOYS = {
  popcorn() {
    const g = new T.Group(), t = tex(cvs(512, 256, (x, w, h) => { x.fillStyle = '#fdf4e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#cf1b32'; for (let i = 0; i < 12; i++) x.fillRect(i * w / 12, 0, w / 24, h); x.fillStyle = '#0000000d'; for (let i = 0; i < 500; i++) x.fillRect(rnd() * w, rnd() * h, 2, 2); }));
    const b = mesh(new T.CylinderGeometry(.46, .34, .62, 4, 14, true), std({ map: t, roughness: .62, side: T.DoubleSide }), 0, -.17); b.rotation.y = Math.PI / 4; const w = new T.Group(); w.add(b); g.add(w); g.add(mesh(rbox(.46, .02, .46, .005), std({ color: '#fdf4e8' }), 0, -.48));
    const n = 230, im = new T.InstancedMesh(new T.SphereGeometry(.062, 12, 10), std({ roughness: .75, bumpMap: grain().rough, bumpScale: 1.2 }), n), m = new T.Matrix4(), c = new T.Color(); im.castShadow = im.receiveShadow = true;
    for (let i = 0; i < n; i++) { const p = i / 5 | 0; if (i % 5 === 0) { const a = p * 2.4, r = Math.sqrt(p / 46) * .31; im.k = [Math.cos(a) * r, .17 + (.31 - r) * .62 + rnd() * .05, Math.sin(a) * r]; } const s = .65 + rnd() * .5; m.makeScale(s, s * .85, s).setPosition(im.k[0] + (rnd() - .5) * .11, im.k[1] + (rnd() - .5) * .09, im.k[2] + (rnd() - .5) * .11); im.setMatrixAt(i, m); im.setColorAt(i, c.set(i % 5 === 4 ? '#e8a53a' : ['#fff6dd', '#ffedbf', '#fffaf0'][i % 3])); }
    g.add(im); return g;
  },
  bun() {
    const g = new T.Group(), shade = (geo, top, low) => { const p = geo.attributes.position, c = [], a = new T.Color(top), b = new T.Color(low), q = new T.Color(); for (let i = 0; i < p.count; i++) { q.copy(b).lerp(a, Math.min(1, Math.max(0, p.getY(i) * 2 + .1))); c.push(q.r, q.g, q.b); } geo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return geo; };
    const crust = phys({ vertexColors: true, roughness: .42, clearcoat: .55, clearcoatRoughness: .3, bumpMap: grain().smudge, bumpScale: 1.2 });
    const lo = mesh(shade(new T.SphereGeometry(.47, 48, 28), '#d18a3c', '#e9b877'), crust, 0, -.14); lo.scale.set(1, .5, .82); g.add(lo);
    const hi = mesh(shade(new T.SphereGeometry(.45, 48, 28, 0, 6.3, 0, 1.75), '#a8591c', '#d99345'), crust, 0, .1, -.06); hi.scale.set(1, .72, .82); hi.rotation.x = -.42; g.add(hi);
    const cr = phys({ color: '#fffaf0', roughness: .5, clearcoat: .2, sheen: .4 }); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.7; g.add(ball(.13, cr, Math.sin(a) * .37, .055 + (i % 2) * .02, Math.cos(a) * .27 + .02, 1, .85, 1)); } g.add(ball(.36, cr, 0, .05, 0, 1.02, .3, .9));
    const im = new T.InstancedMesh(new T.SphereGeometry(.009, 6, 5), std({ color: '#fff' }), 60), m = new T.Matrix4(); for (let i = 0; i < 60; i++) { const a = rnd() * 6.3, r = rnd() * .3; m.setPosition(Math.cos(a) * r, .1 + Math.sqrt(1 - (r / .45) ** 2) * .325 + .003, Math.sin(a) * r * .8 - .16 + .02); im.setMatrixAt(i, m); } hi.updateMatrix(); g.add(im); return g;
  },
  duck() {
    const g = new T.Group(), y = phys({ color: '#ffc21a', roughness: .24, clearcoat: .8, clearcoatRoughness: .12 }), o = phys({ color: '#ff6a1f', roughness: .28, clearcoat: .7 });
    g.add(ball(.36, y, 0, -.17, 0, .92, .78, 1.18)); const tail = mesh(new T.ConeGeometry(.15, .3, 24), y, 0, .03, -.42); tail.rotation.x = -.9; tail.scale.z = .6; g.add(tail); g.add(ball(.235, y, 0, .24, .16)); g.add(ball(.15, y, 0, .06, .12, 1.15, 1, 1.1));
    [-1, 1].forEach(s => { const w = ball(.2, y, s * .3, -.12, -.06, .35, .72, 1.15); w.rotation.y = s * .2; w.rotation.x = -.25; g.add(w); eye(g, s * .098, .3, .355, .03); }); g.add(ball(.1, o, 0, .215, .4, 1.1, .32, .95)); g.add(ball(.085, o, 0, .185, .385, 1, .3, .85)); return g;
  },
  egg() {
    const g = new T.Group(), p = [[0, 0], [.4, 0], [.46, .03], [.5, .12], [.515, .12], [.48, .015], [.41, -.025], [0, -.025]].map(q => new T.Vector2(...q)); g.add(mesh(new T.LatheGeometry(p, 64), metal('#2a2b30', { roughness: .42, metalness: .85, side: T.DoubleSide }), 0, -.05)); const h = mesh(rbox(.42, .035, .1, .017), plastic('#1a1a1d'), .68, .05); h.rotation.z = .14; g.add(h);
    const w = new T.SphereGeometry(.33, 64, 24), q = w.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), k = 1 + .13 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 7); q.setXYZ(i, q.getX(i) * k, q.getY(i) * .16, q.getZ(i) * k); } w.computeVertexNormals(); g.add(mesh(w, phys({ color: '#fffdf6', roughness: .3, clearcoat: .6 }), 0, -.03)); g.add(ball(.135, phys({ color: '#ff9a0c', roughness: .12, clearcoat: 1, clearcoatRoughness: .04 }), .03, .02, .02, 1, .62, 1));
    const im = new T.InstancedMesh(new T.SphereGeometry(.007, 5, 4), std({ color: '#1c1512' }), 40), m = new T.Matrix4(); for (let i = 0; i < 40; i++) { const a = rnd() * 6.3, r = .1 + rnd() * .2; m.setPosition(Math.cos(a) * r, .025 - r * r * .16, Math.sin(a) * r); im.setMatrixAt(i, m); } g.add(im); const o = new T.Group(); g.rotation.x = .85; g.position.x = -.13; g.scale.setScalar(.9); o.add(g); return o;
  },
  star() {
    const g = new T.Group(), s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .23 : .47, a = i * Math.PI / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const e = new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .09, bevelSize: .06, bevelSegments: 8, curveSegments: 4 }); e.translate(0, 0, -.05); g.add(mesh(e, metal('#ffc233', { roughness: .27, roughnessMap: null, metalness: .72, emissive: '#c47a00', emissiveIntensity: .42 })));
    [-1, 1].forEach(q => eye(g, q * .1, .04, .145, .036)); const sm = mesh(new T.TorusGeometry(.075, .013, 8, 20, Math.PI), std({ color: '#3b0b16' }), 0, -.05, .145); sm.rotation.z = Math.PI; g.add(sm); return g;
  }
};
const F = '"Golos Text",system-ui,sans-serif';
export function PARCEL() { const g = new T.Group(), c = std({ color: '#b98a5a', roughness: .92, bumpMap: grain().rough, bumpScale: .5 }); g.add(mesh(rbox(1, .56, .6, .012), c)); const t = plastic('#ffd43b', { roughness: .45 }); g.add(mesh(rbox(.13, .575, .615, .01), t)); g.add(mesh(rbox(1.015, .575, .12, .01), t)); [-1, 1].forEach(s => { const l = mesh(new T.TorusGeometry(.11, .028, 10, 26), t, s * .12, .35); l.scale.set(1, .62, 1.5); l.rotation.z = s * .4; g.add(l); }); g.add(mesh(new T.SphereGeometry(.045, 14, 10), t, 0, .31)); const q = decal(.34, .22, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, .34, .22); x.fillStyle = '#222'; say(x, 'Кому: ' + C.name, .02, .055, .042, 600, F, .3); for (let i = 0; i < 34; i++) x.fillRect(.02 + i * .009, .1, i * 7 % 3 ? .003 : .006, .09); }); q.position.set(.28, -.08, .302); g.add(q); g.rotation.y = -.22; return g; }
// ---- капибара: тело из мягких объёмов, сверху тысячи волосков. n — сколько волосков
const soft = (rx, ry, rz, k = 2.4, seg = 40) => { const g = new T.SphereGeometry(1, seg, seg * .7 | 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], r = v.reduce((s, a) => s + Math.abs(a) ** k, 0) ** (-1 / k); p.setXYZ(i, v[0] * r * rx, v[1] * r * ry, v[2] * r * rz); } g.computeVertexNormals(); return g; };
function hair(g, parts, n, len, bare = () => false) {
  const tri = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), N = new T.Vector3(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), m = new T.Matrix4(), s = new T.Vector3(), col = new T.Color(), dark = new T.Color('#7a5028'), light = new T.Color('#d8a869'); let sum = 0;
  parts.forEach(o => { const p = o.geometry.attributes.position, ix = o.geometry.index; for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map(j => new T.Vector3().fromBufferAttribute(p, ix.getX(i + j)).applyEuler(o.rotation).add(o.position)), S = b.subVectors(v[1], v[0]).cross(c.subVectors(v[2], v[0])).length(); if (S) { sum += S; tri.push([sum, v, o.position]); } } });
  const cone = new T.ConeGeometry(.0085, 1, 4, 1); cone.translate(0, .42, 0); const im = new T.InstancedMesh(cone, std({ roughness: .85 }), n); im.receiveShadow = true; let k = 0; // тень даёт тело, волоскам она не нужна
  for (let i = 0; i < n; i++) {
    const r = rnd() * sum; let lo = 0, hi = tri.length - 1; while (lo < hi) { const x = lo + hi >> 1; tri[x][0] < r ? lo = x + 1 : hi = x; } const [, v, o] = tri[lo]; let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
    a.copy(v[0]).addScaledVector(b.subVectors(v[1], v[0]), u).addScaledVector(c.subVectors(v[2], v[0]), w); if (bare(a)) continue; N.crossVectors(b, c).normalize(); if (N.dot(c.subVectors(a, o)) < 0) N.negate();
    N.multiplyScalar(.55).add(b.set((rnd() - .5) * .45, -.35 + (rnd() - .5) * .3, -.62 + (rnd() - .5) * .3)).normalize(); q.setFromUnitVectors(up, N); const L = len * (.6 + rnd() * .7); m.compose(a, q, s.set(1, L, 1)); im.setMatrixAt(k, m); im.setColorAt(k++, col.copy(dark).lerp(light, Math.min(1, Math.max(0, .2 + rnd() * .55 + a.y * .18))));
  }
  im.count = k; g.add(im);
}
export function CAPY(n = 12000) {
  const g = new T.Group(), body = new T.Group(), head = new T.Group(), skin = std({ color: '#96683a', roughness: .95, bumpMap: grain().rough, bumpScale: 2 }), dk = std({ color: '#3a2417', roughness: .7 }), at = (geo, x, y, z, m = skin) => mesh(geo, m, x, y, z);
  const B = [at(soft(1, .6, .88, 2.4), .38, .6, -.5), at(soft(.5, .42, .56), 1.02, .42, -.12), at(soft(.42, .4, .4), -.42, .46, .05)]; B.forEach(o => body.add(o)); hair(body, B, n * .62 | 0, .13); g.add(body);
  [[-.86, .98], [-.1, 1.12]].forEach(([x, z]) => { const p = at(soft(.13, .075, .24, 2.6, 20), x, .075, z); g.add(p); for (let i = -1; i < 2; i++) g.add(at(soft(.03, .03, .05, 2, 10), x + i * .07, .04, z + .22, dk)); });
  head.position.set(-.38, .44, .5); head.rotation.y = -.3; g.add(head);
  const H = [at(soft(.38, .36, .52, 2.6), 0, .02, 0), at(soft(.3, .3, .42, 3.6), 0, -.04, .5)]; H.forEach(o => head.add(o)); const E = [-1, 1].map(s => new T.Vector3(s * .29, .235, .36)); hair(head, H, n * .38 | 0, .085, p => p.z > .87 || E.some(e => e.distanceTo(p) < .1));
  const nose = at(soft(.27, .26, .06, 3.4, 24), 0, -.03, .87, std({ color: '#8d6340', roughness: .8, bumpMap: grain().rough, bumpScale: 2 })); head.add(nose); [-1, 1].forEach(s => { const o = at(soft(.04, .055, .03, 2, 14), s * .13, .09, .922, phys({ color: '#120a07', roughness: .3 })); o.rotation.z = s * .4; head.add(o); });
  const mouth = [-1, 1].map(s => { const m = mesh(new T.TorusGeometry(.055, .007, 6, 18, Math.PI * .8), dk, s * .05, -.17, .928); m.rotation.z = Math.PI + (s > 0 ? 0 : .63); head.add(m); return m; });
  const ears = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .27, .31, -.12); p.add(at(soft(.09, .11, .045, 2.2, 20), 0, .06, 0), at(soft(.055, .075, .03, 2.2, 16), 0, .06, .025, dk)); p.rotation.set(-.2, s * .5, -s * .35); head.add(p); return p; });
  const eyes = E.map((e, i) => { const p = new T.Group(), s = i ? 1 : -1; p.position.copy(e); p.rotation.set(-.2, s * .62, 0); const shut = mesh(new T.TorusGeometry(.068, .015, 8, 20, Math.PI), dk, 0, .02, .03); shut.rotation.z = Math.PI; const open = new T.Group(); open.add(ball(.075, phys({ color: '#0a0605', roughness: .04, clearcoat: 1 }), 0, 0, 0), ball(.016, new T.MeshBasicMaterial({ color: '#fff' }), -.022, .004, .07)); const lid = mesh(new T.SphereGeometry(.086, 24, 14, 0, 6.3, 0, 1.3), skin); lid.rotation.x = .35; open.add(lid); open.visible = false; p.add(shut, open); head.add(p); return { shut, open }; });
  return { g, body, head, ears, eyes, mouth };
}
export function ORANGE() { const g = new T.Group(), o = ball(.15, phys({ color: '#ff8412', roughness: .42, clearcoat: .35, clearcoatRoughness: .4, bumpMap: grain().peel, bumpScale: 1.6 }), 0, 0, 0, 1, .86, 1); g.add(o); const s = mesh(new T.CylinderGeometry(.012, .018, .03, 8), std({ color: '#4d6b2a' }), 0, .135); g.add(s); const l = ball(.05, std({ color: '#4f8a34', roughness: .5 }), .045, .145, .01, 1, .12, .5); l.rotation.set(0, .5, .25); g.add(l); return g; }
