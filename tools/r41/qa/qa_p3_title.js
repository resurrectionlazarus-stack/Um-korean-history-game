// R41 P3 — title screen (run with --nostart): the library shows 11 campaign cards in display order.
const D0 = window.__RELIC_DEV;
const R = [];
const ck = (name, ok, detail) => R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail });
D0.r40lib("campaign");
await T.sleep(400);
const cards = [...document.querySelectorAll('[data-testid="campaign-row"] [data-stage]')].map((el) => ({ id: +el.getAttribute("data-stage"), open: el.getAttribute("data-unlocked"), txt: el.innerText.replace(/\s+/g, " ").slice(0, 60) }));
ck("시공 서고: 연표 카드 11장 · 화면 순서(8번 = 호란 · 양요) · STAGE 01~11", cards.length === 11 && cards.map((c) => c.id).join() === "1,2,3,4,5,6,7,11,8,9,10" && cards.every((c, i) => c.txt.includes("STAGE " + String(i + 1).padStart(2, "0"))), cards);
ck("시공 서고: 8번 카드 = 정-병-병인-신미(두 부 공통 사건 카드)", /정-병-병인-신미/.test((cards[7] || {}).txt || ""), cards[7]);
D0.r40lib("deck");
await T.sleep(300);
const deck = [...document.querySelectorAll('[data-testid="deck-grid"] [data-relic]')].map((el) => el.getAttribute("data-relic") + ":" + (el.innerText.match(/ST\.\d+/) || [""])[0]);
// P5-A: 13종(「의열단 폭탄」 = 광복 ST.11 클리어로 해금)
ck("성물 덱 13종 · 해금 스테이지 = 화면 번호(팔만대장경 호부 = ST.6 · 장태 = ST.9 · 태극기 = ST.10 · 의열단 폭탄 = ST.11)", deck.length === 13 && deck.includes("tripitaka:ST.6") && deck.includes("jangtae:ST.9") && deck.includes("taegukgi:ST.10") && deck.includes("uibomb:ST.11"), deck);
D0.r40lib("rush");
await T.sleep(200);
ck("시공 서고 탭 4개(연표 캠페인 · 성물 덱 · 시공의 균열 · 보스러시)", ["연표 캠페인", "성물 덱", "시공의 균열", "보스러시"].every((t) => document.body.innerText.includes(t)), null);
D0.r40lib(null);
return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
