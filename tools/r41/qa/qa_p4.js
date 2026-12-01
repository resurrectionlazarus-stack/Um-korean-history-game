// R41 PHASE 4 QA — the two stage tracks load, decode and play (field / boss sections), and the 6-track sharing is broken up.
// run with the AudioContext allowed to start:  R41_CHROME_ARGS="--autoplay-policy=no-user-gesture-required"
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const bgm = () => D.r41bgm();
// frames must keep flowing (syncBgm runs per frame) while real time passes (fetch · decode · audio clock)
const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { await T.frames(4); await T.sleep(60); try { if (fn()) return true; } catch (e) {} } return false; };
const playing = (key, sec) => { const s = bgm(); return !!(s.file && s.fileOn && s.file.playing && s.file.era === key && (!sec || s.file.sec === sec)); };
const advancing = async () => { const p0 = bgm().file.pos; await T.sleep(700); await T.frames(4); const p1 = bgm().file.pos; return { p0, p1, ok: p1 !== p0 }; };

performance.setResourceTimingBufferSize(6000); // the default 250 entries fill up while stage art loads
T.tap("j"); await T.frames(10); // first input: the game creates its AudioContext
await Q.stage(5); Q.deployHero();
let s = bgm();
ck("곡 표: 시대 6곡 + 스테이지 전용 2곡(15 = 개국의 북소리 · 18 = 파랑새)", s.table.length === 8 && s.table.includes("15:st05_wanggeon") && s.table.includes("18:st09_bluebird") && s.map[5] === 15 && s.map[8] === 18, { table: s.table, map: s.map });
ck("오디오 컨텍스트 running(헤드리스 · 자동 재생 허용)", s.audio === "running", s.audio);
// ── STAGE 5: 필드 = 15번 A 구간
const ok5 = await until(() => playing(15, "a"));
s = bgm();
ck("ST.5 필드: st05_wanggeon 읽기 · 디코딩 · 재생(A 구간)", ok5 && s.file.failed === 0 && typeof s.file.marks[15] === "number", { key: s.key, track: s.track, file: s.file });
ck("ST.5 표지음(디코더 지연 보정) 위치가 0.02초 근처", Math.abs((s.file.marks[15] || 9) - 0.02) < 0.08, s.file.marks);
const adv5 = await advancing();
ck("ST.5 곡이 실제로 흐른다(재생 위치 전진)", adv5.ok, adv5);
ck("ST.5 다음 스테이지(6번)의 곡을 미리 받는다(시대 4)", bgm().next === 4 && (await until(() => bgm().file.cached.some((c) => c === "4:ready"), 20000)), bgm().file.cached);
// 보스전 = B 구간
await Q.toBoss();
const ok5b = await until(() => playing(15, "b"));
ck("ST.5 보스전: 같은 곡의 B 구간(몰아치는 판)", ok5b, bgm().file);
T.clearEnemies(); G().bossActive = false; G().boss = null;
// 궁예 오프닝 컷신 동안에도 곡이 이어진다
await Q.stage(5);
await until(() => playing(15, "a"), 12000);
D.r40cine("gungye"); // the stage-5 opening cutscene (the DEV stage jump does not play openings by itself)
const cine = await until(() => T.state() === "CINEMA", 8000);
await T.sleep(900); await T.frames(8);
const posA = bgm().file.pos; await T.sleep(700); await T.frames(8); const posB = bgm().file.pos;
ck("ST.5 궁예 오프닝 컷신 동안에도 왕건의 곡이 이어진다", cine && D.r40cineState().key === "gungye" && playing(15, "a") && posB !== posA, { state: T.state(), cine: D.r40cineState().key, pos: [posA, posB], file: bgm().file });
D.r40cineSkip(); await T.frames(20);
// 전용 곡이 없는 스테이지는 예전처럼 컷신 동안 곡을 멈춘다
await Q.stage(6);
await until(() => playing(4, "a"), 12000);
D.r40cine("seohui");
await until(() => T.state() === "CINEMA", 8000);
await until(() => !bgm().file.playing, 6000);
ck("전용 곡이 없는 스테이지(6번)는 컷신 동안 곡을 멈춘다(R40 동작 유지)", T.state() === "CINEMA" && !bgm().file.playing, { state: T.state(), file: bgm().file });
D.r40cineSkip(); await T.frames(20);
// ── STAGE 6(같은 4시대): 전선의 북소리로 돌아간다
await Q.stage(6); Q.deployHero();
const ok6 = await until(() => playing(4, "a"));
ck("ST.6(같은 시대): 시대 곡 era4_frontline 으로 바뀐다(돌려쓰기 해소)", ok6 && bgm().key === 4, { key: bgm().key, file: bgm().file });
// ── STAGE 9 동학(내부 8): 파랑새
await Q.stage(8); Q.deployHero();
const ok9 = await until(() => playing(18, "a"));
s = bgm();
ck("ST.9 동학 필드: st09_bluebird 읽기 · 디코딩 · 재생(A 구간)", ok9 && s.file.failed === 0 && typeof s.file.marks[18] === "number", { key: s.key, track: s.track, file: s.file });
const adv9 = await advancing();
ck("ST.9 곡이 실제로 흐른다(재생 위치 전진)", adv9.ok, adv9);
await T.engage(3); await T.ticks(20);
for (let i = 0; i < 160 && !G().bossActive; i++) { for (const e of G().enemies) if (e.state !== "DYING") e.hp = 0; await T.ticks(8); }
const ok9b = await until(() => playing(18, "b"));
ck("ST.9 우금치 보스전: 파랑새 B 구간(행진 북 · 태평소)", ok9b && G().bossActive, bgm().file);
T.clearEnemies(); G().bossActive = false; G().boss = null;
// ── 임진왜란(같은 5시대)은 행주의 함성 그대로
await Q.stage(7); Q.deployHero();
const ok7 = await until(() => playing(5, "a"));
ck("ST.7 임진왜란(같은 시대): 시대 곡 era5_haengju", ok7 && bgm().key === 5, { key: bgm().key, file: bgm().file });
// 요청 기록(성공 · 실패)
const res = performance.getEntriesByType("resource").filter((e) => /assets\/bgm\//.test(e.name)).map((e) => ({ f: e.name.split("/").pop(), status: e.responseStatus || null, bytes: e.transferSize || e.encodedBodySize || 0 }));
ck("mp3 요청: st05_wanggeon · st09_bluebird 모두 받음(실패 0)", ["st05_wanggeon.mp3", "st09_bluebird.mp3"].every((f) => res.some((r) => r.f === f && (r.status === 200 || r.status === null))) && bgm().file.failed === 0, res);
return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
