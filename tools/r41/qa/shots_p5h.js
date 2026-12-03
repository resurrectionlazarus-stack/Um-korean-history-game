// PHASE 5-H visual check — final ending 「시공의 보고(1945 → 2026)」 v2 key frames (8 shots · dark sumi-e graphic novel · ✦ hidden by overscan + corner ink).
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5h.js --dir <OUT> --fx hd
// Kim Jwa-jin navy coat captures: shots_p5h_kjj.js (separate browser — after the ending the stage loop no longer ticks).
X.auto = true; await X.Q.stage(10); await T.ticks(6);
await T.waitFor(() => D.r41p5h().img.every((s) => /:ready$/.test(s)), 15000);
D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
D.r40cine("liberation1945"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.waitFor(() => (D.r41cine().seen["liberation1945:0"] || 0) > 3, 6000);
D.r41gCineAt(0, 2.6); await T.frames(4);
X.v.ret = D.r41p5h().img; X.auto = false;
//# SHOT v1_guardians
X.auto = true; D.r41gCineAt(1, 2.6); await T.frames(3); X.auto = false;
//# SHOT v2_martyrs_gaze
X.auto = true; D.r41gCineAt(2, 2.8); await T.frames(3); X.auto = false;
//# SHOT v3_martyr_smile
X.auto = true; D.r41gCineAt(3, 3.0); await T.frames(3); X.v.ret = D.r41p5h().stat.year; X.auto = false;
//# SHOT v4_wipe_mid
X.auto = true; D.r41gCineAt(3, 6.0); await T.frames(3); X.v.ret = D.r41p5h().stat.year; X.auto = false;
//# SHOT v4b_seoul_2026
X.auto = true; D.r40cine("tribute"); await T.waitFor(() => D.r41cine().key === "tribute", 6000); await T.waitFor(() => (D.r41cine().seen["tribute:0"] || 0) > 3, 6000); D.r41gCineAt(0, 3.0); await T.frames(3); X.auto = false;
//# SHOT v5_port_quote
X.auto = true; D.r41gCineAt(1, 3.2); await T.frames(3); X.auto = false;
//# SHOT v6_seoul_night_back
X.auto = true; D.r41gCineAt(2, 0.4); await T.frames(3); X.auto = false;
//# SHOT v7a_xfade_to_kimgu
X.auto = true; D.r41gCineAt(2, 3.4); await T.frames(3); X.v.ret = D.r41p5h().stat.mark; X.auto = false;
//# SHOT v7_kimgu_full
X.auto = true; D.r41gCineAt(3, 2.8); await T.frames(3); X.auto = false;
//# SHOT v8_taeguk_title
