const C = CONTENT, $ = id => document.getElementById(id);
const preview = location.hash === '#preview';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let opened = {};
try { opened = JSON.parse(localStorage.getItem('postamat-4') || '{}'); } catch {}
const save = () => { try { if (!preview) localStorage.setItem('postamat-4', JSON.stringify(opened)); } catch {} };
if (preview) opened = {};
const ART = {
  window: '<rect x="14" y="8" width="72" height="84" rx="5" fill="#fff8f3"/><path fill="#8ec4d6" d="M21 15h26v32H21zM53 15h26v32H53zM21 53h26v32H21zM53 53h26v32H53z"/><path d="m24 40 18-20M57 78l18-20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  zoom: '<circle cx="43" cy="43" r="32" fill="#fff8f3"/><circle cx="43" cy="43" r="24" fill="#8ec4d6"/><path d="M22 54q10-22 20-24 10 2 22 24-10 13-21 13T22 54z" fill="#5b6da6"/><path d="m67 67 22 22" stroke="#ffd43b" stroke-width="12" stroke-linecap="round"/>',
  lie: '<rect x="8" y="26" width="84" height="66" rx="8" fill="#fff8f3"/><path d="M40 26q0-16 10-16t10 16z" fill="#ff5d73"/><path d="M22 72a28 28 0 0 1 56 0" fill="none" stroke="#3f9aa0" stroke-width="7"/><path d="m50 74 18-24" stroke="#3b0b16" stroke-width="5" stroke-linecap="round"/>',
  nap: '<ellipse cx="60" cy="66" rx="36" ry="25" fill="#c08a52"/><rect x="8" y="48" width="46" height="38" rx="16" fill="#dba668"/><path d="M16 60h9m12 0h9M27 70v3m8-3v3" stroke="#3b0b16" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="38" r="10" fill="#ff9a2b"/>',
  gacha: '<circle cx="50" cy="36" r="32" fill="#d5eaf0"/><circle cx="38" cy="46" r="10" fill="#ff7f86"/><circle cx="60" cy="48" r="10" fill="#ffd43b"/><circle cx="50" cy="28" r="10" fill="#fff"/><path d="M22 62h56l6 34H16z" fill="#ff6b57"/><circle cx="50" cy="79" r="10" fill="#fff8f3"/>',
  game: '<path d="M38 60h24v10H38z" fill="#fff8f3"/><rect x="14" y="64" width="72" height="30" rx="7" fill="#3f9aa0"/><rect x="24" y="44" width="50" height="18" rx="3" fill="#ff5d73"/><rect x="34" y="26" width="38" height="17" rx="3" fill="#ffd43b"/><rect x="30" y="8" width="34" height="17" rx="3" fill="#fff8f3"/>',
  parcel: '<path d="M12 28h76v62H12z" fill="#e2a878"/><path d="M12 28 24 12h52l12 16z" fill="#f0c096"/><path d="M42 12h16v78H42z" fill="#ffd43b"/>'
};
const art = t => `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[t]}</svg>`;
const steps = C.cells.map((c, i) => ({ ...c, id: c.type, n: i + 1 }));
const cells = [...steps, { type: 'parcel', id: 'parcel', title: 'Твоя посылка' }];
// С появлением кода ключ меняется, и уже открытая ячейка посылки снова мигает
const key = c => c.type === 'parcel' && C.parcel.code ? 'parcel-code' : c.id;
const next = () => steps.find(c => !opened[key(c)]);
// Ячейки идут цепочкой. Посылка открывается последней, а с кодом доступна всегда
const ready = c => preview || !!opened[key(c)] || (c.type === 'parcel' ? !!C.parcel.code || !next() : c === next());

