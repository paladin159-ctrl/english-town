'use strict';
/* Lớp học trong School: 6 trò theo đúng dạng bài kiểm tra Tiếng Anh 1, và bài thi thử 10 câu. Từ và câu nằm ở lesson.js.
   Mức 1: có hình và tiếng. Mức 2: chỉ có hình. Mức 3: chỉ có chữ như đề thật. Hai lượt chơi thì lên một mức. */

const ROUNDS = 2; // số lượt để lên mức
const stageOf = (g) => Math.min(3, 1 + Math.floor((save.cls[g] || 0) / ROUNDS));
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- Hình ----------
const wImg = (w) => `<img src="img/w/${w}.webp" alt="">`;
function picHtml(p) {
  if (p.includes('=')) { const [who, name] = p.split('='); return `<div class="lp who"><img src="img/${who === 'girl' ? 'w/girl' : who}.webp" alt=""><b>${name}</b></div>`; }
  if (p.includes('@')) { const [a, b] = p.split('@'); return `<div class="lp at">${wImg(b)}${wImg(a)}</div>`; }
  if (p.includes('+')) return `<div class="lp two">${p.split('+').map(wImg).join('')}</div>`;
  return `<div class="lp">${wImg(p)}</div>`;
}
// Những thứ có trong câu và trong hình; hai câu không chung thứ nào thì đứng cạnh nhau được
const things = (s) => new Set([...wordsOf(s.en), ...s.pic.replace('red_', 'red+').split(/[+@=_]/).map((x) => x.toLowerCase())].filter((x) => LW[x] || ['bill', 'mary', 'ba', 'lucy', 'tom'].includes(x)));
const clash = (a, b) => a === b || LCLASH.some((c) => c.includes(a) && c.includes(b));
const apart = (s, t) => { const b = [...things(t)]; return ![...things(s)].some((x) => b.some((y) => clash(x, y))); };
function others(s, n) { // n câu khác hẳn s và khác hẳn nhau
  const out = [];
  for (const t of shuffle(LS)) if (out.length < n && [s, ...out].every((x) => apart(x, t))) out.push(t);
  return out;
}
const otherWords = (w, n) => shuffle(Object.keys(LW)).filter((x) => !clash(x, w)).slice(0, n);
const byEn = (en) => LS.find((s) => s.en === en);
const gap = (s, k) => s.en.split(' ').map((w) => (w.replace(/[.,]/g, '') === k ? `<span class="gap"></span>${w.slice(k.length)}` : w)).join(' ');

// ---------- Khung bảng ----------
function board(S, title) {
  S.hero.style.visibility = 'hidden'; S.npc.style.left = '1222px'; S.npc.style.top = '738px';
  S.s.querySelectorAll('.board, .bubble').forEach((x) => x.remove());
  const b = el('div', 'board'); if (title) b.append(el('h3', '', title)); S.s.append(b);
  return b;
}
function lessonHead(S, b, en, vi, say) { // lời dặn, nút nghe
  const h = el('div', 'lhead', `<div><b>${en}</b><span>${vi}</span></div>`);
  if (say) { const p = el('button', 'say', SVG.speaker); p.setAttribute('aria-label', 'Listen'); p.onclick = () => { if (!b.classList.contains('busy')) say(); }; h.prepend(p); }
  b.classList.remove('answered', 'clip'); b.replaceChildren(h);
}
// Đọc câu đúng: chữ sáng theo giọng, nghĩa ở dưới
async function readFull(S, b, en, vi) {
  const f = el('div', 'lfull', `<div class="en">${spans(en)}</div><div class="lvi">${vi}</div>`); b.classList.add('answered'); b.append(f);
  mood(S.npc, 'talk'); await speak(NARRATOR, en, f.querySelectorAll('.en span')); if (!S.alive()) return;
  mood(S.npc, 'idle'); await wait(650);
}
// Chọn chưa đúng: nói từ vừa chọn và nghĩa của nó để bé tự thấy vì sao không hợp
async function explain(S, w) {
  const vi = LW[w.toLowerCase()] || LF[w.toLowerCase()]; if (!vi) return;
  toast(`${w}: ${vi}`); await speak(NARRATOR, w);
}
// Chạm hoặc kéo. drop(ô): thả vào ô có data-slot
function grab(b, can, tap, drop) {
  b.onpointerdown = (e) => {
    if (!can()) return;
    const p0 = local(e); let moved = false;
    try { b.setPointerCapture(e.pointerId); } catch { /* con trỏ giả khi thử */ }
    const end = () => { b.onpointermove = b.onpointerup = b.onpointercancel = null; b.classList.remove('held'); b.style.transform = ''; };
    b.onpointermove = (m) => { const p = local(m), x = p[0] - p0[0], y = p[1] - p0[1]; if (!moved && Math.hypot(x, y) < 14) return; moved = true; b.classList.add('held'); b.style.transform = `translate(${x}px,${y}px)`; };
    b.onpointercancel = end;
    b.onpointerup = (u) => {
      b.style.pointerEvents = 'none'; const t = document.elementFromPoint(u.clientX, u.clientY); b.style.pointerEvents = ''; end();
      if (!moved) return tap(); const slot = t && t.closest('[data-slot]'); if (slot && b.closest('.board').contains(slot)) drop(slot);
    };
  };
}

