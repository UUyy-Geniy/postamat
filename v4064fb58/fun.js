// Детектор лжи, спящая капибара и горячая линия: правила и простой вид. 3D рисует fun3.js
const q$ = t => `«${esc(t)}»`;
const FLAT = {
  lie(h) {
    h.innerHTML = '<svg viewBox="0 0 300 420" class="fl"><g id="fm"><rect x="118" y="76" width="64" height="40" rx="20" id="fl"/><rect x="30" y="110" width="240" height="180" rx="18" fill="#e4d6b6"/><rect x="52" y="130" width="196" height="116" rx="8" fill="#fffaf0"/><path d="M80 230a70 70 0 0 1 70-80" stroke="#3b8f62" stroke-width="12" fill="none"/><path d="M150 150a70 70 0 0 1 70 80" stroke="#c5162f" stroke-width="12" fill="none"/><path id="fn" d="M150 236V160" stroke="#3b0b16" stroke-width="5"/><circle cx="150" cy="330" r="34" id="fp"/></g><circle cx="150" cy="150" r="90" fill="#8a8a92" id="fs"/></svg>';
    return s => { $('fn').setAttribute('transform', `rotate(${s.n * 62} 150 236)`); $('fl').setAttribute('fill', s.lamp > .1 ? (s.good ? '#5fd28d' : '#ff3b4e') : '#7c3d45'); $('fp').setAttribute('fill', `hsl(45 90% ${35 + s.pad * 40}%)`); $('fs').setAttribute('opacity', s.smoke * .8); $('fm').setAttribute('transform', `translate(${Math.sin(s.t * 60) * s.jolt * 8} 0)`); };
  },
  nap(h) {
    h.innerHTML = '<svg viewBox="0 0 300 420" class="fl"><ellipse cx="180" cy="250" rx="105" ry="68" fill="#a87a4c"/><g id="fh"><rect x="54" y="222" width="112" height="86" rx="34" fill="#bd8d5a"/><circle cx="70" cy="222" r="11" fill="#8a5f38"/><circle cx="150" cy="222" r="11" fill="#8a5f38"/><path d="M96 262v5M124 262v5" stroke="#3a2415" stroke-width="7" stroke-linecap="round"/><path id="e0" stroke="#24140b" stroke-width="5" stroke-linecap="round"/><path id="e1" stroke="#24140b" stroke-width="5" stroke-linecap="round"/></g><g id="fo"></g></svg>';
    return s => { const k = 420 / (h.clientHeight || 420); $('e0').setAttribute('d', s.eye[0] ? 'M76 244v5' : 'M70 246h12'); $('e1').setAttribute('d', s.eye[1] ? 'M144 244v5' : 'M138 246h12'); $('fh').setAttribute('transform', `translate(0 ${Math.sin(s.t * 2) * 2})`); const on = [0, 1, 2].filter(i => i >= s.at).map(i => { const y = 208 - (2 - i) * 25, m = i === s.at; return `<circle cx="${110 + (m ? s.ox * k : 0)}" cy="${y + (m ? s.oy * k : 0)}" r="13" fill="#ff9a2b"/>`; }).join(''); $('fo').innerHTML = on + (s.at === 3 || s.give ? `<circle cx="${110 + s.ox * k}" cy="${312 + s.oy * k + s.give * 50}" r="17" fill="#dfe3e8" stroke="#8b929c" stroke-width="3"/>` : ''); };
  }
};
// один цикл на игру: 3D, а если его нет, плоская картинка
function stage(kind, host, s, step) {
  if (window.FUN3) try { return FUN3[kind](host, s, step); } catch (e) { console.error('3D выключено:', e); host.innerHTML = ''; }
  const paint = FLAT[kind](host); let on = true, last = performance.now();
  const f = t => { if (!on) return; const d = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; step(d); if (on) { paint(s); requestAnimationFrame(f); } }; requestAnimationFrame(f);
  return () => on = false;
}
const again = (id, cls) => { const e = $(id); if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
const finish = (c, b, off, title, text) => { off(); b.innerHTML = `<div class="pad mid">${face(c.type)}<p class="q">${esc(title)}</p><p>${esc(text)}</p>${verdict(c.type, 1, 0)}</div>`; ending(c); };
const buzz = n => { try { navigator.vibrate?.(n); } catch {} };

VIEW.lie = (c, b) => {
  b.innerHTML = `<div class="play play3 lie"><div class="hall" id="cv"></div><div class="ask" id="ask"></div>${stub(c.stub)}<p class="do" id="do" role="status"></p><div class="tape" id="tape" hidden></div></div>`;
  const host = $('cv'), s = { t: 0, n: 0, v: 0, jit: 0, lamp: 0, good: false, pad: 0, smoke: 0, jolt: 0, fall: 0, love: 0 }, N = c.lines.length;
  let i = 0, mode = 'ask', hold = 0, down = false, tick = 0, aim = 0, wave = 0, hits = 0, px = null, siren = 0, whirl = 0, dead = false; const later = (f, t) => setTimeout(() => { if (!dead) f(); }, t);
  const ask = () => { const l = c.lines[i]; mode = 'ask'; hold = aim = 0; s.lamp = s.fall = s.love = 0; whirl = siren = 0; $('tape').hidden = true; $('ask').innerHTML = `<small>Допрос, ${i + 1} из ${N}</small><b>${q$(l.t)}</b>`; again('ask', 'in'); $('do').textContent = i ? 'Скажи вслух, приложи палец и держи' : 'Приложи палец к прибору и держи'; };
  const print = l => { const last = i === N - 1; $('do').textContent = ''; $('tape').hidden = false; $('tape').innerHTML = `${l.v ? `<strong class="${l.fx === 'true' || l.fx === 'love' ? 'ok' : ''}">${esc(l.v)}</strong>` : ''}<p>${esc(l.s)}</p><button class="btn" id="nx">${l.fx === 'smoke' ? 'Спасать прибор' : last ? 'Забрать монету' : 'Следующий вопрос'}</button>`; again('tape', 'in'); $('nx').onclick = () => { if (l.fx === 'smoke') { mode = 'smoke'; wave = 0; $('tape').hidden = true; $('ask').innerHTML = '<small>Авария</small><b>Прибор дымится</b>'; $('do').textContent = 'Разгони дым рукой'; return; } i++; if (i < N) ask(); else finish(c, b, off, c.end[0], c.end[1]); }; };
  const verdict1 = () => {
    const l = c.lines[i]; mode = 'read'; s.pad = 0; s.lamp = 1; s.good = l.fx === 'true' || l.fx === 'love'; $('do').textContent = '';
    if (s.good) { aim = -.92; beep(l.fx === 'love' ? [523, 659, 784, 1047, 1319, 1568] : [660, 880]); buzz(30); if (l.fx === 'love') s.love = 1; later(() => print(l), l.fx === 'love' ? 1300 : 700); return; }
    aim = 1; siren = 1.5; s.jolt = 1; buzz([90, 50, 90]); if (l.fx === 'spin') whirl = 1.3; if (l.fx === 'drop') later(() => { s.fall = 1; beep([500, 380, 240, 130]); }, 700); if (l.fx === 'smoke') s.smoke = .01;
    later(() => print(l), l.fx ? 1500 : 900);
  };
  const step = d => {
    s.t += d; const l = c.lines[i]; s.jolt = Math.max(0, s.jolt - d * 1.5); s.jit = 0;
    if (mode === 'ask') {
      const need = l.fx === 'love' ? 4.2 : 1.9;
      if (down) {
        hold += d; const k = Math.min(1, hold / need); s.pad = k; s.jit = k;
        aim = l.fx === 'love' ? (k < .5 ? .8 * Math.sin(k * Math.PI) : .8 - 1.72 * ((k - .5) / .5)) + Math.sin(s.t * 31) * .06 : Math.sin(s.t * 19) * .55 * k + Math.sin(s.t * 33) * .35 * k;
        if (l.fx === 'love') $('do').textContent = k < .3 ? 'Держи…' : k < .6 ? 'Прибор думает…' : 'Только не отпускай…';
        if (s.t > tick) { tick = s.t + .34 - .24 * k; beep([l.fx === 'love' ? 220 + k * 90 : 300 + k * 420]); }
        if (k >= 1) { down = false; verdict1(); }
      } else { s.pad = Math.max(0, s.pad - d * 3); aim = Math.sin(s.t * 1.7) * .06; }
    }
    if (mode === 'read' && siren > 0) { siren -= d; s.lamp = .5 + .5 * Math.sin(s.t * 18); if (s.t > tick) { tick = s.t + .19; beep([tick * 10 % 2 < 1 ? 740 : 520]); } if (siren <= 0) s.lamp = 1; }
    if (l?.fx === 'smoke' && mode === 'read') s.smoke = Math.min(1, s.smoke + d * .7);
    if (mode === 'smoke') { aim = 1; const to = Math.max(0, 1 - wave / 1700); s.smoke += (to - s.smoke) * Math.min(1, d * 5); if (wave > 1700 && s.smoke < .06) { s.smoke = 0; s.lamp = 0; mode = 'knock'; hits = 0; $('ask').innerHTML = '<small>Ремонт</small><b>Стрелка застряла</b>'; $('do').textContent = 'Стукни по прибору'; } }
    if (whirl > 0) { whirl -= d; s.n += d * 15; s.v = 0; if (whirl <= 0) { s.n = .4; } }
    else { s.v += ((aim - s.n) * 90 - s.v * 9) * d; s.n += s.v * d; if (s.n > 1.06) { s.n = 1.06; s.v *= -.5; } if (s.n < -1.06) { s.n = -1.06; s.v *= -.4; } }
  };
  host.onpointerdown = e => { host.setPointerCapture(e.pointerId); px = [e.clientX, e.clientY]; if (mode === 'ask') { down = true; hold = 0; tick = 0; $('do').textContent = 'Держи…'; } if (mode === 'knock') { hits++; s.jolt = 1.3; s.n = 1 - hits * .3; s.v = -4; beep([160, 95]); buzz(40); $('do').textContent = ['', 'Сильнее. Он привык', 'Ещё разок', 'Заработал. Говорит, что не обиделся'][hits]; if (hits === 3) { mode = 'wait'; aim = 0; later(() => { i++; ask(); }, 1500); } } };
  host.onpointermove = e => { if (mode === 'smoke' && px) { const m = Math.hypot(e.clientX - px[0], e.clientY - px[1]); wave += m; } if (px) px = [e.clientX, e.clientY]; };
  host.onpointerup = host.onpointercancel = () => { px = null; if (down) { down = false; if (hold > .2) { $('do').textContent = c.run; beep([260, 180]); } else $('do').textContent = 'Не тыкай, а держи'; } };
  host.oncontextmenu = e => e.preventDefault();
  const key = e => { if (e.key !== ' ' || e.target.closest('button')) return; e.preventDefault(); if (e.type === 'keyup') host.onpointerup(); else if (!e.repeat) { if (mode === 'smoke') wave += 400; host.setPointerCapture = () => {}; host.onpointerdown({ pointerId: 0, clientX: 0, clientY: 0 }); } };
  addEventListener('keydown', key); addEventListener('keyup', key);
  ask(); const kill = stage('lie', host, s, step), off = () => { if (dead) return; dead = true; kill(); removeEventListener('keydown', key); removeEventListener('keyup', key); };
  window.L4 = { s, get mode() { return mode; }, get i() { return i; } };
  return off;
};

VIEW.nap = (c, b) => {
  b.innerHTML = `<div class="play play3 nap"><div class="hall" id="cv"></div><div class="ask" id="ask"></div>${stub(c.stub)}<div class="bub" id="bub" hidden></div><div class="ear" id="ear"><span>Шум</span><i><b id="lvl"></b></i></div><p class="do" id="do" role="status"></p></div>`;
  const host = $('cv'), s = { t: 0, at: 0, ox: 0, oy: 0, eye: [0, 0], listen: 0, sigh: 0, give: 0, got: 0 };
  let mode = 'drag', from = null, moved = 0, v = 0, noise = 0, woke = 0, phase = 'sleep', left = 2.6, snore = .6, dead = false, was = ''; const later = (f, t) => setTimeout(() => { if (!dead) f(); }, t), last = () => s.at === c.steps.length - 1;
  const task = () => { $('ask').innerHTML = `<small>${s.at + 1} из ${c.steps.length}</small><b>${esc(c.steps[s.at])}</b>`; again('ask', 'in'); };
  const tell = t => { if (t !== was) { was = t; $('do').textContent = t; } };
  const speak = t => { $('bub').textContent = t; $('bub').hidden = !t; if (t) again('bub', 'in'); };
  const wake = () => {
    woke++; from = null; noise = 0; mode = 'caught'; buzz([60, 40, 60]); beep([330, 220]);
    if (woke === 1) { s.eye = [0, 1]; tell('Открыла один глаз.'); }
    if (woke === 2) { s.eye = [1, 1]; speak(c.see); tell('Теперь оба.'); }
    if (woke > 2) { s.eye = [1, 1]; s.sigh = 1; tell('Капибара вздохнула.'); beep([240, 200, 160, 120]); later(() => { speak(c.give); s.at = c.steps.length - 1; s.give = .01; }, 1100); later(() => finish(c, b, off, c.lost[0], c.lost[1]), 4300); return; }
    later(() => { s.eye = [0, 0]; speak(''); mode = 'drag'; phase = 'sleep'; left = 2.2; }, 2100);
  };
  const take = () => {
    from = null; noise = Math.max(0, noise - .3); beep([740, 988]); buzz(20);
    if (last()) { mode = 'done'; s.got = .01; tell('Есть!'); beep([1318, 1760, 2093]); later(() => finish(c, b, off, c.won[0], c.won[1]), 1500); return; }
    s.at++; s.ox = s.oy = 0; task();
  };
  const step = d => {
    s.t += d; if (s.give) s.give = Math.min(1, s.give + d * .8); if (s.got) s.got = Math.min(1, s.got + d * .9); s.sigh = Math.max(0, s.sigh - d * .45);
    if (mode === 'drag') {
      left -= d; if (left <= 0) { [phase, left] = phase === 'sleep' ? ['warn', .5] : phase === 'warn' ? ['listen', .9 + Math.random() * .5] : ['sleep', 1.8 + Math.random() * 2]; if (phase === 'warn') beep([520]); }
      s.listen = phase !== 'sleep' ? 1 : 0; v += (moved / Math.max(d, .004) - v) * Math.min(1, d * 14); moved = 0;
      if (from) { noise += Math.max(0, v - 150) / 95 * d; if (phase === 'listen') noise += Math.max(0, v - 25) / 45 * d; }
      noise = Math.max(0, noise - d * (v < 90 ? .4 : .12)); tell(phase !== 'sleep' ? 'Замри! Прислушалась' : from ? 'Тяни тихонько…' : s.ox || s.oy ? 'Держи, не отпускай' : 'Бери и тяни медленно');
      if (phase === 'sleep' && (snore -= d) < 0) { snore = 2.3; beep([88, 70]); }
      const reach = last() ? 170 : 140; if (noise >= 1) wake(); else if (from && Math.hypot(s.ox, s.oy) > reach) v > 420 || noise > .85 ? wake() : take(); // рывок будит всегда
    } else s.listen = 0;
    if (!from && mode !== 'done') { const k = Math.min(1, d * 7); s.ox -= s.ox * k; s.oy -= s.oy * k; if (Math.abs(s.ox) + Math.abs(s.oy) < .5) s.ox = s.oy = 0; }
    const e = $('lvl'); if (e) { e.style.transform = `scaleX(${Math.min(1, noise)})`; e.parentNode.classList.toggle('hot', noise > .6 || !!s.listen); }
  };
  host.onpointerdown = e => { if (mode !== 'drag') return; host.setPointerCapture(e.pointerId); from = [e.clientX - s.ox, e.clientY - s.oy]; v = 0; };
  host.onpointermove = e => { if (!from) return; const x = e.clientX - from[0], y = last() ? Math.max(0, e.clientY - from[1]) : Math.min(24, e.clientY - from[1]); moved += Math.hypot(x - s.ox, y - s.oy); s.ox = x; s.oy = y; };
  host.onpointerup = host.onpointercancel = () => from = null; host.oncontextmenu = e => e.preventDefault();
  // с клавиатуры: стрелка вниз тянет понемногу
  const key = e => { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || mode !== 'drag') return; e.preventDefault(); from ||= [0, 0]; const y = last() ? 7 : -7; s.oy += y; moved += 7; };
  addEventListener('keydown', key);
  task(); const kill = stage('nap', host, s, step), off = () => { if (dead) return; dead = true; kill(); removeEventListener('keydown', key); };
  window.N4 = { s, get mode() { return mode; }, get phase() { return phase; }, get noise() { return noise; }, get woke() { return woke; } };
  return off;
};

