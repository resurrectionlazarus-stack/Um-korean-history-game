#!/usr/bin/env python3
"""Local play server for the build folder - sturdier than `python -m http.server`.

usage: python tools/r40/final/play_server.py shinsi-R40 8047
 - listen backlog 128. http.server's default is 5; on Windows a burst of parallel connections beyond that is answered
   with "connection refused" (the browser console shows net::ERR_CONNECTION_REFUSED and the request never reaches the log).
 - HTTP/1.1 keep-alive: the browser reuses its 6 connections instead of opening a new one for every file.
 - Cache-Control: no-cache - the browser revalidates every file (304 when unchanged), so a new build is picked up at once.
 - binds 127.0.0.1 only. The access log goes to stderr in the same format as http.server (tools/r40/final/server_log.py reads it)."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        # always revalidate (304 when unchanged): a replaced build file is never served stale from the browser cache
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class Server(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R40"
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8047
    httpd = Server(("127.0.0.1", port), partial(Handler, directory=root))
    print("serving %s at http://127.0.0.1:%d/ (Ctrl+C to stop)" % (root, port), flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