// Кошелёк: монеты дают ячейки, тратит гача. e — заработано по ячейкам, loan — занято, got — открыто капсул
const COIN = '<svg class="yen" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.500" fill="#a9afb9"/><circle cx="12" cy="11.300" r="11" fill="#e6e9ee"/><path d="m8 6 4 5.500L16 6m-4 5.500V18m-3.500-5.500h7M8.500 15.500h7" fill="none" stroke="#5b626e" stroke-width="1.800" stroke-linecap="round"/></svg>';
let pay = { e: {}, loan: 0, got: 0 }, held = 0, back = null;
try { if (!preview) pay = { ...pay, ...JSON.parse(localStorage.getItem('postamat-pay4') || '{}') }; } catch {}
const savePay = () => { if (!preview) try { localStorage.setItem('postamat-pay4', JSON.stringify(pay)); } catch {} };
const balance = () => Math.max(0, Object.values(pay.e).reduce((s, n) => s + n, 0) + pay.loan - pay.got - held);
const due = c => (c.coins || 0) - (pay.e[c.type] || 0); // сколько монет в ячейке ещё не забрали
const capsules = () => (steps.find(c => c.type === 'gacha')?.prizes.length || 0) - pay.got;
function bag() { document.querySelectorAll('.bag').forEach(b => { b.innerHTML = COIN + balance() * 100 + ' ¥'; b.hidden = !capsules(); }); }
function earn(type, n) { // n — сколько монет всего заслужено в этой ячейке; повтор не накручивает
  const c = steps.find(x => x.type === type), was = pay.e[type] || 0; n = Math.min(n, c.coins || 0);
  if (n <= was) return; const first = !Object.keys(pay.e).length;
  pay.e[type] = n; savePay(); beep([1318, 1760, 2093]);
  const t = document.createElement('div'); t.className = 'gain'; t.setAttribute('role', 'status'); t.innerHTML = COIN + `<b>+${(n - was) * 100} ¥</b>` + (first ? '<small>Копи на гачу</small>' : '');
  document.querySelectorAll('.gain').forEach(x => x.remove()); $('dlg').append(t); setTimeout(() => t.remove(), 2200); setTimeout(bag, calm ? 0 : 1300);
}
// «Дальше»: обратно в гачу, если пришли из неё за монеткой
const leave = () => { if (back) { const c = back; back = null; show(c, true); } else $('dlg').close(); };
// Концовка угадаек: дали монетку или сколько не хватило
const verdict = (type, score, need) => { const c = steps.find(x => x.type === type), had = !due(c); if (score >= need) earn(type, 1); return due(c) ? `<p>Монетку дают за ${need}. Не хватило ${need - score}.</p><button class="btn" id="re">Ещё раз за монеткой</button><button class="btn soft" id="ok">Дальше</button>` : `<p>${had ? 'Монетка отсюда уже у тебя.' : '100 ¥ твои.'}</p><button class="btn" id="ok">Дальше</button>`; };
const ending = c => { $('ok').onclick = leave; if ($('re')) $('re').onclick = () => show(c, true); };

