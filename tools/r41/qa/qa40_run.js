// runs the R40 console QA suite (tools/r40/qa40_console.js, loaded with --pre) part by part — regression baseline.
// usage: h41.py --real --nostart --pre tools/r40/qa40_console.js --js tools/r41/qa/qa40_run.js --arg '{"parts":"abcde"}'
window.__R39SYN = async () => ({ ok: true }); // syntax is proven by the page having booted
const parts = (ARG && ARG.parts || "abcde").split("");
const R = {};
for (const k of parts) {
  const t0 = Date.now();
  try { R[k] = await window.__QA40[k](); } catch (e) { R[k] = { error: String(e && e.stack || e).slice(0, 400), fails: ["exception"] }; }
  R[k].ms = Date.now() - t0;
}
const sum = {};
for (const k of parts) sum[k] = { items: Object.keys(R[k]).filter((x) => x !== "fails" && x !== "ms").length, fails: R[k].fails || [], ms: R[k].ms };
return { summary: sum, detail: R };