// ---------- Ba kiểu trả lời. Mỗi hàm trả về true nếu đúng ngay lần đầu ----------
// Chọn một: opts [{ html, ok, w }], w = từ để giải thích khi chọn sai
function askPick(S, b, q, exam) {
  lessonHead(S, b, ...q.head, q.hear && (() => speak(NARRATOR, q.hear)));
  const top = el('div', 'lask', (q.pic ? picHtml(q.pic) : '') + (q.line ? `<div class="lline">${q.line}</div>` : '')); if (q.pic || q.line) b.append(top);
  const row = el('div', 'lopts ' + (q.cls || '')); b.append(row);
  return new Promise((done) => {
    let clean = true;
    q.opts.forEach((o, i) => {
      const c = el('button', 'lopt', (q.abc ? `<i>${'ABC'[i]}</i>` : '') + o.html); c.setAttribute('aria-label', o.name || o.w || 'option'); if (o.ok) c.dataset.ok = 1;
      c.onclick = async () => {
        if (b.classList.contains('busy')) return; b.classList.add('busy'); sfx.tap();
        if (!o.ok) {
          clean = false; c.classList.add('bad'); sfx.hmm(); mood(S.npc, 'nope'); await wait(450); if (!S.alive()) return;
          if (!exam) { if (o.w) await explain(S, o.w); if (!S.alive()) return; mood(S.npc, 'idle'); if (q.hear) { await speak(NARRATOR, q.hear); if (!S.alive()) return; } b.classList.remove('busy'); return; }
          row.children[q.opts.findIndex((x) => x.ok)].classList.add('good');
        } else { c.classList.add('good'); sfx.gift(); }
        const g = top.querySelector('.gap'); if (g) { g.textContent = q.fill; g.classList.add('done'); }
        await readFull(S, b, ...q.full); if (S.alive()) done(clean);
      };
      row.append(c);
    });
    if (q.auto) speak(NARRATOR, q.hear);
  });
}
// Xếp thứ tự: chữ cái thành từ, hoặc toa tàu thành câu
function askBuild(S, b, q, exam) {
  lessonHead(S, b, ...q.head, q.hear && (() => speak(NARRATOR, q.hear)));
  if (q.pic) b.append(el('div', 'lask', picHtml(q.pic)));
  const n = q.parts.length, train = q.cls === 'train';
  const rail = el('div', 'lrail ' + q.cls, train ? LOCO : ''), slots = q.parts.map((_, i) => { const x = el('div', 'lslot'); x.dataset.slot = i; rail.append(x); return x; }), box = el('div', 'ltiles ' + q.cls);
  b.append(rail, box);
  let mix; do mix = shuffle(q.parts); while (n > 1 && mix.join('|') === q.parts.join('|'));
  return new Promise((done) => {
    let clean = true;
    const live = () => !b.classList.contains('busy');
    const put = (t, slot) => {
      const old = slot.firstChild, back = t.parentNode; if (old === t) return; if (old && old.dataset.lock) return;
      if (old) (back.classList.contains('lslot') ? back : box).append(old);
      slot.append(t); sfx.tap(); if (slots.every((x) => x.firstChild)) (exam ? ready() : check());
    };
    const ready = () => { if (b.querySelector('.lok')) return; const k = el('button', 'btn lok', 'OK'); k.onclick = () => { if (live() && slots.every((x) => x.firstChild)) { k.remove(); check(); } }; b.append(k); };
    mix.forEach((p) => {
      const t = el('button', 'ltile', p);
      grab(t, () => live() && !t.dataset.lock, () => { if (t.parentNode === box) { const s = slots.find((x) => !x.firstChild); if (s) put(t, s); } else { sfx.tap(); box.append(t); } }, (s) => put(t, s));
      box.append(t);
    });
    async function check() {
      b.classList.add('busy');
      const wrong = slots.filter((x, i) => x.firstChild.textContent !== q.parts[i]);
      if (wrong.length) {
        clean = false; sfx.hmm(); mood(S.npc, 'nope'); wrong.forEach((x) => x.firstChild.classList.add('bad')); await wait(700); if (!S.alive()) return;
        mood(S.npc, 'idle');
        if (!exam) { // toa đúng ở lại, toa sai về chỗ cũ
          slots.forEach((x) => { const t = x.firstChild; if (wrong.includes(x)) { t.classList.remove('bad'); box.append(t); } else { t.dataset.lock = 1; t.classList.add('good'); } });
          if (q.hear) { await speak(NARRATOR, q.hear); if (!S.alive()) return; }
          b.classList.remove('busy'); return;
        }
        slots.forEach((x, i) => { x.firstChild.textContent = q.parts[i]; x.firstChild.classList.remove('bad'); });
      } else sfx.gift();
      slots.forEach((x) => x.firstChild.classList.add('good')); box.remove();
      await readFull(S, b, ...q.full); if (!S.alive()) return;
      if (train && clean) { sfx.bell(); b.classList.add('clip'); rail.classList.add('go'); await wait(1300); if (!S.alive()) return; }
      done(clean);
    }
    if (q.auto) speak(NARRATOR, q.hear);
  });
}
// Nối: thả thẻ vào đích có cùng id. Trả về danh sách id bị sai
function askMatch(S, b, q) {
  lessonHead(S, b, ...q.head);
  const from = el('div', 'lfrom ' + q.cls), to = el('div', 'lto ' + q.cls); b.append(...(q.cls === 'bag' ? [from, to] : [to, from]));
  return new Promise((done) => {
    const missed = new Set(); let held = null, left = q.targets.length;
    const live = () => !b.classList.contains('busy');
    const hold = (c) => { if (held) held.classList.remove('sel'); held = c; if (c) c.classList.add('sel'); };
    const cards = shuffle(q.chips).map((c) => { const x = el('button', 'lchip', c.html); x.dataset.id = c.id; grab(x, live, () => { sfx.tap(); hold(held === x ? null : x); if (held && c.say) speak(NARRATOR, c.say); }, (t) => place(x, t)); return x; });
    from.append(...cards);
    q.targets.forEach((t) => { const x = el('div', 'ltarget', t.html); x.dataset.slot = t.id; x.setAttribute('role', 'button'); x.onclick = () => { if (live() && held) place(held, x); }; to.append(x); });
    async function place(chip, t) {
      if (t.classList.contains('done')) return; hold(null); b.classList.add('busy');
      const id = t.dataset.slot, ok = chip.dataset.id === id, g = q.targets.find((x) => String(x.id) === id);
      if (!ok) { missed.add(g.key); t.classList.add('bad'); chip.classList.add('bad'); sfx.hmm(); mood(S.npc, 'nope'); if (q.cls === 'bag') await explain(S, chip.textContent); else await wait(500); if (!S.alive()) return; await wait(200); t.classList.remove('bad'); chip.classList.remove('bad'); mood(S.npc, 'idle'); b.classList.remove('busy'); return; }
      sfx.gift(); t.classList.add('done'); const gapEl = t.querySelector('.gap');
      if (gapEl) { gapEl.textContent = chip.textContent; gapEl.classList.add('done'); chip.remove(); } else { chip.classList.add('used'); t.append(chip); chip.onpointerdown = null; }
      mood(S.npc, 'talk'); await speak(NARRATOR, g.say); if (!S.alive()) return; mood(S.npc, 'idle');
      if (!--left) { await wait(500); if (S.alive()) done([...missed]); } else b.classList.remove('busy');
    }
  });
}
const LOCO = `<svg class="loco" viewBox="0 0 150 120"><path d="M58 22h70v66H58z" fill="#e9bb52"/><path d="M50 12h86v14H50z" rx="6" fill="#dd7f6b"/><rect x="74" y="34" width="38" height="28" rx="6" fill="#fffaf0"/><rect x="14" y="46" width="54" height="42" rx="16" fill="#6f9fc8"/><path d="M24 24h20l-4 24H28z" fill="#5b4636"/><rect x="20" y="16" width="28" height="11" rx="5" fill="#dd7f6b"/><path d="M8 88h132v12H18L4 104z" fill="#8a7461"/><circle cx="34" cy="102" r="14" fill="#5b4636"/><circle cx="34" cy="102" r="6" fill="#e6d5b8"/><circle cx="70" cy="102" r="14" fill="#5b4636"/><circle cx="70" cy="102" r="6" fill="#e6d5b8"/><circle cx="112" cy="102" r="14" fill="#5b4636"/><circle cx="112" cy="102" r="6" fill="#e6d5b8"/></svg>`;

