// dump the effective era object of stages (ARG.stages) — the text fields a stage inherits from its base era
const Q = X.Q;
const out = {};
for (const st of (ARG && ARG.stages || [5])) {
  await Q.stage(st);
  const line = D.r41texts().split("\n").find((l) => l.startsWith("eraObj: "));
  const E = JSON.parse(line.slice(8));
  const o = {};
  for (const k of ["name", "heroTitle", "heroCostumeDesc", "companionTitle", "companionDesc", "weaponName", "shieldName", "enemyName", "bossName", "hazardName", "ultName", "ultQuote", "essenceNotes", "speedQuiz"]) o[k] = E[k];
  out[st] = o;
}
return out;
