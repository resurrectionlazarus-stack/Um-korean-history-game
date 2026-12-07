// R41 PHASE 4 + 5 QA — the 12-track soundtrack: 2 synthesized stage tracks (A / B sections) + 10 full tracks (full loop) + the ending track.
//  full-loop engine: whole track from 0 s (no marker, no A / B), no restart at the boss arena (+10 %), on-demand cache (at most 2 decoded tracks), ending track on VICTORY.
// run with the AudioContext allowed to start:  R41_CHROME_ARGS="--autoplay-policy=no-user-gesture-required"
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const bgm = () => D.r41bgm();
let maxBufs = 0;
const seen = () => { const f = bgm().file; if (f && f.bufs > maxBufs) maxBufs = f.bufs; };
// frames must keep flowing (syncBgm runs per frame) while real time passes (fetch · decode · audio clock)
const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 30000)) { await T.frames(4); await T.sleep(60); seen(); try { if (fn()) return true; } catch (e) {} } return false; };
const playing = (key, sec) => { const s = bgm(); return !!(s.file && s.fileOn && s.file.playing && s.file.era === key && (!sec || s.file.sec === sec)); };
const advancing = async () => { const p0 = bgm().file.pos; await T.sleep(700); await T.frames(4); const p1 = bgm().file.pos; return { p0, p1, ok: p1 !== p0 }; };
const brief = () => { const s = bgm(); const f = s.file || {}; return { key: s.key, track: s.track, pending: s.pending, era: f.era, sec: f.sec, playing: f.playing, full: f.full, lvl: f.lvl, dur: f.dur, period: f.period, pos: f.pos, starts: f.starts, loops: f.loops, keep41: f.keep41, bufs: f.bufs, cached: f.cached, freed: f.freed, pin: f.pin, failed: f.failed, live: f.live }; };