// ---------- Soạn câu hỏi. lv: mức; key: mục để nhớ câu sai ----------
const headOf = (g) => [LESSONS[g][2], LESSONS[g][3]];
const picOpt = (s, ok) => ({ html: picHtml(s.pic), ok, name: s.en });
const wordOpt = (w, ok) => ({ html: `<b>${w}</b>`, ok, w });
const MAKE = {
  // Nghe: chọn hình; đúng hay sai; chọn từ nghe được
  listen(en, lv, kind = pickOne(lv === 1 ? ['pic', 'tf'] : lv === 2 ? ['pic', 'tf', 'word'] : ['pic3', 'word', 'tf'])) {
    const s = byEn(en), base = { hear: s.en, auto: 1, full: [s.en, s.vi] }, low = s.key.toLowerCase();
    const near = LNEAR.filter((p) => p.includes(low)).map((p) => p.find((x) => x !== low));
    if (kind === 'word' && near.length) return { ...base, head: ['Listen and choose!', 'Nghe câu, chọn từ con nghe được'], line: gap(s, s.key), fill: s.key, opts: shuffle([wordOpt(s.key, 1), wordOpt(pickOne(near))]), cls: 'words' };
    if (kind === 'tf') {
      const yes = Math.random() < 0.5, p = yes ? s : others(s, 1)[0];
      return { ...base, head: ['Yes or no?', 'Câu nghe được có đúng với hình không?'], pic: p.pic, cls: 'tf', opts: [{ html: SVG.yes, ok: yes, name: 'yes' }, { html: SVG.no, ok: !yes, name: 'no' }] };
    }
    return { ...base, head: headOf('listen'), cls: 'pics', opts: shuffle([picOpt(s, 1), ...others(s, kind === 'pic3' ? 2 : 1).map((x) => picOpt(x))]) };
  },
  // Chữ cái: điền chữ thiếu hoặc xếp cả từ. Luôn có hình, vì các chữ có thể xếp thành từ khác
  letters(w, lv, kind = lv === 1 ? 'miss' : lv === 3 ? 'mix' : pickOne(['miss', 'mix'])) {
    const base = { pic: w, hear: lv < 3 ? w : null, auto: lv === 1, full: [w, LW[w]] };
    if (kind === 'mix') return { ...base, build: 1, head: headOf('letters'), parts: [...w], cls: 'abc' };
    const vowel = (c) => 'aeiou'.includes(c), at = Math.random() < 0.6 ? 0 : pickOne([...w].map((c, i) => i).filter((i) => vowel(w[i]))), c = w[at];
    const opts = shuffle([...(vowel(c) ? 'aeiou' : 'bcdfghlmpr')].filter((x) => x !== c)).slice(0, 2);
    return { ...base, head: ['Find the missing letter!', 'Tìm chữ cái còn thiếu'], line: `<span class="spell">${w.slice(0, at)}<span class="gap"></span>${w.slice(at + 1)}</span>`, fill: c, cls: 'words', opts: shuffle([c, ...opts]).map((x) => ({ html: `<b>${x}</b>`, ok: x === c, name: x })) };
  },
  choose(en, lv) {
    const s = byEn(en), pics = lv < 3 && LW[s.key], bad = pics ? otherWords(s.key, 40).filter((x) => !things(s).has(x) && !wordsOf(s.en).includes(x)).slice(0, 2) : shuffle(LODD[s.slot]).slice(0, 2);
    const first = s.en.startsWith(s.key);
    return { head: headOf('choose'), abc: 1, line: gap(s, s.key), fill: s.key, pic: lv < 3 ? s.pic : null, hear: lv === 1 ? s.en : null, cls: 'words', full: [s.en, s.vi], opts: shuffle([wordOpt(s.key, 1), ...bad.map((x) => wordOpt(first ? cap(x) : x))]) };
  },
  order(en, lv) { const s = byEn(en); return { build: 1, head: headOf('order'), parts: s.en.split(' '), cls: 'train', pic: lv < 3 ? s.pic : null, hear: lv === 1 ? s.en : null, auto: lv === 1, full: [s.en, s.vi] }; },
  // Đọc câu, chọn hình (dùng trong bài thi)
  pickPic(en) { const s = byEn(en); return { head: ['Read and choose!', 'Đọc câu rồi chọn hình đúng'], line: s.en, cls: 'pics', full: [s.en, s.vi], opts: shuffle([picOpt(s, 1), ...others(s, 2).map((x) => picOpt(x))]) }; },
};
// Câu từng sai đứng trước, còn lại ngẫu nhiên
function drawItems(g, n) {
  const old = shuffle(save.miss.filter((m) => m.startsWith(g + ':')).map((m) => m.slice(g.length + 1))).slice(0, Math.ceil(n / 2));
  return [...old, ...shuffle(LITEMS(g)).filter((x) => !old.includes(x))].slice(0, n);
}
function remember(g, item, ok) {
  const k = g + ':' + item; save.miss = save.miss.filter((x) => x !== k); if (!ok) save.miss.push(k); save.miss = save.miss.slice(-60); persist();
}
const askAny = (S, b, q, exam) => (q.build ? askBuild : askPick)(S, b, q, exam);
function dots(S, n) {
  S.s.querySelectorAll('.ldots').forEach((x) => x.remove()); const d = el('div', 'ldots', '<i></i>'.repeat(n)); S.s.append(d);
  return (i, ok) => { const x = d.children[i]; if (x) x.className = ok == null ? 'now' : ok ? 'ok' : 'miss'; };
}

