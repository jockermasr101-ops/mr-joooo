#!/usr/bin/env python3
"""سيرفر محلي بيقلّد cleanUrls بتاع Vercel: /work → work.html أو work/index.html"""
import http.server, os, socketserver, sys

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8088


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def translate_path(self, path):
        p = super().translate_path(path.split("?")[0].split("#")[0])
        if os.path.isdir(p):
            idx = os.path.join(p, "index.html")
            if os.path.exists(idx):
                return idx
        if not os.path.exists(p):
            if os.path.exists(p + ".html"):
                return p + ".html"
            if os.path.exists(os.path.join(p, "index.html")):
                return os.path.join(p, "index.html")
        return p

    def log_message(self, *a):
        pass


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    print("serving on %d" % PORT)
    httpd.serve_forever()
