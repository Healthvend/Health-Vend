#!/usr/bin/env python3
"""
Start Vending Dashboard Server
"""
import os
import sys
import json
import http.server
import socketserver
from pathlib import Path
from datetime import datetime
import urllib.parse

# Change to project directory
project_dir = Path(__file__).parent.absolute()
os.chdir(project_dir)
print(f"Working directory: {project_dir}")

# Check for API handler
try:
    from api_handler import APIHandler
    print("✅ API Handler loaded")
except Exception as e:
    print(f"❌ Failed to load API Handler: {e}")
    sys.exit(1)

class VendingDashboardHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        
        # API routes
        if path.startswith('/api/'):
            self.handle_api(path)
            return
        
        # Dashboard route
        if path in ['/', '/dashboard', '/dashboard.html']:
            self.serve_file('dashboard.html')
            return
        
        # Static files
        self.serve_static(path)
    
    def handle_api(self, path):
        api = APIHandler()
        try:
            if path == '/api/health':
                data = api.health_check()
            elif path == '/api/stats':
                data = api.get_stats()
            elif path == '/api/products':
                data = api.get_products()
            elif path == '/api/inventory':
                data = api.get_inventory()
            elif path == '/api/transactions':
                data = api.get_transactions()
            else:
                data = {'error': 'Not found'}
            
            self.send_json(data)
        except Exception as e:
            print(f"API Error: {e}")
            self.send_json({'error': str(e)})
    
    def serve_file(self, filename):
        try:
            path = project_dir / filename
            if path.exists():
                with open(path, 'rb') as f:
                    data = f.read()
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', len(data))
                self.end_headers()
                self.wfile.write(data)
            else:
                self.send_error(404, f'{filename} not found')
        except Exception as e:
            self.send_error(500, str(e))
    
    def serve_static(self, path):
        file_path = project_dir / path.lstrip('/')
        
        if file_path.exists() and file_path.is_file():
            try:
                with open(file_path, 'rb') as f:
                    data = f.read()
                
                # Determine content type
                ext = file_path.suffix
                types = {'.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg'}
                content_type = types.get(ext, 'application/octet-stream')
                
                self.send_response(200)
                self.send_header('Content-Type', content_type)
                self.send_header('Content-Length', len(data))
                self.end_headers()
                self.wfile.write(data)
            except Exception as e:
                self.send_error(500, str(e))
        else:
            self.send_error(404, f'{path} not found')
    
    def send_json(self, data):
        json_data = json.dumps(data, default=str).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', len(json_data))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json_data)

if __name__ == '__main__':
    PORT = int(os.getenv('API_PORT', 8000))
    
    print(f"""
╔═══════════════════════════════════════════════════════╗
║   VENDING DASHBOARD - Running                        ║
╚═══════════════════════════════════════════════════════╝

📊 Open: http://localhost:{PORT}/
🔌 API:   http://localhost:{PORT}/api/health

Press Ctrl+C to stop.
    """)
    
    try:
        with socketserver.TCPServer(("", PORT), VendingDashboardHandler) as httpd:
            print(f"✅ Server listening on port {PORT}...\n")
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n✋ Server stopped")
    except Exception as e:
        print(f"❌ Error: {e}")
