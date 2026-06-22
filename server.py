#!/usr/bin/env python3
"""Vending Dashboard Server with role-based APIs and shared live data."""

import http.server
import json
import os
import socket
import socketserver
import sys
import threading
import base64
import binascii
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse


BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"
ASSETS_DIR = BASE_DIR / "assets"
CUSTOM_ASSETS_DIR = ASSETS_DIR / "custom"
CUSTOMERS_FILE = DATA_DIR / "customers.json"
TRANSACTIONS_FILE = DATA_DIR / "transactions.json"
SETTINGS_FILE = DATA_DIR / "public_settings.json"
LOCK = threading.Lock()

ADMIN_EMAIL = "admin@iiee.edu"
ADMIN_PASSWORD = "admin"
MACHINE_API_KEY = os.getenv("MACHINE_API_KEY", "machine-demo-key")

DEMO_CUSTOMERS = [
    {
        "customer_number": "CUS001",
        "full_name": "Ahmed Khan",
        "email": "ahmed@demo.com",
        "phone": "0300-1111111",
        "password": "Ahmed@123",
        "height": 175,
        "weight": 72,
        "gender": "male",
        "total_visits": 2,
    },
    {
        "customer_number": "CUS002",
        "full_name": "Sara Ali",
        "email": "sara@demo.com",
        "phone": "0321-2222222",
        "password": "Sara@456",
        "height": 163,
        "weight": 58,
        "gender": "female",
        "total_visits": 5,
    },
    {
        "customer_number": "CUS003",
        "full_name": "Bilal Mahmood",
        "email": "bilal@demo.com",
        "phone": "0333-3333333",
        "password": "Bilal@789",
        "height": 180,
        "weight": 80,
        "gender": "male",
        "total_visits": 1,
    },
]

DEMO_TRANSACTIONS = [
    {
        "customer_number": "CUS001",
        "customer_name": "Ahmed Khan",
        "product_name": "Protein Shake",
        "amount": 150,
        "machine_id": "VM-001",
    },
    {
        "customer_number": "CUS001",
        "customer_name": "Ahmed Khan",
        "product_name": "Apple Juice",
        "amount": 80,
        "machine_id": "VM-002",
    },
    {
        "customer_number": "CUS002",
        "customer_name": "Sara Ali",
        "product_name": "Energy Bar",
        "amount": 120,
        "machine_id": "VM-001",
    },
    {
        "customer_number": "CUS002",
        "customer_name": "Sara Ali",
        "product_name": "Mineral Water",
        "amount": 50,
        "machine_id": "VM-001",
    },
    {
        "customer_number": "CUS002",
        "customer_name": "Sara Ali",
        "product_name": "Protein Shake",
        "amount": 150,
        "machine_id": "VM-003",
    },
    {
        "customer_number": "CUS002",
        "customer_name": "Sara Ali",
        "product_name": "Green Tea",
        "amount": 70,
        "machine_id": "VM-002",
    },
    {
        "customer_number": "CUS002",
        "customer_name": "Sara Ali",
        "product_name": "Nuts Pack",
        "amount": 200,
        "machine_id": "VM-001",
    },
    {
        "customer_number": "CUS003",
        "customer_name": "Bilal Mahmood",
        "product_name": "Mineral Water",
        "amount": 50,
        "machine_id": "VM-002",
    },
]


def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()


def clean_customer(customer):
    return {k: v for k, v in customer.items() if k != "password"}


def read_json(path, default):
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def write_json(path, payload):
    tmp_path = path.with_suffix(path.suffix + ".tmp")
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    tmp_path.replace(path)


def load_settings():
    with LOCK:
        return read_json(SETTINGS_FILE, {})


def save_settings(settings):
    with LOCK:
        write_json(SETTINGS_FILE, settings)


def ensure_data_files():
    DATA_DIR.mkdir(exist_ok=True)
    CUSTOM_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    if not CUSTOMERS_FILE.exists():
        seeded_customers = []
        for c in DEMO_CUSTOMERS:
            row = dict(c)
            row["created_at"] = utc_now_iso()
            seeded_customers.append(row)
        write_json(CUSTOMERS_FILE, seeded_customers)

    if not TRANSACTIONS_FILE.exists():
        seeded_txns = []
        for t in DEMO_TRANSACTIONS:
            row = dict(t)
            row["created_at"] = utc_now_iso()
            seeded_txns.append(row)
        write_json(TRANSACTIONS_FILE, seeded_txns)

    if not SETTINGS_FILE.exists():
        write_json(SETTINGS_FILE, {"logo_path": "", "updated_at": utc_now_iso()})