function draw() {
  $('grid').innerHTML = cells.map((c, i) => {
    const box = c.type === 'parcel', wide = box || (steps.length % 2 && !i);
    const sub = box ? (C.parcel.code ? 'Приехала! Открывай' : 'Самая большая ячейка') : c.hint;
    return `<button class="cell ${wide ? 'wide' : (i + steps.length % 2) % 2 ? 'right' : ''}" id="${c.id}">${art(c.type)}<span class="left"></span><span class="door"><span><strong>${box ? 'Посылка' : c.n}${c.coins ? `<em>${COIN}+${c.coins * 100} ¥</em>` : ''}</strong><small>${esc(sub)}</small></span><i></i><b></b></span></button>`;
  }).join('');
  lights();
}
function lights() {
  cells.forEach(c => {
    const el = $(c.id), on = ready(c), done = !!opened[key(c)];
    const rest = c.type === 'gacha' ? capsules() : due(c), tag = el.querySelector('.left'); tag.hidden = !done || c.type === 'parcel' || rest < 1 || !capsules(); tag.textContent = c.type === 'gacha' ? `капсул: ${rest}` : `ещё ${rest * 100} ¥`;
    el.classList.toggle('open', done); el.classList.toggle('ready', on && !done);
    el.setAttribute('aria-label', `${c.type === 'parcel' ? 'Посылка' : 'Ячейка ' + c.n + ', ' + c.hint}: ${done ? 'открыта' : on ? 'можно открыть' : 'закрыта'}`);
  });
  window.L3?.sync();
}
function hello() {
  bag();
  $('hi').textContent = C.name + ', тебе посылка';
  const n = next(), code = C.parcel.code;
  $('msg').textContent = code && !opened[key(cells.at(-1))] ? 'Посылка приехала! Код в большой ячейке.'
    : n ? (n.n === 1 ? 'Открой ячейку 1. Она мигает.' : `Щёлк! Теперь ячейка ${n.n}.`)
    : capsules() && !code ? (balance() ? `В гаче ещё капсулы, а у тебя ${balance() * 100} ¥. Вперёд!` : 'В гаче ещё остались капсулы. Поищи монетки.')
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
    beep([170, 130]); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); window.L3?.shake(c.id);
    $('msg').textContent = C.early[tries++ % C.early.length].replace('{name}', C.name).replace('{n}', next().n);
    return;
  }
  const first = !opened[key(c)];
  opened[key(c)] = 1; save(); el.classList.remove('ready'); el.classList.add('open'); fresh = first;
  if (first) beep([520, 660, 880]);
  window.L3?.fly(c.id);
  setTimeout(() => show(c), calm ? 0 : window.L3 ? (first ? 1250 : 800) : first ? 650 : 0);
});
function show(c, swap) { // swap — сменить ячейку, не закрывая окно
  if ($('dlg').open && !swap) return;
  stop(); held = 0; $('ttl').textContent = c.title; $('body').innerHTML = ''; if (!$('dlg').open) $('dlg').showModal(); window.L3?.pause();
  bag(); if (c.type === 'parcel') $('bag').hidden = true;
  stop = VIEW[c.type](c, $('body')) || (() => {});
}
$('close').onclick = () => $('dlg').close();
// close приходит с задержкой: если уже открыта другая ячейка, её не трогаем
$('dlg').addEventListener('close', () => { if ($('dlg').open) return; window.L3?.home(); stop(); stop = () => {}; held = 0; back = null; $('body').innerHTML = ''; document.querySelectorAll('.gain').forEach(x => x.remove()); lights(); hello(); if (fresh) { fresh = false; const n = cells.find(c => !opened[key(c)]); if (n && ready(n)) { beep([440, 660]); $(n.id).scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } } });

