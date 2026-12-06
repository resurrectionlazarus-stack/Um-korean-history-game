"""R41 P5-S — 성물 발동 이펙트 · 출격 배너 · 장착 칸 규칙 · 훈련장 전환(2026-12-06 오너 지시)
(r41_p5.py 끝에서 P5-R 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

오너: 「성물덱 적용도 안 되던데? 효과 이펙트라도 있어야지」 — 효과는 숫자로만 들어가 눈에 안 보였다.
[1] 발동 순간 → HUD 성물 칩이 튀고, 왼쪽 위에 성물 그림 · 「○○ 발동」 · 효과 한 줄 카드(1.5초) · 주인공 둘레 빛 고리
    r40Cnt(검증용 발동 횟수 — 이미 발동 지점마다 불림)에 붙이고, 숫자만 바뀌던 칠지도 · 태극기(진입 순간) · 장태(정면 투사체) · 의열 폭탄은 따로 건다.
    같은 성물은 짧은 쿨(1.2 ~ 3.2초)로 묶는다(주먹도끼처럼 매 타격 터지는 것).
[2] 스테이지가 시작되면(컷신 끝 · 보스러시 빼고) 화면 위쪽에 「장착 성물」 배너 2.6초 — 그림 · 이름 · 효과 전문
[3] 장착 칸: 균열(시공 서고)을 숨겼으니 성물 수로도 늘린다 — 4개 2칸 · 8개 3칸(균열 기준과 큰 쪽)
    훈련장 수장고(shinsi-study/js/vault.js)가 같은 규칙으로 equippedRelics 를 고친다.
[4] 훈련장 · 수장고로 갈 때 한지색으로 화면을 덮고 넘어간다(흰 화면 깜빡임 → 장면 전환)
[5] 성물 효과는 캠페인에서만(오너: 「안 그럼 밸런스 붕괴」) — R41S_CAMP: 캠페인 출격(deploy) = 켬 · 새 게임(스토리) · 보스러시 = 끔 ·
    이어하기 = 체크포인트에 적어 둔 camp 그대로. r40Has · HUD 칩 · 출격 배너 · 단비 옆 작은 아이콘이 모두 이 값을 따른다.
    타이틀 맨 윗줄 = [캠페인 | 수장고] · 캠페인 = 시공 서고의 캠페인 칸만(탭 · 기록 내보내기 숨김) + 끼운 성물 줄
[6] 단비 옆(P5-L 성물 슬롯 아래)에 끼운 성물 20px 아이콘(캠페인일 때만 · 누를 수 없음 · 발동 때 튐)
"""

OLD_SLOTS = '  var r40Slots = (sv) => r40SlotsAt(sv && sv.cracks ? sv.cracks.sealedCount | 0 : 0);'
NEW_SLOTS = ('  var r40Slots = (sv) => Math.max(r40SlotsAt(sv && sv.cracks ? sv.cracks.sealedCount | 0 : 0), '
             'sv && Array.isArray(sv.unlockedRelics) ? (sv.unlockedRelics.length >= 8 ? 3 : sv.unlockedRelics.length >= 4 ? 2 : 1) : 1); '
             '// [R41 P5] P5-S 균열(서고)을 숨겼으니 성물 수로도 칸이 는다: 4개 2칸 · 8개 3칸')

