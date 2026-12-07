/* [신시 앱 전용 — 웹판에는 들어가지 않는다 · tools/app/build_www.py 가 www/vendor/app-fetch.js 로 넣는다]
   Capacitor iOS 는 mp3 · wav 같은 미디어 파일을 「HTTP 응답이 아닌 것」으로 내준다 → fetch 의 r.status 가 0, r.ok 가 false.
   게임은 r.ok 가 아니면 받기 실패로 본다 → 타이틀 곡 · 효과음이 전부 무음이고 스테이지는 예비 합성 음악만 났다(빌드 4 실기기).
   여기서는 미디어 파일만: 상태 0 이어도 내용이 있으면 200 응답으로 다시 싸서 돌려준다. 그래도 안 되면 XHR 로 한 번 더 받는다. */
(function () {
  var F = window.fetch;
  if (!F || window.__shinsiFetch) return;
  var S = window.__shinsiFetch = { pass: 0, fixed: 0, xhr: 0, fail: 0 };
  var MEDIA = /\.(mp3|wav|ogg|m4a|aac|flac|mp4|webm)(\?|#|$)/i;
  function wrap(buf, type) {
    return new Response(buf, { status: 200, statusText: "OK", headers: { "Content-Type": type || "application/octet-stream" } });
  }
  function viaXhr(url) {
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest();
      x.open("GET", url, true);
      x.responseType = "arraybuffer";
      x.onload = function () {
        var b = x.response;
        if (b && b.byteLength > 0 && (x.status === 0 || (x.status >= 200 && x.status < 300))) { S.xhr++; ok(wrap(b, x.getResponseHeader("Content-Type"))); }
        else { S.fail++; no(new TypeError("media xhr " + x.status)); }
      };
      x.onerror = function () { S.fail++; no(new TypeError("media xhr error")); };
      x.send();
    });
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || String(input);
    if (!MEDIA.test(url) || (init && init.method && String(init.method).toUpperCase() !== "GET")) return F.apply(this, arguments);
    return F.apply(this, arguments).then(function (r) {
      if (r.ok) { S.pass++; return r; }
      if (r.status !== 0) return r; // 진짜 404 등은 그대로 실패
      return r.arrayBuffer().then(function (b) {
        if (b && b.byteLength > 0) { S.fixed++; return wrap(b, r.headers && r.headers.get("Content-Type")); }
        return viaXhr(url);
      }, function () { return viaXhr(url); });
    }, function () { return viaXhr(url); });
  };
})();
