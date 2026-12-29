'use strict';
/* English Town: chọn bé -> đi trong thành phố -> trò chuyện với NPC. Nội dung hội thoại nằm ở story.js */
const W = 1344, H = 756;
const stage = document.getElementById('stage'), backdrop = document.getElementById('backdrop');
const native = window.Android || null; // cầu nối sang app (phiên bản, cập nhật)

// ---------- Lưu tiến độ ----------
// Chỉ nhận đúng các trường và kiểu đã biết (dữ liệu có thể tới từ file người dùng chọn)
function cleanSave(o) {
  o = o && typeof o === 'object' ? o : {};
  const num = (v) => Math.min(999999, Math.max(0, Math.floor(Number(v)) || 0));
  const map = (m, keys, f) => Object.fromEntries(keys.filter((k) => m && Object.hasOwn(m, k)).map((k) => [k, f(m[k], k)]));
  const known = new Set(Object.keys(LESSONS).flatMap((g) => LITEMS(g).map((x) => g + ':' + x)));
  const talkers = [...Object.keys(PLACES), ...Object.keys(RESIDENTS)], jobs = Object.keys(JOBS);
  return {
    hero: Object.hasOwn(HEROES, o.hero) ? o.hero : null, stars: num(o.stars), coins: num(o.coins), vi: o.vi !== false, say: ['easy', 'strict', 'off'].includes(o.say) ? o.say : o.say === false ? 'off' : 'easy',
    cls: map(o.cls, Object.keys(LESSONS), num), best: Math.min(10, num(o.best)), miss: (Array.isArray(o.miss) ? o.miss : []).filter((x) => known.has(x)).slice(0, 60), // Lớp học: số lượt đã xong, điểm thi cao nhất, câu cần hỏi lại
    next: map(o.next, talkers, num), items: map(o.items, Object.keys(WORDS), num), jobs: map(o.jobs, jobs, num),
    done: map(o.done, talkers, (d, k) => map(d, (PLACES[k] || RESIDENTS[k]).talks.map((_, i) => String(i)), () => 1)),
    up: map(o.up, jobs, (a, k) => JOBS[k].ups.map((u) => u[0]).filter((id) => Array.isArray(a) && a.includes(id))),
  };
}
const save = cleanSave((() => { try { return JSON.parse(localStorage.getItem('et')); } catch { return null; } })());
const persist = () => { try { localStorage.setItem('et', JSON.stringify(save)); } catch { /* bộ nhớ đầy: chơi tiếp, không lưu */ } };