def load_store():
    with LOCK:
        customers = read_json(CUSTOMERS_FILE, [])
        transactions = read_json(TRANSACTIONS_FILE, [])
    return customers, transactions


def save_customers(customers):
    with LOCK:
        write_json(CUSTOMERS_FILE, customers)


def save_transactions(transactions):
    with LOCK:
        write_json(TRANSACTIONS_FILE, transactions)


def next_customer_number(customers):
    highest = 0
    for c in customers:
        raw = str(c.get("customer_number", ""))
        digits = "".join(ch for ch in raw if ch.isdigit())
        if digits:
            highest = max(highest, int(digits))
    return f"CUS{highest + 1:03d}"


def customer_transactions(transactions, customer_number):
    return [t for t in transactions if t.get("customer_number") == customer_number]


def summarize_customer(customer, transactions):
    txns = customer_transactions(transactions, customer.get("customer_number"))
    spent = sum(float(t.get("amount") or 0) for t in txns)
    summary = clean_customer(customer)
    summary["transaction_count"] = len(txns)
    summary["total_spent"] = spent
    summary["total_visits"] = customer.get("total_visits") or len(txns)
    return summary


def summarize_admin(customers, transactions):
    total_sales = sum(float(t.get("amount") or 0) for t in transactions)
    machines = {str(t.get("machine_id") or "").strip() for t in transactions if str(t.get("machine_id") or "").strip()}
    return {
        "active_machines": len(machines),
        "total_sales": total_sales,
        "active_users": len(customers),
        "healthy_items": 0,
        "total_orders": len(transactions),
    }


class VendingHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP request handler with API routes + static file serving."""

    def _send_json(self, payload, status=200):
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def _is_admin(self, email, password):
        return (email or "").strip().lower() == ADMIN_EMAIL and (password or "") == ADMIN_PASSWORD

    def _current_origin(self):
        forwarded_proto = (self.headers.get("x-forwarded-proto") or "").strip().lower()
        proto = forwarded_proto if forwarded_proto in {"http", "https"} else "http"
        host = self.headers.get("host") or "localhost"
        return f"{proto}://{host}"

    def do_GET(self):
        parsed = urlparse(self.path)

        if parsed.path == "/api/health":
            customers, transactions = load_store()
            return self._send_json(
                {
                    "ok": True,
                    "status": "running",
                    "time": utc_now_iso(),
                    "customers": len(customers),
                    "transactions": len(transactions),
                }
            )

        if parsed.path == "/api/public/settings":
            settings = load_settings()
            return self._send_json({
                "ok": True,
                "settings": {
                    "logo_path": settings.get("logo_path", ""),
                    "updated_at": settings.get("updated_at", "")
                }
            })

        if parsed.path == "/sitemap.xml":
            origin = self._current_origin().rstrip("/")
            now = datetime.now(timezone.utc).date().isoformat()
            xml = (
                "<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
                "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">"
                f"<url><loc>{origin}/</loc><lastmod>{now}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>"
                "</urlset>"
            ).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/xml; charset=utf-8")
            self.send_header("Content-Length", str(len(xml)))
            self.end_headers()
            self.wfile.write(xml)
            return

        if parsed.path == "/api/customer/profile":
            qs = parse_qs(parsed.query)
            customer_number = (qs.get("customer_number", [""])[0] or "").strip()
            password = (qs.get("password", [""])[0] or "").strip()
            customers, transactions = load_store()
            customer = next((c for c in customers if c.get("customer_number") == customer_number), None)

            if not customer or customer.get("password") != password:
                return self._send_json({"ok": False, "message": "Invalid customer credentials"}, 401)

            return self._send_json(
                {
                    "ok": True,
                    "customer": summarize_customer(customer, transactions),
                    "transactions": customer_transactions(transactions, customer_number),
                }
            )

        if parsed.path == "/api/customer/transactions":
            qs = parse_qs(parsed.query)
            customer_number = (qs.get("customer_number", [""])[0] or "").strip()
            password = (qs.get("password", [""])[0] or "").strip()
            customers, transactions = load_store()
            customer = next((c for c in customers if c.get("customer_number") == customer_number), None)

            if not customer or customer.get("password") != password:
                return self._send_json({"ok": False, "message": "Invalid customer credentials"}, 401)

            return self._send_json({"ok": True, "transactions": customer_transactions(transactions, customer_number)})

        if parsed.path == "/api/admin/customers":
            qs = parse_qs(parsed.query)
            email = (qs.get("email", [""])[0] or "").strip().lower()
            password = (qs.get("password", [""])[0] or "").strip()
            if not self._is_admin(email, password):
                return self._send_json({"ok": False, "message": "Admin access denied"}, 403)

            customers, transactions = load_store()
            response = [summarize_customer(c, transactions) for c in customers]
            return self._send_json({"ok": True, "source": "server", "customers": response})

        if parsed.path == "/api/admin/summary":
            qs = parse_qs(parsed.query)
            email = (qs.get("email", [""])[0] or "").strip().lower()
            password = (qs.get("password", [""])[0] or "").strip()
            if not self._is_admin(email, password):
                return self._send_json({"ok": False, "message": "Admin access denied"}, 403)
            customers, transactions = load_store()
            return self._send_json({"ok": True, "summary": summarize_admin(customers, transactions)})

        if self.path == "/":
            self.path = "/index.html"

        try:
            file_obj = self.send_head()
            if file_obj:
                self.copyfile(file_obj, self.wfile)
                file_obj.close()
        except Exception as exc:
            self.send_error(404, str(exc))

    def do_POST(self):
        parsed = urlparse(self.path)

        try:
            payload = self._read_json_body()
        except Exception:
            return self._send_json({"ok": False, "message": "Invalid JSON body"}, 400)

        if parsed.path == "/api/auth/admin-login":
            email = (payload.get("email") or "").strip().lower()
            password = (payload.get("password") or "").strip()
            if not self._is_admin(email, password):
                return self._send_json({"ok": False, "message": "Invalid admin credentials"}, 401)
            return self._send_json({"ok": True, "role": "admin", "email": ADMIN_EMAIL})

        if parsed.path == "/api/auth/customer-login":
            customer_number = (payload.get("customer_number") or "").strip().upper()
            password = (payload.get("password") or "").strip()
            customers, transactions = load_store()
            customer = next((c for c in customers if c.get("customer_number") == customer_number), None)

            if not customer or customer.get("password") != password:
                return self._send_json({"ok": False, "message": "Invalid customer number or password"}, 401)

            return self._send_json(
                {
                    "ok": True,
                    "role": "user",
                    "customer": summarize_customer(customer, transactions),
                    "transactions": customer_transactions(transactions, customer_number),
                }
            )

        if parsed.path == "/api/customer/profile":
            customer_number = (payload.get("customer_number") or "").strip().upper()
            password = (payload.get("password") or "").strip()
            customers, transactions = load_store()
            customer = next((c for c in customers if c.get("customer_number") == customer_number), None)
            if not customer or customer.get("password") != password:
                return self._send_json({"ok": False, "message": "Invalid customer credentials"}, 401)
            return self._send_json(
                {
                    "ok": True,
                    "customer": summarize_customer(customer, transactions),
                    "transactions": customer_transactions(transactions, customer_number),
                }
            )

        if parsed.path == "/api/customer/transactions":
            customer_number = (payload.get("customer_number") or "").strip().upper()
            password = (payload.get("password") or "").strip()
            customers, transactions = load_store()
            customer = next((c for c in customers if c.get("customer_number") == customer_number), None)
            if not customer or customer.get("password") != password:
                return self._send_json({"ok": False, "message": "Invalid customer credentials"}, 401)
            return self._send_json({"ok": True, "transactions": customer_transactions(transactions, customer_number)})

        if parsed.path == "/api/auth/customer-register":
            full_name = (payload.get("full_name") or "").strip()
            phone = (payload.get("phone") or "").strip()
            password = (payload.get("password") or "").strip()
            email = (payload.get("email") or "").strip() or None

            if not full_name or not phone or len(password) < 6:
                return self._send_json({"ok": False, "message": "Name, phone, and password(6+) are required"}, 400)

            customers, _ = load_store()
            customer_number = next_customer_number(customers)
            row = {
                "customer_number": customer_number,
                "full_name": full_name,
                "phone": phone,
                "password": password,
                "email": email,
                "height": payload.get("height"),
                "weight": payload.get("weight"),
                "gender": payload.get("gender") or None,
                "total_visits": 0,
                "created_at": utc_now_iso(),
            }

            customers.append(row)
            save_customers(customers)
            return self._send_json({"ok": True, "customer": clean_customer(row)})

        if parsed.path == "/api/admin/sync-customers":
            email = (payload.get("email") or "").strip().lower()
            password = (payload.get("password") or "").strip()
            if not self._is_admin(email, password):
                return self._send_json({"ok": False, "message": "Admin access denied"}, 403)

            incoming = payload.get("customers") or []
            if not isinstance(incoming, list):
                return self._send_json({"ok": False, "message": "customers must be an array"}, 400)

            customers, _ = load_store()
            by_id = {str(c.get("customer_number")): c for c in customers if c.get("customer_number")}
            inserted = 0
            updated = 0

            for raw in incoming:
                customer_number = str(raw.get("customer_number") or "").strip().upper()
                if not customer_number:
                    continue

                normalized = {
                    "customer_number": customer_number,
                    "full_name": raw.get("full_name") or customer_number,
                    "email": raw.get("email"),
                    "phone": raw.get("phone"),
                    "password": raw.get("password") or "12345",
                    "height": raw.get("height"),
                    "weight": raw.get("weight"),
                    "gender": raw.get("gender"),
                    "total_visits": raw.get("total_visits") or 0,
                    "created_at": raw.get("created_at") or utc_now_iso(),
                }

                if customer_number in by_id:
                    existing = by_id[customer_number]
                    existing.update({k: v for k, v in normalized.items() if v is not None})
                    updated += 1
                else:
                    customers.append(normalized)
                    by_id[customer_number] = normalized
                    inserted += 1

            save_customers(customers)
            return self._send_json({"ok": True, "inserted": inserted, "updated": updated})

        if parsed.path == "/api/admin/logo":
            email = (payload.get("email") or "").strip().lower()
            password = (payload.get("password") or "").strip()
            if not self._is_admin(email, password):
                return self._send_json({"ok": False, "message": "Admin access denied"}, 403)

            data_url = (payload.get("data_url") or "").strip()
            filename = (payload.get("filename") or "logo").strip().lower()

            if not data_url.startswith("data:image/") or "," not in data_url:
                return self._send_json({"ok": False, "message": "Invalid image payload"}, 400)

            try:
                header, b64_data = data_url.split(",", 1)
                mime = header.split(";", 1)[0].split(":", 1)[1]
                ext_map = {
                    "image/png": "png",
                    "image/jpeg": "jpg",
                    "image/jpg": "jpg",
                    "image/svg+xml": "svg",
                    "image/webp": "webp",
                }
                ext = ext_map.get(mime)
                if not ext:
                    return self._send_json({"ok": False, "message": "Only png/jpg/svg/webp are allowed"}, 400)

                blob = base64.b64decode(b64_data, validate=True)
                if len(blob) > 3 * 1024 * 1024:
                    return self._send_json({"ok": False, "message": "Logo must be <= 3MB"}, 400)

                out_name = f"logo.{ext}"
                out_path = CUSTOM_ASSETS_DIR / out_name
                with out_path.open("wb") as out_file:
                    out_file.write(blob)

                logo_path = f"/assets/custom/{out_name}"
                save_settings({
                    "logo_path": logo_path,
                    "file_name": filename,
                    "updated_at": utc_now_iso(),
                })

                return self._send_json({"ok": True, "logo_path": logo_path})
            except (ValueError, binascii.Error):
                return self._send_json({"ok": False, "message": "Could not decode image"}, 400)

        if parsed.path == "/api/machine/purchase":
            machine_key = (self.headers.get("x-machine-key") or payload.get("machine_key") or "").strip()
            if machine_key != MACHINE_API_KEY:
                return self._send_json({"ok": False, "message": "Machine API key invalid"}, 403)

            customer_number = (payload.get("customer_number") or "").strip().upper()
            product_name = (payload.get("product_name") or "").strip()
            machine_id = (payload.get("machine_id") or "VM-UNKNOWN").strip()

            try:
                amount = float(payload.get("amount") or 0)
            except (TypeError, ValueError):
                amount = 0

            if not customer_number or not product_name or amount <= 0:
                return self._send_json({"ok": False, "message": "customer_number, product_name and positive amount are required"}, 400)

            customers, transactions = load_store()
            customer = next((c for c in customers if c.get("customer_number") == customer_number), None)
            if not customer:
                return self._send_json({"ok": False, "message": "Customer not found"}, 404)

            txn = {
                "customer_number": customer_number,
                "customer_name": customer.get("full_name") or customer_number,
                "product_name": product_name,
                "amount": amount,
                "machine_id": machine_id,
                "created_at": utc_now_iso(),
            }

            customer["total_visits"] = int(customer.get("total_visits") or 0) + 1
            transactions.append(txn)

            with LOCK:
                write_json(CUSTOMERS_FILE, customers)
                write_json(TRANSACTIONS_FILE, transactions)

            return self._send_json({"ok": True, "transaction": txn, "customer": summarize_customer(customer, transactions)})

        return self._send_json({"ok": False, "message": "API route not found"}, 404)

    def send_head(self):
        path = self.translate_path(self.path)

        if os.path.isdir(path):
            index = os.path.join(path, "index.html")
            if os.path.exists(index):
                path = index
            else:
                return None

        try:
            file_obj = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        try:
            stat = os.fstat(file_obj.fileno())
            self.send_response(200)

            if path.endswith(".html"):
                self.send_header("Content-type", "text/html; charset=utf-8")
            elif path.endswith(".css"):
                self.send_header("Content-type", "text/css")
            elif path.endswith(".js"):
                self.send_header("Content-type", "application/javascript")
            elif path.endswith(".json"):
                self.send_header("Content-type", "application/json")
            elif path.endswith(".png"):
                self.send_header("Content-type", "image/png")
            elif path.endswith((".jpg", ".jpeg")):
                self.send_header("Content-type", "image/jpeg")
            elif path.endswith(".gif"):
                self.send_header("Content-type", "image/gif")
            elif path.endswith(".svg"):
                self.send_header("Content-type", "image/svg+xml")
            else:
                self.send_header("Content-type", "application/octet-stream")

            self.send_header("Content-Length", str(stat.st_size))
            self.send_header("Last-Modified", self.date_time_string(stat.st_mtime))
            self.end_headers()
            return file_obj
        except Exception:
            file_obj.close()
            raise

    def log_message(self, msg_format, *args):
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"[{timestamp}] {msg_format % args}")


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


def get_lan_ip():
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.connect(("8.8.8.8", 80))
        ip = sock.getsockname()[0]
        sock.close()
        return ip
    except Exception:
        return "127.0.0.1"


def start_server():
    os.chdir(BASE_DIR)
    ensure_data_files()

    env_port = os.getenv("PORT", "").strip()
    port_candidates = [int(env_port)] if env_port.isdigit() else [3000, 5000, 7000, 8080]

    for port in port_candidates:
        try:
            with ThreadingTCPServer(("", port), VendingHandler) as httpd:
                lan_ip = get_lan_ip()
                print("\n✅ SERVER RUNNING!")
                print(f"🌐 Local: http://localhost:{port}")
                print(f"📱 Mobile (same Wi-Fi): http://{lan_ip}:{port}")
                print(f"🔐 Admin: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
                print("⏹️  Ctrl+C to stop\n")
                httpd.serve_forever()
        except OSError:
            continue
        except KeyboardInterrupt:
            print("\n✅ Server stopped")
            sys.exit(0)
        except Exception as exc:
            print(f"❌ Error: {exc}")
            sys.exit(1)

    print("❌ All ports are in use! Please close other applications.")
    sys.exit(1)


if __name__ == "__main__":
    start_server()