const STUBS = {
  night: '<svg viewBox="0 0 100 180" preserveAspectRatio="xMidYMid slice"><path fill="#24335e" d="M0 0h100v180H0z"/><path fill="#3c4d85" d="M0 70h22V48h20v30h16V36h22v34h20v110H0z"/><g fill="#ffd43b"><path d="M27 55h4v5h-4zM35 66h4v5h-4zM64 44h4v5h-4zM72 56h4v5h-4zM6 78h4v5H6zM88 80h4v5h-4zM64 68h4v5h-4z"/></g><g stroke-width="1.6" stroke-linecap="round" fill="none"><path stroke="#ff8b80" d="M30 24v-10M30 24l8-7M30 24l10 3M30 24l5 9M30 24l-5 9M30 24l-10 3M30 24l-8-7"/><path stroke="#ffd43b" d="M74 18v-8M74 18l7-5M74 18l7 5M74 18v8M74 18l-7 5M74 18l-7-5"/></g><path fill="#fff8f3" d="M0 148q50-14 100 0v32H0z"/><path fill="#c5162f" d="M26 160q-1-36 13-37 12 1 12 37z"/><circle cx="39" cy="113" r="9" fill="#5a2a1c"/><path fill="#ffd43b" d="M30 119h18v6H30z"/><path fill="#2b6b6f" d="M50 160q0-46 14-47 15 1 14 47z"/><circle cx="64" cy="102" r="9.500" fill="#2a1a16"/><path fill="#fff8f3" d="M55 109h18v6H55z"/></svg>',
  cat: '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><path fill="#7fb8a4" d="M0 0h100v100H0z"/><path fill="#b98254" d="M0 84h100v16H0z"/><path fill="#fff" d="M28 36 30 12l16 12h10l14-12 2 24q6 18-6 26 10 10 8 30H26q-2-20 8-30-12-8-6-26z"/><path fill="#ff9d9d" d="m33 26 1-8 7 6zM67 26l-1-8-7 6z"/><path fill="#fff" stroke="#e4d9d2" d="M72 58q14-10 10-32-1-8-8-6-6 2-4 10 2 14-6 20z"/><path stroke="#3b0b16" stroke-width="2.200" stroke-linecap="round" fill="none" d="M37 42q4-5 8 0M55 42q4-5 8 0M50 47v3m0 0q-3 4-6 1m6-1q3 4 6 1"/><path fill="#c5162f" d="M31 60q19 9 38 0v7q-19 9-38 0z"/><circle cx="50" cy="74" r="7" fill="#ffd43b"/><path stroke="#8a6400" stroke-width="1.500" d="M44 73h12M50 76v4"/></svg>',
  fuji: '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><path fill="#f7b9b0" d="M0 0h100v100H0z"/><circle cx="80" cy="20" r="8" fill="#fff8f3"/><path fill="#5b6da6" d="M0 72Q28 58 42 24q5-4 12 0 16 36 46 48z"/><path fill="#fff" d="M34 42q5-9 8-18 5-4 12 0 4 10 9 18-5-4-8 2-4-7-7 1-4-7-6 1-3-6-8-4z"/><path fill="#8ec4d6" d="M0 72h100v28H0z"/><path fill="#fff" opacity=".45" d="M12 80h26v1.500H12zM52 86h32v1.500H52zM28 93h24v1.500H28z"/><path fill="#c5162f" d="M0 62q14-10 22 0t18 4l-6 8H0z"/></svg>',
  sea: '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><path fill="#ff9c6b" d="M0 0h100v62H0z"/><path fill="#ffc78a" d="M0 36h100v26H0z"/><circle cx="32" cy="50" r="13" fill="#ffe27a"/><path fill="#355f7d" d="M0 58h100v42H0z"/><path fill="#ffe27a" opacity=".7" d="M22 63h20v2H22zM25 70h14v2H25zM20 78h22v2H20z"/><path fill="#2d4a35" d="M52 62q12-20 26-20 16 0 22 14v10H52z"/><path fill="#fff" d="M70 44 72 26h6l2 18z"/><path fill="#c5162f" d="M70 26h10v3H70zM72 20h6l-3-5z"/><path fill="#ffd43b" d="M72 20h6v6h-6z"/></svg>'
};
const pic = p => p.src ? `<img src="${esc(p.src)}" alt="">` : STUBS[p.art];
const face = k => { const f = C.faces?.[k]; return f ? `<figure class="snap"><img src="${esc(f.src)}" alt=""><figcaption>${esc(f.t)}</figcaption></figure>` : ''; };
const stub = t => C.draft && t ? `<span class="todo">Заглушка: ${esc(t)}</span>` : '';

