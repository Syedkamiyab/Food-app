import http.server
import socketserver
import json
import sqlite3
import os
import re
import bcrypt
import jwt
import datetime
from urllib.parse import urlparse, parse_qs

PORT = 8000
SECRET_KEY = "biterush_super_secret_key_12345"
DB_DIR = os.path.dirname(os.path.abspath(__file__))

DB_FILE = os.path.join(DB_DIR, "biterush.db")

def init_tables():
    """Ensure orders and order_items tables are initialized along with core tables."""
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    # Core tables in case seeder hasn't run yet
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS restaurants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        cuisine TEXT NOT NULL,
        image TEXT,
        rating REAL DEFAULT 4.5,
        reviews INTEGER DEFAULT 0,
        delivery_time TEXT DEFAULT '20-30 min',
        delivery_fee REAL DEFAULT 0.0,
        featured INTEGER DEFAULT 0
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        restaurant_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        image TEXT,
        FOREIGN KEY (restaurant_id) REFERENCES restaurants (id) ON DELETE CASCADE
    )
    """)

    # Checkout & Orders tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        address TEXT NOT NULL,
        subtotal REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        tax REAL NOT NULL,
        grand_total REAL NOT NULL,
        coupon TEXT,
        status TEXT DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        menu_item_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL
    )
    """)

    conn.commit()
    conn.close()
    print("SQLite schemas verified & initialized.")


