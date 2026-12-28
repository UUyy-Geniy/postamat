{
const C = CONTENT, $ = id => document.getElementById(id);
const preview = location.hash === '#preview';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const todo = t => preview ? `<span class="todo">Заполнить: ${esc(t)}</span>` : '';
let opened = {};
try { opened = JSON.parse(localStorage.getItem('postamat') || '{}'); } catch {}
const save = () => { try { if (!preview) localStorage.setItem('postamat', JSON.stringify(opened)); } catch {} };
if (preview) opened = {};
const ART = {
  wrapped: '<circle cx="50" cy="50" r="40" fill="#fff8f3"/><circle cx="50" cy="50" r="33" fill="#ffd43b"/><path d="M50 50V24M50 50l-9-17" stroke="#3b0b16" stroke-width="6" stroke-linecap="round"/>',
  quiz: '<path d="M8 20q42 12 84 0v13q-42 9-84 0zM22 48h56v9H22z" fill="#ff6b57"/><path d="M26 32h10v62H26zM64 32h10v62H64z" fill="#ff6b57"/><path d="M46 34h8v15h-8z" fill="#ffd43b"/>',
  game: '<path d="M34 62Q42 26 70 12Q62 40 70 62" fill="none" stroke="#fbd9c6" stroke-width="5"/><circle cx="32" cy="72" r="19" fill="#ff5468"/><circle cx="70" cy="74" r="19" fill="#ff5468"/><circle cx="26" cy="66" r="5" fill="#fff"/><circle cx="64" cy="68" r="5" fill="#fff"/>',
  scratch: '<path d="M4 26h92v16a9 9 0 0 0 0 18v16H4V60a9 9 0 0 0 0-18z" fill="#ffd43b"/><path d="m50 34 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#c5162f"/>',
  video: '<rect x="6" y="20" width="88" height="62" rx="9" fill="#fff8f3"/><path d="M40 36v30l26-15z" fill="#c5162f"/>',
  perfume: '<path d="M38 4h24v20H38z" fill="#ffd43b"/><rect x="16" y="26" width="68" height="68" rx="12" fill="#fff8f3"/><path d="M23 54q27 9 54 0v26q0 7-7 7H30q-7 0-7-7z" fill="#ff8b80"/>',
  parcel: '<path d="M12 28h76v62H12z" fill="#e2a878"/><path d="M12 28 24 12h52l12 16z" fill="#f0c096"/><path d="M42 12h16v78H42z" fill="#ffd43b"/>'
};
const art = t => `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[t]}</svg>`;
const steps = C.cells.filter(c => preview || !c.draft).map((c, i) => ({ ...c, id: c.type, n: i + 1 }));
const cells = [...steps, { type: 'parcel', id: 'parcel', title: 'Твоя посылка' }];
// С появлением кода ключ меняется, и уже открытая ячейка посылки снова мигает
const key = c => c.type === 'parcel' && C.parcel.code ? 'parcel-code' : c.id;
const next = () => steps.find(c => !opened[key(c)]);
// Ячейки идут цепочкой. Посылка открывается последней, а с кодом доступна всегда
const ready = c => preview || !!opened[key(c)] || (c.type === 'parcel' ? !!C.parcel.code || !next() : c === next());

function draw() {
  $('grid').innerHTML = cells.map((c, i) => {
    const box = c.type === 'parcel', wide = box || (steps.length % 2 && !i);
    const sub = box ? (C.parcel.code ? 'Приехала! Открывай' : 'Самая большая ячейка') : c.hint;
    return `<button class="cell ${wide ? 'wide' : (i + steps.length % 2) % 2 ? 'right' : ''}" id="${c.id}">${art(c.type)}<span class="door"><span><strong>${box ? 'Посылка' : c.n}</strong><small>${esc(sub)}</small></span><i></i><b></b></span></button>`;
  }).join('');
  lights();
}
function lights() {
  cells.forEach(c => {
    const el = $(c.id), on = ready(c), done = !!opened[key(c)];
    el.classList.toggle('open', done); el.classList.toggle('ready', on && !done);
    el.setAttribute('aria-label', `${c.type === 'parcel' ? 'Посылка' : 'Ячейка ' + c.n + ', ' + c.hint}: ${done ? 'открыта' : on ? 'можно открыть' : 'закрыта'}`);
  });
}
function hello() {
  $('hi').textContent = C.name + ', тебе посылка';
  const n = next(), code = C.parcel.code;
  $('msg').textContent = code && !opened[key(cells.at(-1))] ? 'Посылка приехала! Код в большой ячейке.'
    : n ? (n.n === 1 ? 'Открой ячейку 1. Она мигает.' : `Щёлк! Теперь ячейка ${n.n}.`)
    : opened[key(cells.at(-1))] ? (code ? 'Всё открыто. Заходи в любую ещё раз.' : 'Посылка едет. Код появится в большой ячейке.')
    : 'Осталась самая большая.';
}
let audio;
function beep(f) {
  try {
    audio ||= new AudioContext();
    f.forEach((h, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09; o.frequency.value = h; o.type = 'triangle'; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .17); });
  } catch {}
}
let tries = 0, fresh = false, stop = () => {};
$('grid').addEventListener('click', e => {
  const el = e.target.closest('.cell'); if (!el) return;
  const c = cells.find(x => x.id === el.id);
  if (!ready(c)) {
    beep([170, 130]); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    $('msg').textContent = C.early[tries++ % C.early.length].replace('{name}', C.name).replace('{n}', next().n);
    return;
  }
  const first = !opened[key(c)];
  opened[key(c)] = 1; save(); el.classList.remove('ready'); el.classList.add('open'); fresh = first;
  if (first) beep([520, 660, 880]);
  setTimeout(() => show(c), first && !calm ? 650 : 0);
});
function show(c) {
  if ($('dlg').open) return;
  stop(); $('ttl').textContent = c.title; $('body').innerHTML = ''; $('dlg').showModal();
  stop = VIEW[c.type](c, $('body')) || (() => {});
}
$('close').onclick = () => $('dlg').close();
// close приходит с задержкой: если уже открыта другая ячейка, её не трогаем
$('dlg').addEventListener('close', () => { if ($('dlg').open) return; stop(); stop = () => {}; $('body').innerHTML = ''; lights(); hello(); if (fresh) { fresh = false; const n = cells.find(c => !opened[key(c)]); if (n && ready(n)) { beep([440, 660]); $(n.id).scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } } });

