/* 단비의 역사 훈련장 — 배경 음악 · 결과 알림음 (SHINSI_STUDY_AUDIO_11)
 * 처음에는 켜져 있다(브라우저 정책상 첫 터치부터 난다). 🔇/🔊 버튼으로 끄면 이 기기에 기억한다(shinsi_study_sound_v1).
 * 화면마다 곡: 홈 · 단원 · 낱말 카드 · 설정 = study_home / 문제 = 단원 시대별 5곡 / 수장고 = study_vault / 퍼즐 = study_puzzle
 * 결과 화면 = 음악을 낮추고 알림음 한 번(8개 이상 + 유물 · 5~7개 · 4개 이하). 곡 바꿈 = 1초 크로스페이드 · 음량 35%.
 * 효과음(오너 생성 · 일레븐랩스): 정답 = 도장(연속 정답마다 반음 위) · 오답 = 붓 · 누를 때 틱 / 뗄 때 쿵 + 찰칵 · 성물 끼우기 = 찰칵 · 새 유물 = 비단 + 풍경.
 *   Web Audio 버퍼로 미리 풀어 둔다(누르는 순간 나게). 소리를 켰을 때만.
 * 음량은 Web Audio 의 GainNode 로 조절한다(아이폰은 audio.volume 을 무시한다). Web Audio 가 없으면 audio.volume 으로. */
