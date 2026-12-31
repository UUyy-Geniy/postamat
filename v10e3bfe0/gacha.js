// Гача: монетка → ручка → капсула выкатывается → вскрываем → фигурка на полку
{
const TOY = {
  popcorn: '<path fill="#fff3d6" d="M22 40q-8-14 8-16 2-14 16-9 12-10 19 3 15 0 12 13 9 8-2 14z"/><path fill="#f6d98a" d="M34 32q4-7 10 0M54 28q6-6 10 2" /><path fill="#fff" d="M20 40h60l-8 50H28z"/><path fill="#e5304b" d="M20 40h12l4 50h-8zM44 40h12l-1 50H45zM68 40h12l-8 50h-8z"/>',
  bun: '<ellipse cx="50" cy="84" rx="38" ry="6" fill="#0002"/><path fill="#d98b3f" d="M10 66q0-40 40-42 40 2 40 42 0 16-40 16T10 66z"/><path fill="#fffaf0" d="M12 58q10-9 18-1 8-10 20-1 10-9 20 1 9-8 18 1 2 10-10 9-8 9-18 1-10 9-20 0-10 7-17-1-10 1-11-9z"/><path fill="#f0b46c" d="M24 44q8-14 26-14-14 6-20 17z"/><path d="m44 38 4-3M58 36l5 1M66 44l4 3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  duck: '<path fill="#ffd43b" d="M14 58q12 4 22-4-10-6-10-18 0-20 20-20t20 20q0 8-4 13 18-2 26-14 6 20-4 38-9 14-34 14T14 58z"/><path fill="#ff8b3d" d="M28 36q-14-3-18 4 8 8 19 5z"/><circle cx="42" cy="32" r="4.500" fill="#3b0b16"/><circle cx="43.500" cy="30.500" r="1.500" fill="#fff"/><path fill="#f0b81f" d="M46 60q14 6 30-6-2 20-18 20-10-2-12-14z"/>',
  egg: '<path fill="#3b3b46" d="M8 52a36 30 0 0 1 72-6l16-10 3 8-19 12A36 30 0 0 1 8 52z"/><path fill="#fff" d="M20 50q-2-16 16-15 8-10 20-2 16 0 14 15 4 14-12 15-10 10-20 2-18 0-18-15z"/><circle cx="44" cy="50" r="11" fill="#ffb921"/><path d="M38 45q3-4 7-4" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" fill="none"/>',
  star: '<path fill="#ffc62b" d="m50 6 13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z"/><path fill="#ffe98f" d="m50 6 13 28-13 14zM6 38l31-4 13 14zM23 90l6-31 21-11z"/><circle cx="41" cy="50" r="3.500" fill="#3b0b16"/><circle cx="59" cy="50" r="3.500" fill="#3b0b16"/><path d="M43 58q7 7 14 0" stroke="#3b0b16" stroke-width="3" stroke-linecap="round" fill="none"/>'
};
const toy = t => `<svg viewBox="0 0 100 100" aria-hidden="true">${TOY[t] || TOY.star}</svg>`;
const COL = ['#ff5d73', '#3fa7c9', '#ff9b3d', '#5cbf8a', '#b07ad9'];

VIEW.gacha = (c, b) => {
  const N = c.prizes.length; let got = Math.min(N, pay.got); const fresh = () => got === N ? 'end' : balance() ? 'coin' : 'broke';
  b.innerHTML = `<div class="gm">${stub(c.stub)}<canvas id="cv" aria-hidden="true"></canvas><p id="res" aria-live="polite"></p><button class="btn soft sr" id="step">Следующий шаг</button><div class="two" id="broke" hidden><button class="btn" id="work"></button><button class="btn alt" id="lend">Занять у ${esc(c.loan.from)}</button></div><div class="shelf" id="shelf"></div><div class="pop" id="pop" hidden></div></div>`;
  const cv = $('cv'), x = cv.getContext('2d'); let k = 1, ox = 0, raf = 0, last = 0, state = fresh(), ang = 0, turned = 0, click = 0, grab = null, auto = 0, time = 0, bump = 0;
  const KN = { x: 232, y: 372, r: 54 }, SL = { x: 104, y: 338 }, CO = { x: 104, y: 408 }, G = { l: 44, r: 316, t: 58, b: 284 }, CH = { x: 104, y: 475 };
  let coin = { ...CO }, out = null; const sparks = [];
  // капсулы: цветной низ, прозрачный верх, внутри что-то лежит
  const R = 25, balls = [];
  const spr = [...COL, '#ffc62b'].map(col => {
    const s = document.createElement('canvas'), q = R * 6; s.width = s.height = q; const g = s.getContext('2d'); g.scale(3, 3); g.translate(R, R);
    g.save(); g.beginPath(); g.arc(0, 0, R - .5, 0, 7); g.clip();
    g.fillStyle = '#ffffffb8'; g.fillRect(-R, -R, 2 * R, 2 * R); g.fillStyle = col; g.globalAlpha = .55; g.beginPath(); g.arc(3, -5, 11, 0, 7); g.fill(); g.beginPath(); g.arc(-8, -3, 7, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = col; g.fillRect(-R, 1, 2 * R, R); g.fillStyle = '#0002'; g.beginPath(); g.arc(-7, -9, R * 1.35, 0, 7); g.rect(R * 2, -R * 2, -R * 4, R * 4); g.fill('evenodd');
    g.fillStyle = '#fff'; g.fillRect(-R, -1.5, 2 * R, 3); g.fillStyle = '#0002'; g.fillRect(-R, 1.5, 2 * R, 1.5); g.restore();
    g.strokeStyle = '#ffffffd8'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R - 6, 3.6, 4.6); g.stroke();
    g.strokeStyle = '#3b0b1633'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R - .5, 0, 7); g.stroke(); return s;
  });
  const colOf = i => c.prizes[i]?.gold ? 5 : i % 5;
  if (got < N) for (let i = 0; i < 17; i++) balls.push({ x: G.l + 30 + (i % 5) * 52, y: G.t + 20 + (i / 5 | 0) * 48, vx: Math.random() * 40 - 20, vy: 0, a: Math.random() * 6, w: 0, c: i < N - got ? colOf(got + i) : i % 5 });
  const noise = (d, f, v = .2) => { try { audio ||= new AudioContext(); const n = audio.sampleRate * d | 0, bf = audio.createBuffer(1, n, audio.sampleRate), D = bf.getChannelData(0); for (let i = 0; i < n; i++) D[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = audio.createBufferSource(), fl = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = bf; fl.type = 'bandpass'; fl.frequency.value = f; g.gain.value = v; s.connect(fl).connect(g).connect(audio.destination); s.start(); } catch {} };
  const buzz = n => { try { navigator.vibrate?.(n); } catch {} };
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; k = Math.min(r.width / 360, r.height / 540); ox = (r.width - 360 * k) / 2; x.setTransform(d * k, 0, 0, d * k, d * ox, 0); };
  const say = t => $('res').textContent = t;
  const hint = () => { const src = steps.find(s => due(s) > 0); $('broke').hidden = state !== 'broke'; $('broke').classList.toggle('one', !src); $('work').hidden = !src; if (src) { $('work').textContent = 'Заработать'; $('work').onclick = () => { back = c; show(src, true); }; }
    say(state === 'end' ? (pay.loan ? `Коллекция собрана! ${c.loan.debt}: ${pay.loan}` : 'Коллекция собрана, и без единого долга!') : state === 'broke' ? (src ? `Монетки кончились. Ещё ${due(src) * 100} ¥ ждут в «${src.title}»` : 'Монетки кончились. Но есть один человек…') : state === 'coin' ? (got ? `Ещё ${N - got}. Кидай монетку` : 'Перетащи монетку в прорезь') : state === 'turn' ? 'Теперь крути ручку. По кругу, до упора' : state === 'out' ? (c.prizes[got].gold ? 'Стоп. Она золотая…' : 'Выкатилась! Нажми на капсулу') : ''); $('step').hidden = state === 'end' || state === 'broke'; };
  const shelf = () => $('shelf').innerHTML = c.prizes.map((p, i) => `<button class="${i < got ? 'has' : ''}${p.gold ? ' gold' : ''}" data-i="${i}" ${i < got ? '' : 'disabled'} aria-label="${i < got ? esc(p.t) : 'Ещё не найдено'}">${toy(p.toy)}</button>`).join('');
  const rr = (X, Y, W, H, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(X, Y, W, H, r); x.fill(); };
  const disc = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const cap = (o, s = 1) => { x.save(); x.translate(o.x, o.y); x.rotate(o.a); x.drawImage(spr[o.c], -R * s, -R * s, 2 * R * s, 2 * R * s); x.restore(); };
  function physics(d) {
    for (const o of balls) { o.vy += 900 * d; o.x += o.vx * d; o.y += o.vy * d; o.a += o.w * d; o.vx *= .995; o.w *= .985; }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, m = Math.hypot(dx, dy) || 1;
        if (m < 2 * R) { const nx = dx / m, ny = dy / m, z = (2 * R - m) / 2, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; p.x -= nx * z; p.y -= ny * z; q.x += nx * z; q.y += ny * z; if (v < 0) { const f = v * .62; p.vx += f * nx; p.vy += f * ny; q.vx -= f * nx; q.vy -= f * ny; if (v < -160 && time - bump > .05) { bump = time; noise(.04, 1500 + Math.random() * 1500, Math.min(.16, -v / 2500)); } } const t = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx; p.w += t * .006; q.w += t * .006; }
      }
      for (const o of balls) { if (o.x < G.l + R) { o.x = G.l + R; o.vx = Math.abs(o.vx) * .4; } if (o.x > G.r - R) { o.x = G.r - R; o.vx = -Math.abs(o.vx) * .4; } if (o.y > G.b - R) { o.y = G.b - R; if (o.vy > 0) o.vy *= -.25; o.vx *= .97; o.w = o.w * .8 + o.vx / R * .2; } if (o.y < G.t + R) { o.y = G.t + R; o.vy = Math.abs(o.vy) * .4; } }
    }
  }
  const stir = p => balls.forEach(o => { if (o.y > 120) { o.vy -= (160 + Math.random() * 520) * p; o.vx += (Math.random() - .5) * 900 * p; o.w += (Math.random() - .5) * 9 * p; } });
  function draw() {
    x.clearRect(-200, 0, 800, 700);
    rr(34, 526, 306, 12, 6, '#3b0b1622');
    rr(24, 8, 312, 520, 20, '#8d0c20'); rr(24, 8, 300, 520, 20, '#d3203a'); rr(30, 12, 288, 6, 3, '#f0606f');
    rr(38, 20, 284, 30, 8, '#ffd43b'); x.fillStyle = '#3b0b16'; x.font = '800 19px Unbounded,sans-serif'; x.textAlign = 'center'; x.fillText('ガチャ  ' + C.name + '  ガチャ', 180, 42);
    // стекло
    rr(38, 54, 284, 236, 12, '#5c0817'); rr(G.l, G.t, G.r - G.l, G.b - G.t, 8, '#fbe9dc'); x.fillStyle = '#f7cfc0'; for (let i = 0; i < 7; i++) x.fillRect(G.l + 12 + i * 38, G.t, 16, G.b - G.t);
    x.save(); x.beginPath(); x.roundRect(G.l, G.t, G.r - G.l, G.b - G.t, 8); x.clip(); balls.forEach(o => cap(o));
    x.fillStyle = '#ffffff40'; x.beginPath(); x.moveTo(60, 50); x.lineTo(118, 50); x.lineTo(50, 230); x.lineTo(30, 230); x.lineTo(30, 130); x.fill(); x.beginPath(); x.moveTo(136, 50); x.lineTo(152, 50); x.lineTo(74, 260); x.lineTo(58, 260); x.fill(); x.restore();
    // панель
    rr(44, 300, 272, 218, 12, '#fff8f3'); rr(44, 510, 272, 8, 4, '#e9cfc8');
    rr(SL.x - 36, SL.y - 26, 72, 52, 10, '#c9ced6'); rr(SL.x - 36, SL.y - 26, 72, 5, 3, '#eef1f4'); rr(SL.x - 4, SL.y - 18, 8, 36, 4, '#2a1a1e');
    x.fillStyle = '#3b0b16'; x.font = '600 14px "Golos Text",sans-serif'; x.fillText('100 ¥', SL.x, SL.y + 46);
    // ручка
    disc(KN.x + 3, KN.y + 5, KN.r + 10, '#e9cfc8'); disc(KN.x, KN.y, KN.r + 10, '#c9ced6'); disc(KN.x, KN.y, KN.r + 5, '#eef1f4');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; disc(KN.x + Math.cos(a) * (KN.r + 1), KN.y + Math.sin(a) * (KN.r + 1), 2, '#a9afb9'); }
    if (state === 'turn') { x.strokeStyle = '#d3203a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(KN.x, KN.y, KN.r + 7.5, -1.57, -1.57 + Math.min(1, turned / 360) * 6.283); x.stroke(); }
    x.save(); x.translate(KN.x, KN.y); x.rotate(ang / 57.2958 + (state === 'coin' ? 0 : 0)); disc(0, 0, KN.r - 6, '#ffd43b'); disc(0, 0, KN.r - 13, '#ffdf6b'); rr(-46, -10, 92, 24, 11, '#b98500'); rr(-46, -14, 92, 24, 11, '#fff3b8'); disc(34, -2, 5, '#d3203a'); x.restore();
    if (state === 'turn' && !grab && turned < 5) { const a = time * 3 % 6.28; disc(KN.x + Math.cos(a) * (KN.r + 20), KN.y + Math.sin(a) * (KN.r + 20), 6, '#d3203a'); }
    // лоток
    rr(CH.x - 46, CH.y - 38, 92, 72, 14, '#5c0817'); rr(CH.x - 40, CH.y - 32, 80, 60, 10, '#2a0a12');
    if (out) { x.save(); x.beginPath(); x.roundRect(CH.x - 40, CH.y - 60 , 80, 88, 10); x.clip(); if (c.prizes[got].gold && state === 'out') disc(CH.x, CH.y, 34 + Math.sin(time * 6) * 5, '#ffd43b66'); cap(out, 1.04); x.restore(); }
    rr(CH.x - 46, CH.y + 26, 92, 10, 5, '#c9ced6');
    x.fillStyle = '#3b0b16'; x.textAlign = 'center'; x.font = '600 14px "Golos Text",sans-serif'; x.fillText(got === N ? 'всё разобрали' : `осталось ${N - got}`, KN.x, 486);
    if (state === 'coin' || state === 'turn' || state === 'fall') for (let i = Math.min(5, balance()) - 1; i >= (state === 'coin' ? 1 : 0); i--) { const X = CO.x + i * 8; disc(X, CO.y, 21, '#a9afb9'); disc(X, CO.y - 1.5, 20, '#dfe3e9'); }
    if (state === 'coin') { const p = grab === 'coin' ? 1.12 : 1 + Math.sin(time * 5) * .05; x.save(); x.translate(coin.x, coin.y); x.scale(p, p); disc(2, 4, 21, '#3b0b1633'); disc(0, 0, 21, '#a9afb9'); disc(0, -1.5, 20, '#dfe3e9'); x.strokeStyle = '#a9afb9'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, -1.5, 16, 0, 7); x.stroke(); x.fillStyle = '#5b626e'; x.font = '800 13px Unbounded,sans-serif'; x.fillText('100', 0, 3.5); x.restore(); }
    sparks.forEach(s => { x.globalAlpha = s.l * 2; disc(s.x, s.y, 3, s.c); x.globalAlpha = 1; });
  }
  const spark = (X, Y, cl) => { for (let i = 0; i < 12; i++) sparks.push({ x: X, y: Y, vx: Math.random() * 240 - 120, vy: Math.random() * -200, l: .5, c: cl }); };
  function put() { state = 'turn'; held = 1; bag(); turned = click = 0; noise(.05, 5200, .3); setTimeout(() => noise(.09, 3800, .25), 90); beep([1500, 1900]); buzz(15); spark(SL.x, SL.y, '#ffd43b'); coin = { ...CO }; hint(); }
  function rot(d) {
    if (state !== 'turn') return; d = Math.max(-3, d); // назад почти не идёт, как настоящая
    if (d < 0) { ang += d * .2; return; }
    ang += d; turned += d; stir(d / 130);
    if (turned - click > 30) { click += 30; noise(.03, 900, .5); buzz(8); }
    if (turned >= 360) release();
  }
  function release() {
    state = 'fall'; grab = null; auto = 0; const i = balls.findIndex(o => o.c === colOf(got)), o = balls.splice(i < 0 ? 0 : i, 1)[0]; stir(1.4);
    noise(.16, 220, .7); buzz([20, 40, 20]); out = { x: CH.x - 14, y: CH.y - 70, vy: 0, a: 0, c: o ? colOf(got) : 0, t: 0, h: 0 }; say('');
  }
  const move = d => {
    if (!out) return;
    if (state === 'fall') { out.t += d; out.vy += 1100 * d; out.y += out.vy * d; out.x += (CH.x - out.x) * d * 5; out.a += d * 5; if (out.y > CH.y) { out.y = CH.y; if (out.vy > 60) noise(.05, 700, Math.min(.5, out.vy / 700)); out.vy *= -.42; out.h++; } if (out.t > 1.15) { out.y = CH.y; state = 'out'; hint(); if (c.prizes[got].gold) beep([392, 523, 659, 784]); } }
    if (state === 'out') out.a = Math.sin(time * 9) * .12 * (time % 1.6 < .5 ? 1 : 0);
  };
  function frame(t) { const d = Math.min(.034, (t - last) / 1000 || 0); last = t; time += d; if (auto) rot(auto * d); physics(d / 2); physics(d / 2); move(d); for (const s of sparks) { s.x += s.vx * d; s.y += s.vy * d; s.vy += 600 * d; s.l -= d; } for (let i = sparks.length; i--;) if (sparks[i].l <= 0) sparks.splice(i, 1); draw(); raf = requestAnimationFrame(frame); }

  // вскрытие капсулы
  function openCap() {
    if (state !== 'out') return; state = 'pop'; const p = c.prizes[got], col = p.gold ? '#ffc62b' : COL[got % 5]; let hit = 0;
    const pop = $('pop'); pop.hidden = false; pop.className = 'pop' + (p.gold ? ' gold' : '');
    pop.innerHTML = `<div class="rays"></div><p class="tip" id="tip">Не открывается. Стучи по ней!</p><button class="egg" id="egg" aria-label="Стукнуть по капсуле"><svg viewBox="-60 -60 120 120"><g class="in">${toy(p.toy).replace('<svg', '<svg x="-30" y="-34" width="60" height="60" opacity=".35"')}</g><g class="top"><path d="M-52 0a52 52 0 0 1 104 0z" fill="#ffffffb0" stroke="#fff" stroke-width="3"/><path d="M-36-14a39 39 0 0 1 22-22" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/></g><g class="bot"><path d="M-52 0a52 52 0 0 0 104 0z" fill="${col}"/><path d="M52 0a52 52 0 0 1-78 45q56 4 66-45z" fill="#0002"/><path d="M-54-4H54v8H-54z" fill="#fff"/></g><path class="crk" d="m-8-4 8-14 7 9 9-20" fill="none" stroke="#3b0b16" stroke-width="2.500"/><path class="crk" d="m-30 3 6 15 8-7 5 17M24 3l-5 12 9 6-6 13" fill="none" stroke="#3b0b16" stroke-width="2.500"/></svg></button>`;
    noise(.1, 500, .3);
    $('egg').onclick = () => {
      const e = $('egg'); hit++; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); e.dataset.h = hit; noise(.07, 600 + hit * 500, .6); buzz(20);
      $('tip').textContent = ['', 'Ещё!', 'Почти…'][hit] || '';
      if (hit === 3) { e.disabled = true; e.classList.add('crack'); noise(.25, 2400, .6); beep(p.gold ? [523, 659, 784, 1047, 1319, 1568] : [660, 880, 1175]); buzz([30, 30, 60]); confetti(pop, p.gold ? 70 : 36); setTimeout(() => reveal(p), calm ? 0 : 420); }
    };
  }
  const confetti = (el, n) => { if (calm) return; for (let i = 0; i < n; i++) { const s = document.createElement('i'), a = Math.random() * 6.28, r = 110 + Math.random() * 210; s.className = 'cf'; s.style.cssText = `background:${['#ffd43b', '#ff5d73', '#3fa7c9', '#5cbf8a', '#fff'][i % 5]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 60}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .08}s`; el.append(s); } };
  function reveal(p, again) {
    const pop = $('pop'); if (!pop) return; pop.hidden = false; pop.className = 'pop shown' + (p.gold ? ' gold' : '');
    const old = again ? [] : [...pop.querySelectorAll('.cf')];
    pop.innerHTML = `<div class="rays"></div><div class="fig">${toy(p.toy)}</div><div class="slip"><small>${p.gold ? 'Секретная. Существует в одном экземпляре' : `№ ${c.prizes.indexOf(p) + 1} из ${N}`}</small><strong>${esc(p.t)}</strong><p>${esc(p.s)}</p></div><button class="btn" id="take">${again ? 'Обратно на полку' : 'На полку!'}</button>`;
    old.forEach(o => pop.append(o));
    $('take').onclick = () => { pop.hidden = true; if (again) return; got++; pay.got = got; held = 0; savePay(); out = null; state = fresh(); bag(); beep([880, 1175]); shelf(); const s = $('shelf').children[got - 1]; s.classList.add('new'); hint(); if (state === 'end') confetti(b.firstChild, 60); };
  }
  $('lend').onclick = () => {
    const pop = $('pop'), term = c.loan.terms[Math.min(pay.loan, c.loan.terms.length - 1)]; pop.hidden = false; pop.className = 'pop';
    pop.innerHTML = `<div class="rays"></div><div class="slip note"><small>Расписка № ${pay.loan + 1}</small><strong>${esc(c.loan.text)}</strong><p>Верну: ${esc(term)}</p></div><button class="btn" id="sign">Подписываю</button><button class="btn soft" id="nope">Я подумаю</button>`;
    $('nope').onclick = () => pop.hidden = true;
    $('sign').onclick = () => { pop.hidden = true; pay.loan++; savePay(); bag(); state = 'coin'; beep([880, 1175, 1568]); noise(.09, 4200, .3); hint(); };
  };
  $('shelf').onclick = e => { const s = e.target.closest('button'); if (s) reveal(c.prizes[+s.dataset.i], true); };

  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / k, (e.clientY - r.top) / k]; };
  const near = (p, o, r) => Math.hypot(p[0] - o.x, p[1] - o.y) < r;
  let la = 0, path = 0, lp = null;
  cv.onpointerdown = e => {
    const p = at(e); path = 0; lp = p; cv.setPointerCapture(e.pointerId);
    if (state === 'coin' && near(p, coin, 38)) grab = 'coin';
    else if (state === 'turn' && near(p, KN, KN.r + 26)) { grab = 'knob'; auto = 0; la = Math.atan2(p[1] - KN.y, p[0] - KN.x); }
    else if (state === 'out' && near(p, CH, 56)) openCap();
    else if (p[1] < G.b && p[1] > G.t) { grab = 'glass'; balls.forEach(o => { const m = Math.hypot(o.x - p[0], o.y - p[1]); if (m < 90) { o.vy -= 260; o.vx += (o.x - p[0]) * 5; } }); noise(.04, 1800, .25); }
    else if (state === 'turn' || state === 'coin') { say(state === 'coin' ? 'Сначала монетка. Бесплатно не работает' : 'Ручку, ручку крути'); }
  };
  cv.onpointermove = e => {
    if (!grab) return; const p = at(e); path += Math.hypot(p[0] - lp[0], p[1] - lp[1]);
    if (grab === 'coin') { coin.x = p[0]; coin.y = p[1]; if (near(p, SL, 26)) { grab = null; put(); } }
    if (grab === 'knob') { const a = Math.atan2(p[1] - KN.y, p[0] - KN.x); let d = (a - la) * 57.2958; if (d > 180) d -= 360; if (d < -180) d += 360; la = a; rot(d); }
    if (grab === 'glass') balls.forEach(o => { if (Math.hypot(o.x - p[0], o.y - p[1]) < 46) { o.vx += (p[0] - lp[0]) * 9; o.vy += (p[1] - lp[1]) * 9; } });
    lp = p;
  };
  cv.onpointerup = cv.onpointercancel = () => { const g = grab; grab = null; if (g === 'coin') { if (path < 8) put(); else coin = { ...CO }; } if (g === 'knob' && path < 8) auto = 260; };
  $('step').onclick = () => state === 'coin' ? put() : state === 'turn' ? auto = 260 : openCap(); // для клавиатуры и экранных дикторов
  const ro = new ResizeObserver(size); ro.observe(cv); size(); shelf(); hint(); raf = requestAnimationFrame(frame);
  return () => { held = 0; cancelAnimationFrame(raf); ro.disconnect(); };
};
}