performance.setResourceTimingBufferSize(8000); // the default 250 entries fill up while stage art loads
T.tap("j"); await T.frames(10); // first input: the game creates its AudioContext
await Q.stage(1); Q.deployHero();
let s = bgm();
const FULL = [21, 22, 23, 24, 26, 27, 28, 30, 31, 40];
ck("곡 표: 시대 6 + 합성 2(15 「개국의 북소리」 · 18 「파랑새」) + 풀트랙 10 + 타이틀 곡 41(v1.0 title_main) = 19곡 · 엔딩곡 40", s.table.length === 19 && FULL.every((k) => s.table.some((t) => t.indexOf(k + ":") === 0)) && s.table.includes("15:st05_wanggeon") && s.table.includes("18:st09_bluebird") && s.table.includes("41:title_main") && s.endKey === 40, s.table);
const WANT = { 1: 21, 2: 22, 3: 23, 4: 24, 5: 15, 6: 26, 7: 27, 8: 18, 9: 30, 10: 31, 11: 28, 12: 28 };
ck("내부 스테이지 12개(화면 11스테이지 · 8번은 2부 구성) 전부 전용 곡", Object.keys(WANT).every((k) => s.map[k] === WANT[k]), s.map);
ck("풀트랙 곡별 게인 11개(타이틀 곡 41 포함) · 0.55 ~ 0.70(-16 LUFS 맞춤)", Object.keys(s.gains).length === 11 && Object.values(s.gains).every((g) => g >= 0.55 && g <= 0.7), s.gains);
ck("오디오 컨텍스트 running(헤드리스 · 자동 재생 허용)", s.audio === "running", s.audio);
// ── STAGE 1: 풀트랙
const ok1 = await until(() => playing(21, "a"));
s = bgm();
ck("ST.1 st01_prehistoric: 풀트랙 재생(표지음 · A/B 구간 없음 — 0초부터 전곡 · 한 바퀴 = 전곡 − 0.6초)", ok1 && s.file.full === true && s.file.marks[21] === 0 && Math.abs(s.file.dur - 160.26) < 0.6 && Math.abs(s.file.period - (s.file.dur - 0.6)) < 0.02 && s.file.failed === 0, brief());
ck("ST.1 출력 세기 = 곡별 게인", Math.abs(s.file.lvl - s.gains[21]) < 0.005, { lvl: s.file.lvl, gain: s.gains[21] });
const adv1 = await advancing();
ck("ST.1 곡이 실제로 흐른다(재생 위치 전진)", adv1.ok, adv1);
ck("풀트랙은 다음 스테이지의 곡을 미리 받지 않는다(디코딩한 곡 1개)", bgm().file.bufs === 1 && bgm().file.cached.length === 1, bgm().file.cached);
// 보스 아레나: 끊지 않고 이어 간다
const st0 = bgm().file.starts, pos0 = bgm().file.pos;
await Q.toBoss();
await until(() => bgm().file.sec === "b", 12000);
await T.sleep(900); await T.frames(6);
s = bgm();
ck("ST.1 보스 아레나: 곡을 끊거나 다시 시작하지 않는다(시작 횟수 그대로 · 위치 이어짐) · 세기 +10%", s.track === "boss" && s.file.sec === "b" && s.file.starts === st0 && s.file.keep41 >= 1 && s.file.pos > pos0 && Math.abs(s.file.lvl - s.gains[21] * 1.1) < 0.006, { before: { starts: st0, pos: pos0 }, now: brief(), want: s.gains[21] * 1.1 });
T.clearEnemies(); G().bossActive = false; G().boss = null;
await until(() => bgm().file.sec === "a", 8000);
ck("보스전이 끝나도 같은 곡이 그대로 이어진다(세기만 원래대로)", bgm().file.starts === st0 && Math.abs(bgm().file.lvl - bgm().gains[21]) < 0.005, brief());
// 반복: 한 바퀴 끝으로 옮겨 놓고 넘어가는 것을 본다
const loops0 = bgm().file.loops;
D.r41bgmSeek(bgm().file.period - 2.2);
await T.sleep(1750); await T.frames(4);
const live1 = bgm().file.live;
await T.sleep(1800); await T.frames(4);
s = bgm();
ck("풀트랙 반복: 끝 0.6초 페이드에 다음 바퀴가 겹쳐 시작한다(이음매 없음 · 0초부터 다시)", s.file.loops > loops0 && s.file.pos < 3 && s.file.playing && live1 >= 2, { loops: [loops0, s.file.loops], pos: s.file.pos, liveAtOverlap: live1, live: s.file.live });
// ── 스테이지 전환: 앞 곡 버퍼 해제
await Q.stage(2); Q.deployHero();
const ok2 = await until(() => playing(22, "a"));
s = bgm();
ck("스테이지 전환(1 → 2): 그 곡만 받아 재생 · 앞 곡의 버퍼는 해제", ok2 && s.file.full && !s.file.cached.some((c) => c.indexOf("21:") === 0) && s.file.freed >= 1 && s.file.bufs === 1, brief());
// ── 나머지 풀트랙
const each = {};
for (const [st, key] of [[3, 23], [4, 24], [6, 26], [7, 27], [11, 28], [9, 30], [10, 31]]) {
  await Q.stage(st); Q.deployHero();
  const ok = await until(() => playing(key, "a"));
  const f = bgm().file;
  each[st] = { ok, key, full: f.full, dur: f.dur, lvl: f.lvl, gain: bgm().gains[key], bufs: f.bufs, cached: f.cached };
  if (st === 11) {
    // 화면 8번 2부(내부 12 양요)는 같은 곡을 이어 쓴다
    const st11 = f.starts;
    await Q.stage(12); Q.deployHero();
    await until(() => playing(28, "a"), 12000);
    await T.sleep(400); await T.frames(4);
    each[12] = { ok: playing(28, "a") && bgm().file.starts === st11, key: 28, starts: [st11, bgm().file.starts] };
  }
}
ck("풀트랙 9곡(화면 1·2·3·4·6·7·8·10·11번) 전부 읽기 · 디코딩 · 재생 · 세기 = 곡별 게인", [3, 4, 6, 7, 11, 9, 10].every((k) => each[k].ok && each[k].full && Math.abs(each[k].lvl - each[k].gain) < 0.005 && each[k].dur > 150), each);
ck("화면 8번 1부(호란) → 2부(양요): 같은 곡이 끊기지 않고 이어진다", each[12] && each[12].ok, each[12]);
// ── 합성 2곡(P4): A / B 구간 그대로
await Q.stage(5); Q.deployHero();
const ok5 = await until(() => playing(15, "a"));
s = bgm();
ck("ST.5 st05_wanggeon(합성): 표지음 보정 + A 구간(풀트랙 아님)", ok5 && s.file.full === false && typeof s.file.marks[15] === "number" && Math.abs(s.file.marks[15] - 0.02) < 0.08 && Math.abs(s.file.lvl - 1) < 0.005, brief());
const st5 = bgm().file.starts;
await Q.toBoss();
const ok5b = await until(() => playing(15, "b"));
ck("ST.5 보스전: 합성곡은 B 구간으로 넘어간다(몰아치는 판)", ok5b && bgm().file.starts > st5, brief());
T.clearEnemies(); G().bossActive = false; G().boss = null;
await Q.stage(8); Q.deployHero();
const ok9 = await until(() => playing(18, "a"));
ck("ST.9 동학(내부 8) st09_bluebird(합성) A 구간", ok9 && bgm().file.full === false, brief());
// ── 컷신 동안에도 곡이 이어진다(전 스테이지 전용 곡)
await Q.stage(6); Q.deployHero();
await until(() => playing(26, "a"));
D.r40cine("seohui");
const cine = await until(() => T.state() === "CINEMA", 8000);
await T.sleep(800); await T.frames(8);
const cA = bgm().file.pos; await T.sleep(700); await T.frames(8); const cB = bgm().file.pos;
ck("컷신(서희 담판) 동안에도 스테이지 곡이 이어진다(무음 0)", cine && playing(26, "a") && cB !== cA, { state: T.state(), pos: [cA, cB] });
D.r40cineSkip(); await T.frames(20);
// ── 마지막 스테이지 → 엔딩곡
await Q.stage(10); Q.deployHero();
await until(() => playing(31, "a"));
await Q.toBoss();
await until(() => bgm().file.sec === "b" && G().boss, 12000);
ck("ST.11 보스전 시작: 엔딩곡은 아직 받지 않았다", !bgm().file.cached.some((c) => c.indexOf("40:") === 0) && bgm().file.bufs === 1, bgm().file.cached);
G().boss.hp = G().boss.maxHp * 0.4;
const pre = await until(() => bgm().file.cached.some((c) => c === "40:ready"), 40000);
s = bgm();
ck("마지막 보스 체력 45% 아래: 엔딩곡을 미리 받는다 · 디코딩한 곡 2개(상한)", pre && s.file.bufs === 2 && playing(31, "b"), brief());
D.r31autoQuiz(true);
const stE = bgm().file.starts;
D.r41clearStage();
// [P5-E] 최종 엔딩 · 감사 컷씬(26초)은 퀴즈 건너뛰기와 무관하게 튼다 — 이 검사는 곡 전환을 보는 것이라 컷씬은 강제로 넘긴다(감사 첫 3초 막기는 검증용 강제 건너뛰기 r41finSkip 이 비켜 간다)
const vic = await until(() => { if (T.state() === "CINEMA") D.r41finSkip(); if (T.state() === "R40_RESULT") T.tap("Enter"); return T.state() === "VICTORY"; }, 90000);
const okE = await until(() => playing(40, "a"), 20000);
s = bgm();
ck("ST.11 클리어 → VICTORY(광복 엔딩 · 크레딧): shinsi_ending 으로 전환 · 풀트랙 · 재생 중", vic && okE && s.track === "ending" && s.file.full && Math.abs(s.file.lvl - s.gains[40]) < 0.005, { state: T.state(), now: brief(), startsBefore: stE });
const advE = await advancing();
ck("엔딩곡이 실제로 흐른다(예전: PLAYING 이 아니면 무음)", advE.ok && T.state() === "VICTORY", advE);
ck("엔딩 전환 뒤 스테이지 곡 버퍼 해제(디코딩한 곡 1개)", bgm().file.bufs === 1 && !bgm().file.cached.some((c) => c.indexOf("31:") === 0), bgm().file.cached);
ck("디코딩해 들고 있는 곡은 어느 순간에도 2개 이하(모바일 메모리)", maxBufs <= 2, { maxBufs });
// 요청 기록(성공 · 실패)
const res = performance.getEntriesByType("resource").filter((e) => /assets\/bgm\//.test(e.name)).map((e) => ({ f: e.name.split("/").pop(), status: e.responseStatus || null }));
const names = ["st01_prehistoric", "st02_haemosu", "st03_silla", "st04_balhae", "st05_wanggeon", "st06_goryeo", "st07_imjin", "st08_horan", "st09_bluebird", "st10_independence", "st11_final1945", "shinsi_ending"];
ck("mp3 12곡 모두 받음(실패 0)", names.every((f) => res.some((r) => r.f === f + ".mp3" && (r.status === 200 || r.status === null))) && bgm().file.failed === 0, res.map((r) => r.f + ":" + r.status));
return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