const wait = '<div class="pad"><p class="q">Этот сюрприз ещё упаковывают.</p><p>Загляни чуть позже.</p></div>';
const VIEW = {
  wrapped(c, b) {
    const s = c.slides.filter(x => preview || !x.draft);
    b.innerHTML = `<div class="slides" id="sl" tabindex="0">${s.map(x => `<section class="slide"><div class="big">${esc(x.big)}</div><p>${esc(x.text)}</p>${x.draft ? todo(x.text) : ''}</section>`).join('')}</div><nav><button class="btn" id="prev">Назад</button><span id="pos"></span><button class="btn" id="next">Дальше</button></nav>`;
    const sl = $('sl'), at = () => Math.round(sl.scrollLeft / sl.clientWidth);
    const go = n => sl.scrollTo({ left: (at() + n) * sl.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    const upd = () => { $('pos').textContent = at() + 1 + ' из ' + s.length; $('prev').style.visibility = at() ? '' : 'hidden'; $('next').textContent = at() === s.length - 1 ? 'Закрыть' : 'Дальше'; };
    sl.onscroll = upd; upd();
    $('prev').onclick = () => go(-1); $('next').onclick = () => at() === s.length - 1 ? $('dlg').close() : go(1);
    sl.onkeydown = e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); go(n); } };
  },
  quiz(c, b) {
    let i = 0, right = 0;
    const step = () => {
      const q = c.questions[i];
      if (!q) {
        const n = c.questions.length;
        b.innerHTML = `<div class="pad" style="justify-content:center"><div class="big">${right}/${n}</div><p class="q">${esc(c.end[right === n ? 2 : right > n / 2 ? 1 : 0])}</p><button class="btn" id="again">Ещё раз</button></div>`;
        $('again').onclick = () => { i = right = 0; step(); }; return;
      }
      b.innerHTML = `<div class="pad"><span>Вопрос ${i + 1} из ${c.questions.length}</span><p class="q">${esc(q.q)}</p>${q.a.map((a, k) => `<button class="ans" data-k="${k}">${esc(a)}</button>`).join('')}<p id="res" aria-live="polite"></p><button class="btn" id="nx" hidden>Дальше</button></div>`;
      b.querySelectorAll('.ans').forEach(x => x.onclick = () => {
        const good = +x.dataset.k === q.ok; if (good) right++;
        b.querySelectorAll('.ans').forEach(y => { y.disabled = true; if (+y.dataset.k === q.ok) y.classList.add('good'); });
        if (!good) x.classList.add('bad');
        beep(good ? [660, 880] : [200, 150]);
        $('res').textContent = good ? 'Точно!' : q.no; $('nx').hidden = false; $('nx').focus();
      });
      $('nx').onclick = () => { i++; step(); };
    };
    step();
  },
  game(c, b) {
    b.innerHTML = '<div class="play"><canvas id="cv"></canvas><div class="over" id="ov"><p class="q">Лови вишню, карамель и лимон</p><p>Води флакон пальцем. От жёлтых флаконов Vilhelm уворачивайся: они минус три.</p><button class="btn" id="go">Поехали</button></div></div>';
    const cv = $('cv'), x = cv.getContext('2d'); let W, H, px, items = [], score = 0, left = 30, last = 0, spawn = 0, raf = 0, on = false, keys = 0, flash = 0;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); px ??= W / 2; px = Math.min(px, W - 30); paint(); };
    const circ = (a, y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, y, r, 0, 7); x.fill(); };
    const box = (a, y, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, y, w, h, r); x.fill(); };
    const SPR = {
      cherry() { x.strokeStyle = '#6d8f3c'; x.lineWidth = 3; x.beginPath(); x.moveTo(-8, 4); x.quadraticCurveTo(-2, -12, 8, -18); x.quadraticCurveTo(6, -4, 10, 6); x.stroke(); circ(-8, 8, 10, '#c5162f'); circ(10, 9, 10, '#c5162f'); circ(-11, 5, 3, '#fff'); circ(7, 6, 3, '#fff'); },
      candy() { x.fillStyle = '#e08a2e'; x.beginPath(); x.moveTo(-24, -10); x.lineTo(-8, 0); x.lineTo(-24, 10); x.moveTo(24, -10); x.lineTo(8, 0); x.lineTo(24, 10); x.fill(); box(-13, -10, 26, 20, 7, '#b85f14'); box(-9, -7, 18, 5, 2, '#f1b56b'); },
      lemon() { x.fillStyle = '#ffd43b'; x.beginPath(); x.ellipse(0, 0, 18, 13, -.4, 0, 7); x.fill(); circ(16, -7, 4, '#ffd43b'); circ(-6, -3, 3, '#fff6c9'); },
      bad() { box(-8, -24, 16, 15, 2, '#d9a521'); box(-22, -9, 44, 24, 6, '#efe3b0'); box(-15, -5, 30, 14, 2, '#d9a521'); x.fillStyle = '#3b0b16'; x.font = '700 7px sans-serif'; x.textAlign = 'center'; x.fillText('VILHELM', 0, 4); }
    };
    function paint() {
      x.clearRect(0, 0, W, H); x.fillStyle = '#fff8f3'; x.fillRect(0, H - 26, W, 26);
      items.forEach(o => { x.save(); x.translate(o.x, o.y); x.rotate(o.r); SPR[o.k](); x.restore(); });
      const y = H - 84, f = Math.min(1, Math.max(0, score) / 25);
      box(px - 10, y - 18, 20, 18, 3, '#3b0b16'); box(px - 30, y, 60, 60, 10, flash > 0 ? '#ffb3b3' : '#fff'); x.save(); x.beginPath(); x.roundRect(px - 25, y + 5, 50, 50, 7); x.clip(); x.fillStyle = '#ff7f86'; x.fillRect(px - 25, y + 55 - 50 * f, 50, 50 * f); x.restore();
      x.fillStyle = '#3b0b16'; x.font = '800 20px Unbounded,sans-serif'; x.textAlign = 'left'; x.fillText(score, 18, 34); x.textAlign = 'right'; x.fillText(Math.ceil(left) + ' с', W - 18, 34);
    }
    function tick(t) {
      const d = Math.min(.05, (t - last) / 1000 || 0); last = t; left -= d; spawn -= d; flash -= d;
      px = Math.max(30, Math.min(W - 30, px + keys * 420 * d));
      if (spawn < 0) { spawn = .34 + left / 90; const r = Math.random(); items.push({ x: 28 + Math.random() * (W - 56), y: -30, r: Math.random() - .5, v: 170 + (30 - left) * 6 + Math.random() * 60, k: r < .28 ? 'bad' : r < .56 ? 'cherry' : r < .8 ? 'candy' : 'lemon' }); }
      items = items.filter(o => {
        o.y += o.v * d;
        if (o.y > H - 104 && o.y < H - 40 && Math.abs(o.x - px) < 42) { if (o.k === 'bad') { score = Math.max(0, score - 3); flash = .25; beep([180]); } else { score++; beep([720]); } return false; }
        return o.y < H + 30;
      });
      paint();
      if (left <= 0) { on = false; $('ov').innerHTML = `<div class="big">${score}</div><p class="q">${score > 24 ? 'Полный флакон! Парфюмер года.' : score > 11 ? 'Пахнет отлично: вишня и карамель.' : 'Лёгкий аромат. Очень лёгкий.'}</p><button class="btn" id="go">Ещё раз</button>`; $('ov').hidden = false; $('go').onclick = start; return; }
      raf = requestAnimationFrame(tick);
    }
    function start() { items = []; score = 0; left = 30; spawn = 0; on = true; $('ov').hidden = true; last = performance.now(); raf = requestAnimationFrame(tick); }
    const move = e => { if (on) px = Math.max(30, Math.min(W - 30, e.clientX - cv.getBoundingClientRect().left)); };
    cv.onpointermove = cv.onpointerdown = move;
    const kd = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) keys = e.type === 'keydown' ? n : 0; };
    addEventListener('keydown', kd); addEventListener('keyup', kd);
    const ro = new ResizeObserver(size); ro.observe(cv); size(); $('go').onclick = start;
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
  },
  scratch(c, b) {
    if (c.draft && !preview) { b.innerHTML = wait; return; }
    b.innerHTML = `<div class="pad" style="justify-content:center">${c.draft ? todo(c.need) : ''}<p class="q">Сотри пальцем. Под слоем твой приз.</p><div class="ticket"><strong>${esc(c.prize)}</strong><canvas id="cv"></canvas></div><p id="nt" style="visibility:hidden">${esc(c.note)}</p><button class="btn" id="all">Стереть сразу</button></div>`;
    const cv = $('cv'), x = cv.getContext('2d', { willReadFrequently: true }), w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * dpr; cv.height = h * dpr; x.scale(dpr, dpr);
    x.fillStyle = '#d98f98'; x.fillRect(0, 0, w, h); x.fillStyle = '#c5162f'; x.font = '800 18px Unbounded,sans-serif'; x.textAlign = 'center';
    for (let i = 0; i < 5; i++) x.fillText('три   три   три   три   три', w / 2 + (i % 2 ? 24 : -24), 36 + i * 44);
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 44; x.lineCap = 'round';
    let p = null, n = 0;
    const done = () => { cv.remove(); $('nt').style.visibility = ''; $('all').remove(); beep([520, 660, 880, 1040]); };
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => { p = pos(e); cv.setPointerCapture(e.pointerId); };
    cv.onpointerup = cv.onpointercancel = () => p = null;
    cv.onpointermove = e => {
      if (!p) return; const q = pos(e); x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); p = q;
      if (++n % 12 === 0) { const d = x.getImageData(0, 0, cv.width, cv.height).data; let z = 0, k = 0; for (let i = 3; i < d.length; i += 160) { k++; if (!d[i]) z++; } if (z / k > .55) done(); }
    };
    $('all').onclick = done;
  },
  video(c, b) {
    if (!c.src) { b.innerHTML = preview ? `<div class="pad" style="justify-content:center">${todo(c.need)}${art('video').replace('<svg', '<svg style="width:100%;height:240px;background:var(--red);border-radius:14px"')}<p>Здесь будет ваше видео или голосовое.</p></div>` : wait; return; }
    const tag = /\.(mp3|wav)$/i.test(c.src) ? 'audio' : 'video';
    b.innerHTML = `<div class="pad" style="justify-content:center"><${tag} src="${esc(c.src)}" controls playsinline></${tag}></div>`;
  },
  perfume(c, b) {
    if (c.draft && !preview) { b.innerHTML = wait; return; }
    const col = ['#ffd43b', '#ff8b80', '#8d0c20'];
    b.innerHTML = `<div class="pad">${c.draft ? todo(c.need) : ''}<svg viewBox="0 0 200 190" style="height:210px;flex:none" role="img" aria-label="Флакон духов «Мы»"><path d="M80 4h40v34H80z" fill="#3b0b16"/><rect x="30" y="40" width="140" height="146" rx="20" fill="#fbd9c6"/><path d="M42 62h116v36H42z" fill="${col[0]}"/><path d="M42 98h116v36H42z" fill="${col[1]}"/><path d="M42 134h116v28q0 12-12 12H54q-12 0-12-12z" fill="${col[2]}"/><rect x="68" y="92" width="64" height="46" rx="4" fill="#fff8f3"/><text x="100" y="124" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="25" fill="#3b0b16">мы</text></svg>${c.notes.map((n, i) => `<section class="note" style="--c:${col[i]}"><div><h3>${n.name}</h3><p>${esc(n.text)}</p></div></section>`).join('')}<p class="letter">${esc(c.letter)}</p></div>`;
  },
  parcel(c, b) {
    const p = C.parcel, code = p.code || (preview ? '000000' : '');
    b.innerHTML = code ? `<div class="pad mid">${p.code ? '' : todo('код, когда посылка приедет. Цифры ниже для примера')}<p class="q">Теперь всё по-настоящему. Одевайся и иди к постамату.</p><div class="code">${esc(code)}</div>${p.place ? `<p>Где: ${esc(p.place)}</p>` : ''}${p.until ? `<p>Забрать до: ${esc(p.until)}</p>` : ''}<p>Внутри маленькие флаконы. Открывай по одному.</p></div>`
      : `<div class="pad mid">${art('parcel').replace('<svg', '<svg class="hero"')}<p class="q">Ты прошла всё. А главный подарок настоящий, и он уже едет.</p><p>Приедет ${esc(p.when)}. Код от постамата появится прямо здесь: сохрани эту страницу и заглядывай.</p><button class="btn" id="ok">Жду</button></div>`;
    if ($('ok')) $('ok').onclick = () => $('dlg').close();
  }
};
$('pv').hidden = !preview;
if (!calm) for (let i = 0; i < 16; i++) { const f = document.createElement('span'), s = 4 + i % 4 * 2; f.className = 'flake'; f.style.cssText = `left:${(i * 61) % 100}%;width:${s}px;height:${s}px;animation-duration:${9 + i % 5 * 2}s;animation-delay:-${i * 1.3}s`; $('scene').prepend(f); }
addEventListener('hashchange', () => location.reload());
// Вернулась на вкладку спустя время: перечитываем страницу, вдруг уже есть код
let away = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 60000 && !$('dlg').open) location.reload(); });
draw(); hello();
}
