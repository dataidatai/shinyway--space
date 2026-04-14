#!/usr/bin/env python3
import http.server
import socketserver
import json
import subprocess
import os

PORT = 8002

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS for local testing if needed
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path == '/set-state':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length).decode('utf-8')
            try:
                data = json.loads(post_data)
                state = data.get('state', 'idle')
                detail = data.get('detail', '')
                
                # Path to set_state.py in Star-Office-UI
                set_state_script = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../Star-Office-UI/set_state.py')
                
                subprocess.run(['python3', set_state_script, state, detail])
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "ok"}).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(str(e).encode('utf-8'))
            return
            
        self.send_response(404)
        self.end_headers()

if __name__ == '__main__':
    # We must allow address reuse in case of fast restarts
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
        print(f"Server started on http://127.0.0.1:{PORT}")
        httpd.serve_forever()
