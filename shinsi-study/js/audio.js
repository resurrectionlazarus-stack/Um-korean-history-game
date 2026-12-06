/* 단비의 역사 훈련장 — 배경 음악 · 결과 알림음 (SHINSI_STUDY_AUDIO_11)
 * 처음에는 켜져 있다(브라우저 정책상 첫 터치부터 난다). 🔇/🔊 버튼으로 끄면 이 기기에 기억한다(shinsi_study_sound_v1).
 * 화면마다 곡: 홈 · 단원 · 낱말 카드 · 설정 = study_home / 문제 = 단원 시대별 5곡 / 수장고 = study_vault / 퍼즐 = study_puzzle
 * 결과 화면 = 음악을 낮추고 알림음 한 번(8개 이상 + 유물 · 5~7개 · 4개 이하). 곡 바꿈 = 1초 크로스페이드 · 음량 35%.
 * 효과음 S01 ~ S05(오너 생성 · 일레븐랩스): 정답 = 도장 · 오답 = 붓 · 누르기 = 톡 · 성물 끼우기 = 찰칵 · 새 유물 = 비단 + 풍경.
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
  var SFX = { stamp: 0.55, brush: 0.5, tap: 0.4, equip: 0.85, relic_new: 0.6 };   // 결과 알림음(J01 ~ 03) 언저리 크기 · 톡은 가장 작게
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
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
    cur.a.play().then(function () { ramp(cur, ducked ? DUCK : VOL, FADE); }, function () {});
    stop(old, FADE);
  }

  /* 화면이 바뀔 때 ui.route 가 부른다: 'home' · 'vault' · 'puzzle' · 'q:<단원 번호>' · 'result' */
  function scene(s) {
    if (s === 'result') { ducked = true; if (cur) ramp(cur, DUCK, 0.4); return; }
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
  function sfx(k) {
    if (!on || !(k in SFX)) return;
    log.sfx.push(k);
    if (ctx && buf[k]) {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf[k];
      g.gain.value = SFX[k];
      s.connect(g); g.connect(ctx.destination);
      s.start(0);
      return;
    }
    loadSfx();
    var a = new Audio(DIR + 'sfx_' + k + '.mp3');
    a.volume = SFX[k];
    a.play().catch(function () {});
  }

  /* 결과 알림음: 'relic' · 'good' · 'retry' — 끝나면 음악을 다시 올린다(새 유물은 비단 소리 뒤에) */
  function jingle(kind) {
    if (!on) return;
    if (kind === 'relic' && !jingle.held) { jingle.held = 1; setTimeout(function () { jingle(kind); jingle.held = 0; }, 650); return; }
    var t = track('study_result_' + kind, false);
    log.jingle.push(kind);
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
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
  function unlock() {
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
    if (on) { mkCtx(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {}); loadSfx(); play(); }
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  /* 누르기 = 톡(정답 · 오답 · 성물 끼우기 · 소리 버튼은 따로) */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button, a, .pz-tok') : null;
    if (!t || t.disabled || t.closest('.choice, [data-testid=equip-toggle], [data-snd]')) return;
    sfx('tap');
  }, true);
  if (SS.on) {
    SS.on('question:resolved', function (e) { sfx(e.ok ? 'stamp' : 'brush'); });
    SS.on('relic:new', function () { sfx('relic_new'); });
    SS.on('relic:equip', function (e) { sfx(e.on ? 'equip' : 'tap'); });
  }
  /* 다른 앱 · 탭으로 가면 멈춘다 */
  document.addEventListener('visibilitychange', function () {
    if (!cur) return;
    if (document.hidden) cur.a.pause(); else if (on) cur.a.play().catch(function () {});
  });

  SS.audio = {
    scene: scene, jingle: jingle, sfx: sfx, set: set, halt: halt, button: button,
    on: function () { return on; },
    _state: function () { return { on: on, want: want, cur: cur && cur.name, playing: !!(cur && !cur.a.paused), ducked: ducked, webaudio: !!(cur && cur.g), sfxReady: Object.keys(buf), log: log }; }
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
