'use strict';
/* Bé nói lại câu vừa chọn: nghe bằng bộ nhận giọng của máy, so từng từ, đọc mẫu chậm từ chưa đúng, lặp lại tới khi đúng. */

// ---------- So từng từ ----------
// Từ đọc giống hệt nhau (máy có thể viết khác đi)
const SAME = [['two', 'to', 'too'], ['four', 'for'], ['eight', 'ate'], ['one', 'won'], ['bye', 'by', 'buy'], ['red', 'read'], ['blue', 'blew'], ['hi', 'high'],
  ['no', 'know'], ['i', 'eye'], ['see', 'sea'], ['meat', 'meet'], ['here', 'hear'], ['right', 'write'], ['dear', 'deer'], ['its', "it's"], ['your', "you're"], ['son', 'sun'], ['mom', 'mum'], ['three', 'tree', 'free'], ['color', 'colour'], ['ok', 'okay']];
const SAME_AS = Object.fromEntries(SAME.flatMap((g) => g.map((w) => [w, g[0]])));
const SHORT = { "i'm": 'i am', "it's": 'it is', its: 'it is', "that's": 'that is', "what's": 'what is', "you're": 'you are', "can't": 'can not', cannot: 'can not', "don't": 'do not', "let's": 'let us', "he's": 'he is', "she's": 'she is', "isn't": 'is not', "i'd": 'i would', "i'll": 'i will', "they're": 'they are', "we're": 'we are' };
// Từ nối ngắn: máy hay nghe sót, không bắt bé đọc lại vì chúng
const LIGHT = new Set(['a', 'an', 'the', 'is', 'am', 'are', 'it', 'to', 'of', 'and', 'in', 'at', 'on', 'for', 'some', 'i', 'be']);
const fullWords = (t) => wordsOf(t).flatMap((w) => (/^\d+$/.test(w) && NUM[w] ? [NUM[w]] : (SHORT[w] || w).split(' ')));
const same = (w) => SAME_AS[w] || w;
const plainWords = (t) => fullWords(t).map(same);