// Горячая линия внутри посылки
try { window.speechSynthesis?.getVoices(); } catch {}
const RING = [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 698, 698, 698, 698, 698, 659, 659, 659, 587, 587, 659, 587, 0, 784];
function hotline(c, b) {
  const H = C.parcel.line, seen = new Set(); let node = null, timer = 0, mute = false, dead = false, notes = [], busy = true;
  b.innerHTML = `<div class="pad call"><div class="lcd"><p id="lcd" role="status"></p><ul id="menu"></ul></div><div class="keys" id="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><div class="two"><button class="btn soft" id="mute">Без звука</button><button class="btn" id="hang">Положить трубку</button></div></div>`;
  const hush = () => { clearTimeout(timer); notes.forEach(o => { try { o.stop(); } catch {} }); notes = []; try { speechSynthesis.cancel(); } catch {} };
  const voice = t => { if (mute || !H.voice) return; try { const v = speechSynthesis.getVoices().find(v => /^ru/i.test(v.lang)); if (!v) return; const u = new SpeechSynthesisUtterance(t.replace(/…/g, ', ')); u.voice = v; u.lang = v.lang; u.pitch = .75; u.rate = 1.05; speechSynthesis.speak(u); } catch {} };
  const tone = (f, at, len, g = .05) => { try { audio ||= new AudioContext(); const o = audio.createOscillator(), a = audio.createGain(), t = audio.currentTime + at; o.type = 'square'; o.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(a).connect(audio.destination); o.start(t); o.stop(t + len); notes.push(o); } catch {} };
  const put = (t, opts, then) => { hush(); const text = t.replace('{when}', C.parcel.when); $('menu').innerHTML = ''; voice(text); let k = calm ? text.length : 0; const f = () => { if (dead) return; k = Math.min(text.length, k + 1); $('lcd').textContent = text.slice(0, k); if (k < text.length) { timer = setTimeout(f, 24); return; } $('menu').innerHTML = (opts || []).map(([k, q]) => `<li><button data-k="${k}"><b>${k}</b>${esc(q)}</button></li>`).join(''); then?.(); }; f(); };
  const open = n => { node = n; const o = Object.entries(n.o || {}).map(([k, x]) => [k, x.q]).sort((a, b) => (+a[0] || 10) - (+b[0] || 10)); if (n !== H.root) o.push(['*', 'В начало']); put(n.t, o); if (n.music && !mute) RING.forEach((f, i) => f && tone(f, .4 + i * .19, .2)); };
  const press = k => {
    const d = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] }[k]; if (busy) return; hush(); if (!mute) d.forEach(f => tone(f, 0, .16, .04));
    if (k === '*') { if (seen.size === Object.keys(H.root.o).length && !seen.all) { seen.all = 1; node = H.root; put(H.all, [['*', 'В начало']]); } else open(H.root); return; }
    const n = node.o?.[k]; if (!n) { put(H.bad, [['*', 'В начало']]); return; } if (node === H.root) seen.add(k); open(n);
  };
  b.querySelector('.call').onclick = e => { const x = e.target.closest('[data-k]'); if (x) press(x.dataset.k); };
  const key = e => { if (/^[0-9*#]$/.test(e.key)) press(e.key); }; addEventListener('keydown', key);
  $('mute').onclick = () => { mute = !mute; if (mute) hush(); $('mute').textContent = mute ? 'Со звуком' : 'Без звука'; if (mute) { $('lcd').textContent = ''; busy = false; open(node || H.root); } };
  $('hang').onclick = () => show(c, true);
  // дозвон, очередь, оператор
  $('lcd').textContent = 'Соединяем…'; [0, 1.1].forEach(t => tone(425, t, .7, .035)); timer = setTimeout(() => put(H.queue, null, () => timer = setTimeout(() => { busy = false; open(H.root); }, 1900)), calm ? 600 : 2100);
  return () => { dead = true; hush(); removeEventListener('keydown', key); };
}