class BiteRushHandler(http.server.BaseHTTPRequestHandler):
    def send_cors_headers(self, status=200, content_type="application/json"):
        self.send_response(status)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Content-Type", content_type)
        self.end_headers()

    def do_OPTIONS(self):
        """Respond to preflight requests smoothly."""
        self.send_cors_headers(204, "text/plain")

    def authenticate_request(self, required_role=None):
        """Verify the JWT token in authorization headers."""
        auth_header = self.headers.get("Authorization")
        if not auth_header:
            self.send_cors_headers(401)
            self.wfile.write(json.dumps({"detail": "Missing Authorization Header"}).encode("utf-8"))
            return None

        try:
            parts = auth_header.split(" ")
            if len(parts) != 2 or parts[0].lower() != "bearer":
                self.send_cors_headers(401)
                self.wfile.write(json.dumps({"detail": "Invalid Authorization Header Format"}).encode("utf-8"))
                return None

            token = parts[1]
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            
            # Check role if required
            if required_role and payload.get("role") != required_role:
                self.send_cors_headers(403)
                self.wfile.write(json.dumps({"detail": f"Forbidden: Requires {required_role} role"}).encode("utf-8"))
                return None
                
            return payload
        except jwt.ExpiredSignatureError:
            self.send_cors_headers(401)
            self.wfile.write(json.dumps({"detail": "Token has expired"}).encode("utf-8"))
            return None
        except jwt.InvalidTokenError:
            self.send_cors_headers(401)
            self.wfile.write(json.dumps({"detail": "Invalid Token"}).encode("utf-8"))
            return None


    def do_GET(self):
        conn = sqlite3.connect(DB_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        parsed_url = urlparse(self.path)
        path = parsed_url.path
        query = parse_qs(parsed_url.query)

        try:
            # 1. GET /api/restaurants
            if path == "/api/restaurants" or path == "/api/restaurants/":
                cursor.execute("SELECT * FROM restaurants")
                rows = cursor.fetchall()
                data = [dict(r) for r in rows]
                self.send_cors_headers(200)
                self.wfile.write(json.dumps(data).encode("utf-8"))

            # 2. GET /api/restaurants/{id}/menu
            elif re.match(r"^/api/restaurants/(\d+)/menu/?$", path):
                match = re.match(r"^/api/restaurants/(\d+)/menu/?$", path)
                restaurant_id = int(match.group(1))
                cursor.execute("SELECT * FROM menu_items WHERE restaurant_id = ?", (restaurant_id,))
                rows = cursor.fetchall()
                data = [dict(r) for r in rows]
                self.send_cors_headers(200)
                self.wfile.write(json.dumps(data).encode("utf-8"))

            # 2.5 GET /api/restaurants/{id}/orders
            elif re.match(r"^/api/restaurants/(\d+)/orders/?$", path):
                if not self.authenticate_request("restaurant"):
                    return
                match = re.match(r"^/api/restaurants/(\d+)/orders/?$", path)
                restaurant_id = int(match.group(1))
                
                status_val = query.get("status", [None])[0]
                
                if status_val:
                    cursor.execute("""
                        SELECT DISTINCT o.* FROM orders o
                        JOIN order_items oi ON o.id = oi.order_id
                        JOIN menu_items mi ON oi.menu_item_id = mi.id
                        WHERE mi.restaurant_id = ? AND o.status = ?
                        ORDER BY o.id DESC
                    """, (restaurant_id, status_val))
                else:
                    cursor.execute("""
                        SELECT DISTINCT o.* FROM orders o
                        JOIN order_items oi ON o.id = oi.order_id
                        JOIN menu_items mi ON oi.menu_item_id = mi.id
                        WHERE mi.restaurant_id = ?
                        ORDER BY o.id DESC
                    """, (restaurant_id,))
                
                orders = [dict(r) for r in cursor.fetchall()]
                for order in orders:
                    cursor.execute("""
                        SELECT oi.* FROM order_items oi
                        JOIN menu_items mi ON oi.menu_item_id = mi.id
                        WHERE oi.order_id = ? AND mi.restaurant_id = ?
                    """, (order["id"], restaurant_id))
                    order["items"] = [dict(i) for i in cursor.fetchall()]
                
                self.send_cors_headers(200)
                self.wfile.write(json.dumps(orders).encode("utf-8"))

            # 3. GET /api/restaurants/{id}
            elif re.match(r"^/api/restaurants/(\d+)/?$", path):
                match = re.match(r"^/api/restaurants/(\d+)/?$", path)
                restaurant_id = int(match.group(1))
                cursor.execute("SELECT * FROM restaurants WHERE id = ?", (restaurant_id,))
                row = cursor.fetchone()
                if row:
                    self.send_cors_headers(200)
                    self.wfile.write(json.dumps(dict(row)).encode("utf-8"))
                else:
                    self.send_cors_headers(404)
                    self.wfile.write(json.dumps({"detail": "Restaurant not found"}).encode("utf-8"))

            # 4. GET /api/orders
            elif path == "/api/orders" or path == "/api/orders/":
                if not self.authenticate_request():
                    return
                cursor.execute("SELECT * FROM orders ORDER BY id DESC")
                orders = [dict(r) for r in cursor.fetchall()]
                for order in orders:
                    cursor.execute("SELECT * FROM order_items WHERE order_id = ?", (order["id"],))
                    order["items"] = [dict(i) for i in cursor.fetchall()]
                self.send_cors_headers(200)
                self.wfile.write(json.dumps(orders).encode("utf-8"))

            # 4.5 GET /api/orders/{id}
            elif re.match(r"^/api/orders/(\d+)/?$", path):
                if not self.authenticate_request():
                    return
                match = re.match(r"^/api/orders/(\d+)/?$", path)
                order_id = int(match.group(1))
                cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
                row = cursor.fetchone()
                if row:
                    order = dict(row)
                    cursor.execute("SELECT * FROM order_items WHERE order_id = ?", (order_id,))
                    order["items"] = [dict(i) for i in cursor.fetchall()]
                    self.send_cors_headers(200)
                    self.wfile.write(json.dumps(order).encode("utf-8"))
                else:
                    self.send_cors_headers(404)
                    self.wfile.write(json.dumps({"detail": "Order not found"}).encode("utf-8"))

            else:
                self.send_cors_headers(404)
                self.wfile.write(json.dumps({"detail": "Endpoint not found"}).encode("utf-8"))

        except Exception as e:
            self.send_cors_headers(500)
            self.wfile.write(json.dumps({"detail": str(e)}).encode("utf-8"))
        finally:
            conn.close()

    def do_POST(self):
        conn = sqlite3.connect(DB_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        parsed_url = urlparse(self.path)
        path = parsed_url.path

        try:
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(body) if body else {}

            # 0.1 POST /api/register (User Registration)
            if path == "/api/register" or path == "/api/register/":
                fullName = payload.get("fullName")
                email = payload.get("email")
                password = payload.get("password")
                role = payload.get("role", "customer")

                if not (fullName and email and password and role):
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "All fields (fullName, email, password, role) are required"}).encode("utf-8"))
                    return

                cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
                if cursor.fetchone():
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "Email already registered"}).encode("utf-8"))
                    return

                password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

                cursor.execute("""
                    INSERT INTO users (fullName, email, password_hash, role)
                    VALUES (?, ?, ?, ?)
                """, (fullName, email, password_hash, role))
                conn.commit()

                self.send_cors_headers(201)
                self.wfile.write(json.dumps({
                    "detail": "User registered successfully!",
                    "user": {
                        "fullName": fullName,
                        "email": email,
                        "role": role
                    }
                }).encode("utf-8"))
                return

            # 0.2 POST /api/login (User Login)
            elif path == "/api/login" or path == "/api/login/":
                email = payload.get("email")
                password = payload.get("password")

                if not (email and password):
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "Email and password are required"}).encode("utf-8"))
                    return

                cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
                user_row = cursor.fetchone()

                if not user_row:
                    self.send_cors_headers(401)
                    self.wfile.write(json.dumps({"detail": "Invalid email or password"}).encode("utf-8"))
                    return

                user = dict(user_row)

                if not bcrypt.checkpw(password.encode("utf-8"), user["password_hash"].encode("utf-8")):
                    self.send_cors_headers(401)
                    self.wfile.write(json.dumps({"detail": "Invalid email or password"}).encode("utf-8"))
                    return

                payload_jwt = {
                    "sub": user["email"],
                    "role": user["role"],
                    "userName": user["fullName"],
                    "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
                }
                token = jwt.encode(payload_jwt, SECRET_KEY, algorithm="HS256")

                self.send_cors_headers(200)
                self.wfile.write(json.dumps({
                    "access_token": token,
                    "token_type": "bearer",
                    "user": {
                        "id": user["id"],
                        "fullName": user["fullName"],
                        "email": user["email"],
                        "role": user["role"]
                    }
                }).encode("utf-8"))
                return

            # 1. POST /api/orders (Create Order)
            elif path == "/api/orders" or path == "/api/orders/":
                if not self.authenticate_request("customer"):
                    return
                customer_name = payload.get("customer_name")
                customer_email = payload.get("customer_email")
                address = payload.get("address")
                subtotal = float(payload.get("subtotal", 0.0))
                delivery_fee = float(payload.get("delivery_fee", 0.0))
                tax = float(payload.get("tax", 0.0))
                grand_total = float(payload.get("grand_total", 0.0))
                coupon = payload.get("coupon")
                items = payload.get("items", [])

                if not (customer_name and customer_email and address and items):
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "Missing required order fields"}).encode("utf-8"))
                    return

                # Transactional Insert
                cursor.execute("""
                    INSERT INTO orders (customer_name, customer_email, address, subtotal, delivery_fee, tax, grand_total, coupon, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
                """, (customer_name, customer_email, address, subtotal, delivery_fee, tax, grand_total, coupon))
                
                order_id = cursor.lastrowid

                for item in items:
                    cursor.execute("""
                        INSERT INTO order_items (order_id, menu_item_id, name, price, quantity)
                        VALUES (?, ?, ?, ?, ?)
                    """, (order_id, item.get("menu_item_id") or item.get("id"), item.get("name"), float(item.get("price")), int(item.get("quantity"))))

                conn.commit()
                self.send_cors_headers(201)
                self.wfile.write(json.dumps({
                    "id": order_id,
                    "customer_name": customer_name,
                    "customer_email": customer_email,
                    "grand_total": grand_total,
                    "status": "Pending",
                    "detail": "Order placed successfully!"
                }).encode("utf-8"))

            # 2. POST /api/restaurants/{id}/menu (Add Menu Item)
            elif re.match(r"^/api/restaurants/(\d+)/menu/?$", path):
                if not self.authenticate_request("restaurant"):
                    return
                match = re.match(r"^/api/restaurants/(\d+)/menu/?$", path)
                restaurant_id = int(match.group(1))
                
                name = payload.get("name")
                price = float(payload.get("price", 0.0))
                category = payload.get("category", "General")
                description = payload.get("description", "")
                image = payload.get("image", "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80")

                if not (name and price):
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "Name and Price are required parameters"}).encode("utf-8"))
                    return
                
                cursor.execute("""
                    INSERT INTO menu_items (restaurant_id, name, description, price, image)
                    VALUES (?, ?, ?, ?, ?)
                """, (restaurant_id, name, f"[{category}] {description}" if description else f"[{category}]", price, image))
                
                item_id = cursor.lastrowid
                conn.commit()

                self.send_cors_headers(201)
                self.wfile.write(json.dumps({
                    "id": item_id,
                    "restaurant_id": restaurant_id,
                    "name": name,
                    "price": price,
                    "category": category,
                    "description": description,
                    "image": image,
                    "detail": "Menu item added successfully!"
                }).encode("utf-8"))

            else:
                self.send_cors_headers(404)
                self.wfile.write(json.dumps({"detail": "Endpoint not found"}).encode("utf-8"))

        except Exception as e:
            self.send_cors_headers(500)
            self.wfile.write(json.dumps({"detail": str(e)}).encode("utf-8"))
        finally:
            conn.close()

    def do_PUT(self):
        conn = sqlite3.connect(DB_FILE)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        parsed_url = urlparse(self.path)
        path = parsed_url.path

        try:
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(body) if body else {}

            # 1. PUT /api/menu/{id}
            if re.match(r"^/api/menu/(\d+)/?$", path):
                if not self.authenticate_request("restaurant"):
                    return
                match = re.match(r"^/api/menu/(\d+)/?$", path)
                item_id = int(match.group(1))

                name = payload.get("name")
                price = float(payload.get("price", 0.0))
                category = payload.get("category", "General")
                description = payload.get("description", "")
                image = payload.get("image")

                if not (name and price):
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "Name and Price are required"}).encode("utf-8"))
                    return

                # Update SQLite
                if image:
                    cursor.execute("""
                        UPDATE menu_items
                        SET name = ?, description = ?, price = ?, image = ?
                        WHERE id = ?
                    """, (name, f"[{category}] {description}" if description else f"[{category}]", price, image, item_id))
                else:
                    cursor.execute("""
                        UPDATE menu_items
                        SET name = ?, description = ?, price = ?
                        WHERE id = ?
                    """, (name, f"[{category}] {description}" if description else f"[{category}]", price, item_id))

                conn.commit()
                self.send_cors_headers(200)
                self.wfile.write(json.dumps({
                    "id": item_id,
                    "name": name,
                    "price": price,
                    "category": category,
                    "description": description,
                    "detail": "Menu item updated successfully!"
                }).encode("utf-8"))

            # 2. PUT /api/orders/{order_id}/status
            elif re.match(r"^/api/orders/(\d+)/status/?$", path):
                if not self.authenticate_request("restaurant"):
                    return
                match = re.match(r"^/api/orders/(\d+)/status/?$", path)
                order_id = int(match.group(1))

                status_val = payload.get("status")
                if not status_val:
                    self.send_cors_headers(400)
                    self.wfile.write(json.dumps({"detail": "Status is required"}).encode("utf-8"))
                    return

                cursor.execute("""
                    UPDATE orders
                    SET status = ?
                    WHERE id = ?
                """, (status_val, order_id))
                conn.commit()

                cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
                row = cursor.fetchone()

                self.send_cors_headers(200)
                self.wfile.write(json.dumps(dict(row) if row else {}).encode("utf-8"))

            else:
                self.send_cors_headers(404)
                self.wfile.write(json.dumps({"detail": "Endpoint not found"}).encode("utf-8"))

        except Exception as e:
            self.send_cors_headers(500)
            self.wfile.write(json.dumps({"detail": str(e)}).encode("utf-8"))
        finally:
            conn.close()

    def do_DELETE(self):
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()

        parsed_url = urlparse(self.path)
        path = parsed_url.path

        try:
            # 1. DELETE /api/menu/{id}
            if re.match(r"^/api/menu/(\d+)/?$", path):
                if not self.authenticate_request("restaurant"):
                    return
                match = re.match(r"^/api/menu/(\d+)/?$", path)
                item_id = int(match.group(1))

                cursor.execute("DELETE FROM menu_items WHERE id = ?", (item_id,))
                conn.commit()

                self.send_cors_headers(200)
                self.wfile.write(json.dumps({
                    "id": item_id,
                    "detail": "Menu item deleted successfully!"
                }).encode("utf-8"))

            else:
                self.send_cors_headers(404)
                self.wfile.write(json.dumps({"detail": "Endpoint not found"}).encode("utf-8"))

        except Exception as e:
            self.send_cors_headers(500)
            self.wfile.write(json.dumps({"detail": str(e)}).encode("utf-8"))
        finally:
            conn.close()

if __name__ == "__main__":
    init_tables()
    handler = BiteRushHandler
    # Disable threading issues or reuse port to avoid address already in use errors
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), handler) as httpd:
        print(f"BiteRush Pure Python backend running on port {PORT}...")
        httpd.serve_forever()
