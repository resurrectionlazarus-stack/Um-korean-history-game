# -*- coding: utf-8 -*-
"""Minimal Chrome DevTools Protocol client (headless Chrome, isolated throwaway profile).

Used by the X-ray collectors: real 1280x720 page screenshots and scripted measurements.
Nothing here touches the user's own browser profile: Chrome is started with its own --user-data-dir.
"""
import base64
import json
import os
import subprocess
import time
import urllib.request

import websocket  # websocket-client

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]


def find_browser():
    for p in CHROME_CANDIDATES:
        if os.path.exists(p):
            return p
    raise RuntimeError("no Chrome/Edge found")


class Browser:
    def __init__(self, profile_dir, port=9333, width=1280, height=720, headless=True):
        self.port = port
        self.exe = find_browser()
        args = [
            self.exe,
            "--remote-debugging-port=%d" % port,
            "--remote-allow-origins=*",
            "--user-data-dir=" + profile_dir,
            "--window-size=%d,%d" % (width, height),
            "--no-first-run", "--no-default-browser-check", "--disable-extensions",
            "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
            "--disable-backgrounding-occluded-windows", "--autoplay-policy=no-user-gesture-required",
            "--mute-audio", "--hide-scrollbars", "--force-device-scale-factor=1",
            "about:blank",
        ]
        if headless:
            args.insert(1, "--headless=new")
        # [R41] extra switches for experiments (e.g. R41_CHROME_ARGS="--disable-gpu-vsync --disable-frame-rate-limit")
        for extra in os.environ.get("R41_CHROME_ARGS", "").split():
            args.insert(1, extra)
        self.proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.version = None
        for _ in range(100):
            try:
                self.version = json.load(urllib.request.urlopen("http://127.0.0.1:%d/json/version" % port, timeout=1))
                break
            except Exception:
                time.sleep(0.2)
        if not self.version:
            raise RuntimeError("browser did not open its debugging port")

    def pages(self):
        return [t for t in json.load(urllib.request.urlopen("http://127.0.0.1:%d/json" % self.port, timeout=3)) if t.get("type") == "page"]

    def new_page(self, url="about:blank"):
        req = urllib.request.Request("http://127.0.0.1:%d/json/new?%s" % (self.port, url), method="PUT")
        t = json.load(urllib.request.urlopen(req, timeout=5))
        return Page(t["webSocketDebuggerUrl"])

    def first_page(self):
        return Page(self.pages()[0]["webSocketDebuggerUrl"])

    def close(self):
        try:
            self.proc.terminate()
            self.proc.wait(timeout=8)
        except Exception:
            try:
                self.proc.kill()
            except Exception:
                pass


class Page:
    def __init__(self, ws_url):
        self.ws = websocket.create_connection(ws_url, timeout=30)
        self._id = 0
        self.events = []
        self.console = []
        self.exceptions = []
        self.failed = []
        self.responses = []
        self.send("Page.enable")
        self.send("Runtime.enable")
        self.send("Network.enable")
        self.send("Log.enable")

    def _pump(self, msg):
        m = msg.get("method")
        if not m:
            return
        p = msg.get("params", {})
        if m == "Runtime.consoleAPICalled":
            self.console.append({"type": p.get("type"), "text": " ".join(str(a.get("value", a.get("description", ""))) for a in p.get("args", []))[:500]})
        elif m == "Runtime.exceptionThrown":
            d = p.get("exceptionDetails", {})
            self.exceptions.append((d.get("exception", {}) or {}).get("description", d.get("text", ""))[:500])
        elif m == "Log.entryAdded":
            e = p.get("entry", {})
            if e.get("level") == "error":
                self.console.append({"type": "log-error", "text": (e.get("text", "") + " " + e.get("url", ""))[:500]})
        elif m == "Network.loadingFailed":
            self.failed.append({"id": p.get("requestId"), "error": p.get("errorText"), "canceled": p.get("canceled")})
        elif m == "Network.responseReceived":
            r = p.get("response", {})
            self.responses.append((r.get("status"), r.get("url", "")[:200]))

    def send(self, method, params=None, timeout=120):
        self._id += 1
        mid = self._id
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        t0 = time.time()
        while True:
            if time.time() - t0 > timeout:
                raise TimeoutError(method)
            try:
                raw = self.ws.recv()
            except websocket.WebSocketTimeoutException:
                continue  # a long evaluate can stay silent for minutes; only the overall timeout above ends the wait
            msg = json.loads(raw)
            if msg.get("id") == mid:
                if "error" in msg:
                    raise RuntimeError("%s: %s" % (method, msg["error"]))
                return msg.get("result", {})
            self._pump(msg)

    def set_viewport(self, w, h, mobile=False, scale=1):
        self.send("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": scale, "mobile": mobile})

    def add_init_script(self, source):
        return self.send("Page.addScriptToEvaluateOnNewDocument", {"source": source})

    def navigate(self, url, wait=0.5):
        self.send("Page.navigate", {"url": url})
        time.sleep(wait)

    def ev(self, expr, timeout=120, await_promise=True):
        """Evaluate an expression (may be an async IIFE). Returns the JSON value."""
        r = self.send("Runtime.evaluate", {"expression": expr, "awaitPromise": await_promise, "returnByValue": True, "userGesture": True, "timeout": int(timeout * 1000)}, timeout=timeout + 10)
        if r.get("exceptionDetails"):
            d = r["exceptionDetails"]
            raise RuntimeError("JS: " + str((d.get("exception", {}) or {}).get("description", d.get("text")))[:800])
        return r.get("result", {}).get("value")

    def shot(self, path, fmt="jpeg", quality=88, clip=None):
        params = {"format": fmt, "captureBeyondViewport": False}
        if fmt == "jpeg":
            params["quality"] = quality
        if clip:
            params["clip"] = {"x": clip[0], "y": clip[1], "width": clip[2], "height": clip[3], "scale": 1}
        r = self.send("Page.captureScreenshot", params, timeout=60)
        data = base64.b64decode(r["data"])
        with open(path, "wb") as f:
            f.write(data)
        return len(data)

    def close(self):
        try:
            self.ws.close()
        except Exception:
            pass
