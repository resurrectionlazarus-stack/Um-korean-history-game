// PHASE 3 visual check — gameplay set pieces (allies with real hitboxes · stage gimmicks · reskinned bosses).
X.v.go = async (st, zi) => { X.auto = true; await X.Q.stage(st); T.safe(true, true); X.Q.deployHero(2); G().stats.level = 6; await T.engage(zi); await T.ticks(30); };
X.v.mid = async () => { const g = G(); for (let i = 0; i < 120 && !g.enemies.some((e) => e.isMidBoss && e.state !== "DYING") && g.zoneState === "LOCKED" && !g.bossActive; i++) { for (const e of g.enemies) if (!e.isMidBoss && e.state !== "DYING") e.hp = 0; await T.ticks(8); } return g.enemies.find((e) => e.isMidBoss && e.state !== "DYING") || null; };
X.v.boss = async () => { const g = G(); for (let i = 0; i < 160 && !g.bossActive; i++) { for (const e of g.enemies) if (e.state !== "DYING") e.hp = 0; await T.ticks(8); } await T.ticks(170); return g.bossActive; };
X.v.stop = () => { X.auto = false; };
// ── ST.7 동래성 60초 수성전(HUD · 군민 · 물량)
await X.v.go(7, 0);
X.Q.botOn(); await T.ticks(420); X.Q.botOff();
X.v.ret = { siege: D.r41siege(), ally: D.r41ally(), alive: T.alive() }; X.v.stop();
//# SHOT play_st7_siege
X.auto = true; D.r41siegeSet(3300); await T.ticks(40);
X.v.ret = D.r41siege(); X.v.stop();
//# SHOT play_st7_siege_last10s
// ── ST.7 평양성 명 원군(예약 원화 없음 → 먹 실루엣)
await X.v.go(7, 1); await T.ticks(200);
X.v.ret = D.r41allies().map((a) => a.kind + ":" + a.pose); X.v.stop();
//# SHOT play_st7_pyongyang_ming
// ── ST.7 행주 화차
await X.v.go(7, 2); await T.ticks(330, () => G().r41x.hwacha && G().r41x.hwacha.n > 0); await T.ticks(12);
X.v.ret = G().r41x.hwacha; X.v.stop();
//# SHOT play_st7_hwacha
// ── ST.7 최종 보스 우키타
await X.v.go(7, 3); await X.v.boss();
X.v.ret = { hud: T.bossHud(), art: G().boss && G().boss._gaitA && G().boss._gaitA.name }; X.v.stop();
//# SHOT play_st7_boss_ukita
// ── ST.5 고창: 애술 + 맹호 견훤
await X.v.go(5, 1); await T.ticks(110);
X.v.ret = G().enemies.filter((e) => e.r41name).map((e) => e.r41name); X.v.stop();
//# SHOT play_st5_aesul
X.auto = true; { const m = await X.v.mid(); const g = G(); if (m) { g.player.x = m.x - 150; g.player.z = m.z; } await T.ticks(400, () => (G().r41x.tigerClaws || 0) >= 1); await T.ticks(6); }
X.v.ret = { claws: G().r41x.tigerClaws || 0 }; X.v.stop();
//# SHOT play_st5_tiger_gyeonhwon
// ── ST.5 일리천: 견훤(호랑이 오라) + 신검
await X.v.go(5, 3); await T.ticks(160);
X.v.ret = D.r41allies(); X.v.stop();
//# SHOT play_st5_ilicheon_gyeonhwon
X.auto = true; await X.v.boss(); await T.ticks(120);
X.v.ret = { hud: T.bossHud(), bossHits: D.r41ally().bossHits }; X.v.stop();
//# SHOT play_st5_boss_singeom
// ── ST.6 별무반 신기군 · 살리타이 결계 · 진포
await X.v.go(6, 1); await T.ticks(300, () => !!G().r41sweep); await T.ticks(18);
X.v.ret = G().r41x.byeol; X.v.stop();
//# SHOT play_st6_byeolmuban
await X.v.go(6, 2); { const m = await X.v.mid(); if (m) { m.hp = m.maxHp * 0.3; await T.ticks(30); } }
X.v.ret = D.r41bud(); X.v.stop();
//# SHOT play_st6_buddha_mongol
await X.v.go(6, 3); await T.ticks(340, () => G().r41x.jinpo && G().r41x.jinpo.n > 0); await T.ticks(26);
X.v.ret = G().r41x.jinpo; X.v.stop();
//# SHOT play_st6_jinpo
// ── ST.4 천문령 매복
await X.v.go(4, 2); await T.ticks(130); { const g = G(); g.player.x = g.r40sig.x - 150; g.player.z = g.r40sig.z; await T.ticks(8); }
X.v.ret = G().r40sig; X.v.stop();
//# SHOT play_st4_cheonmun_flag
X.auto = true; { const g = G(); g.player.x = g.r40sig.x; await T.ticks(16); }
X.v.ret = G().r40sig; X.v.stop();
//# SHOT play_st4_cheonmun_fire
// ── ST.8 1부 호란(설원) · 2부 양요(포수 · 어재연 · 미군 지휘관)
await X.v.go(11, 1); await T.ticks(120);
X.v.ret = D.r41info(); X.v.stop();
//# SHOT play_st8a_horan
await X.v.go(12, 2); X.Q.botOn({ reach: 300, every: 5 }); await T.ticks(200); X.Q.botOff();
X.v.ret = D.r41info(); X.v.stop();
//# SHOT play_st8b_eojaeyeon
X.auto = true; G().r39sealDone = true; await X.Q.toBoss(); await T.ticks(200);
X.v.ret = { hud: T.bossHud(), art: G().boss && G().boss._gaitA && G().boss._gaitA.name, ents: D.r40ents().map((e) => e.role) }; X.v.stop();
//# SHOT play_st8b_boss_us
// ── ST.9 우금치 농민군 돌격
await X.v.go(8, 3); await T.ticks(420);
X.v.ret = { nong: D.r41nong(), ally: D.r41ally() }; X.v.stop();
//# SHOT play_st9_ugeumchi_charge
X.auto = true; await T.ticks(240);
X.v.ret = { nong: D.r41nong(), ally: D.r41ally() }; X.v.stop();
//# SHOT play_st9_ugeumchi_charge2
// ── ST.10 김좌진 일제사격
await X.v.go(9, 2); await T.ticks(120); { const J = () => D.r41kjj(); const v0 = J().volleys || 0; await T.ticks(500, () => (J().volleys || 0) > v0); await T.ticks(4); }
X.v.ret = D.r41kjj(); X.v.stop();
//# SHOT play_st10_kimjwajin_volley
