  // ═══════════ [R41 P5] P5-K 그랜드 피날레 마감(26 원화 이관 후속 · 모듈 범위) ═══════════
  //  ① 소리: 어퍼 · 돌진 = 밝은 칼바람(whooshBlade + sfx_sword_slash) · 해금 / 진화 = 밝은 칼 울림 · 일반 타격 = sfx_sword_cut_hit(1시대 돌도끼) ·
  //     쇠 울림(parry_counter)은 ① 주인공 막기 · 패링 성공 ② 적 방패 정면 막기 · 보스 결계에서만 · 돌 / 나무 막힘 = rock_hit 녹음
  //  ② 아이폰 가로: 가운데 베젤 캡슐 상단 바(1-1 · 구석기 ♥♥♥) · 일시정지 / 음소거 = 오른쪽 위 여백 · 부활 시험 · 광복 결과 2열 · 서희 담판 카드 한 벌 · 패드 '교체' · 난이도 칩
  //  ③ 이야기 · 원화: 수자기(내부 12) 끝 = 1871 광성보 → 척화비 → 1894 고부 · 동학(내부 8) · 대조영 8장 보행(MANIFEST sync 정식값) · 척준경 ult_cast ·
  //     김원봉 권총 아이콘 · 동래성 송상현 · 우금치 개틀링 사수 · 엔딩 2026 원화 2장(+5초) · 단비 10영웅 ×1.2
  var R41K_Q = (k) => { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };
  var R41K_SND_OFF = R41K_Q("r41ksnd") === "0";
  var R41K_STAT = { hit: { cut: 0, axe: 0, metal: 0, hurt: 0, skip: 0 }, skill: { upper: 0, dash: 0, evo: 0, unlock: 0 }, quiet: {}, hdr: 0, ico: 0, gat: { u_idle: 0, u_fire: 0, u_hit: 0 }, song: { idle: 0, rally: 0, defend: 0, line: 0, drawn: 0 }, end: { vow: 0, taeguk: 0 } };

  // ── ① 소리 표: 새 SMP 키(이미 있는 wav · 디스크 그대로) + 합성 이름 → 녹음
  var R41K_SMP = { rockHit1: "rock_hit_1", rockHit2: "rock_hit_2", rockHeavy: "rock_heavy" };
  var R41K_SMP_VOL = { rockHit1: 0.9, rockHit2: 0.9, rockHeavy: 0.95 };
  var R41K_SMP_MAXV = { rockHit1: 2, rockHit2: 2, rockHeavy: 1 };
  var R41K_SMP_JIT = { rockHit1: 0.08, rockHit2: 0.08, rockHeavy: 0.04 };
  var R41K_SND = R41K_SND_OFF ? {} : {
    dash: { to: "whooshBlade", v: 0.85, r: 1, fr: 0.92 }, // 돌진(기술 밖 갈래 · 공중 · 기병 폴백) = 밝은 칼바람(옛 whooshHeavy '훅')
    guard: { to: "parryCounter", v: 0.6, r: 1, fr: 0.9 }, // 진짜 막힘(주인공 막기 · 적 가드 칩 · 보스 결계) = 쇠 울림
    guardShield: { to: "parryCounter", v: 0.5, r: 1, fr: 1.05 }, // 적 방패 정면 막기(r39 정면 가드)
    guardRock: { to: "rockHit1", v: 0.8, r: 1 }, // 돌 · 사당 · 투석 = 둔탁한 돌
    guardWood: { to: "rockHit2", v: 0.7, r: 1, fr: 1.18 }, // 장태(대나무 · 짚)가 총알을 막는 '탁'
    guardLock: { to: "whooshBlade", v: 0.3, r: 1, fr: 0.72 }, // 잠긴 기술 = 짧은 헛바람(쇠 소리 아님)
    guardStance: "", // 적이 방패를 드는 순간 = 무음(맞을 때 울린다)
    grabThud: { to: "thudHit1", v: 0.55, r: 1, fr: 1.12 } // 잡기 = 몸 부딪는 소리
  };
  // 기술 안에서 울리던 둔탁한 합성 이름(폭발 '뚱' · 숨결 '뚭')은 끈다 — 대신 r41kSkillSnd
  var R41K_QUIET = { on: 0, mute: { explosion: 1, breath: 1, crit: 1, megaCrash: 1 } };
  var r41kQ = (fn) => { R41K_QUIET.on++; try { fn(); } finally { R41K_QUIET.on--; } };
  var r41kMuted = (name) => {
    if (!R41K_QUIET.on || R41K_SND_OFF || !R41K_QUIET.mute[name]) return false;
    R41K_STAT.quiet[name] = (R41K_STAT.quiet[name] || 0) + 1;
    return true;
  };

  // ── ② 아이폰 가로 상단 캡슐: 「1-1 · 구석기 ♥♥♥」 — 번호 · 지금 구역의 끝말 · 하트
  var r41kShort = (name) => { const w = String(name || "").replace(/^\[[^\]]*\]\s*/, "").split(/\s*·\s*|\s+/).filter(Boolean); return w.length ? w[w.length - 1] : ""; };
  var r41kNo = (era, zone, stUi, code) => era === 1 && code ? String(code).replace(/^STAGE\s*/, "") : r41No(stUi) + "-" + ((zone | 0) + 1);

  // ── ③-1 수자기(내부 12) 끝: 1920 봉오동 · 독립군 언급 / 그림을 걷어 내고 1871 광성보 → 척화비 → 1894 고부 · 동학(다음 = 내부 8 우금치)
  var r41kStele = (S, x, y, h, a) => {
    S.save(); S.globalAlpha = a;
    const w = h * 0.34;
    S.fillStyle = "#020617"; S.globalAlpha = a * 0.45; S.beginPath(); S.ellipse(x, y + 6, w * 0.9, 12, 0, 0, TAU); S.fill(); S.globalAlpha = a;
    S.fillStyle = "#3f3f46"; S.fillRect(x - w * 0.75, y - 26, w * 1.5, 30); // 받침돌
    const G = S.createLinearGradient(x - w / 2, 0, x + w / 2, 0); G.addColorStop(0, "#57534e"); G.addColorStop(0.5, "#a8a29e"); G.addColorStop(1, "#44403c");
    S.fillStyle = G; S.beginPath(); S.moveTo(x - w / 2, y - 26); S.lineTo(x - w / 2, y - h + w * 0.35); S.quadraticCurveTo(x, y - h - w * 0.2, x + w / 2, y - h + w * 0.35); S.lineTo(x + w / 2, y - 26); S.closePath(); S.fill();
    S.strokeStyle = "rgba(12,10,9,.55)"; S.lineWidth = 2; S.stroke();
    // 비문 두 줄(세로): 洋夷侵犯 非戰則和 / 主和賣國 — 오른쪽 줄부터
    S.fillStyle = "#1c1917"; S.font = "900 " + Math.round(w * 0.2) + "px 'Noto Serif KR','Nanum Myeongjo',serif"; S.textAlign = "center"; S.textBaseline = "middle";
    const L = ["洋夷侵犯非戰則和", "主和賣國戒我萬年子孫"];
    for (let c = 0; c < L.length; c++) { const cx = x + w * 0.18 - c * w * 0.36, n = L[c].length, top = y - h + w * 0.55, step = Math.min(w * 0.23, (h - w * 0.9) / n); for (let i = 0; i < n; i++) S.fillText(L[c][i], cx, top + i * step); }
    S.restore();
  };
  var r41kSujagi = () => {
    const C = R40_CINE.sujagi;
    if (!C || !C.shots || C.shots.length !== 3 || C.k41) return;
    C.k41 = 1;
    const s2 = C.shots[2];
    s2.cap = "빼앗긴 수자기는 미군 함선에 실려 바다를 건너갔다. 136년 뒤인 2007년에야 장기 대여로 고국 땅을 다시 밟았다.";
    s2.sfx = [[0.3, "buddhaBell", { v: 0.55, r: 0.7 }]];
    s2.draw = (S, t, u) => {
      c40Sky(S, "#020617", "#0f172a"); S.fillStyle = "#0b1b2e"; S.fillRect(0, 380, C40_W, 160);
      c40Ship(S, 520 + t * 22, 384 - t * 3, Math.max(0.3, 0.9 - t * 0.08), "#000");
      c40Title(S, "1871 · 帥", 150, 48, "#fde68a", c40U(t, 0.6, 1.6) * (1 - c40U(t, 5.6, 6.8)));
      c40Title(S, "2007 · 장기 대여로 귀환", 214, 28, "#cbd5e1", c40U(t, 3, 4.2));
    };
    C.shots.push({ d: 6200, cap: "흥선 대원군은 서울 종로와 전국 곳곳에 척화비를 세웠다. '서양 오랑캐가 쳐들어오는데 싸우지 않으면 화친하자는 것이요, 화친을 주장하면 나라를 파는 것이다.'", sfx: [[0.5, "thudHeavy", { v: 0.7, r: 0.7 }], [2.4, "buddhaBell", { v: 0.5, r: 0.75 }]], k41: "cheokhwabi", draw: (S, t, u) => {
      c40Sky(S, "#1c1917", "#57534e"); S.fillStyle = "#292524"; S.fillRect(0, 410, C40_W, 130);
      for (let i = 0; i < 26; i++) { const x = (i * 97 + t * 14) % (C40_W + 60) - 30; c40Disc(S, x, 410 - ((i * 37) % 26), 40 + (i % 5) * 9, "#1c1917", 0.9); }
      r41kStele(S, C40_W / 2, 470, 330, c40U(t, 0.2, 1.2));
      c40Title(S, "1871 · 척화비(斥和碑)", 86, 40, "#fde68a", c40U(t, 0.8, 1.8));
      c40Title(S, "洋夷侵犯 非戰則和 主和賣國", 136, 24, "#e7e5e4", c40U(t, 1.6, 2.6));
    } });
    C.shots.push({ d: 6800, cap: "1894년 전라도 고부 — 군수 조병갑의 횡포를 견디다 못한 농민들이 전봉준을 앞세워 들고일어났다. 동학 농민 운동의 시작이다. 이제 우금치로!", sfx: [[0.4, "warCry", { v: 0.6 }], [3.6, "warHorn", { v: 0.7, r: 1.05 }]], k41: "gobu", draw: (S, t, u) => {
      c40Sky(S, "#0c0a09", "#7c2d12"); S.fillStyle = "#1c1917"; S.fillRect(0, 380, C40_W, 160);
      const r = c40U(t, 0.4, 2.2);
      // 죽창 숲(사람 그림 없이 — 막대 인형 금지) · 언덕 실루엣
      S.save(); S.globalAlpha = r; S.fillStyle = "#0a0a0a"; S.beginPath(); S.moveTo(0, C40_H); S.lineTo(0, 430); for (let x = 0; x <= C40_W; x += 60) S.lineTo(x, 418 + Math.sin(x * 0.013) * 16); S.lineTo(C40_W, C40_H); S.closePath(); S.fill();
      S.strokeStyle = "#0a0a0a"; S.lineCap = "round"; for (let i = 0; i < 46; i++) { const x = 20 + i * 20 + Math.sin(i * 7.3) * 7, y = 430 + Math.sin(x * 0.013) * 16, hh = 130 + (i % 5) * 18, lean = Math.sin(i * 2.1) * 10; S.lineWidth = 2.6; S.beginPath(); S.moveTo(x, y); S.lineTo(x + lean, y - hh); S.stroke(); S.beginPath(); S.moveTo(x + lean - 3, y - hh + 12); S.lineTo(x + lean * 1.08, y - hh - 10); S.lineTo(x + lean + 3, y - hh + 12); S.closePath(); S.fill(); }
      S.restore();
      for (let i = 0; i < 7; i++) { const x = 90 + i * 130, fl = 0.75 + 0.25 * Math.sin(t * 9 + i); c40Disc(S, x, 260 + (i % 2) * 18, 26 * fl, "#fb923c", 0.32 * r); c40Disc(S, x, 260 + (i % 2) * 18, 9 * fl, "#fde68a", 0.85 * r); }
      c40Flag(S, 480, 420, 150, 100, "#f8fafc", "輔國安民", t, "#7f1d1d", 190);
      c40Title(S, "1894 · 고부 — 동학 농민 운동", 86, 40, "#fde68a", c40U(t, 0.8, 1.8));
      c40Title(S, "제폭구민 · 보국안민", 136, 24, "#fecaca", c40U(t, 1.8, 2.8));
    } });
  };
  r41kSujagi();

  // ── ③-2 대조영 8장 보행: P5-J 임시 보정(poseDX · amp 6)을 걷고 MANIFEST r41(measure41 실측: poseDX · sync 8장 4틱 · 접지 3 · amp 11)을 그대로 쓴다
  Object.assign(ACTOR_SPEC.st04_hero.poseDX, R41J_RUN.pdx0);
  R41J_RUN.amp = null;
  r41jSyncFix = () => {};

  // ── ③-3 척준경: 게임 필살 자세 ult_cast(투구 벗은 산발 · 푸른 도깨비불) — 무기 리그는 원화의 칼자루(322, 246 · −60°)에 맞춰 겹친다
  ACTOR_SPEC.era4_hero.opt41 = (ACTOR_SPEC.era4_hero.opt41 || []).concat(["ult_cast"]);
  R26_CJG_FRAMES.ult_cast = [322, 246, -60, 0];
  (() => { const H = R41I_HEROES.find((h) => h.key === "cheok"); if (H) H.figs = [{ pose: "assets/hero/era4_hero_ult_cast.webp" }]; })();
  // 김원봉(내부 10 · 6시대) 권총 속사: 아이폰에서 초록 물총으로 보이던 🔫 글자 → 건메탈 권총 아이콘
  var R41K_ICO = { "\u{1F52B}": "assets/ui/hud_item_pistol.webp" };

  // ── ③-4 동래성(ST.7 1막) 송상현: 성 안 둘째 줄에서 대기 → 조총 일제 사격 예고 · 막기 / 창칼 일제 돌격 · 12초마다 독려 + 대사
  var R41K_SONG = { img: { idle: "assets/npc/st07_songsanghyeon_idle.webp", rally: "assets/npc/st07_songsanghyeon_rally.webp", defend: "assets/npc/st07_songsanghyeon_defend.webp" }, line: "싸워서 죽기는 쉬워도, 길을 빌려주기는 어렵다!", every: 720, rallyT: 110, lineGap: 600, k: 0.34, back: 190, z: 352 };
  var r41kSongOn = (g) => !!(g && R39_CUR_STAGE === 7 && g.zoneIdx === 0 && g.r41x && g.r41x.siege);
  var r41kSongTick = (g) => {
    if (!r41kSongOn(g)) { if (g) g.r41kSong = null; return; }
    const S = g.r41x.siege, F = R41F_SIEGE, p = g.player;
    const N = g.r41kSong || (g.r41kSong = { x: Math.max(g.cameraX + 70, p.x - R41K_SONG.back), z: R41K_SONG.z, mode: "idle", t: 0, last: S.t - R41K_SONG.every + 150, lineAt: -1e9, n: 0 }); // 첫 독려 = 들어선 지 2.5초
    if (N.t === 0) for (const k of Object.keys(R41K_SONG.img)) r41Img(R41K_SONG.img[k]);
    N.t++;
    N.x += (Math.max(g.cameraX + 70, Math.min(g.cameraX + VIEW_W * 0.42, p.x - R41K_SONG.back)) - N.x) * 0.04; // 줄 뒤(주인공보다 왼쪽 · 화면 안)
    const run = S.phase === "run";
    const ph = S.t % F.volley;
    const assault = run && S.t >= F.from && ph === F.rushLag; // 창칼 일제 돌격 = 총공세
    if (run && (assault || S.t - N.last >= R41K_SONG.every)) {
      N.last = S.t; N.mode = "rally"; N.until = g.tick + R41K_SONG.rallyT; N.n++;
      if (g.tick - N.lineAt >= R41K_SONG.lineGap) { N.lineAt = g.tick; N.say = g.tick + 150; R41K_STAT.song.line++; }
    }
    if (N.mode === "rally" && g.tick < N.until) return;
    const volleyWarn = run && S.t >= F.from && (ph >= F.volley - F.warn || ph <= F.shot2 + 12);
    N.mode = volleyWarn ? "defend" : "idle";
  };
  var r41kSongDraw = (g, S) => {
    const N = g.r41kSong;
    if (!N || !r41kSongOn(g)) return;
    const im = r41Img(R41K_SONG.img[N.mode]) || r41Img(R41K_SONG.img.idle);
    R41K_STAT.song[N.mode]++;
    if (!im) return;
    const k = R41K_SONG.k, w = im.width * k, h = im.height * k, bob = N.mode === "rally" ? Math.sin(g.tick * 0.35) * 1.5 : 0;
    S.save();
    S.globalAlpha = 0.32; S.fillStyle = "#020617"; S.beginPath(); S.ellipse(N.x, N.z, 34, 8, 0, 0, TAU); S.fill(); S.globalAlpha = 1;
    S.drawImage(im, N.x - 256 * k, N.z - 470 * k + bob, w, h);
    S.restore();
    R41K_STAT.song.drawn++;
    if (N.say && g.tick < N.say) drawModernSpeechBubble(S, N.x + 30, N.z - 470 * k + 120 * k - 34, R41K_SONG.line, "#1f2937", "#fbbf24");
    // 이름표
    S.save(); S.font = "900 11px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; S.textAlign = "center"; S.fillStyle = "rgba(2,6,23,.7)"; S.fillRect(N.x - 46, N.z + 8, 92, 16); S.fillStyle = "#fde68a"; S.fillText("동래 부사 송상현", N.x, N.z + 20); S.restore();
  };

  // ── ③-5 우금치(내부 8) 개틀링: 고정 진지 = 새 사수 유닛 원화(대기 · 사격 · 피격) · 이동식 포대(move1 · move2)는 그대로
  R40_PROP_FILES.st08_gatling = Object.assign({}, R40_PROP_FILES.st08_gatling, { u_idle: "assets/mob/st08_mob_gatling_idle.webp", u_fire: "assets/mob/st08_mob_gatling_fire.webp", u_hit: "assets/mob/st08_mob_gatling_hit.webp" });
  ACTOR_SPEC.st08_gatling.opt41 = (ACTOR_SPEC.st08_gatling.opt41 || []).concat(["u_idle", "u_fire", "u_hit"]);
  var r41kGatF = (en, A, f41, firing) => {
    if (en.r41mv || !A.frames || !A.frames.u_idle) return null;
    const hit = en.state === "DYING" || en.hitStun > 0 || en.flashTimer > 0 || (en._wf && performance.now() - en._wf < 160);
    const f = hit && A.frames.u_hit ? "u_hit" : firing && A.frames.u_fire ? "u_fire" : "u_idle";
    R41K_STAT.gat[f]++;
    return f;
  };

  // ── ③-6 엔딩: 다짐 샷 = 2026 수호자들(r41_end_guardians_2026) · 태극기 피날레 = 2026 태극(r41_end_taegeuk_2026) · 6 → 8.5초 · 9.5 → 12초(49.5 → 54.5초)
  R41H_MARK.end_guardians_2026 = [0.92, 0.865, 70, 165, 0.92];
  R41H_MARK.end_taegeuk_2026 = [0.92, 0.865, 70, 165, 0.95];
  R41H_WARM.push(c41Art("end_guardians_2026"), c41Art("end_taegeuk_2026"));
  R41J_END.vowD = 8500;
  R41J_END.taegukD = 12000;
  var r41kVowPaint = (S, t, u, A) => {
    const im = A(c41Art("end_guardians_2026")) || A(c41Art("end_seoul_day"));
    const nm = A(c41Art("end_guardians_2026")) ? "end_guardians_2026" : "end_seoul_day";
    if (im) r41hKB(S, im, t, R41J_END.vowD, [1.12, 1.02, 0.06, -0.06, -0.04, 0.05], null, nm); else c41Ink(S, t, null, null);
    const k = r41gE(t / 3.6);
    S.save(); S.globalCompositeOperation = "lighter";
    const G = S.createLinearGradient(0, C40_H, C40_W * 0.4, 0); G.addColorStop(0, "rgba(253,186,116," + (0.16 * k).toFixed(3) + ")"); G.addColorStop(0.6, "rgba(253,230,138," + (0.08 * k).toFixed(3) + ")"); G.addColorStop(1, "rgba(253,230,138,0)");
    S.fillStyle = G; S.fillRect(0, 0, C40_W, C40_H); S.restore();
    r41hVig(S, 1);
    r41gEmbers(S, t, 0.7);
    const t1 = 0.8, t2 = t1 + R41J_END.gap + 0.6, end = R41J_END.vowD / 1000;
    r41hType(S, R41J_END.l1, t, t1, end, { y: C40_H * R41H.capY - 30 });
    r41hType(S, R41J_END.l2, t, t2, end, { y: C40_H * R41H.capY + 22, px: 22, col: R41H.gold, sp: 3 });
    R41J_END.stat.vow++; R41K_STAT.end.vow++;
    if (t >= t2) R41J_END.stat.l2++;
    return !!im;
  };
  var r41kTaeguk = (S, t, A) => {
    const D = R41J_END.taegukD / 1000;
    r41gInk(S, t);
    const im2 = A(c41Art("end_taegeuk_2026")), im = im2 || A(c41Art("tribute_taegeuk")), e = r41gE((t - 0.2) / 2.8);
    if (im) { r41hKB(S, im, t, R41J_END.taegukD, [1.12, 1.0, 0, 0, -0.18, 0.05], e, im2 ? "end_taegeuk_2026" : "tribute_taegeuk"); R41H_STAT.taeguk++; }
    r41hVig(S, 0.9);
    r41gEmbers(S, t, 0.9 + 0.3 * r41gE((t - 4) / 3));
    r41hType(S, "신시(神市) : 시공의 수호자들", t, 1.9, null, { px: 34, col: R41H.gold, sp: 6, wt: 800 });
    const k = r41gE((t - (D - 1.8)) / 1.7);
    if (k > 0) { S.save(); S.globalAlpha = k; S.fillStyle = "#050507"; S.fillRect(0, 0, C40_W, C40_H); S.restore(); }
    R41J_END.stat.taeguk++; R41K_STAT.end.taeguk++;
    return !!im;
  };
  (() => {
    const T = R40_CINE.tribute && R40_CINE.tribute.shots;
    if (!T) return;
    const v = T.findIndex((s) => s.vow41);
    if (v < 0 || !T[v + 1]) return;
    T[v] = Object.assign({}, T[v], { d: R41J_END.vowD, art41: c41Art("end_guardians_2026"), paint41: r41kVowPaint, k41: 1 });
    T[v + 1] = Object.assign({}, T[v + 1], { d: R41J_END.taegukD, art41: c41Art("end_taegeuk_2026"), paint41: (S, t, u, A) => r41kTaeguk(S, t, A), k41: 1 });
    R41_FIN.secs = Math.round([].concat(R40_CINE.liberation1945.shots, T).reduce((s, x) => s + x.d, 0) / 100) / 10; // 54.5
  })();

  // ── ③-7 최종 결계(ST.11 · 내부 10) 단비 시공 포탈: 소환 10영웅 ×1.2(1.08 → 1.296)
  R41I.hk = Math.round(R41I.hk * 1.2 * 1000) / 1000;

  // ── 전설 6 인장: 새 legend6_seal.webp(태극 인장 리터치)가 왔으므로 P5-J 의 PNG 우회를 거둔다
  delete R41J_PNG.legend6_seal;