// ---------- Màn chọn trò ----------
const LICON = {
  listen: () => SVG.ear, letters: () => '<div class="abcs"><u>b</u><u class="no"></u><u>g</u></div>', choose: () => '<div class="abcs"><u>A</u><u>B</u><u>C</u></div>',
  order: () => LOCO, fill: () => wImg('bag'), read: () => wImg('book'),
};
function classRoom() { const p = PLACES.school, S = scene('school', save.hero, 'school'); S.setNpc(p.npc, 340, p.voice); return S; }
function classScreen() {
  const S = classRoom(), b = board(S); b.classList.add('menu');
  const g = el('div', 'lgames');
  for (const [k, l] of Object.entries(LESSONS)) {
    const c = el('button', 'lgame', `<div class="lic">${LICON[k]()}</div><b>${l[0]}</b><span>${l[1]}</span><em>${[1, 2, 3].map((i) => starSvg((save.cls[k] || 0) >= i * ROUNDS)).join('')}</em>`);
    c.onclick = () => { sfx.tap(); lessonScreen(k); }; g.append(c);
  }
  const t = el('button', 'btn ltest', `<span>${LTEST[0]}</span><small>${LTEST[1]}${save.best ? `, cao nhất ${save.best}/10` : ''}</small>`); t.onclick = () => { sfx.tap(); testScreen(); };
  b.append(g, t);
}