OLD_CNT = '  var r40Cnt = (g, k, n) => { const c = g.r40fx || (g.r40fx = {}); c[k] = (c[k] || 0) + (n || 1); }; // 검증용 발동 횟수'
NEW_CNT = '''  var r40Cnt = (g, k, n) => { const c = g.r40fx || (g.r40fx = {}); c[k] = (c[k] || 0) + (n || 1); r41sCnt(g, k); }; // 검증용 발동 횟수 · [R41 P5] P5-S 발동 이펙트
  // ═══════════ [R41 P5] P5-S 성물 발동 이펙트 · 출격 배너(모듈 범위 — 빛 고리는 App 범위 r40Tick 에서) ═══════════
  // [짧은 효과, 색, 같은 성물 다시 보이기까지 ms]
  var R41S_FX = {
    axe: ["가드 브레이크 피해 +35%", "#fbbf24", 3200], pottery: ["체력 8% 회복", "#86efac", 0], bell: ["번개 충격파", "#7dd3fc", 1500],
    bipa: ["관통 검기", "#fde68a", 3000], chilji: ["15 HIT · 공격력 +15%", "#fca5a5", 0], hwarang: ["돌진 잔상 타격", "#f9a8d4", 2500],
    balhae: ["반사 피해 ×2", "#c4b5fd", 1500], tripitaka: ["피격 무효", "#fde68a", 0], hwatong: ["화약 지뢰", "#fb923c", 2500],
    hwacha: ["유도 불화살 3발", "#f97316", 2500], jangtae: ["정면 투사체 피해 −80%", "#a3e635", 2500], taegukgi: ["위기 · 공격력 +35%", "#93c5fd", 0],
    uibomb: ["의열 폭탄", "#f87171", 2500]
  };
  var R41S_KEY = { axe: "axe", pottery: "pottery", bell: "bell", bipa: "bipa", hwarang: "hwarang", balhae: "balhae", reflect: "balhae", tripitaka: "tripitaka", mine: "hwatong", arrows: "hwacha" };
  var R41S_LAST = {};
  var R41S_CAMP = false; // 캠페인 출격일 때만 성물 효과(스토리 · 보스러시 = 끔)
  var R41S_LOG = { fx: {}, banner: 0, bannerIds: [], hint: 0, drawn: {} };
  var r41sNow = () => window.performance && performance.now ? performance.now() : Date.now();
  var r41sEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var r41sIcon = (R, cls) => { const url = r41HolyUrl(R.id); const e = r41sEl(url ? "img" : "span", cls, url ? null : R.icon); if (url) { e.src = url; e.alt = ""; } return e; };
  var r41sRelicFx = (g, id) => {
    const F = R41S_FX[id], R = r40RelicById(id);
    if (!F || !R) return;
    const now = r41sNow();
    if (now - (R41S_LAST[id] == null ? -1e9 : R41S_LAST[id]) < Math.max(1200, F[2])) return;
    R41S_LAST[id] = now;
    R41S_LOG.fx[id] = (R41S_LOG.fx[id] || 0) + 1;
    if (g) (g.r41sQ || (g.r41sQ = [])).push(id);
    try {
      document.querySelectorAll('[data-relic-chip="' + id + '"],[data-r41s-mini="' + id + '"]').forEach((chip) => { chip.classList.remove("r41s-pop"); void chip.offsetWidth; chip.classList.add("r41s-pop"); });
      let box = document.getElementById("r41s-fx");
      if (!box) { box = r41sEl("div"); box.id = "r41s-fx"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
      while (box.children.length >= 2) box.removeChild(box.firstChild);
      const card = r41sEl("div", "r41s-card");
      card.setAttribute("data-r41s-card", id);
      card.style.setProperty("--c", F[1]);
      const tx = r41sEl("div");
      tx.appendChild(r41sEl("b", null, R.name + " 발동"));
      tx.appendChild(r41sEl("span", null, F[0]));
      card.appendChild(r41sIcon(R, "r41s-ic"));
      card.appendChild(tx);
      box.appendChild(card);
      setTimeout(() => card.classList.add("out"), 1500);
      setTimeout(() => card.remove(), 1950);
    } catch (e) {}
  };
  var r41sCnt = (g, k) => { const id = R41S_KEY[k]; if (id) r41sRelicFx(g, id); };
  // 미술팀 발동 시트(R41-P5S-Relic-FX-15): 2048×256 가로 8프레임 · 기준점 (128, 200) = 단비 발밑 · 15fps(4틱에 한 장). 받기 전(또는 MANIFEST 에 없으면)은 빛 고리만
  var R41S_SHEET = { fr: 8, w: 256, ax: 128, ay: 200, tpf: 4, k: 0.78 };
  var r41sSheet = (id) => r41Img("assets/fx/r41s_relic_" + id + ".webp");
  var r41sDraw = (g, S) => {
    const A = g.r41sAn, p = g.player;
    if (!A || !A.length || !p) return;
    const K = R41S_SHEET, sz = K.w * K.k;
    for (let i = 0; i < A.length; i++) {
      const a = A[i], im = r41sSheet(a.id);
      if (!im) continue;
      const f = Math.min(K.fr - 1, Math.floor(a.t / K.tpf));
      S.save();
      S.imageSmoothingEnabled = true;
      S.globalAlpha = 0.95;
      S.drawImage(im, f * K.w, 0, K.w, K.w, p.x - K.ax * K.k, p.z - (p.y || 0) - K.ay * K.k, sz, sz);
      S.restore();
      R41S_LOG.drawn[a.id] = (R41S_LOG.drawn[a.id] || 0) + 1;
    }
  };
  // 시트를 미리 받아 둔다(첫 발동 때 빈 프레임이 없게) — 끼운 성물만
  var r41sPreload = () => { if (R41S_CAMP) R40_SV.equippedRelics.forEach((id) => r41sSheet(id)); };
  // 숫자만 바뀌는 칠지도(15 HIT) · 태극기(체력 35% 이하)는 들어가는 순간 한 번
  var r41sWatch = (g, st) => {
    if (!g || !st) return 1;
    const c = r40Has("chilji") && st.combo >= 15;
    if (c && !g.r41sCh) r41sRelicFx(g, "chilji");
    g.r41sCh = c;
    const t = r40Has("taegukgi") && r40LowHp(st);
    if (t && !g.r41sTg) r41sRelicFx(g, "taegukgi");
    g.r41sTg = t;
    return 1;
  };
  var r41sBanner = () => {
    if (!R41S_CAMP) return;
    const eq = R40_SV.equippedRelics.map(r40RelicById).filter(Boolean);
    const have = R40_SV.unlockedRelics.length;
    if (!eq.length && !have) return;
    try {
      const old = document.getElementById("r41s-banner");
      if (old) old.remove();
      const bn = r41sEl("div");
      bn.id = "r41s-banner";
      bn.appendChild(r41sEl("div", "r41s-bh", "장착 성물"));
      if (eq.length) {
        R41S_LOG.banner++;
        R41S_LOG.bannerIds = eq.map((R) => R.id);
        eq.forEach((R) => {
          const row = r41sEl("div", "r41s-row");
          const tx = r41sEl("div");
          tx.appendChild(r41sEl("b", null, R.name));
          tx.appendChild(r41sEl("span", null, R.eff));
          row.appendChild(r41sIcon(R, "r41s-ic"));
          row.appendChild(tx);
          bn.appendChild(row);
        });
      } else {
        R41S_LOG.hint++;
        bn.appendChild(r41sEl("div", "r41s-none", "끼운 성물이 없어요 — 타이틀 「수장고」에서 끼울 수 있어요"));
      }
      document.body.appendChild(bn);
      setTimeout(() => bn.classList.add("out"), 2600);
      setTimeout(() => bn.remove(), 3150);
    } catch (e) {}
  };
  // 단비 옆 작은 아이콘(캠페인일 때만)
  var r41sDeckMini = () => {
    if (!R41S_CAMP) return null;
    const eq = R40_SV.equippedRelics.map(r40RelicById).filter(Boolean);
    if (!eq.length) return null;
    return React.createElement("div", { className: "r41s-deck", "data-testid": "deck-mini" }, eq.map((R) => {
      const url = r41HolyUrl(R.id);
      return React.createElement("span", { key: R.id, className: "r41s-mini", "data-r41s-mini": R.id, title: R.name + " — " + R.eff }, url ? React.createElement("img", { src: url, alt: R.name }) : R.icon);
    }));
  };
  // 캠페인 창 머리: 끼운 성물 줄 + 수장고로
  var r41sCampHead = () => {
    const eq = R40_SV.equippedRelics.map(r40RelicById).filter(Boolean);
    return React.createElement("div", { className: "r41s-camphead", "data-testid": "camp-head" },
      React.createElement("div", { className: "r41s-camptx" }, "깬 스테이지를 골라 다시 출격해요. 캠페인에서만 끼운 성물 효과가 켜져요."),
      React.createElement("div", { className: "r41s-camprow" },
        React.createElement("b", null, "끼운 성물"),
        eq.length ? eq.map((R) => React.createElement("span", { key: R.id, className: "r41s-campitem" }, r41HolyUrl(R.id) ? React.createElement("img", { src: r41HolyUrl(R.id), alt: "" }) : R.icon, R.name))
          : React.createElement("span", { className: "r41s-campnone" }, "없음"),
        React.createElement("button", { className: "r41s-campgo", "data-testid": "camp-vault", onClick: () => r41sGo(R41P_STUDY_URL + "?from=vault&t=" + Date.now() + "#vault") }, "수장고에서 바꾸기")));
  };
  // 훈련장 · 수장고로 넘어갈 때 한지색으로 덮고 간다(흰 화면 깜빡임 대신 장면 전환)
  var r41sGo = (url) => {
    try {
      const c = r41sEl("div");
      c.id = "r41s-cover";
      document.body.appendChild(c);
      requestAnimationFrame(() => c.classList.add("on"));
    } catch (e) {}
    setTimeout(() => { window.location.href = url; }, 260);
  };'''

