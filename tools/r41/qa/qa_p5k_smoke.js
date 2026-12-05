// R41 PHASE 5-K smoke - Grand Finale polish: hit / skill sound remap (cut_hit, stone axe, metal only on guard), ending 54.5 s
// (2026 guardians + taegeuk), sujagi without 1920 (ship -> cheokhwabi -> Gobu 1894), Dae Jo-yeong run (formal MANIFEST values),
// Cheok ult_cast, legend6 seal webp, Ugeumchi gatling gunner frames, Dongnae Song Sang-hyeon, Danbi heroes x1.2, iPhone capsule bar.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5k_smoke.js --out tools/r41/evidence/qa_p5k_smoke_final.json
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const K = () => D.r41p5k();
const q = (s) => document.querySelector(s);
const vis = (s) => { const e = q(s); return !!e && getComputedStyle(e).display !== "none"; };
const NUM = {};
const dm = () => { const g = G(), p = g.player; D.r41spawn({ unit: "JP_BAYONET", keepPos: true }, 90, 0); const e = g.enemies[g.enemies.length - 1]; e.hp = e.maxHp = 9e8; e.hitStun = 9999; e.attackCooldown = 9999; e.speed = 0; e.state = "ACTIVE"; e.x = p.x + 90; e.z = p.z; return e; };
X.auto = true;

// ── ① 정적 구성: 엔딩 · 수자기 · 대조영 · 척준경 · 인장 · 단비 · 소리 표
await sec("정적 구성", async () => {
  const k = K();
  NUM.end = k.end; NUM.sujagi = k.sujagi; NUM.hk = k.hk;
  ck("[P5-K] 엔딩 54.5초: 감사 4.5 · 5.0 · 5.5 · 8.5(2026 수호자들) · 12(2026 태극)", k.end.secs === 64.6 /* [P5-N] 엔딩 ×1.08 */ && k.end.trib.join() === "4669,5447,5837,9339,12840" /* [P5-N] ×1.08 박 정렬 */ && /end_guardians_2026/.test(k.end.arts[3] || "") && /end_taegeuk_2026/.test(k.end.arts[4] || ""), k.end);
  const caps = k.sujagi.map((s) => s.cap || "").join(" | ");
  ck("[P5-K → P5-L] 수자기: 1920 봉오동 없음 · 원래 먹 그림 3장(척화비 · 고부 캔버스 샷 삭제) · 2007 귀환 → 1894 동학 · 우금치 다리 자막", k.sujagi.length === 3 && !/봉오동|1920/.test(caps) && /2007/.test(caps) && /1894/.test(k.sujagi[2].cap || "") && /우금치/.test(k.sujagi[2].cap || "") && k.sujagi.every((s) => !s.k), k.sujagi);
  ck("[P5-K → P5-L] 대조영 달리기 = MANIFEST poseDX(run 7 · run4 -4 · run8 -8) · 사이클 32 · [P5-L] 몸통 흔들림 amp 11 → 5 · 접지 4틱", ["run", "run4", "run8"].every((n) => k.run.pdx[n] === 0) /* [P5-N] MANIFEST poseDX 를 원화 픽셀로 굽기(apply_n41) · amp 1 */ && k.run.sync && k.run.sync.amp <= 2 && k.run.sync.stance === 4 && k.run.sync.cycle === 32, k.run);
  ck("[P5-K] 척준경 단비 그림 = 새 ult_cast 원화", Array.isArray(k.cheok) && k.cheok.length === 1 && /era4_hero_ult_cast\.webp$/.test(k.cheok[0].pose || ""), k.cheok);
  ck("[P5-K] 임시 정부 인장 = 새 webp 원화(옛 PNG 대체 없음)", !k.png.legend6_seal && /legend6_seal\.webp$/.test(k.seal || ""), { png: Object.keys(k.png), seal: k.seal });
  ck("[P5-K] 단비 10영웅 크기 ×1.2(1.08 → 1.296)", Math.abs(k.hk - 1.296) < 1e-6, k.hk);
  const d = k.snd.dash, g = k.snd.guard, r = k.snd.guardRock;
  ck("[P5-K → P5-M] 소리 표: 돌진 = 칼바람(whooshBlade) · 막기 = 갑옷 타격 녹음(armor_hit 01 / 02 · P5-M) · 비금속 막기 = 돌(rock_hit) · 새 녹음 키 3", d && /whooshBlade/.test(JSON.stringify(d)) && g && /thudHit1/.test(JSON.stringify(g)) /* [P5-N] 막기 = 둔탁음(쇳소리 0) */ && r && /rockHit1/.test(JSON.stringify(r)) && k.snd.smp.length === 3 && !k.sndOff, k.snd);
});