const VIEW = {
  window(c, b) {
    b.innerHTML = `<div class="full"><div class="photo">${pic(c.photo)}</div>${due(c) > 0 ? `<span class="ice" id="ice">${COIN}</span>` : ''}<canvas id="cv"></canvas>${stub(c.stub)}<p class="hint" id="hint">Окно замёрзло. Протри его пальцем${due(c) > 0 ? ', там примёрзла монетка' : ''}</p><p class="cap" id="cap" hidden></p></div>`;
    const cv = $('cv'), x = cv.getContext('2d'), w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * d; cv.height = h * d; x.scale(d, d);
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#a9cde0'); g.addColorStop(.5, '#c9e1ec'); g.addColorStop(1, '#9cc3d8'); x.fillStyle = g; if (window.FROST) FROST(x, w, h); else x.fillRect(0, 0, w, h);
    const fern = (a, y, r, len, n, bend) => { // морозный узор: изогнутая ветка с иглами
      let X = a, Y = y; const st = 14;
      for (let k = 0; k < st; k++) {
        const nx = X + Math.cos(r) * len / st, ny = Y + Math.sin(r) * len / st, t = 1 - k / st;
        x.strokeStyle = `rgba(255,255,255,${(.35 + t * .5) * (window.FROST ? .5 : 1)})`; x.lineWidth = .7 + n * t * 1.1; x.beginPath(); x.moveTo(X, Y); x.lineTo(nx, ny); x.stroke();
        if (n) for (const s of [1, -1]) fern(nx, ny, r + s * .85, len * .3 * t + 3, n - 1, 0);
        X = nx; Y = ny; r += bend;
      }
    };
    for (let i = 0; i < 34; i++) { const s = i % 4, u = Math.random(); fern(s < 2 ? u * w : s === 2 ? 0 : w, s === 0 ? 0 : s === 1 ? h : u * h, [1.57, -1.57, 0, 3.14][s] + (Math.random() - .5) * 1.4, 90 + Math.random() * 170, 2, (Math.random() - .5) * .16); }
    x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.strokeStyle = '#000';
    const seen = new Set(), S = 32, all = Math.ceil(w / S) * Math.ceil(h / S); let p = null, done = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const wipe = (a, q) => {
      for (const [lw, al] of [[78, .35], [54, 1]]) { x.globalAlpha = al; x.lineWidth = lw; x.beginPath(); x.moveTo(...a); x.lineTo(q[0] + .01, q[1]); x.stroke(); }
      const n = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 16) || 1;
      for (let i = 0; i <= n; i++) { const X = a[0] + (q[0] - a[0]) * i / n, Y = a[1] + (q[1] - a[1]) * i / n; for (const [u, v] of [[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]]) if (X + u >= 0 && X + u < w && Y + v >= 0 && Y + v < h) seen.add(((X + u) / S | 0) + ':' + ((Y + v) / S | 0)); }
      $('hint').hidden = true;
      const ice = $('ice'), take = () => { if (!ice.isConnected) return; ice.remove(); earn('window', 1); };
      if (ice && Math.hypot(q[0] - ice.offsetLeft - ice.offsetWidth / 2, q[1] - ice.offsetTop - ice.offsetHeight / 2) < 42) setTimeout(take, 350);
      if (!done && seen.size / all > .5) { done = true; cv.style.opacity = 0; cv.style.pointerEvents = 'none'; $('cap').textContent = c.caption; $('cap').hidden = false; beep([520, 660, 880]); if (ice) setTimeout(take, 1100); }
    };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); p = pos(e); wipe(p, p); };
    cv.onpointermove = e => { if (p) { const q = pos(e); wipe(p, q); p = q; } };
    cv.onpointerup = cv.onpointercancel = () => p = null;
  },
  zoom(c, b) {
    const Z = [7, 4.4, 2.8, 1.7, 1]; let i = 0, sum = 0;
    c.rounds.forEach(r => { if (r.photo.src) new Image().src = r.photo.src; });
    const round = () => {
      const r = c.rounds[i];
      if (!r) { const max = c.rounds.length * 5; b.innerHTML = `<div class="pad mid"><div class="big">${sum}</div><p class="q">${sum > max * .7 ? 'Память как у слона. Спорить с тобой теперь опасно.' : sum > max * .4 ? 'Неплохо, но половину мы проели и забыли.' : 'Кажется, пора съездить туда ещё раз.'}</p><p>Из ${max} возможных.</p>${verdict('zoom', sum, Math.ceil(max / 2))}</div>`; ending(c); return; }
      let z = 0;
      b.innerHTML = `<div class="lens"><div class="shot"><div class="win"><div class="photo" id="ph" style="transform-origin:${r.x}% ${r.y}%">${pic(r.photo)}</div></div><span class="pts" id="pts"></span></div>${stub(c.stub)}</div><div class="pad tight"><div id="opts">${r.a.map((a, k) => `<button class="ans" data-k="${k}">${esc(a)}</button>`).join('')}<button class="btn soft" id="out">Отдалить, минус очко</button></div><p id="res" aria-live="polite"></p><button class="btn" id="nx" hidden>Дальше</button></div>`;
      const set = () => { $('ph').style.transform = `scale(${Z[z]})`; $('pts').textContent = 'За ответ: ' + (5 - z); if (z === 4) $('out').hidden = true; };
      set();
      // горизонтальный снимок кладём горизонтально, чтобы никого не обрезать
      const im = $('ph').querySelector('img'), land = () => { if (im.naturalWidth > im.naturalHeight) { const s = b.querySelector('.shot'); s.classList.add('land'); s.style.setProperty('--ar', im.naturalWidth / im.naturalHeight); } };
      if (im) im.complete ? land() : im.onload = land;
      $('out').onclick = () => { z++; set(); beep([300]); };
      b.querySelectorAll('.ans').forEach(x => x.onclick = () => {
        if (+x.dataset.k === r.ok) { sum += 5 - z; const got = 5 - z; z = 4; set(); $('pts').textContent = '+' + got; $('opts').hidden = true; $('res').textContent = r.story; $('nx').hidden = false; beep([660, 880]); }
        else { x.classList.add('bad'); x.disabled = true; z = Math.min(4, z + 1); set(); $('res').textContent = 'Не-а. Смотри внимательнее.'; beep([200, 150]); }
      });
      $('nx').onclick = () => { i++; round(); };
    };
    round();
  },
  parcel(c, b) {
    const p = C.parcel, voice = p.voice ? '<button class="btn alt" id="vo">Послушать меня</button>' : '';
    b.innerHTML = p.code ? `<div class="pad mid"><p class="q">Теперь всё по-настоящему. Одевайся и иди к постамату.</p><div class="code">${esc(p.code)}</div>${p.place ? `<p>Где: ${esc(p.place)}</p>` : ''}${p.until ? `<p>Забрать до: ${esc(p.until)}</p>` : ''}${voice}</div>`
      : `<div class="pad mid">${art('parcel').replace('<svg', '<svg class="hero"')}${face('parcel')}<p class="q">Ты прошла всё. А главный подарок настоящий, и он уже едет.</p><p>Приедет ${esc(p.when)}. Код появится прямо здесь: сохрани страницу и заглядывай.</p>${voice}${p.line ? '<button class="btn alt" id="call">Позвонить в поддержку</button>' : ''}<button class="btn" id="ok">Жду</button></div>`;
    if ($('ok')) $('ok').onclick = () => $('dlg').close();
    if ($('call')) $('call').onclick = () => { stop(); stop = hotline(c, b); };
    if (!voice) return;
    const au = new Audio(p.voice), vo = $('vo'); vo.onclick = () => au.paused ? au.play().catch(() => {}) : au.pause();
    au.onplay = () => vo.textContent = 'Пауза'; au.onpause = au.onended = () => vo.textContent = 'Послушать меня';
    return () => au.pause();
  }
};
$('pv').hidden = !C.draft;
$('reset').onclick = () => { opened = {}; pay = { e: {}, loan: 0, got: 0 }; save(); try { localStorage.removeItem('postamat-pay4'); } catch {} draw(); hello(); scrollTo(0, 0); };
if (!calm) for (let i = 0; i < 16; i++) { const f = document.createElement('span'), s = 4 + i % 4 * 2; f.className = 'flake'; f.style.cssText = `left:${(i * 61) % 100}%;width:${s}px;height:${s}px;animation-duration:${9 + i % 5 * 2}s;animation-delay:-${i * 1.3}s`; $('scene').prepend(f); }
addEventListener('hashchange', () => location.reload());
// Вернулась на вкладку спустя время: перечитываем страницу, вдруг уже есть код
let away = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 60000 && !$('dlg').open) location.reload(); });
// старт в start.js, когда загружены все ячейки
