  // ═══════════ [R41 P2] 총기 전용 아키타입(모듈 범위) — 포수(양헌수 · 어재연 · 홍범도) · 쌍권총(김원봉) ═══════════
  //  이 주인공들은 근접 칼질 · 검기가 전혀 없다. J = 연속 사격(3 → 4 → 5콤보) · K = 회피 + 사격 · 공중 J = 하향 사격 · L = 폭약 투척.
  //  사격은 2.5D 소프트 오토에임: 전방 Z축 ±48px 안의 가장 가까운 적으로 탄도가 휘어 간다(깊이 오차로 헛방 치지 않게).
  var R41_GUN_ON = (() => { try { return !/(?:^|[?&])r41gun=0(?:&|$)/.test(location.search); } catch (e) { return true; } })();
  // 스테이지 → 아키타입(11스테이지 재편 전 번호: 9 = 양요 · 독립전쟁의 홍범도 / 10 = 광복의 김원봉). PHASE 3 에서 막 단위로 바뀐다
  var R41_GUN_STAGE = { 9: "posu", 10: "ssang" };
  r41Gun = () => R41_GUN_ON ? R41_GUN_STAGE[R39_CUR_STAGE] || null : null;
  var R41_GUN = { z: 48, range: 640, ballV: 34, pistolV: 40, pelletV: 30, grav: 0.9, zHit: 26 };
  var R41_GSTAT = { shots: 0, hits: 0, aimed: 0, straight: 0, aimedHits: 0, nades: 0, blasts: 0, melee: 0, slash: 0, slides: 0, air: 0, snipes: 0, timeBombs: 0, live: 0, beams: 0 };
  // 고정 풀(할당 없음): 탄환 56 · 빔(저격 · 하향 사격) 10 · 총구 화염 10 · 화약 연기 24 · 투척물 10
  var R41_BUL = [];
  for (let i = 0; i < 56; i++) R41_BUL.push({ on: false, x: 0, z: 0, y: 58, vx: 0, vz: 0, dir: 1, life: 0, age: 0, ratio: 1, pierce: 0, knock: 5, kind: "ball", crit: false, n: 0, lvl: 1, aimed: 0, brk: false, hits: [] });
  var R41_BUL_I = { v: 0 };
  var R41_BEAM = [];
  for (let i = 0; i < 10; i++) R41_BEAM.push({ on: false, x0: 0, y0: 0, x1: 0, y1: 0, t0: 0, ms: 200, w: 6, col: "#fde68a" });
  var R41_BEAM_I = { v: 0 };
  var R41_MUZ = [];
  for (let i = 0; i < 10; i++) R41_MUZ.push({ on: false, x: 0, y: 0, dir: 1, t0: 0, ms: 80, s: 1 });
  var R41_MUZ_I = { v: 0 };
  var R41_SMK = [];
  for (let i = 0; i < 24; i++) R41_SMK.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, r: 8, t0: 0, ms: 520 });
  var R41_SMK_I = { v: 0 };
  var R41_NADE = [];
  for (let i = 0; i < 10; i++) R41_NADE.push({ on: false, kind: "nade", x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, fuse: -1, power: 1, landed: false, rot: 0, dir: 1 });
  var R41_NADE_I = { v: 0 };
  var r41Beam = (x0, y0, x1, y1, w, ms, col) => { const b = R41_BEAM[R41_BEAM_I.v++ % R41_BEAM.length]; b.on = true; b.x0 = x0; b.y0 = y0; b.x1 = x1; b.y1 = y1; b.w = w || 5; b.ms = ms || 160; b.col = col || "#fde68a"; b.t0 = performance.now(); R41_GSTAT.beams++; return b; };
  var r41Smoke = (x, y, n, s) => { const now = performance.now(); for (let i = 0; i < n; i++) { const k = R41_SMK[R41_SMK_I.v++ % R41_SMK.length]; k.on = true; k.x = x + (Math.random() - 0.5) * 14 * s; k.y = y + (Math.random() - 0.5) * 10 * s; k.vx = (Math.random() - 0.5) * 0.03; k.vy = -0.018 - Math.random() * 0.03; k.r = (7 + Math.random() * 8) * s; k.t0 = now + i * 22; k.ms = 420 + Math.random() * 260; } };
  // 예약 원화 슬롯(미술팀 R41 아트팩) — 필수 자세 4장(idle · run · atk2 · hit)이 MANIFEST 에 들어오면 그때부터 쓰고, 그 전에는 요청하지 않는다(404 0건).
  //  선택 자세: run2~run8 · slide(슬라이딩) · throw(투척) · jumpshot(도약 사격) / 김원봉: pistol · dual · bomb · spin · step
  var R41_GUN_POSES = ["idle", "run", "atk2", "hit"];
  var R41_GUN_EXTRA = ["run2", "run3", "run4", "run5", "run6", "run7", "run8", "slide", "throw", "jumpshot"];
  Object.assign(ACTOR_SPEC, {
    st08_yangheonsu: { role: "hero", kind: "hero", poses: R41_GUN_POSES, extra: R41_GUN_EXTRA, ext: "webp", groundY: 470, anchorX: 256, view: 0.283, topY: 16, footW: 64, feet: 24, atk: { melee: ["atk2"], shoot: "atk2" } },
    st09_eojaeyeon_h: { role: "hero", kind: "hero", poses: R41_GUN_POSES, extra: R41_GUN_EXTRA, ext: "webp", groundY: 470, anchorX: 234, view: 0.3, topY: 33, footW: 62, feet: 24, atk: { melee: ["atk2"], shoot: "atk2" } },
    st10_hongbeomdo: { role: "hero", kind: "hero", poses: R41_GUN_POSES, extra: R41_GUN_EXTRA, ext: "webp", groundY: 470, anchorX: 248, view: 0.283, topY: 13, footW: 64, feet: 24, atk: { melee: ["atk2"], shoot: "atk2" } },
    st11_kimwonbong: { role: "hero", kind: "hero", poses: R41_GUN_POSES, extra: ["run2", "run3", "run4", "run5", "run6", "run7", "run8", "pistol", "dual", "bomb", "spin", "step"], ext: "webp", groundY: 470, anchorX: 230, view: 0.255, topY: 22, footW: 62, feet: 24, atk: { melee: ["atk2"], shoot: "atk2", shoot2: "pistol" } }
  });
  // 배우 이름 → 파일 머리말(어재연은 조연 원화 st09_eojaeyeon_{idle,slash,fall} 와 같은 머리말을 쓴다)
  var R41_HERO_PREFIX = { st09_eojaeyeon_h: "st09_eojaeyeon_" };
  var R41_PAD = { posu: ["사격", "구르기", "폭약"], ssang: ["사격", "스텝", "수류탄"] };