OLD_ATK = '  var r40AtkK = (g, st) => r41BuffAtk() * '
NEW_ATK = '  var r40AtkK = (g, st) => r41sWatch(g, st) * r41BuffAtk() * '

OLD_SHOT = '  var r40ShotK = (g, s, p) => (r40Has("jangtae") && (s.vx > 0 ? -1 : 1) === p.facing ? 0.2 : 1)'
NEW_SHOT = '  var r40ShotK = (g, s, p) => (r40Has("jangtae") && (s.vx > 0 ? -1 : 1) === p.facing ? (r41sRelicFx(g, "jangtae"), 0.2) : 1)'

OLD_BOMB = '      if (!r40Has("uibomb")) return;\n      addTimer(9, () => {'
NEW_BOMB = '      if (!r40Has("uibomb")) return;\n      r41sRelicFx(g, "uibomb"); // [R41 P5] P5-S\n      addTimer(9, () => {'

OLD_TICK = '    const r40Tick = (g) => { // 매 PLAYING 틱(r39TickAll 에서)\n'
NEW_TICK = OLD_TICK + (
    '      if (g.r41sQ && g.r41sQ.length && g.player) { const p = g.player; g.r41sQ.splice(0).forEach((id) => { const F = R41S_FX[id]; if (!F) return; '
    'const sh = r41sSheet(id); addLight(p.x, p.z, (p.y || 0) + 60, sh ? 120 : 170, F[1], sh ? 0.55 : 0.8, 14); if (sh) { const A = g.r41sAn || (g.r41sAn = []); if (A.length >= 3) A.shift(); A.push({ id, t: 0 }); } else addShock(p.x, p.z, F[1], 140, 16); }); } // [R41 P5] P5-S 성물 발동: 미술팀 시트(있으면) + 빛 고리\n'
    '      if (g.r41sAn && g.r41sAn.length) { for (const a of g.r41sAn) a.t++; g.r41sAn = g.r41sAn.filter((a) => a.t < R41S_SHEET.fr * R41S_SHEET.tpf); } // [R41 P5] P5-S 시트 8프레임 = 32틱\n'
    '      if (!g.r40rush && !r40CineRef.current) { g.r41sBn = (g.r41sBn || 0) + 1; if (g.r41sBn === 2) r41sPreload(); if (g.r41sBn === 45) r41sBanner(); } // [R41 P5] P5-S 출격 배너(플레이 0.75초 뒤)\n')

