#!/usr/bin/env python3
"""VENDING DASHBOARD - SIMPLE SERVER - PORT 9000"""

import http.server
import socketserver
import os
import socket
import json
import urllib.request
import urllib.error

PORT = 9000


def load_local_env_file():
    """Load simple KEY=VALUE pairs from local .env into process env."""
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env')
    if not os.path.exists(env_path):
        return

    try:
        with open(env_path, 'r', encoding='utf-8') as f:
            for raw_line in f:
                line = raw_line.strip()
                if not line or line.startswith('#') or '=' not in line:
                    continue
                key, value = line.split('=', 1)
                key = key.strip()
                value = value.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = value
    except Exception:
        # Non-fatal: server can still run even if .env parsing fails.
        pass


def find_available_port(start_port):
    """Return the first available TCP port at or above start_port."""
    port = start_port
    while True:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            if sock.connect_ex(("127.0.0.1", port)) != 0:
                return port
        port += 1


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def sync_customers_to_supabase(customers):
    """Upsert customer rows to Supabase using server-side credentials."""
    supabase_url = os.getenv("SUPABASE_URL", "https://achejbhaihhbmcloijqb.supabase.co").rstrip("/")
    service_key = os.getenv("SUPABASE_SERVICE_KEY", "").strip()
    anon_key = os.getenv("SUPABASE_ANON_KEY", "").strip()

    # Prefer service role key for reliable insert/update bypassing RLS.
    active_key = service_key or anon_key
    if not active_key or active_key.lower().startswith("your-service-key"):
        return {
            "success": False,
            "error": "SUPABASE_SERVICE_KEY is missing. Add it in .env and restart server."
        }

    payload = []
    for idx, c in enumerate(customers, start=1):
        customer_id = c.get("customer_id") or c.get("customer_number") or f"CUS{idx:03d}"
        height = int(c.get("height") or 170)
        weight = int(c.get("weight") or 70)
        height_m = max(height, 1) / 100.0
        bmi = round(weight / (height_m * height_m), 2)
        payload.append({
            "id": int(c.get("id") or idx),
            "customer_id": str(customer_id),
            "password": str(c.get("password") or "12345"),
            "age": int(c.get("age") or 25),
            "height": height,
            "weight": weight,
            "bmi": float(c.get("bmi") or bmi),
            "gender": str(c.get("gender") or "male")
        })

    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{supabase_url}/rest/v1/customers",
        data=body,
        method="POST",
        headers={
            "apikey": active_key,
            "Authorization": f"Bearer {active_key}",
            "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates,return=representation"
        }
    )

    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8") if resp else "[]"
            data = json.loads(raw) if raw else []
            return {
                "success": True,
                "inserted": len(data) if isinstance(data, list) else len(payload),
                "data": data if isinstance(data, list) else payload
            }
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8") if e.fp else str(e)
        return {
            "success": False,
            "error": f"Supabase HTTP {e.code}",
            "detail": detail
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

class Handler(http.server.SimpleHTTPRequestHandler):
    def _send_json(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == '/':
            self.path = '/index.html'
        return super().do_GET()

    def do_POST(self):
        if self.path.rstrip("/") != "/api/admin/sync-customers":
            self._send_json(404, {"success": False, "error": "Endpoint not found"})
            return

        try:
            content_len = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(content_len).decode("utf-8") if content_len > 0 else "{}"
            data = json.loads(body) if body else {}
            customers = data.get("customers", [])
            if not isinstance(customers, list) or len(customers) == 0:
                self._send_json(400, {"success": False, "error": "customers array is required"})
                return

            result = sync_customers_to_supabase(customers)
            status = 200 if result.get("success") else 500
            self._send_json(status, result)
        except json.JSONDecodeError:
            self._send_json(400, {"success": False, "error": "Invalid JSON"})
        except Exception as e:
            self._send_json(500, {"success": False, "error": str(e)})

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

os.chdir(os.path.dirname(os.path.abspath(__file__)))
load_local_env_file()

selected_port = find_available_port(PORT)

try:
    with ReusableTCPServer(("", selected_port), Handler) as httpd:
        print(f"\n✅ SERVER RUNNING!")
        print(f"📍 Open: http://localhost:{selected_port}")
        print(f"🔐 Admin: admin@iiee.edu / admin")
        print(f"👤 User:  user@iiee.edu / 12345")
        print(f"⏹️  Ctrl+C to stop\n")
        httpd.serve_forever()
except Exception as e:
    print(f"❌ Error: {e}")