// ---------- Một lượt học ----------
async function lessonScreen(g) {
  const S = classRoom(), b = board(S), lv = stageOf(g), n = LESSONS[g][4], mark = dots(S, n), said = [];
  let good = 0, total = 0;
  await speak(NARRATOR, LESSONS[g][2]); if (!S.alive()) return;
  if (g === 'fill' || g === 'read') {
    for (let i = 0; i < n; i++) {
      b.classList.remove('busy'); mark(i);
      const set = pickSet(g, g === 'fill' ? 6 : 4), bad = await askMatch(S, b, g === 'fill' ? {
        cls: 'bag', head: headOf(g), chips: set.map((s) => ({ id: s.key, html: `<b>${s.key}</b>`, say: lv === 1 ? s.key : null })),
        targets: set.map((s) => ({ id: s.key, key: s.en, say: s.en, html: `${lv === 1 ? picHtml(s.pic) : ''}<div>${gap(s, s.key)} <small>(${LW[s.key]})</small></div>` })),
      } : {
        cls: 'pics', head: headOf(g), chips: set.map((s) => ({ id: s.en, html: `<b>${s.en}</b>`, say: lv === 1 ? s.en : null })), targets: set.map((s) => ({ id: s.en, key: s.en, say: s.en, html: picHtml(s.pic) })),
      });
      if (!S.alive()) return;
      set.forEach((s) => remember(g, s.en, !bad.includes(s.en))); mark(i, !bad.length); good += set.length - bad.length; total += set.length; said.push(...set);
    }
  } else {
    for (const [i, item] of drawItems(g, n).entries()) {
      b.classList.remove('busy'); mark(i);
      const ok = await askAny(S, b, MAKE[g](item, lv)); if (!S.alive()) return;
      remember(g, item, ok); mark(i, ok); good += ok; total++; if (byEn(item)) said.push(byEn(item));
    }
  }
  // Cuối lượt: bé đọc to một câu vừa học
  if (said.length && save.say !== 'off') {
    const s = pickOne(said); S.s.querySelectorAll('.board, .ldots').forEach((x) => x.remove());
    S.hero.style.visibility = ''; S.npc.style.left = '960px'; S.npc.style.top = '556px';
    await S.bubble('hero', s.en, s.vi); if (!S.alive()) return;
    await repeatAfterMe(S, s.en); if (!S.alive()) return; S.cards.replaceChildren();
  }
  const pay = 2 + Math.min(6, Math.ceil(good / total * 6)); save.cls[g] = (save.cls[g] || 0) + 1; save.stars++; save.coins += pay; persist();
  const up = stageOf(g) > lv, praise = PRAISE[save.stars % PRAISE.length];
  S.result(praise, `<div class="gain">${SVG.coin}+${pay}</div><p class="lnote">Đúng ngay lần đầu: ${good}/${total}${up ? `<br>Lần sau lên mức ${stageOf(g)}: ${stageOf(g) === 2 ? 'ít gợi ý hơn' : 'gần giống đề thi thật'}` : ''}</p>`, [
    ['Play again', false, () => lessonScreen(g)], ['Lessons', true, classScreen], ['Back to town', true, () => townScreen(false)]]);
  wait(550).then(() => { if (S.alive()) speak(NARRATOR, praise); });
}
// Bộ câu cho trò điền / nối: từ khoá khác nhau, hình không lẫn nhau
function pickSet(g, n) {
  const frame = (s) => s.en.split(' ').slice(0, 2).join(' '); // mỗi mẫu câu nhiều nhất hai lần
  const ok = (s) => (g === 'fill' ? LW[s.key] : true), old = shuffle(save.miss.filter((m) => m.startsWith(g + ':')).map((m) => byEn(m.slice(g.length + 1)))).slice(0, 2);
  for (;;) { const out = []; for (const s of [...old, ...shuffle(LS)]) if (out.length < n && ok(s) && out.every((x) => apart(x, s)) && out.filter((x) => x.slot + frame(x) === s.slot + frame(s)).length < 2) out.push(s); if (out.length === n) return out; old.pop(); }
}

