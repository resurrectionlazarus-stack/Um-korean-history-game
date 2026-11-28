#!/usr/bin/env python3
"""Test helper: receives canvas captures from the game page (POST /save?name=xxx.jpg) and writes them to a folder.
Usage: python -I shot_server.py <out_dir> [port=8049]   — binds 127.0.0.1 only, accepts [A-Za-z0-9_.-] names, 8 MB max.
The built-in browser pane is too narrow to judge art from screenshots, so QA reads the game canvas itself."""
import os, re, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

out = sys.argv[1]
port = int(sys.argv[2]) if len(sys.argv) > 2 else 8049
os.makedirs(out, exist_ok=True)


class H(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()

    def do_POST(self):
        q = parse_qs(urlparse(self.path).query)
        name = (q.get("name") or ["shot.jpg"])[0]
        n = int(self.headers.get("Content-Length") or 0)
        if not re.fullmatch(r"[A-Za-z0-9_.-]{1,80}", name) or n <= 0 or n > 8 << 20:
            self.send_response(400); self._cors(); self.end_headers(); return
        with open(os.path.join(out, name), "wb") as f:
            f.write(self.rfile.read(n))
        self.send_response(200); self._cors(); self.end_headers(); self.wfile.write(b"ok")

    def log_message(self, *a):
        pass


HTTPServer(("127.0.0.1", port), H).serve_forever()
