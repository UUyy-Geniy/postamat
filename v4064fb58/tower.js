// Башня из сувениров: нажми, чтобы отпустить. Центр груза должен попасть на предыдущий
{
VIEW.game = (c, b) => {
  b.innerHTML = `<div class="play"><canvas id="cv"></canvas><div class="over" id="ov"><p class="name">Один чемодан.<br>Очень много сувениров</p><p>Нажми на экран, чтобы отпустить груз. Три промаха, и мы платим за перевес.</p><p><b>Рекорд ${esc(c.record.who)}: ${c.record.n}</b></p>${due(c) > 0 ? `<p class="fee">${COIN}100 ¥ за высоту ${c.pay[0]}</p>` : ''}${stub(c.stub)}<button class="btn" id="go">Грузим</button></div></div>`;
  const cv = $('cv'), x = cv.getContext('2d'); let k = 1, H = 600, raf = 0, last = 0, on = false, time = 0, cam = 0, cx = 180, st = [], it = null, miss = 0, n = 0, combo = 0, fly = [], bits = [], txt = null, phase = 0, sq = 0, seen = 0, shake = 0;
  const KIND = ['kit', 'tea', 'cat', 'plate', 'cam', 'book', 'bento'], DIM = { suit: [132, 74], kit: [98, 44], tea: [70, 60], cat: [78, 66], plate: [92, 32], cam: [80, 50], book: [92, 34], bento: [96, 42] };
  const MARK = [[4, 'Выше кота'], [8, 'Выше ' + CONTENT.cells.find(c => c.type === 'game').record.who], [12, 'Выше Годзиллы'], [17, 'Выше Скайтри'], [22, 'Выше Фудзи'], [30, 'Привет, МКС']];
  const rr = (X, Y, W, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(X, Y, W, h, r); x.fill(); };
  const disc = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const mix = (a, z, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(z.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const ART2 = { // рисуем от нижней середины вверх
    suit(w, h) { rr(-22, -h - 13, 44, 20, 7, '#3b0b16'); rr(-15, -h - 7, 30, 12, 4, '#f7b9b0'); rr(-w / 2, -h, w, h - 5, 12, '#2b6b6f'); rr(-w / 2, -24, w, 19, 10, '#1f5054'); for (let i = -2; i < 3; i++) rr(i * 24 - 2, -h + 10, 4, h - 25, 2, '#3f8a8e'); disc(-w / 2 + 20, -4, 6, '#3b0b16'); disc(w / 2 - 20, -4, 6, '#3b0b16'); rr(18, -h + 14, 34, 22, 4, '#ffd43b'); disc(35, -h + 25, 7, '#c5162f'); },
    kit(w, h) { rr(-w / 2, -h, w, h, 5, '#d3203a'); rr(-w / 2, -9, w, 9, 4, '#a81228'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-26, -10); x.lineTo(-6, -h + 8); x.lineTo(6, -h + 8); x.lineTo(26, -10); x.fill(); x.fillStyle = '#5b6da6'; x.beginPath(); x.moveTo(-26, -10); x.lineTo(-13, -24); x.lineTo(-5, -19); x.lineTo(3, -25); x.lineTo(12, -20); x.lineTo(26, -10); x.fill(); },
    tea(w, h) { rr(-w / 2, -h + 8, w, h - 8, 6, '#4f8a4c'); rr(-w / 2 - 2, -h, w + 4, 15, 5, '#37683a'); rr(-w / 2 + 12, -h + 21, w - 24, h - 28, 4, '#fff8f3'); x.fillStyle = '#37683a'; x.font = '700 20px sans-serif'; x.textAlign = 'center'; x.fillText('茶', 0, -14); },
    cat(w, h) { rr(-w / 2, -h, w, h, 5, '#ff9b3d'); rr(-w / 2 + 7, -h + 7, w - 14, h - 14, 4, '#ffe6c7'); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-19, -h + 30); x.lineTo(-17, -h + 11); x.lineTo(-6, -h + 20); x.lineTo(6, -h + 20); x.lineTo(17, -h + 11); x.lineTo(19, -h + 30); x.quadraticCurveTo(20, -11, 0, -10); x.quadraticCurveTo(-20, -11, -19, -h + 30); x.fill(); disc(-8, -30, 2.4, '#3b0b16'); disc(8, -30, 2.4, '#3b0b16'); disc(0, -25, 2, '#ff7f86'); rr(-12, -17, 24, 4, 2, '#d3203a'); disc(0, -13, 3.5, '#ffc62b'); },
    plate(w, h) { ['#5b6da6', '#fff', '#8ec4d6', '#fff'].forEach((f, i) => { rr(-w / 2 + i % 2 * 3, -8 - i * 8, w - i % 2 * 6, 8, 4, f); rr(-w / 2 + 8, -3 - i * 8, w - 16, 2, 1, '#0002'); }); },
    cam(w, h) { rr(-14, -h, 28, 14, 4, '#2a1a1e'); rr(-w / 2, -h + 8, w, h - 8, 7, '#3b3b46'); rr(-w / 2, -h + 16, w, 18, 0, '#c9ced6'); disc(0, -19, 17, '#2a1a1e'); disc(0, -19, 11, '#3fa7c9'); disc(-4, -23, 3.5, '#fff'); disc(w / 2 - 12, -h + 14, 3, '#d3203a'); },
    book(w, h) { [['#b07ad9', 0], ['#ff5d73', 5], ['#ffd43b', -4]].forEach(([f, o], i) => { rr(-w / 2 + o, -11 - i * 11.3, w - 6, 11, 2, f); rr(-w / 2 + o + w - 16, -9 - i * 11.3, 9, 7, 0, '#fff8f3'); }); },
    bento(w, h) { rr(-w / 2, -h, w, h, 8, '#2a1a1e'); rr(-w / 2 + 5, -h + 5, w - 10, h - 12, 5, '#c5162f'); disc(-24, -h / 2, 10, '#fff'); rr(-29, -h / 2 + 2, 10, 8, 1, '#2a1a1e'); rr(-6, -h / 2 - 8, 14, 16, 3, '#ffb921'); disc(24, -h / 2 - 3, 7, '#5cbf8a'); disc(32, -h / 2 + 5, 6, '#ff9b3d'); }
  };
  const top = () => st.reduce((s, o) => s + o.h, 0);
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); k = r.width / 360; H = r.height / k; cv.width = r.width * d; cv.height = r.height * d; x.setTransform(d * k, 0, 0, d * k, 0, 0); paint(); };
  const spawn = () => { const kd = KIND[(n * 3 + (n / 7 | 0)) % 7], s = Math.max(.62, 1 - n * .016); it = { kd, w: DIM[kd][0] * s, h: DIM[kd][1] * s, s, x: 180, y: 0, vy: 0, drop: false }; phase = n % 2 ? 1.57 : -1.57; };
  const GROUND = 70, sy = h => H - GROUND - h + cam;
  function paint() {
    const a = Math.min(1, n / 30), sky = [['#f7b9b0', '#fbe0cf'], ['#e79ac0', '#fdd9c4'], ['#8f8fe0', '#f3c3d6'], ['#2f3f8f', '#a07cc4'], ['#120d2b', '#3a2a6b']], f = a * 4, i = Math.min(3, f | 0), t = f - i, g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mix(sky[i][0], sky[i + 1][0], t)); g.addColorStop(1, mix(sky[i][1], sky[i + 1][1], t)); x.fillStyle = g; x.fillRect(0, 0, 360, H);
    x.save(); if (shake > 0) x.translate(Math.sin(time * 70) * shake * 14, 0);
    const p = 180 - cx;
    if (a > .5) for (let s = 0; s < 40; s++) { x.globalAlpha = (a - .5) * 1.6 * (.5 + .5 * Math.sin(time * 2 + s)); disc((s * 97) % 360, (s * 53 + cam * .15) % H, 1 + s % 3 * .6, '#fff'); x.globalAlpha = 1; }
    x.fillStyle = '#e58f8d'; [[0, 60], [44, 110], [92, 78], [150, 140], [196, 92], [250, 124], [306, 70]].forEach(([X, h]) => x.fillRect(X + p * .3, H - GROUND - h + cam * .5, 46, h + 400)); x.fillRect(224 + p * .3, H - GROUND - 230 + cam * .5, 6, 240); x.fillRect(216 + p * .3, H - GROUND - 170 + cam * .5, 22, 8);
    for (let s = 0; s < 9; s++) { const X = ((s * 131 + time * (6 + s)) % 480) - 60, Y = H - 480 - s * 150 + cam * .8; if (Y > -40 && Y < H + 40) { x.globalAlpha = .85; rr(X, Y, 86, 20, 10, '#fff'); disc(X + 30, Y, 16, '#fff'); disc(X + 52, Y + 2, 12, '#fff'); x.globalAlpha = 1; } }
    x.fillStyle = '#fff8f3'; x.fillRect(0, H - GROUND + cam, 360, 600);
    // башня покачивается, чем выше, тем заметнее
    const lean = on ? Math.sin(time * 1.6) * Math.min(.035, n * .0016) : 0; let h = 0;
    x.save(); x.translate(st[0] ? st[0].x + p : 180, H - GROUND + cam); x.rotate(lean);
    st.forEach((o, j) => { x.save(); x.translate(o.x - st[0].x, -h); if (j === st.length - 1 && sq > 0) x.scale(1 + sq * .5, 1 - sq * .7); x.scale(o.s, o.s); ART2[o.kd](...DIM[o.kd]); x.restore(); h += o.h; }); x.restore();
    if (it) { const Y = it.drop ? it.y : 96 + it.h; if (!it.drop) { x.strokeStyle = '#3b0b16'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(it.x + p, 0); x.lineTo(it.x + p, 88); x.stroke(); x.beginPath(); x.arc(it.x + p, 92, 6, 3.4, 8.2); x.stroke(); } x.save(); x.translate(it.x + p, Y); x.scale(it.s, it.s); ART2[it.kd](...DIM[it.kd]); x.restore(); }
    fly.forEach(o => { x.save(); x.translate(o.x + p, o.y); x.rotate(o.a); x.scale(o.s, o.s); x.translate(0, DIM[o.kd][1] / 2); ART2[o.kd](...DIM[o.kd]); x.restore(); });
    bits.forEach(o => { x.globalAlpha = Math.max(0, o.l * 2); disc(o.x + p, o.y, 3.5, o.c); x.globalAlpha = 1; });
    x.restore();
    if (txt) { x.globalAlpha = Math.min(1, txt.l * 2); const s = 1 + Math.max(0, txt.l - 1.1) * 2; x.save(); x.translate(180, H * .3); x.scale(s, s); x.font = `800 ${txt.big ? 27 : 21}px Unbounded,sans-serif`; x.textAlign = 'center'; const w = x.measureText(txt.t).width + 34, q = Math.min(1, 336 / w); x.scale(q, q); rr(-w / 2, -27, w, 42, 21, '#ffd43b'); x.fillStyle = '#3b0b16'; x.fillText(txt.t, 0, 3); x.restore(); x.globalAlpha = 1; }
    if (st.length) { rr(12, 12, 62, 42, 14, '#fff8f3'); x.fillStyle = '#3b0b16'; x.font = '800 23px Unbounded,sans-serif'; x.textAlign = 'center'; x.fillText(n, 43, 41); rr(266, 12, 82, 42, 14, '#fff8f3'); for (let j = 0; j < 3; j++) disc(286 + j * 21, 33, 7, j < 3 - miss ? '#d3203a' : '#e9cfc8'); }
  }
  const pop = (t, big) => txt = { t, big, l: 1.3 };
  function land() {
    const base = st.at(-1), dx = it.x - base.x;
    if (Math.abs(dx) > base.w * .5) { fly.push({ ...it, y: it.y - it.h / 2, vx: Math.sign(dx) * 90, vy: -120, a: 0, va: Math.sign(dx) * 5 }); miss++; combo = 0; shake = .35; beep([200, 140, 90]); try { navigator.vibrate?.(80); } catch {} pop(['Ой', 'Это было хрупкое', 'Перевес'][miss - 1]); it = null; if (miss === 3) return setTimeout(end, 900); return setTimeout(() => on && spawn(), 450); }
    const good = Math.abs(dx) < 7; if (good) { it.x = base.x; combo++; } else combo = 0;
    st.push({ kd: it.kd, x: it.x, w: it.w, h: it.h, s: it.s }); n++; sq = .22; earn('game', c.pay.filter(p => p <= n).length); const y = it.y;
    for (let i = 0; i < (good ? 22 : 8); i++) bits.push({ x: it.x + (Math.random() - .5) * it.w, y, vx: Math.random() * 260 - 130, vy: Math.random() * -170, l: .5, c: good ? '#ffd43b' : '#fff' });
    beep(good ? [440 + combo * 70, 660 + combo * 100] : [330 + n * 8]); try { navigator.vibrate?.(good ? 25 : 10); } catch {}
    const m = MARK.find(z => z[0] === n); if (m) pop(m[1], true); else if (n === c.record.n + 1) pop('Новый рекорд!', true); else if (good) pop(combo > 1 ? `Идеально ×${combo}` : 'Идеально');
    spawn();
  }
  function tick(t) {
    const d = Math.min(.034, (t - last) / 1000 || 0); last = t; time += d; sq = Math.max(0, sq - d * 1.6); shake -= d; if (txt && (txt.l -= d) <= 0) txt = null;
    cam += (Math.max(0, top() - H * .36 + 30) - cam) * Math.min(1, d * 4); cx += ((st.at(-1)?.x ?? 180) - cx) * Math.min(1, d * 3);
    if (it && !it.drop) { phase += d * (1.7 + Math.min(1.9, n * .075)); it.x = cx + Math.sin(phase) * 122; it.y = 96 + it.h; }
    if (it?.drop) { it.vy += 2400 * d; it.y += it.vy * d; const Y = sy(top()); if (it.y >= Y) { it.y = Y; land(); } }
    fly.forEach(o => { o.vy += 1500 * d; o.x += o.vx * d; o.y += o.vy * d; o.a += o.va * d; }); fly = fly.filter(o => o.y < H + 200);
    bits.forEach(o => { o.vy += 500 * d; o.x += o.vx * d; o.y += o.vy * d; o.l -= d; }); bits = bits.filter(o => o.l > 0);
    paint(); raf = requestAnimationFrame(tick);
  }
  function start() { cancelAnimationFrame(raf); st = [{ kd: 'suit', x: 180, w: 132, h: 74, s: 1 }]; fly = []; bits = []; n = miss = combo = 0; cam = 0; cx = 180; txt = null; on = true; $('ov').hidden = true; spawn(); last = performance.now(); raf = requestAnimationFrame(tick); }
  function end() {
    if (!cv.isConnected) return; on = false; cancelAnimationFrame(raf); const win = n > c.record.n, was = MARK.filter(z => z[0] <= n).at(-1);
    $('ov').innerHTML = `${face(win ? 'win' : 'lose')}<div class="big">${n}</div><p class="name">${win ? `Рекорд ${esc(c.record.who)} побит!` : was ? was[1] : 'Скромный чемоданчик'}</p><p>${win ? esc(c.win) : `Рекорд ${esc(c.record.who)}: ${c.record.n}. Он говорит, что это было легко.`}</p>${due(c) > 0 ? `<p class="fee">${COIN}Монетка ждёт на высоте ${c.pay[c.coins - due(c)]}</p>` : ''}<button class="btn" id="go">Ещё раз</button><button class="btn soft" id="ok">Дальше</button>`;
    $('ov').hidden = false; $('go').onclick = start; $('ok').onclick = leave; beep(win ? [523, 659, 784, 1047] : [392, 330]);
  }
  const drop = () => { if (on && it && !it.drop) { it.drop = true; it.vy = 60; beep([260]); } };
  cv.onpointerdown = drop; const kd = e => { if (on && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); drop(); } }; addEventListener('keydown', kd);
  const ro = new ResizeObserver(size); ro.observe(cv); size(); $('go').onclick = start;
  return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', kd); };
};
}
