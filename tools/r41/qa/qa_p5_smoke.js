// R41 PHASE 5-A smoke — the build boots and the new art layer is alive (not the full QA: that is qa_p5.js / run_all.ps1, run separately).
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const P5 = () => D.r41p5();
const watch = async (n, taps, key) => { const L = []; for (let i = 0; i < n; i++) { if (taps && i % taps === 0) T.tap(key || "j"); await T.ticks(1); await T.frames(1); const f = G().player._assetFrame; if (f && L[L.length - 1] !== f) L.push(f); } return L; };
// melee choreography (stage 3: Kim Yu-sin)
await Q.stage(3); Q.deployHero(3);
await T.ticks(20); await T.frames(6);
let s = P5();
ck("MANIFEST r41 파생 수치 읽음 · ST.3 주인공 새 자세 포함 · 안무 켜짐", s.rig && s.hero && s.hero.choreo && s.hero.poses >= 18 && s.hero.poseDX.atk3 === 44, s.hero); // P5-C: R41-Patch-24 redrew the pose (was 73)
const f3 = await watch(90, 14);
ck("ST.3 콤보: atk_prep → atk3 → atk4_heavy 자세가 실제로 그려진다", f3.includes("atk_prep") && f3.includes("atk3") && f3.includes("atk4_heavy"), f3);
ck("ST.3 콤보 FX 원화 · HUD 초상화(portrait_st03) · 단비 초상화", P5().cfx > 0 && P5().face === "st03" && /portrait_st03/.test((document.querySelector('[data-testid="hud-face"]') || {}).src || "") && !!document.querySelector('[data-testid="hud-danbi"]'), { cfx: P5().cfx, fx: P5().fx });
D.r41ult(); await T.ticks(50); await T.frames(8);
ck("ST.3 필살: 컷인 원화 · 대형 수묵 FX", P5().cutins >= 1 && P5().ultDrawn > 0, { cutins: P5().cutins, ults: P5().ults, ultDrawn: P5().ultDrawn });
// gun rig (stage 10 internal 9: Hong Beom-do)
await Q.stage(9); Q.deployHero(2);
await T.ticks(20); await T.frames(6);
s = P5();
ck("ST.10 홍범도: 총기 리그(18자세 · 분리 총기 3등급)", s.hero && s.hero.name === "st10_hongbeomdo" && s.hero.gun && s.hero.tiers === 3 && s.hero.poses === 18, s.hero);
const f9 = await watch(60, 16);
s = P5();
// P5-C: the patched hit art has its own head -> nothing is pasted any more; the stray head left inside atk1 is still erased
ck("ST.10 사격: 총이 그려지고 총구 원점이 리그에서 나온다 · 굽기 보정([P5-O] atk1 파편은 원화에서 지움 · hit 는 온전한 새 원화)", s.gun.n > 0 && s.muz && s.muz.rig && f9.includes("atk1") && s.fixed["assets/hero/st10_hongbeomdo_atk1.webp"] === undefined && s.fixed["assets/hero/st10_hongbeomdo_hit.webp"] === undefined, { gun: s.gun, muz: s.muz, frames: f9, fixed: s.fixed });
// dual pistols (stage 11 internal 10) + final boss art
await Q.stage(10); Q.deployHero(2);
await T.ticks(20); await T.frames(6);
const f10 = await watch(60, 12);
s = P5();
ck("ST.11 김원봉: 쌍권총 = [P5-O] 그림에 그려진 모젤 두 자루(분리 총기 숨김) · 무기 보상 = 모젤 / 의열 폭탄", s.hero && s.hero.gun && s.gun.hidden > 0 && s.gun.last && s.gun.last.actor === "st11_kimwonbong" && s.gun.last.hidden === true && s.reward[0] === "st11_w_t2_mauser" && s.reward[1] === "st11_w_t3_uibomb_dual" && s.relics === 13, { gun: s.gun, reward: s.reward, frames: f10 });
await Q.toBoss(); await T.ticks(40); await T.frames(10);
s = P5();
ck("ST.11 최종 보스: 보스 배너(final1945) · HUD 보스명", s.banners.some((b) => /final1945/.test(b)) && /사령관/.test(String(T.bossHud() || "")), { banners: s.banners, drawn: s.bannerDrawn, hud: T.bossHud() });
T.clearEnemies(); G().bossActive = false; G().boss = null;
// leg 2 portraits + props
await Q.stage(12); Q.deployHero(1);
await T.ticks(30); await T.frames(8);
s = P5();
ck("ST.8 2부: 양헌수 초상화 · 프롭 원화 그리기", s.face === "st08_yangheonsu" && s.hero && s.hero.name === "st08_yangheonsu", { face: s.face, prop: s.prop, img: s.img });
return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
