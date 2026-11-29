// smoke: jump to a stage, engage zone 0, run 600 ticks, report density
const st = ARG && ARG.stage || 7;
const ok = await T.stage(st);
await T.engage(ARG && ARG.zone || 0);
let maxAlive = 0, sum = 0, n = 0;
for (let i = 0; i < 60; i++) { await T.ticks(10); const a = T.alive(); if (a > maxAlive) maxAlive = a; sum += a; n++; }
return { ok, snap: T.snap(), maxAlive, avgAlive: +(sum / n).toFixed(2) };
