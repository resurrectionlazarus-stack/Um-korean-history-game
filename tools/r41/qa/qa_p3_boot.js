// R41 P3 — 11 display stages (+ the second leg of stage 8) boot with the right names, hero, boss, gun archetype, cutscene steps.
const Q = X.Q;
const out = { stages: [], save: null };
const PLAN = [[1, 1, 1], [2, 2, 1], [3, 3, 1], [4, 4, 1], [5, 5, 1], [6, 6, 1], [7, 7, 1], [8, 11, 1], [8, 12, 2], [9, 8, 1], [10, 9, 1], [11, 10, 1]];
for (const [no, id, leg] of (ARG && ARG.only ? PLAN.filter((p) => ARG.only.includes(p[1])) : PLAN)) {
  const st = await Q.stage(id);
  await T.ticks(30);
  const I = D.r41info();
  const A = D.r40art();
  const g = G();
  out.stages.push({ want: no, no: I.no, id: I.id, leg: I.leg, era: I.era, hero: I.hero, boss: I.boss, field: I.field, zones: I.zones.join(" / "), gun: I.gun, branch: I.branch, opening: I.opening, ending: I.ending, next: I.next, art: A.status, names: (A.names || []).length, fails: A.fails || null, state: T.state(), heroArt: g.player && g.player._poseLast ? g.player._poseLast.name : null });
}
out.save = D.r41save();
out.order = D.r41stage().order;
return out;
