// PHASE 5-F visual check — 서희 담판 mini-game on the original art (no stick figures) · two-line caption.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5f.js --dir <OUT> --fx hd
X.auto = true; await X.Q.stage(6); await T.ticks(10);
D.r40noCine(false); D.r31autoQuiz(false);
D.r41mini(); await T.frames(20);
for (let i = 0; i < 30 && !(D.r41miniState() && D.r41miniState().round !== undefined); i++) { D.r40cineNext(); await T.frames(10); }
await T.frames(40); X.v.ret = { mini: D.r41p5f().stat.mini, fig: D.r41p5f().stat.fig }; X.auto = false;
//# SHOT f01_seohui_mini
X.auto = true; D.r41miniPick("ok"); await T.frames(30); X.v.ret = { phase: D.r41miniState() && D.r41miniState().phase }; X.auto = false;
//# SHOT f02_seohui_right
X.auto = true;
for (let i = 0; i < 40 && T.state() !== "PLAYING"; i++) { const s = T.state(); if (s === "CINEMA" || s === "SNIPE") D.r40cineSkip(); else if (s === "BRANCH") D.r40branchPick(0); else T.skipQuiz(); await T.frames(10); }
D.r40cine("open_st08"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.frames(60);
X.v.ret = { cap: document.querySelector('[data-testid="cinema-cap"]').innerText }; X.auto = false;
//# SHOT f03_caption_two_lines