// ---------- Thi thử: 10 câu, mỗi câu một lần trả lời, không gợi ý ----------
async function testScreen() {
  const S = classRoom(), b = board(S), mark = dots(S, 10), wrong = []; let score = 0;
  const s = shuffle(LS).map((x) => x.en), w = shuffle(Object.keys(LW)), hear = s.slice(2).find((x) => LNEAR.some((p) => p.includes(byEn(x).key.toLowerCase())));
  const plan = [['listen', s[0], 'pic3'], ['listen', s[1], 'tf'], ['listen', hear, 'word'], ['letters', w[0], 'miss'], ['letters', w[1], 'mix'],
    ...s.slice(2).filter((x) => x !== hear).slice(0, 5).map((x, i) => [['choose', 'choose', 'order', 'order', 'pickPic'][i], x])];
  await speak(NARRATOR, LTEST[2]); if (!S.alive()) return;
  for (const [i, [g, item, kind]] of plan.entries()) {
    b.classList.remove('busy'); mark(i);
    const ok = await askAny(S, b, MAKE[g](item, 3, kind), true); if (!S.alive()) return;
    remember(g === 'pickPic' ? 'read' : g, item, ok); mark(i, ok); if (ok) score++; else wrong.push(item);
  }
  save.best = Math.max(save.best, score); save.stars++; save.coins += score; persist();
  const praise = PRAISE[save.stars % PRAISE.length];
  S.result(`${score}/10`, `<div class="gain">${SVG.coin}+${score}</div>${wrong.length ? `<p class="lnote">Ôn lại: ${wrong.join(' / ')}</p>` : ''}`, [['Lessons', false, classScreen], ['Test again', true, testScreen], ['Back to town', true, () => townScreen(false)]]);
  wait(550).then(() => { if (S.alive()) speak(NARRATOR, praise); });
}