(function (SS) {
  'use strict';
  var KEY = 'shinsi_study_sound_v1';
  var DIR = 'audio/';
  var VOL = 0.35, FADE = 1.0, DUCK = 0.12;
  var ERA = ['study_q_ancient', 'study_q_ancient', 'study_q_three', 'study_q_three', 'study_q_goryeo', 'study_q_goryeo',
    'study_q_joseon', 'study_q_joseon', 'study_q_modern', 'study_q_modern', 'study_q_modern'];
  var on = false, want = null, ctx = null, cur = null, ducked = false;
  var SFX = { snap: 0.62, brush: 0.5, equip: 0.85, relic_new: 0.6, press_in: 0.5, press_out: 0.62 };   // 결과 알림음(J01 ~ 03) 언저리 크기 · 톡은 가장 작게
  var buf = {}, loading = false;
  var log = { bgm: [], jingle: [], sfx: [] };
  try { var sv = window.localStorage.getItem(KEY); on = sv == null ? true : sv === '1'; } catch (e) { on = true; }   // 처음엔 켜짐(첫 터치부터 소리) · 한 번 끄면 기억

  function now() { return ctx ? ctx.currentTime : 0; }
  function mkCtx() {
    if (ctx || !(window.AudioContext || window.webkitAudioContext)) return ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    return ctx;
  }
  /* 한 곡 = audio 요소 + (있으면) GainNode */
  function track(name, loop) {
    var a = new Audio(DIR + name + '.mp3');
    a.loop = !!loop;
    a.preload = 'auto';
    var t = { name: name, a: a, g: null };
    if (mkCtx()) {
      try {
        var src = ctx.createMediaElementSource(a);
        t.g = ctx.createGain();
        t.g.gain.value = 0;
        src.connect(t.g);
        t.g.connect(ctx.destination);
      } catch (e) { t.g = null; }
    }
    if (!t.g) a.volume = 0;
    return t;
  }
  function ramp(t, v, sec) {
    if (t.g) {
      var p = t.g.gain, n = now();
      p.cancelScheduledValues(n);
      p.setValueAtTime(p.value, n);
      p.linearRampToValueAtTime(v, n + sec);
    } else {
      var from = t.a.volume, t0 = Date.now();
      clearInterval(t.iv);
      t.iv = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / (sec * 1000));
        t.a.volume = Math.max(0, Math.min(1, from + (v - from) * k));
        if (k >= 1) clearInterval(t.iv);
      }, 50);
    }
  }
  /* 아이폰은 'suspended' 말고 'interrupted'(전화 · 앱 전환 · 잠금)로도 멈춘다 → running 이 아니면 깨운다 */
  function wake() { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(function () {}); }
  /* 결과 알림음 끊기(s29) */
  var jT = 0, jA = null;
  function hush() {
    if (jT) { clearTimeout(jT); jT = 0; jingle.held = 0; }
    if (jA) { var t = jA; jA = null; stop(t, 0.15); }
  }
  function stop(t, sec) {
    if (!t) return;
    ramp(t, 0, sec);
    setTimeout(function () { try { t.a.pause(); t.a.removeAttribute('src'); t.a.load(); } catch (e) {} }, sec * 1000 + 80);
  }
  function play() {
    if (!on || !want) return;
    if (cur && cur.name === want) { if (cur.a.paused) cur.a.play().catch(function () {}); ramp(cur, ducked ? DUCK : VOL, FADE); return; }
    var old = cur;
    cur = track(want, true);
    log.bgm.push(want);
    wake();
    cur.a.play().then(function () { ramp(cur, ducked ? DUCK : VOL, FADE); }, function () {});
    stop(old, FADE);
  }

  /* 화면이 바뀔 때 ui.route 가 부른다: 'home' · 'vault' · 'puzzle' · 'q:<단원 번호>' · 'result' */
  function scene(s) {
    if (s === 'result') { ducked = true; if (cur) ramp(cur, DUCK, 0.4); return; }
    hush();   // 결과 화면을 떠나면 알림음(지연 중 · 울리는 중)을 끊는다
    ducked = false;
    var n = /^q:(\d+)$/.exec(s || '');
    want = n ? ERA[Math.max(0, Math.min(ERA.length - 1, +n[1] - 1))] : s === 'vault' ? 'study_vault' : s === 'puzzle' ? 'study_puzzle' : 'study_home';
    play();
  }
  /* 효과음: 처음 켤 때 5개를 받아 풀어 둔다 */
  function loadSfx() {
    if (loading || !mkCtx() || !window.fetch) return;
    loading = true;
    Object.keys(SFX).forEach(function (k) {
      fetch(DIR + 'sfx_' + k + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
        return new Promise(function (ok, no) { ctx.decodeAudioData(ab, ok, no); });
      }).then(function (b) { buf[k] = b; }, function () {});
    });
  }
  /* o.semi = 반음(연속 정답 도장) */
  function sfx(k, o) {
    if (!on || !(k in SFX)) return;
    var rate = o && o.semi ? Math.pow(2, o.semi / 12) : 1;
    log.sfx.push(rate === 1 ? k : k + '@' + o.semi);
    if (ctx && buf[k]) {
      wake();
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf[k];
      s.playbackRate.value = rate;
      g.gain.value = SFX[k];
      s.connect(g); g.connect(ctx.destination);
      s.start(0);
      return;
    }
    loadSfx();
    var a = new Audio(DIR + 'sfx_' + k + '.mp3');
    a.volume = SFX[k];
    if (rate !== 1) { a.preservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = rate; }
    a.play().catch(function () {});
  }

  /* 결과 알림음: 'relic' · 'good' · 'retry' — 끝나면 음악을 다시 올린다(새 유물은 비단 소리 뒤에) */
  function jingle(kind) {
    if (!on) return;
    if (kind === 'relic' && !jingle.held) { jingle.held = 1; jT = setTimeout(function () { jT = 0; jingle(kind); jingle.held = 0; }, 650); return; }
    var t = track('study_result_' + kind, false);
    log.jingle.push(kind);
    wake();
    jA = t;
    t.a.addEventListener('ended', function () {
      if (cur && ducked) { ducked = false; ramp(cur, VOL, 1.2); }
      try { t.a.removeAttribute('src'); t.a.load(); } catch (e) {}
    });
    t.a.play().then(function () { ramp(t, Math.min(1, VOL * 1.6), 0.05); }, function () {});
  }
  function set(v) {
    on = !!v;
    try { window.localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    if (on) { mkCtx(); loadSfx(); play(); } else { stop(cur, 0.4); cur = null; }
    SS.emit && SS.emit('sound:change', { on: on });
    document.querySelectorAll('[data-snd]').forEach(paint);
    return on;
  }
  /* 본편 오버레이를 닫을 때: 켜짐 설정은 그대로 두고 소리만 멈춘다 */
  function halt() {
    hush();
    want = null;
    stop(cur, 0.25); cur = null;
    if (ctx && ctx.state === 'running') setTimeout(function () { if (!cur) ctx.suspend().catch(function () {}); }, 320);
  }
  function paint(b) {
    b.textContent = on ? '🔊' : '🔇';
    b.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('on', on);
  }
  /* 맨 윗줄 오른쪽 작은 버튼 */
  function button() {
    var b = SS.h('button.snd', { type: 'button', 'data-snd': '1', 'data-testid': 'sound', onclick: function () { set(!on); } });
    paint(b);
    return b;
  }
  /* 자동 재생 막힘: 켜 둔 기기라도 첫 터치 전에는 소리가 안 난다 → 첫 터치에서 다시 */
  /* 아이폰: 손가락을 댄 순간(pointerdown)은 '사용자 동작'이 아니다 → 뗄 때 · click 에도 걸고, 실제로 깨어날 때까지 남겨 둔다 */
  var UNLOCK = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  function unlock() {
    if (!on) return;
    mkCtx(); wake();
    loadSfx(); play();
    if (!ctx || ctx.state === 'running') UNLOCK.forEach(function (n) { document.removeEventListener(n, unlock, true); });
  }
  UNLOCK.forEach(function (n) { document.addEventListener(n, unlock, true); });
  /* 2단계 누름(s23): 누를 때 0.96 으로 줄며 '틱' → 뗄 때 탄성 곡선으로 튀어 돌아오며 '쿵 + 찰칵'
     · 터치는 40ms 기다렸다 틱(스크롤하려고 댄 손가락에는 소리 없음) · 10px 넘게 움직이거나 취소되면 없던 일
     · 선택지(정답 도장 · 오답 붓) · 성물 끼우기(찰칵)는 뗄 때 소리를 그쪽에 맡긴다 */
  var PRESS = 'button, a, .pz-tok', pr = null;
  function unpress() { if (!pr) return; clearTimeout(pr.tick); pr.el.classList.remove('is-press'); pr = null; }
  document.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    var t = e.target && e.target.closest ? e.target.closest(PRESS) : null;
    unpress();
    if (!t || t.disabled) return;
    t.classList.add('is-press');
    pr = { el: t, x: e.clientX, y: e.clientY, ticked: false };
    var p0 = pr;
    if (e.pointerType === 'mouse') { p0.ticked = true; sfx('press_in'); }
    else pr.tick = setTimeout(function () { p0.ticked = true; sfx('press_in'); }, 40);
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (pr && Math.abs(e.clientX - pr.x) + Math.abs(e.clientY - pr.y) > 10) unpress();
  }, true);
  document.addEventListener('pointerup', function () {
    if (!pr) return;
    var t = pr.el, ticked = pr.ticked;
    unpress();
    if (!t.closest('.choice, [data-testid=equip-toggle], [data-snd]')) sfx('press_out');
  }, true);
  document.addEventListener('pointercancel', unpress, true);
  if (SS.on) {
    SS.on('relic:new', function (e) { if (!e || !e.quiet) sfx('relic_new'); });
    SS.on('relic:equip', function (e) { if (e.on) sfx('equip'); });
  }
  /* 다른 앱 · 탭으로 가면 멈춘다 */
  document.addEventListener('visibilitychange', function () {
    if (!cur) return;
    if (document.hidden) cur.a.pause(); else if (on) { wake(); cur.a.play().catch(function () {}); }
  });

  SS.audio = {
    scene: scene, jingle: jingle, sfx: sfx, set: set, halt: halt, button: button,
    on: function () { return on; },
    _state: function () { return { on: on, want: want, cur: cur && cur.name, playing: !!(cur && !cur.a.paused), ducked: ducked, webaudio: !!(cur && cur.g), sfxReady: Object.keys(buf), log: log }; }
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
