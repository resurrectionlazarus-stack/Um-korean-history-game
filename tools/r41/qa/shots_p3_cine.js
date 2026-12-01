// PHASE 3 visual check — the 12 new code-drawn cutscenes (19 shots) + the Seo Hui negotiation mini-game (ask / wrong / right).
X.v.cine = async (key, i) => {
  X.auto = true;
  if (i === 0) { D.r40cineSkip(); await T.frames(6); D.r40cine(key); await T.frames(10); }
  else { D.r40cineNext(); await T.frames(4); }
  await T.frames(150); // ≈ 2.5 s into the shot
  X.auto = false;
  const s = D.r40cineState();
  X.v.ret = { key: s.key, i: s.i, n: s.n, state: s.state };
};
X.auto = true;
await X.Q.stage(6);
T.safe(true, true);
await X.v.cine("samgukyusa", 0);
//# SHOT cine_samgukyusa_1
await X.v.cine("samgukyusa", 1);
//# SHOT cine_samgukyusa_2
await X.v.cine("daeyaseong", 0);
//# SHOT cine_daeyaseong_1
await X.v.cine("daeyaseong", 1);
//# SHOT cine_daeyaseong_2
await X.v.cine("cheonghaejin", 0);
//# SHOT cine_cheonghaejin
await X.v.cine("balhae_found", 0);
//# SHOT cine_balhae_found
await X.v.cine("gochang", 0);
//# SHOT cine_gochang
await X.v.cine("gwibu", 0);
//# SHOT cine_gwibu
await X.v.cine("seohui", 0);
//# SHOT cine_seohui_1
await X.v.cine("seohui", 1);
//# SHOT cine_seohui_2
await X.v.cine("seohui_win", 0);
//# SHOT cine_seohui_win
await X.v.cine("seohui_end", 0);
//# SHOT cine_seohui_end
await X.v.cine("imjin_despair", 0);
//# SHOT cine_imjin_despair_1
await X.v.cine("imjin_despair", 1);
//# SHOT cine_imjin_despair_2
await X.v.cine("imjin_despair", 2);
//# SHOT cine_imjin_despair_3
await X.v.cine("yisunsin", 0);
//# SHOT cine_yisunsin_1
await X.v.cine("yisunsin", 1);
//# SHOT cine_yisunsin_2
await X.v.cine("yisunsin", 2);
//# SHOT cine_yisunsin_3
await X.v.cine("bridge230", 0);
//# SHOT cine_bridge230
X.auto = true;
D.r40cineSkip(); await T.frames(10);
D.r41mini(); await T.frames(20);
for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
await T.frames(40);
X.auto = false;
X.v.ret = D.r41miniState();
//# SHOT mini_seohui_ask
X.auto = true;
D.r41miniPick("no"); await T.frames(30);
X.auto = false;
X.v.ret = D.r41miniState();
//# SHOT mini_seohui_wrong
X.auto = true;
await T.frames(130);
D.r41miniPick("ok"); await T.frames(40);
X.auto = false;
X.v.ret = D.r41miniState();
//# SHOT mini_seohui_right
X.auto = true;
D.r40cineSkip(); await T.frames(10);