OLD_SET = '      g.r40stageMaxCombo = 0;\n      g._r39stageLock = true;'
NEW_SET = '      g.r40stageMaxCombo = 0;\n      g.r41sBn = 0; g.r41sCh = g.r41sTg = false; g.r41sAn = []; // [R41 P5] P5-S\n      g._r39stageLock = true;'

OLD_NEW = '      g.r40stageMaxCombo = 0;\n      switchEraDirectly(1);'
NEW_NEW = '      g.r40stageMaxCombo = 0;\n      g.r41sBn = 0; g.r41sCh = g.r41sTg = false; g.r41sAn = []; R41S_CAMP = false; // [R41 P5] P5-S 새 게임 = 스토리(성물 끔) — 출격 · 이어하기는 r40ApplyPending 에서 다시 정한다\n      switchEraDirectly(1);'

OLD_GO1 = 'setTimeout(() => { window.location.href = R41P_STUDY_URL + "?from=game&t=" + Date.now(); }, 120);'
NEW_GO1 = 'r41sGo(R41P_STUDY_URL + "?from=game&t=" + Date.now()); /* [R41 P5] P5-S */'
OLD_GO2 = 'setTimeout(() => { window.location.href = R41P_STUDY_URL + "?from=vault&t=" + Date.now() + "#vault"; }, 120);'
NEW_GO2 = 'r41sGo(R41P_STUDY_URL + "?from=vault&t=" + Date.now() + "#vault"); /* [R41 P5] P5-S */'

