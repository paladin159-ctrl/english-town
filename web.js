'use strict';
/* Lớp vỏ cho bản web: làm thay phần app Android (window.Android) để game dùng chung một bộ mã.
   Nạp TRƯỚC story.js / game.js. `save`, `audioCtx` là của game.js, chỉ dùng khi game đã chạy. */
(() => {
  const VERSION = '1.0.13';
  const tell = (fn, o) => window[fn] && window[fn](o);
  const touch = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/.test(navigator.userAgent);
  const turner = window.screen.orientation; // giữ lại ngay: game.js có hàm screen() che mất window.screen
  const standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // ---------- Tiếng ----------
  // Safari chỉ cho phát tiếng ở thẻ <audio> đã được chạm mở, nên mọi câu dùng chung một thẻ.
  const player = document.createElement('audio');
  player.preload = 'auto';
  let cur = null;
  player.addEventListener('ended', () => { if (cur && player.ended && cur.onended) cur.onended(); });
  player.addEventListener('error', () => { if (cur && player.error && cur.onerror) cur.onerror(); });
  window.Audio = class {
    constructor(src) { cur = this; player.src = src; }
    play() { return cur === this ? player.play() : Promise.reject(new Error('stale')); }
    pause() { if (cur === this) player.pause(); }
    get duration() { return cur === this ? player.duration : 0; }
    get currentTime() { return cur === this ? player.currentTime : 0; }
  };
  const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* Safari cũ */ } };
  session('playback'); // iPhone đang gạt im lặng vẫn nghe được
  const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==';
  let unlocked = false;
  const unlock = () => {
    try { audioCtx().resume(); } catch { /* game chưa nạp xong */ }
    if (unlocked || !player.paused) return;
    cur = null; player.src = SILENCE;
    player.play().then(() => { unlocked = true; }, () => {});
  };
  for (const e of ['touchend', 'click']) document.addEventListener(e, unlock, true);

  // ---------- Micro ----------
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const media = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
  let turn = 0, stop = () => {}, recOff = 0; // recOff: tới lúc này thì không dùng bộ nhận giọng, chỉ đo tiếng
  const easy = () => save.say === 'easy';
  const say = (id, r) => { if (id === turn) tell('onNativeSpeech', r); };
  const end = (id, r) => { if (id !== turn) return; quit(); tell('onNativeSpeech', r); };
  function quit() { turn++; const s = stop; stop = () => {}; s(); session('playback'); }

  async function granted() { try { return (await navigator.permissions.query({ name: 'microphone' })).state === 'granted'; } catch { return false; } }

  async function recognise(id) {
    say(id, { state: 'asking' }); // có thể đang hiện bảng xin quyền
    const quick = await granted(); if (id !== turn) return;
    const rec = new Rec(); let last = null, heard = false, began = false, hold = 0;
    const slow = setTimeout(() => { if (!began) fall(); }, quick ? 5000 : 25000); // Safari ở màn hình chính có khi im luôn
    // Bộ nhận giọng không chạy: mức Dễ chuyển sang đo tiếng, mức Kỹ thì báo cho game
    const fall = (state = 'unavailable', ms = Infinity) => {
      if (id !== turn) return;
      if (!easy() || !media) return end(id, { state });
      recOff = Date.now() + ms;
      off(); if (heard) return end(id, { state: 'silent', heard: true });
      if (began) say(id, { state: 'again', heard: false });
      measure(id);
    };
    const off = () => { clearTimeout(slow); clearTimeout(hold); rec.onstart = rec.onresult = rec.onerror = rec.onend = rec.onspeechstart = null; try { rec.abort(); } catch { /* đã dừng */ } };
    stop = off;
    rec.lang = 'en-US'; rec.interimResults = true; rec.maxAlternatives = 5; rec.continuous = false;
    rec.onstart = () => { began = true; clearTimeout(slow); say(id, { state: 'ready' }); };
    rec.onspeechstart = () => { heard = true; };
    rec.onresult = (e) => {
      const rs = [...e.results], final = rs.every((r) => r.isFinal);
      const texts = (rs.length === 1 ? [...rs[0]].map((a) => a.transcript) : [rs.map((r) => r[0].transcript).join(' ')]).map((t) => t.trim()).filter(Boolean);
      if (!texts.length) return;
      last = texts; heard = true; clearTimeout(hold);
      if (final) return end(id, { state: 'result', texts, heard });
      hold = setTimeout(() => end(id, { state: 'result', texts: last, heard }), 2500); // Safari có khi không chốt câu
      say(id, { state: 'partial', texts });
    };
    rec.onerror = (e) => {
      if (id !== turn) return;
      if (last) return end(id, { state: 'result', texts: last, heard });
      if (e.error === 'not-allowed') return end(id, { state: 'denied' });
      if (e.error === 'network') return fall('offline', 180000);
      if (['service-not-allowed', 'language-not-supported', 'audio-capture'].includes(e.error)) return fall();
      end(id, { state: 'silent', heard });
    };
    rec.onend = () => { end(id, last ? { state: 'result', texts: last, heard } : { state: 'silent', heard }); };
    try { rec.start(); } catch { fall(); }
  }

  // Không nhận ra chữ, chỉ biết bé có nói thành tiếng hay không. Âm thanh không rời khỏi máy.
  async function measure(id) {
    let stream = null, timer = 0, src = null;
    stop = () => { clearInterval(timer); if (src) src.disconnect(); if (stream) stream.getTracks().forEach((t) => t.stop()); };
    say(id, { state: 'asking' });
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { return end(id, { state: e.name === 'NotAllowedError' ? 'denied' : 'unavailable' }); }
    if (id !== turn) return stream.getTracks().forEach((t) => t.stop());
    const c = audioCtx(), an = c.createAnalyser(), buf = new Float32Array(1024), STEP = 50;
    an.fftSize = 1024; src = c.createMediaStreamSource(stream); src.connect(an);
    let base = 0.004, voice = 0, quiet = 0, t = 0;
    say(id, { state: 'ready' });
    timer = setInterval(() => {
      t += STEP;
      an.getFloatTimeDomainData(buf);
      const loud = Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length);
      if (t <= 300) { if (t > 100) base = Math.min(0.03, Math.max(base, loud)); return; } // đo nền ồn trước (quạt, máy lạnh)
      base += (loud - base) * (loud < base ? 0.3 : 0.01); // tiếng ồn đều đều được coi là nền
      if (loud > Math.max(0.012, base * 2.5)) { voice += STEP; quiet = 0; } else quiet += STEP;
      const spoke = voice >= 350;
      if ((spoke && quiet >= 900) || t >= 9000) end(id, { state: 'silent', heard: spoke });
    }, STEP);
  }

  // ---------- Lưu / mở file ----------
  async function saveFile(json) {
    const name = `english-town-${new Date().toLocaleDateString('sv')}.json`;
    const file = new File([json], name, { type: 'application/json' });
    try {
      if (touch && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return tell('onNativeFile', { state: 'saved' }); }
    } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'), url = URL.createObjectURL(file);
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    tell('onNativeFile', { state: 'saved' });
  }
  function openFile() {
    const i = document.createElement('input'); i.type = 'file'; i.style.display = 'none';
    i.onchange = async () => {
      const f = i.files[0]; i.remove(); if (!f) return;
      try { if (f.size > 1e6) throw 0; tell('onNativeFile', { state: 'opened', data: await f.text() }); } catch { tell('onNativeFile', { state: 'error' }); }
    };
    document.body.append(i); i.click();
  }

  // ---------- Chơi khi mất mạng, cập nhật ----------
  let reg = null, applying = false, offline = false, prompt = null;
  const update = (state, message) => tell('onNativeUpdate', { state, message, name: 'cho web' });
  const apply = () => { if (!reg || !reg.waiting) return; applying = true; reg.waiting.postMessage('skip'); };
  const settled = (w) => new Promise((ok) => { const f = () => { if (!['installing', 'installed'].includes(w.state) || w.state === 'installed') ok(w.state); }; w.addEventListener('statechange', f); f(); });
  if ('serviceWorker' in navigator) {
    const sw = navigator.serviceWorker;
    sw.addEventListener('controllerchange', () => { if (applying) location.reload(); });
    sw.addEventListener('message', (e) => { if (e.data && e.data.offline) offline = true; });
    const fill = () => sw.ready.then((r) => r.active.postMessage('fill'));
    addEventListener('load', async () => {
      try { reg = await sw.register('sw.js', { updateViaCache: 'none' }); } catch { return; }
      if (reg.waiting && sw.controller) return apply(); // vừa mở game: dùng bản mới luôn
      const watch = async (w) => { if (w && sw.controller && await settled(w) === 'installed') update('available'); };
      watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
      fill();
      let at = Date.now();
      document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - at > 3600e3) { at = Date.now(); reg.update().catch(() => {}); } });
    });
    addEventListener('online', fill);
  }
  if (standalone && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; });

  window.Android = {
    version: () => `${VERSION} web`,
    canListen: () => !!(Rec || media),
    listen() {
      quit(); const id = turn; session('auto');
      const byWord = Rec && Date.now() >= recOff;
      if (easy() && media && (!byWord || !navigator.onLine)) return measure(id);
      if (byWord) recognise(id); else setTimeout(() => end(id, { state: 'unavailable' }), 0);
    },
    stopListen: quit,
    saveFile, openFile,
    async checkUpdate() {
      if (!reg) return update('error', 'Trình duyệt này tự lấy bản mới mỗi lần mở game.');
      update('checking');
      try { await reg.update(); } catch { return update('error'); }
      if (reg.installing && await settled(reg.installing) !== 'installed') return update('error');
      update(reg.waiting ? 'available' : 'latest');
    },
    installUpdate: apply,
    // Dòng hướng dẫn trong Góc phụ huynh
    installHint: () => (standalone ? '' : ios ? 'iPhone, iPad: bấm nút Chia sẻ rồi chọn Thêm vào MH chính để mở như một app. ' : '')
      + (offline ? 'Đã tải đủ để chơi khi mất mạng.' : ''),
    canInstall: () => !!prompt,
    async install() { const p = prompt; prompt = null; if (p) p.prompt(); },
  };

  // ---------- Toàn màn hình ----------
  // Trình duyệt chỉ cho mở toàn màn hình khi có người chạm, nên làm ở lần chạm đầu tiên và xoay ngang luôn (nếu máy cho).
  // iPhone không hỗ trợ: phải mở từ biểu tượng ngoài màn hình chính. Máy tính bấm Esc thì thôi, không mở lại.
  const root = document.documentElement, full = root.requestFullscreen || root.webkitRequestFullscreen;
  const isFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  let went = false;
  document.addEventListener('click', (e) => {
    if (!full || standalone || isFull() || (went && !touch) || e.target.closest('.settings')) return; // bảng phụ huynh còn mở file, chia sẻ
    setTimeout(async () => { // để nút của game chạy trước, không tranh mất lượt chạm
      try { await full.call(root, { navigationUI: 'hide' }); went = true; await turner.lock('landscape'); } catch { /* máy không cho: chơi tiếp như thường */ }
    }, 0);
  }, true);
  // ---------- Điện thoại cầm dọc ----------
  const css = document.createElement('style');
  css.textContent = `#turn { display: none; position: fixed; inset: 0; z-index: 99; background: #dfe4b8; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding: 24px; text-align: center; font-size: 24px; }
    #turn svg { width: 110px; height: 110px; } #turn button { background: #fffaf0; border-radius: 28px; padding: 14px 26px; font-size: 18px; box-shadow: 0 4px 0 #e6d5b8; }
    @media (orientation: portrait) and (max-width: 600px) { #turn:not(.no) { display: flex; } }`;
  document.head.append(css);
  const t = document.createElement('div'); t.id = 'turn';
  t.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#5b4636" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.500" y="11" width="19" height="10" rx="2.200"/><path d="M6 7.500a7 7 0 0110-2.500M16.500 2v3.500H13"/></svg><div>' + (full && touch ? 'Chạm vào đây hoặc xoay ngang máy để chơi nhé!' : 'Xoay ngang máy để chơi nhé!') + '</div><button>Cứ chơi thế này</button>';
  t.querySelector('button').onclick = () => t.classList.add('no');
  document.body.append(t);
  // Vừa xoay hoặc vừa vào toàn màn hình thì kích thước báo trễ: canh lại khung vài lần
  for (const [who, name] of [[window, 'orientationchange'], [document, 'fullscreenchange'], [turner, 'change']]) if (who) who.addEventListener(name, () => { for (const ms of [100, 400, 1000]) setTimeout(() => dispatchEvent(new Event('resize')), ms); });
})();