// ---------- Tiện ích ----------
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const starSvg = (on = true) => `<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.2l-5.9 3.2 1.2-6.6L2.4 9.2l6.7-.9z" fill="${on ? '#e9bb52' : '#e6d5b8'}" stroke="${on ? '#e9bb52' : '#e6d5b8'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const line = (d, c = '#5b4636', w = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SVG = {
  speaker: line('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="#fff"/><path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a7.800 7.800 0 010 11"/>', '#fff', 2),
  home: line('<path d="M4 11l8-7 8 7M6.500 9.500V20h11V9.500"/>'),
  book: line('<path d="M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500"/>'),
  gear: line('<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>'),
  map: line('<path d="M3 6.500l6-2.500 6 2.500 6-2.500v13.500l-6 2.500-6-2.500-6 2.500zM9 4v13.500M15 6.500V20"/>'),
  close: line('<path d="M6 6l12 12M18 6L6 18"/>', '#5b4636', 3),
  yes: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#86a873"/><path d="M7 12.500l3.500 3.500L17 9" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  no: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#dd7f6b"/><path d="M8.300 8.300l7.400 7.400M15.700 8.300l-7.400 7.400" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/></svg>',
  mic: line('<rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>', '#fff', 2.2),
  ear: line('<path d="M7 9a5 5 0 0110 0c0 4-4 4.500-4 8a2.500 2.500 0 01-5 0M10 9a2 2 0 014 0c0 1.500-1.500 2-1.500 3.500"/>', '#5b4636', 2),
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d9a53a"/><circle cx="12" cy="12" r="8.600" fill="#f0c964"/><path d="M12 7l1.500 3.200 3.500.4-2.600 2.400.7 3.400L12 14.700l-3.100 1.700.7-3.400L7 10.600l3.500-.4z" fill="#d9a53a"/></svg>',
};
function icon(name) {
  if (name.startsWith('c#')) return `<div class="ic"><div class="swatch" style="background:${name.slice(1)}"></div></div>`;
  if (/^n\d+$/.test(name)) return `<div class="ic"><div class="num">${name.slice(1)}</div></div>`;
  if (['yes', 'no', 'coin'].includes(name)) return `<div class="ic">${SVG[name]}</div>`;
  return `<div class="ic"><img src="img/${name}.webp" alt=""></div>`;
}

// ---------- Âm thanh ----------
let ac = null;
const audioCtx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
function tone(f, t = 0, d = 0.14, vol = 0.12, type = 'sine', to = f) {
  const c = audioCtx(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(g).connect(c.destination); o.start(s); o.stop(s + d + 0.02);
}
const sfx = {
  tap: () => tone(520, 0, 0.09, 0.1, 'sine', 760),
  step: () => tone(190, 0, 0.06, 0.05, 'triangle', 130),
  gift: () => [660, 880, 1175].forEach((f, i) => tone(f, i * 0.09, 0.22)),
  star: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.35, 0.13, 'triangle')),
  hmm: () => { tone(330, 0, 0.16, 0.09); tone(277, 0.16, 0.22, 0.09); },
  splash: () => { tone(900, 0, 0.12, 0.08, 'sine', 300); tone(1300, 0.09, 0.14, 0.06, 'sine', 500); },
  bell: () => { tone(880, 0, 0.9, 0.12); tone(1320, 0, 0.7, 0.05); },
};

let voiceEl = null, voiceStop = null;
function hush() { if (voiceStop) voiceStop(); }
// Đọc một câu; `words` là các <span> tô màu theo nhịp đọc. Luôn kết thúc, kể cả khi thiếu file âm thanh.
const speak = (voice, text, words) => playSrc(`audio/${voiceFile(voice, text)}.mp3`, text, words);
function playSrc(src, text = '', words = null) {
  hush();
  return new Promise((resolve) => {
    const a = new Audio(src);
    let raf = 0, guard = 0, over = false;
    const total = words ? [...words].reduce((s, w) => s + w.textContent.length + 1, 0) : 0;
    const finish = () => {
      if (over) return; over = true;
      cancelAnimationFrame(raf); clearTimeout(guard); a.pause();
      if (words) words.forEach((w) => w.classList.remove('on'));
      if (voiceEl === a) { voiceEl = null; voiceStop = null; }
      resolve();
    };
    const tick = () => {
      if (a.duration && words) {
        const at = (a.currentTime / a.duration) * total; let n = 0;
        words.forEach((w) => { const e = n + w.textContent.length + 1; w.classList.toggle('on', at >= n && at < e); n = e; });
      }
      raf = requestAnimationFrame(tick);
    };
    voiceEl = a; voiceStop = finish;
    a.onended = finish;
    a.onerror = () => { guard = setTimeout(finish, 900 + text.length * 45); };
    a.play().then(tick, () => { clearTimeout(guard); guard = setTimeout(finish, 900 + text.length * 45); });
  });
}
document.addEventListener('visibilitychange', () => {
  if (!voiceEl) return;
  if (document.hidden) voiceEl.pause(); else voiceEl.play().catch(() => voiceStop && voiceStop());
});

// ---------- Khung màn hình ----------
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
}
addEventListener('resize', fit); fit();

let run = 0; // tăng mỗi lần đổi màn: các chuỗi hội thoại / bước đi cũ tự dừng
function screen(bg) {
  run++; stopListening(); hush();
  backdrop.style.backgroundImage = `url(img/${bg}.webp)`;
  stage.className = save.vi ? '' : 'novi';
  stage.replaceChildren();
  const s = el('div', 'screen', `<img class="bg" src="img/${bg}.webp" alt="">`);
  stage.append(s);
  return s;
}
function roundBtn(svg, css, fn, label) {
  const b = el('button', 'round', svg); b.style.cssText = css; b.setAttribute('aria-label', label);
  if (fn) b.onclick = () => { sfx.tap(); fn(); };
  return b;
}
const depth = (y) => 5 + Math.round(y / 60); // đứng gần hơn thì che người phía sau
function actor(name, h, x, y) {
  const a = el('div', 'actor idle', `<div><span class="shadow"></span><img src="img/${name}.webp" style="height:${h}px" alt=""></div>`);
  a.style.left = x + 'px'; a.style.top = y + 'px'; a.style.zIndex = depth(y);
  return a;
}
const mood = (a, m) => { a.classList.remove('idle', 'walk', 'talk', 'jump', 'nope'); void a.offsetWidth; a.classList.add(m); };
function toast(msg) { const t = el('div', 'toast'); t.textContent = msg; stage.append(t); setTimeout(() => t.remove(), 2600); }

// ---------- Màn chọn bé ----------
function startScreen() {
  const s = screen('town');
  s.append(el('div', 'title', '<b>English Town</b>'));
  Object.entries(HEROES).forEach(([k, h], i) => {
    const b = el('button', 'pick', `<img src="img/${k}.webp" alt=""><span>${h.name}</span>`);
    b.style.left = (i ? 712 : 302) + 'px';
    b.onclick = async () => {
      if (b.dataset.on) return; b.dataset.on = 1;
      sfx.tap(); save.hero = k; persist();
      const me = run; await speak(h.voice, h.hello);
      if (me === run) townScreen();
    };
    s.append(b);
  });
  s.append(...gamesBtn('left:24px;top:24px'), gearBtn());
}

// ---------- Thành phố ----------
// Bản đồ 1344 x 1322 (gần vuông): phố cũ ở trên, vẽ nối xuống dưới sở thú, nhà hàng và 2 lô đất trống. Hai quảng trường nối nhau bằng đường LINK.
const WORLD = [1344, 1322], HUB = [672, 430], HUB2 = [672, 992], LINK = [[672, 540], [655, 612], [600, 665], [583, 712], [600, 768], [650, 830], [670, 890]];
const TRUNK = [HUB, ...LINK, HUB2];
const SPOTS = { // hit: vùng chạm; way: đường đầy đủ từ quảng trường trên tới cửa; sign: biển tên; big: công trình lớn [x, chân y, rộng, y biển tên, x biển tên]
  bakery: { hit: [105, 135, 300, 245], way: [HUB, [500, 385], [345, 368]], sign: [398, 104], big: [250, 385, 290, 104, 398] },
  school: { hit: [535, 80, 275, 205], way: [HUB, [672, 345], [672, 300]], sign: [672, 6], big: [672, 292, 370, 6] },
  clinic: { hit: [975, 155, 275, 215], way: [HUB, [850, 395], [1075, 368]], sign: [1108, 96], big: [1112, 378, 330, 50] },
  park: { hit: [60, 410, 390, 270], way: [HUB, [520, 505], [425, 590]], sign: [240, 640], big: [128, 592, 165, 640] },
  market: { hit: [945, 425, 300, 255], way: [HUB, [790, 540], [880, 655], [1035, 672]], sign: [1110, 370], big: [1098, 690, 330, 350] },
  zoo: { hit: [95, 720, 520, 240], way: [...TRUNK, [500, 978], [395, 978], [347, 962]], sign: [462, 694], big: [345, 962, 215, 694] },
  restaurant: { hit: [900, 745, 365, 355], way: [...TRUNK, [815, 1110], [925, 1136], [1034, 1110]], sign: [1100, 690], big: [1098, 1116, 350, 676] },
};
// Đất trống để dành xây thêm [tâm x, tâm y, rộng, cao]: [301, 1130, 476, 196] (lối vào từ đường 210,985) và [1120, 1185, 310, 124] (lối vào từ đường 925,1190)
// Lối dạo của cư dân; tám lối đầu là chỗ xuất phát
const LANES = [[HUB, [430, 420], [240, 395], [40, 410]], [HUB, [900, 415], [1130, 430], [1310, 455]], [...TRUNK, [430, 980], [240, 978], [40, 984]], [...TRUNK, [668, 1141], [590, 1240]],
  [...TRUNK, [820, 1111], [915, 1160], [960, 1255]], SPOTS.market.way, SPOTS.park.way, TRUNK.slice(0, 4), SPOTS.bakery.way, SPOTS.school.way, SPOTS.clinic.way, SPOTS.zoo.way, SPOTS.restaurant.way];
// Mọi lối đều bắt đầu từ HUB nên hai lối chung nhau đoạn đầu. snap: chỗ gần p nhất trên các lối {lối, đoạn, điểm, cách bao xa}
function snap(p) {
  let best = null;
  for (const lane of LANES) for (let i = 0; i < lane.length - 1; i++) {
    const [ax, ay] = lane[i], [bx, by] = lane[i + 1], dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy)));
    const q = [ax + dx * k, ay + dy * k], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (!best || d < best.d - 0.01) best = { lane, i, p: q, d };
  }
  return best;
}
// Đi theo đường từ a tới b: lùi về ngã rẽ chung rồi đi tiếp
function route(a, b) {
  const s = snap(a), e = snap(b); let c = 0;
  while (c < s.lane.length && c < e.lane.length && s.lane[c] === e.lane[c]) c++;
  const fork = s.lane === e.lane ? 99 : c - 1, m = Math.min(fork, s.i, e.i), out = [];
  if (s.i > m || e.i > m || m < fork) {
    for (let i = s.i; i > m; i--) out.push(s.lane[i]);
    if (m === fork) out.push(s.lane[m]);
    for (let i = m + 1; i <= e.i; i++) out.push(e.lane[i]);
  } else out.push(s.lane[m]);
  return [...out, b];
}
// Cư dân đi men theo vành quảng trường, không xuyên qua giữa (chỗ bé hay đứng)
const around = (path) => path.map((p) => { if (p !== HUB && p !== HUB2) return p; const v = Math.random() * 6.28; return [p[0] + Math.cos(v) * 135, p[1] + Math.sin(v) * 58]; });
const door = (k) => SPOTS[k].way.at(-1);
// Con vật ở sở thú: [hình, x, chân y, cao]. Chạm vào thì nghe tên
const PETS = {
  world: [['lion', 245, 928, 74], ['elephant', 150, 932, 74], ['penguin', 505, 898, 54], ['monkey', 420, 830, 56], ['zebra', 435, 925, 66]],
  zoo: [['lion', 520, 452, 118], ['penguin', 745, 442, 92], ['giraffe', 226, 425, 195], ['parrot', 1160, 325, 92]],
};function pets(s, bg) {
  for (const [id, x, y, h] of PETS[bg] || []) {
    const b = el('button', 'pet', `<img src="img/${id}.webp" style="height:${h}px" alt="">`);
    b.style.left = x + 'px'; b.style.top = y + 'px'; b.setAttribute('aria-label', WORDS[id]);
    b.onclick = (e) => { e.stopPropagation(); if (stage.querySelector('.cards.busy')) return; sfx.tap(); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); speak(NARRATOR, WORDS[id]); };
    s.append(b);
  }
}
let pos = [...HUB], crowd = null; // crowd: cư dân đang ở ngoài đường
const owns = (k) => save.up[k] || [];
const level = (k) => { const n = save.jobs[k] || 0; return RANK_AT.filter((r) => n >= r).length; };

function townScreen(greet = true) {
  const frame = screen('town'), me = run;
  frame.classList.add('wide'); frame.querySelector('.bg').remove(); backdrop.style.backgroundImage = 'url(img/world.webp)';
  const s = el('div', 'world', `<img src="img/world.webp" width="${WORLD[0]}" height="${WORLD[1]}" alt="" draggable="false">`); frame.append(s); // mọi thứ trên bản đồ nằm trong s
  let walking = 0;
  const hero = actor(save.hero, 165, ...pos); s.append(hero);

  // Máy quay. cx, cy: điểm bản đồ ở giữa khung; z: độ phóng. Bình thường thấy trọn chiều ngang bản đồ, màn hình tràn ra tận mép máy.
  // Đi theo bé; kéo thì nhìn chỗ khác; nút bản đồ thì thấy cả thành phố. Bé đi tiếp thì quay lại theo bé.
  let cx = pos[0], cy = pos[1], z = 0, aim = null, all = false, drag = false, slid = false;
  const view = () => { const r = stage.getBoundingClientRect(), k = W / r.width; return [innerWidth * k, innerHeight * k]; };
  const hold = (c, half, size) => (half * 2 >= size ? size / 2 : Math.max(half, Math.min(size - half, c)));
  const spot = (e) => { const p = local(e); return [(p[0] - W / 2) / z + cx, (p[1] - H / 2) / z + cy]; };
  function look(first) {
    if (me !== run) return;
    const [vw, vh] = view(), fit = [vw / WORLD[0], vh / WORLD[1]], zoom = all ? Math.min(...fit) : Math.max(...fit), ease = first === true ? 1 : 0.1;
    if (Math.abs(zoom - z) > 0.0005) z += (zoom - z) * ease; else z = zoom;
    const want = aim || [pos[0], pos[1] - 130], tx = hold(want[0], vw / 2 / z, WORLD[0]), ty = hold(want[1], vh / 2 / z, WORLD[1]), k = drag ? 1 : ease;
    cx += (tx - cx) * k; cy += (ty - cy) * k;
    s.style.transform = `translate(${W / 2 - cx * z}px,${H / 2 - cy * z}px) scale(${z})`;
    frame.style.setProperty('--ox', -Math.max(0, (vw - W) / 2 - 40) + 'px'); frame.style.setProperty('--oy', -Math.max(0, (vh - H) / 2) + 'px'); // nút bấm ra sát mép màn hình
    requestAnimationFrame(look);
  }
  const drop = () => { frame.onpointermove = null; drag = false; };
  frame.onpointerdown = (e) => {
    slid = false; drag = false; const p0 = local(e), c0 = [cx, cy];
    frame.onpointermove = (m) => {
      const p = local(m), dx = p[0] - p0[0], dy = p[1] - p0[1];
      if (all || (!drag && Math.hypot(dx, dy) < 14)) return;
      const [vw, vh] = view(); drag = slid = true;
      aim = [hold(c0[0] - dx / z, vw / 2 / z, WORLD[0]), hold(c0[1] - dy / z, vh / 2 / z, WORLD[1])];
    };
  };
  frame.onpointerup = drop; frame.onpointercancel = drop; frame.onpointerleave = drop;
  frame.addEventListener('click', (e) => { if (slid) { slid = false; e.stopPropagation(); e.preventDefault(); } }, true); // kéo không phải là chạm

  async function walk(path) {
    const id = ++walking; mood(hero, 'walk'); aim = null; overview(false);
    let len = 0, p0 = pos; for (const p of path) { len += Math.hypot(p[0] - p0[0], p[1] - p0[1]); p0 = p; }
    const ok = await travel(hero, pos, path, len > 1000 ? 0.55 : 0.36, () => id === walking && me === run, true); // đường xa thì chạy
    if (ok) { hero.classList.remove('flip'); mood(hero, 'idle'); }
    return ok;
  }

  for (const [k, sp] of Object.entries(SPOTS)) {
    const big = owns(k).includes('b_' + k);
    if (big) { const m = el('img', 'grand'); m.src = `img/b_${k}.webp`; m.style.cssText = `left:${sp.big[0]}px;top:${sp.big[1]}px;width:${sp.big[2]}px`; s.append(m); }
    const b = el('button', 'spot'), [x, y, w, h] = sp.hit;
    b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; b.setAttribute('aria-label', PLACES[k].title);
    b.onclick = async (e) => {
      e.stopPropagation(); sfx.tap(); speak(NARRATOR, PLACES[k].title);
      if (k === 'park') ripple(e);
      if (await walk(route(pos, door(k)))) placeMenu(k);
    };
    const n = Object.keys(save.done[k] || {}).length;
    const sign = el('div', 'sign', `${PLACES[k].title}<i>${PLACES[k].talks.map((_, i) => starSvg(i < n)).join('')}</i>`);
    sign.style.left = ((big && sp.big[4]) || sp.sign[0]) + 'px'; sign.style.top = (big ? sp.big[3] : sp.sign[1]) + 'px';
    s.append(b, sign);
  }
  function ripple(e) {
    const p = spot(e); if (p[0] < 150 || p[0] > 370 || p[1] < 540 || p[1] > 635) return;
    const r = el('div', 'ripple'); r.style.left = p[0] + 'px'; r.style.top = p[1] + 'px'; s.append(r); setTimeout(() => r.remove(), 900); sfx.splash();
  }  pets(s, 'world');

  // Cư dân dạo phố; người bé chưa trò chuyện hết thì ở gần chỗ bé hơn
  if (!crowd) {
    const left = (r) => RESIDENTS[r].talks.length - Object.keys(save.done[r] || {}).length;
    crowd = shuffle(Object.keys(RESIDENTS)).sort((a, b) => (left(b) > 0) - (left(a) > 0)).map((id, i) => ({ id, pos: [...LANES[i].at(-1)] }));
  }
  for (const c of crowd) {
    const r = RESIDENTS[c.id], a = actor(r.npc, r.kid ? 118 : 142, ...c.pos);
    a.classList.add('folk'); a.setAttribute('role', 'button'); a.setAttribute('aria-label', r.title);
    const n = Object.keys(save.done[c.id] || {}).length;
    a.append(el('span', 'tag', r.title + (n >= r.talks.length ? starSvg() : '')));
    s.append(a);
    let stop = false;
    const go = () => !stop && me === run;
    (async () => {
      await wait(400 + Math.random() * 2500);
      while (go()) {
        const t = LANES[Math.floor(Math.random() * LANES.length)].at(-1);
        mood(a, 'walk');
        if (!await travel(a, c.pos, around(route(c.pos, [t[0] + Math.random() * 30 - 15, t[1] + Math.random() * 14 - 7])), 0.075, go)) break;
        a.classList.remove('flip'); mood(a, 'idle');
        await wait(1500 + Math.random() * 4000);
      }
    })();
    a.onclick = async (e) => {
      e.stopPropagation(); stop = true; sfx.tap(); mood(a, 'jump'); speak(NARRATOR, r.title);
      const [x, y] = c.pos, by = [x + (x < 90 ? 75 : x > WORLD[0] - 90 || pos[0] < x ? -75 : 75), y + 4];
      if (await walk(route(pos, by))) { talkScreen(c.id); crowd = null; }
    };
  }

  // Chạm quảng trường hoặc mặt đường: bé đi tới đó
  s.onclick = (e) => {
    const p = spot(e), hub = [HUB, HUB2].find((h) => Math.hypot((p[0] - h[0]) / 150, (p[1] - h[1]) / 62) <= 1.1);
    if (hub) walk([...route(pos, hub), p]); else if (snap(p).d < 42) walk(route(pos, snap(p).p));
  };
  const map = roundBtn(SVG.map, 'right:24px;top:116px', () => { aim = null; overview(!all); }, 'Whole town');
  if (!save.done.zoo && !save.done.restaurant) map.append(el('i', 'dot')); // có nơi mới
  function overview(on) { all = on; s.classList.toggle('far', on); map.classList.toggle('on', on); }

  frame.append(wallet(), roundBtn(SVG.book, 'right:24px;top:24px', stickerBook, 'Stickers'), map,
    roundBtn(`<img src="img/${save.hero === 'boy' ? 'girl' : 'boy'}.webp" style="height:60px" alt="">`, 'left:24px;bottom:24px', () => { pos = [...HUB]; startScreen(); }, 'Change hero'), ...gamesBtn('left:24px;top:116px'), gearBtn());
  look(true);
  if (greet) wait(500).then(() => { if (me === run && !walking) speak(NARRATOR, GUIDE); });
}// Đi lần lượt qua các điểm; p là toạ độ hiện tại (được cập nhật tại chỗ). Trả về false nếu bị dừng giữa chừng.
async function travel(a, p, path, speed, go, steps) {
  for (const [x, y] of path) {
    const x0 = p[0], y0 = p[1], d = Math.hypot(x - x0, y - y0), T = d / speed;
    if (d < 2) continue;
    a.classList.toggle('flip', x < x0 - 4);
    const t0 = performance.now(); let stepAt = 0;
    for (;;) {
      const now = await new Promise(requestAnimationFrame);
      if (!go()) return false;
      const k = Math.min(1, Math.max(0, now - t0) / T);
      p[0] = x0 + (x - x0) * k; p[1] = y0 + (y - y0) * k;
      a.style.left = p[0] + 'px'; a.style.top = p[1] + 'px'; a.style.zIndex = depth(p[1]);
      if (steps && now - stepAt > 230) { stepAt = now; sfx.step(); }
      if (k >= 1) break;
    }
  }
  return go();
}
const local = (e) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
const wallet = () => el('div', 'starcount', `${starSvg()}<span>${save.stars}</span>${SVG.coin}<span class="coins">${save.coins}</span>`);

// ---------- Khung cảnh dùng chung cho trò chuyện và làm việc ----------
const DECO = { // [x, chân y, cao]
  oven: [585, 520, 185], bigcake: [735, 520, 175], b_table: [165, 545, 130],
  cart: [160, 556, 165], fridge: [560, 505, 215], flowers: [750, 520, 165],
  swing: [575, 505, 190], fountain: [765, 505, 170], balloon: [600, 275, 215],
  birdhouse: [650, 462, 165], treehouse: [140, 500, 275], train: [640, 545, 130],
  pizzaoven: [545, 555, 190], icecart: [712, 555, 200], partytable: [858, 545, 160],
  globe: [520, 525, 135], piano: [700, 522, 170], fishtank: [165, 462, 105],
  scale: [525, 522, 160], teddy: [655, 522, 145], plant: [785, 522, 175],
};
const spans = (t) => t.split(' ').map((w) => `<span>${w}</span>`).join(' ');
function scene(bg, heroImg, key) {
  const s = screen(bg), me = run, heroV = HEROES[save.hero].voice;
  pets(s, bg);
  for (const id of owns(key)) {
    const d = DECO[id === 'table' ? 'b_table' : id]; if (!d) continue;
    const m = el('img', 'deco'); m.src = `img/${id}.webp`; m.style.cssText = `left:${d[0]}px;top:${d[1]}px;height:${d[2]}px`; s.append(m);
  }
  const hero = actor(heroImg, 300, 350, 556), cards = el('div', 'cards'), show = el('div', 'show');
  s.append(hero, roundBtn(SVG.home, 'left:24px;top:24px', () => townScreen(false), 'Back to town'), cards, show);
  const S = {
    s, hero, cards, show, heroV, npc: null, npcV: null, alive: () => me === run,
    setNpc(img, h, voice, x = 960) { if (S.npc) S.npc.remove(); S.npc = actor(img, h, x, 556); S.npcV = voice; s.append(S.npc); return S.npc; },
    bubble(who, en, vi) {
      s.querySelectorAll('.bubble').forEach((b) => b.remove());
      const b = el('div', 'bubble ' + who + (en.length > 50 ? ' long' : ''), `<button class="say" aria-label="Listen again">${SVG.speaker}</button><div><div class="en">${spans(en)}</div><div class="vi">${vi}</div></div>`);
      const words = b.querySelectorAll('.en span');
      s.append(b);
      b.querySelector('.say').onclick = () => { if (!cards.classList.contains('busy')) S.voice(who, en, words); };
      return S.voice(who, en, words);
    },
    async voice(who, en, words) {
      const a = who === 'npc' ? S.npc : hero;
      mood(a, 'talk'); await speak(who === 'npc' ? S.npcV : heroV, en, words); if (S.alive()) mood(a, 'idle');
    },
    showItems(c) {
      show.replaceChildren(); if (!c) return;
      show.className = 'show' + (c[1] === 1 ? ' one' : '');
      for (let i = 0; i < c[1]; i++) { const d = el('div', '', icon(c[0])).firstChild; d.style.animationDelay = i * 0.18 + 's'; show.append(d); }
    },
    // Thẻ câu nói của bé: chạm loa để nghe thử, chạm thẻ để chọn
    // right(a): câu đúng thì bé phải nói lại rồi mới đi tiếp
    options(list, pick, right = (a) => !a.wrong) {
      cards.replaceChildren(); cards.classList.remove('busy');
      list.forEach((a, i) => {
        const c = el('div', 'card', `${icon(a.icon)}<div><div class="en">${spans(a.say)}</div><div class="vi">${a.vi}</div></div><button class="say" aria-label="Listen">${SVG.speaker}</button>`);
        c.setAttribute('role', 'button'); c.style.animationDelay = i * 0.08 + 's';
        c.querySelector('.say').onclick = (e) => { e.stopPropagation(); speak(heroV, a.say, c.querySelectorAll('.en span')); };
        c.onclick = async () => {
          if (cards.classList.contains('busy')) return;
          cards.classList.add('busy'); c.classList.add('chosen'); sfx.tap();
          if (a.act) { mood(hero, a.act); await wait(1500); if (!S.alive()) return; }
          await S.bubble('hero', a.say, a.vi); if (!S.alive()) return;
          if (save.say !== 'off' && right(a)) { await repeatAfterMe(S, a.say); if (!S.alive()) return; }
          await wait(250); if (!S.alive()) return;
          pick(a, c);
        };
        cards.append(c);
      });
    },
    // Chọn chưa đúng: NPC nhắc, thẻ đó mờ đi, bé chọn lại
    async retry(c, en, vi) {
      sfx.hmm(); mood(S.npc, 'nope'); await wait(420); if (!S.alive()) return;
      await S.bubble('npc', en, vi); if (!S.alive()) return;
      c.classList.remove('chosen'); c.classList.add('off'); cards.classList.remove('busy');
    },
    result(title, body, buttons) {
      const v = el('div', 'veil'), pn = el('div', 'panel', `<div class="bigstar">${starSvg()}</div><h2>${title}</h2>${body || ''}<br>`);
      for (const [label, alt, fn] of buttons) { const b = el('button', 'btn' + (alt ? ' alt' : ''), label); b.onclick = () => { sfx.tap(); fn(); }; pn.append(b); }
      v.append(pn); s.append(v); sfx.star(); mood(hero, 'jump');
    },
  };
  return S;
}

// ---------- Vào một địa điểm: trò chuyện, làm việc hoặc nâng cấp ----------
function placeMenu(k) {
  const p = PLACES[k], j = JOBS[k], S = scene(k, save.hero, k), lv = level(k), n = save.jobs[k] || 0;
  S.setNpc(p.npc, p.npc === 'friend' ? 300 : 370, p.voice);
  if (p.pet) S.s.append(actor(p.pet, 165, 1150, 562));
  const w = wallet(); w.style.cssText = 'left:auto;right:24px'; S.s.append(w);
  const next = RANK_AT[lv], from = RANK_AT[lv - 1], pct = next ? Math.round((n - from) / (next - from) * 100) : 100;
  const todo = j.ups.find((u) => !owns(k).includes(u[0]));
  S.s.append(el('div', 'rank', `<b>${j.ranks[lv - 1][0]}</b><span class="vi">${j.ranks[lv - 1][1]}, cấp ${lv}</span><u><i style="width:${pct}%"></i></u>`));
  const card = (img, en, vi, fn, dot) => {
    const c = el('div', 'card act', `<div class="ic"><img src="img/${img}.webp" alt=""></div><div><div class="en">${en}</div><div class="vi">${vi}</div></div>${dot ? '<i class="dot"></i>' : ''}`);
    c.setAttribute('role', 'button'); c.onclick = () => { sfx.tap(); fn(); }; S.cards.append(c);
  };
  card(p.npc, 'Talk', 'Trò chuyện', () => talkScreen(k));
  if (k === 'school') card('book', 'Lessons', 'Lớp học, ôn thi', classScreen, !Object.keys(save.cls).length);
  card(`${save.hero}_${j.outfit}`, 'Work', 'Làm việc, kiếm xu', () => workScreen(k));
  card(todo ? todo[0] : 'b_' + k, 'Upgrade', todo ? 'Nâng cấp' : 'Đã đủ', () => upgradeShop(k), todo && save.coins >= UP_COST[j.ups.indexOf(todo)]);
}

// ---------- Hội thoại ----------
function talkScreen(key) {
  const p = PLACES[key] || RESIDENTS[key], home = !!PLACES[key], S = scene(p.bg || key, save.hero, key);
  const idx = (save.next[key] || 0) % p.talks.length, talk = p.talks[idx];
  S.setNpc(p.npc, p.kid || p.npc === 'friend' ? 300 : 370, p.voice);
  if (p.pet) S.s.append(actor(p.pet, 165, 1150, 562));

  async function give(item) {
    const g = el('div', 'gift', `<img src="img/${item}.webp" alt="">`); g.style.left = '900px'; g.style.top = '400px';
    S.s.append(g); sfx.gift(); await wait(450); if (!S.alive()) return;
    g.style.left = '430px'; g.style.top = '430px'; await wait(850);
    save.items[item] = (save.items[item] || 0) + 1; persist();
    if (S.alive()) mood(S.hero, 'jump');
    await wait(900); g.style.transform = 'scale(0)'; await wait(300); g.remove();
  }
  async function play(id) {
    const n = talk.nodes[id];
    S.cards.replaceChildren(); S.cards.classList.add('busy'); S.showItems(n.count);
    await S.bubble('npc', n.npc, n.vi); if (!S.alive()) return;
    if (n.give) { await give(n.give); if (!S.alive()) return; }
    const asks = n.ask.filter((a) => !a.hero || a.hero === save.hero);
    S.options(asks.some((a) => a.wrong) ? shuffle(asks) : asks, async (a, c) => {
      if (a.wrong) return S.retry(c, a.wrong, a.wvi);
      if (a.to !== 'end') return play(a.to);
      S.cards.replaceChildren(); S.showItems(null);
      await S.bubble('npc', p.bye, p.byeVi); if (!S.alive()) return;
      save.next[key] = idx + 1; save.stars++; save.coins += 2; (save.done[key] = save.done[key] || {})[idx] = 1; persist();
      const praise = PRAISE[save.stars % PRAISE.length];
      S.result(praise, `<div class="gain">${SVG.coin}+2</div>`, [
        ['Talk again', true, () => talkScreen(key)], home ? ['Go to work', false, () => workScreen(key)] : ['Back to town', false, () => townScreen(false)],
        ...(home ? [['Back to town', true, () => townScreen(false)]] : [])]);
      wait(550).then(() => { if (S.alive()) speak(NARRATOR, praise); });
    });
  }
  play('start');
}

// ---------- Làm việc: mỗi ca 3 khách ----------
async function workScreen(k) {
  const j = JOBS[k], S = scene(k, `${save.hero}_${j.outfit}`, k), lv = level(k), tip = owns(k).length;
  let earned = 0;
  const purse = el('div', 'starcount work', ''); S.s.append(purse);
  const drawPurse = (i) => { purse.innerHTML = `${SVG.coin}<span>${save.coins}</span>${[0, 1, 2].map((x) => `<em class="${x < i ? 'ok' : ''}"></em>`).join('')}`; };
  drawPurse(0);
  // Đơn vừa sức: ưu tiên đúng cấp hiện tại, không lặp một khách trong cùng ca
  const pool = shuffle(j.orders.filter((o) => o.lv <= lv)).sort((a, b) => (b.lv === Math.min(lv, 3)) - (a.lv === Math.min(lv, 3))), queue = [];
  for (const o of pool) if (queue.length < 3 && !queue.some((q) => q.who === o.who)) queue.push(o);
  for (const o of pool) if (queue.length < 3 && !queue.includes(o)) queue.push(o);

  await speak(NARRATOR, SHIFT[0]); if (!S.alive()) return;
  for (const [i, o] of queue.entries()) {
    const r = RESIDENTS[o.who], npc = S.setNpc(r.npc, r.kid ? 300 : 370, r.voice, 1460);
    await wait(30); mood(npc, 'walk'); npc.classList.add('glide', 'flip'); npc.style.left = '960px';
    await wait(1300); if (!S.alive()) return;
    npc.classList.remove('flip'); mood(npc, 'idle');
    const pay = (o.want ? await sell(o) : await answer(o)); if (!S.alive()) return;
    earned += pay + tip; save.coins += pay + tip; save.jobs[k] = (save.jobs[k] || 0) + 1; persist();
    sfx.gift(); drawPurse(i + 1);
    const g = el('div', 'gain fly', `${SVG.coin}+${pay + tip}`); S.s.append(g); setTimeout(() => g.remove(), 1400);
    await farewell(); if (!S.alive()) return;
    S.cards.replaceChildren(); S.showItems(null); S.s.querySelectorAll('.bubble').forEach((b) => b.remove());
    mood(npc, 'walk'); npc.style.left = '1460px'; await wait(1250); if (!S.alive()) return;
  }
  const now = level(k), up = now > lv, rank = j.ranks[now - 1];
  save.stars++; persist();
  S.result(up ? rankLine(rank[0]) : SHIFT[1], `<div class="gain">${SVG.coin}+${earned}</div>${up ? `<p class="vi">Lên cấp nghề: ${rank[1]}</p>` : ''}`, [
    ['Work again', false, () => workScreen(k)], ['Upgrade', true, () => { placeMenu(k); upgradeShop(k); }], ['Back to town', true, () => townScreen(false)]]);
  wait(550).then(() => { if (S.alive()) speak(NARRATOR, up ? rankLine(rank[0]) : SHIFT[1]); });

  function farewell() {
    return new Promise((done) => S.options(FAREWELL.map(([say, vi, ic]) => ({ say, vi, icon: ic })), done));
  }
  // Hỏi - đáp (giáo viên, bác sĩ)
  async function answer(o) {
    S.cards.replaceChildren(); S.showItems(o.show);
    await S.bubble('npc', o.say, o.vi); if (!S.alive()) return 0;
    await new Promise((done) => S.options(shuffle([{ ...o.right, right: 1 }, ...o.wrong]), async (a, c) => {
      if (a.right) return done();
      await S.retry(c, ...j.retry);
    }, (a) => a.right));
    S.cards.replaceChildren(); await S.bubble('npc', ...j.thanks);
    return 1 + o.lv * 2;
  }
  // Bán hàng: nghe đơn -> bỏ đúng món, đúng số lượng vào khay -> tính tiền
  async function sell(o) {
    let tray = [];
    const tag = (g) => `<span class="price">${GOODS[g][0]}${SVG.coin}</span>`;
    const drawTray = (locked) => {
      S.show.className = 'show tray'; S.show.replaceChildren();
      tray.forEach((g, i) => { const b = el('button', 'got', icon(g) + (locked ? tag(g) : '')); if (!locked) b.onclick = () => { sfx.tap(); tray.splice(i, 1); drawTray(); }; S.show.append(b); });
      if (!tray.length) S.show.append(el('div', 'empty', starSvg(false)));
      const ok = S.cards.querySelector('.serve'); if (ok) ok.classList.toggle('off', !tray.length);
    };
    S.cards.replaceChildren(); S.showItems(null);
    await S.bubble('npc', o.say, o.vi); if (!S.alive()) return 0;
    await new Promise((done) => {
      const shelf = () => {
        S.cards.replaceChildren(); S.cards.classList.remove('busy');
        for (const g of j.shelf) {
          const b = el('button', 'good', icon(g) + tag(g)); b.setAttribute('aria-label', g);
          b.onclick = () => { if (S.cards.classList.contains('busy') || tray.length >= 8) return; sfx.tap(); tray.push(g); drawTray(); speak(NARRATOR, WORDS[g] || 'teddy bear'); };
          S.cards.append(b);
        }
        const ok = el('button', 'btn serve', `${SVG.speaker}<span>${SELL.give[0]}</span>`);
        ok.onclick = async () => {
          if (S.cards.classList.contains('busy') || !tray.length) return;
          S.cards.classList.add('busy'); sfx.tap();
          await S.bubble('hero', ...SELL.give); if (!S.alive()) return;
          const count = {}; tray.forEach((g) => { count[g] = (count[g] || 0) + 1; });
          const same = Object.keys(count).length === Object.keys(o.want).length && Object.entries(o.want).every(([g, n]) => count[g] === n);
          if (same) return done();
          sfx.hmm(); mood(S.npc, 'nope'); await wait(420); if (!S.alive()) return;
          await S.bubble('npc', ...SELL.bad); if (!S.alive()) return;
          tray = []; drawTray(); await S.bubble('npc', o.say, o.vi); if (!S.alive()) return;
          S.cards.classList.remove('busy');
        };
        S.cards.append(ok); drawTray();
      };
      shelf();
    });
    const total = tray.reduce((s, g) => s + GOODS[g][0], 0);
    S.cards.replaceChildren(); drawTray(true);
    await S.bubble('npc', ...SELL.much); if (!S.alive()) return 0;
    const near = shuffle([total - 2, total - 1, total + 1, total + 2].filter((n) => n >= 1 && n <= 12)).slice(0, 2);
    await new Promise((done) => S.options(shuffle([total, ...near]).map((n) => ({ n, icon: 'n' + n, say: price(n)[0], vi: price(n)[1] })), async (a, c) => {
      if (a.n === total) return done();
      await S.retry(c, ...SELL.badPrice);
    }, (a) => a.n === total));
    S.cards.replaceChildren(); await S.bubble('npc', ...SELL.pay);
    return total;
  }
}

// ---------- Nâng cấp công trình ----------
function upgradeShop(k) {
  const j = JOBS[k], [p, v] = modal('shop');
  const w = wallet(); w.style.cssText = 'position:static;display:inline-flex;box-shadow:none;height:auto;padding:0 0 0 20px;vertical-align:middle';
  const h = el('h2', '', 'Upgrade'); h.append(w); p.append(h);
  const g = el('div', 'ups');
  j.ups.forEach(([id, en, vi], i) => {
    const has = owns(k).includes(id), last = i === j.ups.length - 1, open = !last || owns(k).length >= j.ups.length - 1, can = open && save.coins >= UP_COST[i];
    const c = el('div', 'up' + (has ? ' has' : ''), `<div class="pic"><img src="img/${id}.webp" alt=""></div><b>${en}</b><small class="vi">${vi}</small>`);
    c.querySelector('.pic').onclick = () => speak(NARRATOR, en);
    const b = el('button', 'btn' + (can && !has ? '' : ' alt'), has ? SVG.yes : `${SVG.coin}${UP_COST[i]}`);
    b.onclick = () => {
      if (has) return speak(NARRATOR, en);
      if (!open) { sfx.hmm(); return toast('Mua đủ 3 món trước rồi xây công trình lớn nhé'); }
      if (!can) { sfx.hmm(); return toast('Chưa đủ xu. Bé làm việc thêm nhé!'); }
      save.coins -= UP_COST[i]; (save.up[k] = save.up[k] || []).push(id); persist();
      v.remove(); placeMenu(k); sfx.star(); speak(NARRATOR, en);
      const m = stage.querySelector(`.deco[src="img/${id}.webp"]`); if (m) m.classList.add('new');
      if (last) { pos = door(k); townScreen(false); const big = stage.querySelector(`.grand[src="img/${id}.webp"]`); if (big) big.classList.add('new'); sfx.star(); speak(NARRATOR, en); }
    };
    c.append(b); g.append(c);
  });
  p.append(g, el('p', 'vi', `Mỗi món nâng cấp giúp bé được thêm 1 xu cho mỗi khách.`));
}
// ---------- Sổ sticker ----------
function modal(cls) {
  const v = el('div', 'veil'), p = el('div', 'panel ' + cls);
  const x = roundBtn(SVG.close, '', () => { hush(); v.remove(); }, 'Close');
  p.append(x); v.append(p); stage.append(v);
  return [p, v];
}
function stickerBook() {
  const [p] = modal('book');
  p.append(el('h2', '', 'My Stickers'));
  const g = el('div', 'grid');
  for (const [k, w] of Object.entries(WORDS)) {
    const c = el('button', 'cell' + (save.items[k] ? '' : ' locked'), `${icon(k)}<b>${w}</b><small class="vi">${WORDS_VI[k]}</small>`);
    c.onclick = () => { if (!save.items[k]) return sfx.hmm(); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); speak(NARRATOR, w); };
    g.append(c);
  }
  p.append(g);
}

// ---------- Góc phụ huynh (giữ nút 1,2 giây) + cập nhật ----------
let update = { state: 'idle' };
function gearBtn() {
  const b = roundBtn(SVG.gear + (update.state === 'available' ? '<i class="dot"></i>' : ''), 'right:24px;bottom:24px', null, 'Parents');
  b.classList.add('hold'); b.dataset.gear = 1; let t = 0;
  b.onpointerdown = () => { b.classList.add('on'); t = setTimeout(() => { t = 0; b.classList.remove('on'); settings(); }, 1200); };
  const up = () => { if (t) { clearTimeout(t); t = 0; toast('Phụ huynh: giữ nút này để mở cài đặt'); } b.classList.remove('on'); };
  b.onpointerup = up; b.onpointerleave = up; b.onpointercancel = up;
  b.onclick = (e) => e.stopPropagation();
  return b;
}
// Về danh sách trò chơi; bản web không có nút này
const gamesBtn = (css) => (native && native.menu ? [roundBtn('<svg viewBox="0 0 24 24" fill="#5b4636"><rect x="3.500" y="3.500" width="7.500" height="7.500" rx="2.200"/><rect x="13" y="3.500" width="7.500" height="7.500" rx="2.200"/><rect x="3.500" y="13" width="7.500" height="7.500" rx="2.200"/><rect x="13" y="13" width="7.500" height="7.500" rx="2.200"/></svg>', css, () => native.menu(), 'All games')] : []);
let drawUpdate = () => {};
function settings() {
  hush();
  const [p] = modal('settings');
  p.append(el('h2', '', 'Góc phụ huynh'));
  const vi = el('button', 'btn alt'), label = () => { vi.textContent = save.vi ? 'Nghĩa tiếng Việt: Đang bật' : 'Nghĩa tiếng Việt: Đang tắt'; };
  vi.onclick = () => { save.vi = !save.vi; persist(); stage.classList.toggle('novi', !save.vi); label(); }; label();
  const how = el('p'), rep = el('button', 'btn alt'), label2 = () => { rep.textContent = 'Bé nói lại câu: ' + { easy: 'Dễ', strict: 'Kỹ', off: 'Tắt' }[save.say]; how.textContent = { easy: 'Dễ: bé nói theo thành tiếng là qua.', strict: 'Kỹ: sửa từng từ đến khi bé nói đúng.', off: 'Tắt: bé chỉ chọn câu, không cần nói.' }[save.say] + ' Giọng bé do bộ nhận giọng của máy (thường là Google) xử lý, có thể qua mạng. Game không lưu bản thu.'; };
  rep.onclick = () => { save.say = { easy: 'strict', strict: 'off', off: 'easy' }[save.say]; micOff = 0; persist(); label2(); }; label2();
  const info = el('p'), up = el('button', 'btn'), web = el('button', 'btn alt', 'Tải bằng trình duyệt');
  web.onclick = () => { if (native && native.browserUpdate) native.browserUpdate(); };
  drawUpdate = () => {
    if (!info.isConnected && info.parentNode === null) return;
    const u = update, T = {
      idle: ['', 'Kiểm tra cập nhật'], checking: ['Đang kiểm tra...', 'Kiểm tra cập nhật'], latest: ['Bạn đang dùng bản mới nhất.', 'Kiểm tra cập nhật'],
      available: [`Có bản mới ${u.name || ''}. ${u.notes || ''}`, 'Tải và cài bản mới'], downloading: [`Đang tải ${u.progress || 0}%`, 'Đang tải...'],
      handoff: ['Máy đang mở trình cài đặt. Hãy chọn Cài đặt hoặc Cập nhật.', 'Cài lại'], failed: [`Cài chưa được: ${u.message || ''}`, 'Thử lại'],
      installing: ['Đang cài. Nếu máy hỏi, hãy chọn Cập nhật.', 'Đang cài...'], error: [u.message || 'Không kiểm tra được. Hãy thử lại khi có mạng.', 'Thử lại'],
    }[u.state];
    info.textContent = `Phiên bản ${native ? native.version() : 'web'}. ${T[0]}`;
    up.textContent = T[1]; up.disabled = ['checking', 'downloading', 'installing'].includes(u.state);
    web.style.display = native && native.browserUpdate && ['available', 'handoff', 'failed', 'error', 'installing'].includes(u.state) ? '' : 'none';
  };
  up.onclick = () => { if (!native) return toast('Chỉ cập nhật được trong app Android'); if (['available', 'handoff', 'failed'].includes(update.state)) native.installUpdate(); else native.checkUpdate(); };
  const out = el('button', 'btn alt', 'Lưu tiến trình ra file'), inp = el('button', 'btn alt', 'Mở tiến trình từ file');
  out.onclick = () => { if (!native) return toast('Chỉ dùng được trong app Android'); native.saveFile(JSON.stringify({ app: 'english-town', v: 1, at: new Date().toISOString(), save }, null, 1)); };
  inp.onclick = () => { if (!native) return toast('Chỉ dùng được trong app Android'); native.openFile(); };
  p.append(vi, rep, how, out, inp, el('p', '', 'Chuyển sang máy khác: lưu file ở máy này (có thể chọn Google Drive), rồi mở file đó trên máy kia.'), info, up, web); drawUpdate();
  if (native && native.installHint) { // bản web
    const t = native.installHint(); if (t) p.append(el('p', '', t));
    if (native.canInstall()) { const b = el('button', 'btn alt', 'Cài ra màn hình chính'); b.onclick = () => { b.remove(); native.install(); }; up.after(b); }
  }
}
// Kết quả lưu / mở file từ app Android
window.onNativeFile = (r) => {
  if (r.state === 'saved') return toast('Đã lưu tiến trình');
  if (r.state === 'error') return toast('Chưa làm được. Hãy thử lại.');
  let f = null; try { f = JSON.parse(r.data); } catch { /* không phải JSON */ }
  if (!f || f.app !== 'english-town' || !f.save) return toast('File này không phải tiến trình English Town');
  const s2 = cleanSave(f.save), row = (n, x) => `<p>${n}: ${x.stars} sao, ${x.coins} xu, ${Object.keys(x.items).length} sticker</p>`;
  const [p, v] = modal('settings');
  p.append(el('h2', '', 'Dùng tiến trình này?'), el('div', '', row('Trong file', s2) + row('Đang có trên máy', save) + '<p>Tiến trình đang có trên máy sẽ bị thay bằng tiến trình trong file.</p>'));
  const no = el('button', 'btn alt', 'Không'), ok = el('button', 'btn', 'Dùng file này');
  no.onclick = () => v.remove();
  ok.onclick = () => { Object.assign(save, s2); persist(); pos = [...HUB]; crowd = null; if (save.hero) townScreen(false); else startScreen(); toast('Đã mở tiến trình'); };
  p.append(no, ok);
};
// App Android gọi vào đây
window.onNativeUpdate = (u) => {
  update = u; drawUpdate();
  if (u.state === 'available') document.querySelectorAll('[data-gear]').forEach((b) => { if (!b.querySelector('.dot')) b.append(el('i', 'dot')); });
};
// Nút Back của Android: đóng bảng -> về thành phố -> (false) thoát app
window.onBack = () => {
  const v = [...stage.querySelectorAll('.veil')].pop();
  if (v && v.parentNode === stage) { hush(); v.remove(); return true; }
  if (stage.querySelector('.cards')) { townScreen(false); return true; } // đang trong nhà: ra đường
  return false;
};

if (save.hero && HEROES[save.hero]) townScreen(); else startScreen();