OLD_DEV = '          r41p5r: () => {'
NEW_DEV = ('          r41p5s: (o) => { o = o || {}; const g = gameRef.current; if (o.fx) { R41S_LAST[o.fx] = null; r41sRelicFx(g, o.fx); } if (o.banner) r41sBanner(); '
           'return { camp: R41S_CAMP, has: r40Has(R40_SV.equippedRelics[0] || ""), mini: document.querySelectorAll("[data-r41s-mini]").length, log: JSON.parse(JSON.stringify(R41S_LOG)), slots: r40Slots(R40_SV), eq: R40_SV.equippedRelics.slice(), have: R40_SV.unlockedRelics.length, '
           'cards: document.querySelectorAll(".r41s-card").length, anim: (g.r41sAn || []).map((a) => a.id + ":" + a.t), sheets: Object.keys(R41S_FX).filter((id) => !!r41sSheet(id)).length, banner: !!document.getElementById("r41s-banner") }; }, // [R41 P5] P5-S 검증\n'
           + OLD_DEV)


# [5] 캠페인 전용
OLD_DRAW = '        // 신기전(성물 · 화차): 날아가는 불화살을 로켓 원화로\n'
NEW_DRAW = '        r41sDraw(g, S); // [R41 P5] P5-S 성물 발동 시트(단비 발밑)\n' + OLD_DRAW
OLD_HAS = '  var r40Has = (id) => R40_SV.equippedRelics.indexOf(id) >= 0;'
NEW_HAS = '  var r40Has = (id) => R41S_CAMP && R40_SV.equippedRelics.indexOf(id) >= 0; /* [R41 P5] P5-S 캠페인에서만 */'
OLD_RUN = 'equipped: R40_SV.equippedRelics.slice(),'
NEW_RUN = 'equipped: R40_SV.equippedRelics.slice(), camp: R41S_CAMP, /* [R41 P5] P5-S */'
OLD_RES = '        g.r40resumed = P.run;'
NEW_RES = '        g.r40resumed = P.run;\n        R41S_CAMP = !!P.run.camp; // [R41 P5] P5-S 캠페인에서 찍은 체크포인트만 성물 켬'
OLD_DEP = '        g.r40deployed = P.stage;'
NEW_DEP = '        g.r40deployed = P.stage;\n        R41S_CAMP = true; // [R41 P5] P5-S 캠페인 출격 = 성물 켬'
OLD_CHIP = '      const eq = R40_SV.equippedRelics;\n      if (!eq.length && !hud.r40br) return null;'
NEW_CHIP = '      const eq = R41S_CAMP ? R40_SV.equippedRelics : []; // [R41 P5] P5-S 캠페인에서만\n      if (!eq.length && !hud.r40br) return null;'
OLD_SLOT = 'r41lSlots(hud) /* [R41 P5] P5-L 성물 슬롯 */'
NEW_SLOT = 'r41lSlots(hud) /* [R41 P5] P5-L 성물 슬롯 */, r41sDeckMini() /* [R41 P5] P5-S 끼운 성물(캠페인) */'
OLD_CAMPTX = 'H40("div", { className: "text-[10px] text-slate-400 font-bold mb-1" }, "한능검 연표 두문자 — 카드를 눌러 해금된 스테이지로 바로 출격 · 금빛 = 클리어 · 등급 S/A/B/C · ⏳ 연표 봉인 성공/시도"),'
NEW_CAMPTX = 'r41sCampHead(), /* [R41 P5] P5-S 캠페인 머리 */'
OLD_LIB = '"data-testid": "library", "data-r40-scroll": "1" },'
NEW_LIB = '"data-testid": "library", "data-r40-scroll": "1", "data-r41s-camp": L.camp41 ? "1" : "0" },'
OLD_LIBH = '"📚 시공 서고", H40("span", {'
NEW_LIBH = 'L.camp41 ? "캠페인" : "📚 시공 서고", L.camp41 ? null : H40("span", {'
OLD_GIVE = 'r40give: (ids) => { r40Save('
NEW_GIVE = 'r40give: (ids) => { R41S_CAMP = !!(ids && ids.length); r40Save(' # 검증 훅: 성물을 주면 캠페인처럼 켠다(qa40 성물 효과 검사)
OLD_TOP1 = '/* [R41 P5] P5-R 수장고 */ React.createElement("button", {'
NEW_TOP1 = ('/* [R41 P5] P5-S 맨 윗줄 [캠페인 | 수장고] */ React.createElement("div", { className: "w-full max-w-xs grid grid-cols-2 gap-2", "data-r41s": "menu-top" }, '
            'React.createElement("button", { onClick: () => { sfx("ui"); setR40Lib({ tab: "campaign", camp41: true }); }, "data-testid": "campaign-btn", '
            'className: "w-full max-w-xs py-2 rounded-xl bg-slate-900/70 border border-amber-400/50 text-amber-200 font-black text-xs active:scale-95" }, '
            '"캠페인", React.createElement("span", { className: "text-[9px] font-bold opacity-70", style: { display: "block", marginTop: "3px" } }, "깬 스테이지 · 성물 효과 ON")), '
            '/* [R41 P5] P5-R 수장고 */ React.createElement("button", {')