// Gần giống: lệch một chữ ở từ dài từ 4 chữ, hai chữ ở từ dài từ 7 chữ (trẻ hay nuốt âm cuối). Số đếm thì phải đúng.
function near(a, b) {
  if (a === b) return true;
  const n = Math.min(a.length, b.length), max = n >= 7 ? 2 : n >= 4 ? 1 : 0;
  if (!max || NUM.includes(a) || NUM.includes(b) || Math.abs(a.length - b.length) > max) return false;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(row[j] + 1, r[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = r; }
  return row[b.length] <= max;
}
// Khớp theo thứ tự (chuỗi con chung dài nhất). Trả về các vị trí trong `want` mà bé đã nói đúng.
function matchWords(want, got) {
  const n = want.length, m = got.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = near(want[i], got[j]) ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Set();
  for (let i = 0, j = 0; i < n && j < m;) { if (near(want[i], got[j]) && L[i][j] === 1 + L[i + 1][j + 1]) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return hit;
}
// `text`: câu mẫu; `heard`: các phương án máy nghe được. Trả về mảng đúng/sai theo từng từ hiển thị.
function grade(text, heard) {
  const shown = text.split(' '), parts = shown.map(fullWords), raw = parts.flat(), want = raw.map(same);
  let best = new Set();
  for (const h of heard) { const m = matchWords(want, plainWords(h)); if (m.size > best.size) best = m; }
  let at = 0;
  return parts.map((p) => {
    const idx = p.map(() => at++), solid = idx.filter((i) => !LIGHT.has(raw[i]));
    return (solid.length ? solid : idx).every((i) => best.has(i));
  });
}
const onlyLight = (word) => fullWords(word).every((w) => LIGHT.has(w));

const passed = (text, heard) => { const g = grade(text, heard), w = text.split(' '); return g.some(Boolean) && g.every((x, i) => x || onlyLight(w[i])); };

// ---------- Nói chuyện với bộ nhận giọng trong app ----------
let hearing = null;
window.onNativeSpeech = (r) => { if (hearing) hearing(r); };
function stopListening() { if (!hearing) return; const h = hearing; h({ state: 'stopped' }); }
// Nghe một lần; `live(r)` nhận trạng thái giữa chừng. Trả về { state, texts, wav }
function listen(text, live) {
  stopListening();
  return new Promise((resolve) => {
    let guard = 0;
    const done = (r) => { clearTimeout(guard); hearing = null; resolve(r); };
    const arm = (ms) => { clearTimeout(guard); guard = setTimeout(() => { native.stopListen(); done({ state: 'silent' }); }, ms); };
    hearing = (r) => {
      if (r.state === 'stopped') { native.stopListen(); return done(r); }
      if (r.state === 'asking') return clearTimeout(guard); // đang hiện bảng xin quyền micro
      if (r.state === 'partial' && passed(text, r.texts)) { native.stopListen(); return done({ state: 'result', texts: r.texts }); } // đã đủ câu: khen ngay
      if (r.state === 'again' && r.heard && save.say === 'easy') { native.stopListen(); return done({ state: 'silent', heard: true }); }
      if (['ready', 'partial', 'thinking', 'again'].includes(r.state)) { arm(17000); return live(r); }
      done(r);
    };
    arm(17000);
    native.listen(text);
  });
}

// ---------- Màn bé nói lại ----------
let micOff = 0; // tới lúc này thì không dùng micro (không nghe được / mất mạng): bé tự bấm "I said it!"
const REPEAT_VI = ['Đến lượt con! Nói lại câu này nhé', 'Nghe cô đọc rồi nói lại nhé'];
// S: màn đang chơi, bong bóng câu của bé đang hiện sẵn. Xong khi mọi từ đã đúng.
async function repeatAfterMe(S, text) {
  const bub = S.s.querySelector('.bubble.hero'), words = [...bub.querySelectorAll('.en span')];
  const box = el('div', 'micbox'), hint = el('div', 'mhint'), row = el('div', 'mrow');
  const mic = el('button', 'mic', SVG.mic), mine = el('button', 'btn alt mine', `${SVG.ear}<span>Nghe giọng con</span>`), skip = el('button', 'mskip', 'Phụ huynh: giữ để bỏ qua');
  mic.setAttribute('aria-label', 'Speak');
  box.append(hint, row, skip); const slow = el('button', 'btn alt mslow', `${SVG.speaker}<span>Nghe chậm</span>`); row.append(mine, mic, slow); mine.style.visibility = 'hidden';
  S.cards.replaceChildren(box); S.cards.classList.remove('busy');
  const say = (en, vi) => { hint.innerHTML = `<b>${en}</b><span class="vi">${vi}</span>`; };
  const ok = words.map(() => false);
  const paint = () => words.forEach((w, i) => { w.classList.toggle('said', ok[i]); });
  let wav = null, quit = false, wake = null;
  const alive = () => !quit && S.alive();
  // Đọc cả câu thật chậm, từng từ một; từ đang đọc sáng lên. 	wice: các từ chưa đúng, đọc hai lần. Trả về false nếu bị ngắt.
  let slowRun = 0, slowAsked = false;
  async function readSlow(twice = []) {
    const id = ++slowRun, go = () => alive() && id === slowRun;
    for (const [i, w] of words.entries()) {
      w.classList.add('fix');
      for (let n = twice.includes(i) ? 2 : 1; n > 0; n--) {
        for (const x of wordsOf(w.textContent)) { await speak(COACH, x); if (!go()) { w.classList.remove('fix'); return false; } }
        await wait(n > 1 ? 450 : 600); if (!go()) { w.classList.remove('fix'); return false; }
      }
      w.classList.remove('fix');
    }
    return true;
  }
  slow.onclick = () => { if (hearing) { slowAsked = true; stopListening(); } else if (wake) readSlow(); };
  const tapMic = () => new Promise((r) => { wake = r; });
  mic.onclick = () => { if (hearing) return; if (wake) { const w = wake; wake = null; slowRun++; hush(); w(); } };
  mine.onclick = () => { if (!wav || hearing || !wake) return; slowRun++; hush(); playSrc('data:audio/wav;base64,' + wav); };
  bub.querySelector('.say').onclick = () => { if (!hearing && wake) { slowRun++; S.voice('hero', text, words); } };

  return new Promise((resolve) => {
    let t = 0;
    const finish = () => { quit = true; slowRun++; clearTimeout(t); stopListening(); hush(); if (wake) { const w = wake; wake = null; w(); } resolve(); };
    skip.onpointerdown = () => { skip.classList.add('on'); t = setTimeout(finish, 1200); };
    skip.onpointerup = skip.onpointerleave = skip.onpointercancel = () => { clearTimeout(t); skip.classList.remove('on'); };

    // Không nghe được trên máy này: bé vẫn nói theo, rồi tự bấm nút
    const honest = (vi, ms = Infinity) => {
      micOff = Date.now() + ms; mic.remove(); skip.remove(); row.replaceChildren(slow); wake = () => {}; // vẫn nghe chậm được
      say('Now you say it!', vi);
      const b = el('button', 'btn', 'I said it!'); b.onclick = () => { sfx.star(); finish(); }; row.append(b);
    };

    (async () => {
      if (Date.now() < micOff || !native || !native.listen || !native.canListen()) return honest('Con nói to câu này, rồi bấm nút');
      say(REPEAT[0], REPEAT_VI[0]);
      if (!repeatAfterMe.told) { repeatAfterMe.told = 1; await speak(NARRATOR, REPEAT[0]); if (!alive()) return; }
      let quiet = 0;
      for (;;) {
        // --- nghe ---
        mic.className = 'mic wait'; mine.style.visibility = 'hidden';
        const r = await listen(text, (x) => {
          mic.className = 'mic ' + (x.state === 'thinking' ? 'think' : 'live');
          if (x.state === 'again') say('One more time!', 'Con nói lại một lần nữa nhé');
          if (x.state === 'partial') grade(text, x.texts).forEach((g, i) => { if (g) words[i].classList.add('said'); });
        });
        mic.className = 'mic';
        if (!alive()) return;
        if (slowAsked) { slowAsked = false; paint(); await readSlow(); if (!alive()) return; continue; } // bé xin nghe chậm giữa chừng
        if (r.state === 'denied') return honest('Máy chưa cho dùng micro. Con nói to, rồi bấm nút');
        if (r.state === 'unavailable') return honest('Máy này không nghe được giọng. Con nói to, rồi bấm nút');
        // Chế độ Dễ: bé có nói thành tiếng là được, từ nghe đúng vẫn tô xanh
        if (save.say === 'easy' && (r.state === 'result' || r.heard)) {
          const g = r.texts ? grade(text, r.texts) : ok; g.forEach((x, i) => { ok[i] = x; }); paint();
          sfx.star(); mood(S.hero, 'jump');
          if (r.texts && passed(text, r.texts)) say('Perfect!', 'Con nói đúng rồi!'); else say('Good job!', 'Con nói giỏi lắm!');
          await wait(1100); if (alive()) finish();
          return;
        }
        if (r.state !== 'result') {
          paint();
          if (r.state === 'offline') { if (++quiet > 1) return honest('Không có mạng để nghe giọng. Con nói to, rồi bấm nút', 180000); }
          say('Tap and speak!', r.state === 'offline' ? 'Mạng yếu. Chạm micro để thử lại' : 'Chưa nghe thấy con. Chạm micro rồi nói to nhé');
          mic.classList.add('call'); await tapMic(); if (!alive()) return;
          continue;
        }
        // --- chấm: từ đã đúng ở lần trước vẫn giữ ---
        quiet = 0; wav = r.wav || null;
        grade(text, r.texts).forEach((g, i) => { if (g) ok[i] = true; }); paint();
        const left = words.map((_, i) => i).filter((i) => !ok[i] && !onlyLight(words[i].textContent));
        const none = ok.every((x) => !x);
        if (!left.length && !none) {
          ok.fill(true); paint(); sfx.star(); mood(S.hero, 'jump'); say('Perfect!', 'Con nói đúng rồi!');
          await wait(1100); if (alive()) finish();
          return;
        }
        // --- sửa: đọc lại cả câu chậm từng từ, từ chưa đúng đọc hai lần ---
        sfx.hmm(); say(REPEAT[1], REPEAT_VI[1]); if (wav) mine.style.visibility = '';
        await wait(500); if (!alive()) return;
        await readSlow(left.length < words.length ? left : []); if (!alive()) return;
        // Có bản thu: để bé kịp nghe lại giọng mình rồi mới chạm micro nói tiếp
        if (wav) { say('Tap and say it again!', 'Nghe lại giọng con, rồi chạm micro nói lại'); mic.classList.add('call'); await tapMic(); if (!alive()) return; }
        say(REPEAT[0], REPEAT_VI[0]);
      }
    })();
  });
}