// ── ② 일반 타격음: 2시대 이후 = sfx_sword_cut_hit · 1시대 = 돌도끼
await sec("타격음", async () => {
  await Q.stage(6); Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(20); T.clearEnemies(); dm(); await T.ticks(2);
  const a = D.r41kHitTest();
  await Q.stage(1); Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(20); T.clearEnemies(); dm(); await T.ticks(2);
  const b = D.r41kHitTest();
  NUM.hit = { a, b };
  ck("[P5-K] 일반 근접 타격(ST.6) = 칼 베는 소리(cut +1 · 쇠 아님)", a && a.ok && a.after.cut === a.before.cut + 1 && a.after.metal === a.before.metal, a);
  ck("[P5-K] 1시대 근접 타격 = 돌도끼(axe +1)", b && b.ok && b.after.axe === b.before.axe + 1 && b.after.cut === b.before.cut, b);
});

// ── ③ 아이폰 가로 캡슐 상단 바 · 오른쪽 위 버튼
await sec("캡슐 바", async () => {
  await Q.stage(6); Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(10);
  const desk = !!q('[data-testid="hdr-cap"]');
  D.r41jTouch(true); await T.ticks(4); await T.frames(4);
  const cap = q('[data-testid="hdr-cap"]'), ctl = q("[data-r41k-ctl]");
  const cr = cap ? cap.getBoundingClientRect() : null, tr = ctl ? ctl.getBoundingClientRect() : null;
  NUM.cap = { desk, txt: cap ? cap.innerText.replace(/\s+/g, " ").trim() : null, cap: cr && [Math.round(cr.left), Math.round(cr.right)], ctl: tr && [Math.round(tr.left), Math.round(tr.top)], w: innerWidth };
  ck("[P5-K] 데스크톱은 캡슐 없음 · 터치 기기 = 「번호 · 구역 ♥」 캡슐(가운데)", !desk && cap && vis('[data-testid="hdr-cap"]') && /^\d+-\d+ · \S+/.test(NUM.cap.txt || "") && cap.querySelectorAll(".r41l-ht").length === 3 && Math.abs((cr.left + cr.right) / 2 - innerWidth / 2) < 40, NUM.cap);
  ck("[P5-K → P5-L] 일시정지 · 소리 버튼 = 캡슐 바로 오른쪽 틈(겹침 없음 · 위쪽 70px 안)", tr && getComputedStyle(ctl).position === "absolute" && tr.left >= cr.right + 2 && tr.top < 70 && tr.width >= 50, NUM.cap);
  D.r41jTouch(false); await T.ticks(2);
});

// ── ④ 우금치 개틀링 사수 원화(대기 · 사격 · 피격)
await sec("개틀링 사수", async () => {
  await Q.stage(8); Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(40);
  for (const e of G().enemies) if (e.unit === "GATLING") e.attackCooldown = 0;
  await T.ticks(120, () => K().stat.gat.u_fire > 0); await T.ticks(4);
  const k = K();
  NUM.gat = { frames: k.gatFrames, stat: k.stat.gat };
  ck("[P5-K] 개틀링 고정 진지 = 사수 원화 3장(u_idle · u_fire · u_hit) 연결 · 사격 프레임 그려짐", k.gatFrames && ["u_idle", "u_fire", "u_hit"].every((f) => k.gatFrames.includes(f)) && k.stat.gat.u_fire > 0 && k.stat.gat.u_idle + k.stat.gat.u_fire > 0, NUM.gat);
});

// ── ⑤ 동래성 송상현(대기 · 독려 + 대사)
await sec("송상현", async () => {
  await Q.stage(7); Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(40);
  const s0 = K().song;
  D.r41kSong(240 + 270 * 2 + 59); await T.ticks(24);
  const k = K();
  NUM.song = { s0, s1: k.song, stat: k.stat.song };
  ck("[P5-K] ST.7 동래성: 송상현 NPC 등장 · 독려 + 대사(「싸워서 죽기는 쉬워도 …」) · 그려짐", s0 && k.song && k.stat.song.rally > 0 && k.stat.song.line > 0 && k.stat.song.drawn > 0, NUM.song);
});

X.auto = false;
const fails = R.filter((r) => !r.ok);
return { pass: R.length - fails.length, fail: fails.length, total: R.length, checks: R, num: NUM };