OLD_TOP2 = '"수장고", React.createElement("span", { className: "text-[9px] font-bold opacity-70", style: { marginLeft: "8px" } }, "전장 성물 · 훈련장 유물")),\n        /* [R41 P5] P5-P 타이틀 메뉴 2×2'
NEW_TOP2 = '"수장고", React.createElement("span", { className: "text-[9px] font-bold opacity-70", style: { display: "block", marginTop: "3px" } }, "성물 끼우기 · 유물 보기"))),\n        /* [R41 P5] P5-P 타이틀 메뉴 2×2'


def apply_s(B):
    B.rep(OLD_SLOTS, NEW_SLOTS)
    B.rep(OLD_CNT, NEW_CNT)
    B.rep(OLD_ATK, NEW_ATK)
    B.rep(OLD_SHOT, NEW_SHOT)
    B.rep(OLD_BOMB, NEW_BOMB)
    B.rep(OLD_TICK, NEW_TICK)
    B.rep(OLD_SET, NEW_SET)
    B.rep(OLD_NEW, NEW_NEW)
    B.rep(OLD_GO1, NEW_GO1)
    B.rep(OLD_GO2, NEW_GO2)
    B.rep(OLD_DEV, NEW_DEV)
    for o, n in ((OLD_DRAW, NEW_DRAW), (OLD_HAS, NEW_HAS), (OLD_RUN, NEW_RUN), (OLD_RES, NEW_RES), (OLD_DEP, NEW_DEP), (OLD_CHIP, NEW_CHIP), (OLD_SLOT, NEW_SLOT),
                 (OLD_CAMPTX, NEW_CAMPTX), (OLD_LIB, NEW_LIB), (OLD_LIBH, NEW_LIBH), (OLD_GIVE, NEW_GIVE), (OLD_TOP1, NEW_TOP1), (OLD_TOP2, NEW_TOP2)):
        B.rep(o, n)
