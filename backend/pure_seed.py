import sqlite3
import os

DB_FILE = "biterush.db"

def seed_pure_db():
    # Remove existing SQLite DB file to start fresh
    if os.path.exists(DB_FILE):
        try:
            os.remove(DB_FILE)
        except Exception as e:
            print(f"Warning: Could not remove old db: {e}")

    print("Connecting to pure SQLite database...")
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # 1. Create Tables
    print("Creating tables...")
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

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL
    )
    """)

    # 2. Seed Restaurants

    print("Seeding restaurants...")
    restaurants_data = [
        (1, "Bella Italia Sourdough", "🍕 Pizza & Italian", "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", 4.9, 320, "20-30 min", 0.00, 1),
        (2, "The Flame Burger Co.", "🍔 Burgers & American", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", 4.8, 185, "15-25 min", 1.99, 1),
        (3, "Sakura Sushi & Ramen Bar", "🍣 Asian & Sushi", "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80", 4.9, 240, "25-35 min", 0.00, 0),
        (4, "The Green Garden Organics", "🥗 Healthy & Bowls", "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80", 4.7, 95, "15-20 min", 2.50, 0),
        (5, "Royal Taj Curries", "🍛 Indian Spices", "https://images.unsplash.com/photo-1585938338392-50a59970d8ee?auto=format&fit=crop&w=600&q=80", 4.8, 150, "30-40 min", 0.00, 1),
        (6, "Sweet Heaven Bakery", "🍰 Desserts & Bakery", "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80", 4.6, 72, "10-15 min", 3.00, 0)
    ]
    cursor.executemany(
        "INSERT INTO restaurants (id, name, cuisine, image, rating, reviews, delivery_time, delivery_fee, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        restaurants_data
    )

    # 3. Seed Menu Items
    print("Seeding gourmet menu items...")
    menu_items_data = [
        # Bella Italia (ID: 1)
        (1, "Margherita Sourdough Pizza", "Wood-fired crust with san marzano tomato base, organic mozzarella, fresh basil, and extra virgin olive oil.", 13.99, "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"),
        (1, "Spicy Diavola Pepperoni Pizza", "Wood-fired sourdough crust topped with spicy artisanal pepperoni, fresh mozzarella, and hot honey drizzle.", 16.99, "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80"),
        (1, "Creamy Burrata & Basil Pesto Pizza", "Rich house-made basil pesto base, fresh cherry tomatoes, topped with cool burrata cheese and balsamic glaze.", 18.50, "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"),
        (1, "Classic Lasagna Bolognese", "Layers of fresh egg pasta, slow-cooked beef ragu, creamy bechamel sauce, and baked parmesan cheese.", 15.00, "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80"),
        
        # The Flame Burger Co (ID: 2)
        (2, "Classic Double Cheeseburger", "Double flame-grilled Angus beef patties with premium cheddar, butter lettuce, tomato, and house burger sauce.", 12.99, "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"),
        (2, "Truffle Mushroom Swiss Burger", "Juicy Angus patty topped with sautéed wild mushrooms, Swiss cheese, and luxurious black truffle aioli.", 14.50, "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80"),
        (2, "Spicy BBQ Jalapeno Bacon Burger", "Gourmet patty, double crispy bacon, fire-roasted jalapenos, cheddar, and smoky honey BBQ sauce.", 15.20, "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80"),
        (2, "Golden Sweet Potato Fries", "Crispy, perfectly salted sweet potato fries served with chipotle dipping aioli.", 6.00, "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80"),

        # Sakura (ID: 3)
        (3, "Premium Dragon Sushi Roll", "Eel and cucumber inside, wrapped in sliced avocado and topped with sweet unagi eel sauce and sesame.", 17.50, "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80"),
        (3, "Spicy Tonkotsu Pork Ramen", "Rich, 16-hour pork bone broth, thin noodles, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and black garlic oil.", 16.00, "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80"),
        (3, "Crispy Tempura Prawns Platter", "Lightly battered jumbo prawns and seasonal vegetables served with warm dashi dipping sauce.", 12.00, "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80"),
        (3, "Sweet Matcha Green Tea Ice Cream", "Artisanal green tea ice cream topped with sweet red bean paste and white chocolate rolls.", 6.50, "https://images.unsplash.com/photo-1505394033343-e36179054117?auto=format&fit=crop&w=600&q=80"),

        # Green Garden (ID: 4)
        (4, "Harvest Quinoa Avocado Bowl", "Organic warm quinoa, sliced avocado, roasted sweet potato, shredded kale, and lemon-tahini dressing.", 11.99, "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80"),
        (4, "Grilled Salmon Caesar Salad", "Crisp romaine lettuce, garlic sourdough croutons, Flakes of Parmigiano, topped with seared Atlantic salmon fillet.", 15.99, "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"),
        (4, "Organic Detox Green Juice", "Freshly cold-pressed organic celery, green apple, cucumber, spinach, lemon, and ginger root.", 7.00, "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80"),
        (4, "Smashed Avocado Toast", "Toasted whole grain sourdough bread topped with creamy fresh avocado, microgreens, and a soft-boiled organic egg.", 9.50, "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80"),

        # Royal Taj (ID: 5)
        (5, "Classic Butter Chicken with Naan", "Tender tandoori chicken simmered in a rich, buttery, creamy tomato sauce, served with butter naan.", 16.50, "https://images.unsplash.com/photo-1585938338392-50a59970d8ee?auto=format&fit=crop&w=600&q=80"),
        (5, "Slow-cooked Lamb Rogan Josh", "Boneless lamb chunks cooked in a rich, authentic gravy of red chilies, yogurt, coriander, and exotic Kashmiri spices.", 18.00, "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80"),
        (5, "Fragrant Vegetable Paneer Biryani", "Aromatic basmati rice cooked with fresh seasonal vegetables, saffron, paneer cheese cubes, served with mint raita.", 14.00, "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"),
        (5, "Sweet Golden Mango Lassi", "Traditional Indian chilled yogurt drink blended with fresh sweet Alphonso mango pulp and cardamom.", 5.00, "https://images.unsplash.com/photo-1571115177098-24ec42ed635d?auto=format&fit=crop&w=600&q=80"),

        # Sweet Heaven (ID: 6)
        (6, "Decadent Molten Lava Chocolate Cake", "Warm chocolate cake with a rich molten center, served with fresh raspberries and vanilla dust.", 8.50, "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"),
        (6, "Strawberry Pistachio Pastry Tart", "Crispy butter crust filled with smooth pistachio pastry cream, topped with fresh organic strawberries.", 9.99, "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80"),
        (6, "Classic Cream Cheese Cinnamon Roll", "Soft, baked cinnamon pastry glazed with fresh warm Madagascar vanilla cream cheese icing.", 6.00, "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"),
        (6, "Cold Brew Iced Caramel Macchiato", "Rich, slow-dripped cold brew coffee blended with chilled organic milk and swirled with thick salted caramel syrup.", 5.50, "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80")
    ]
    cursor.executemany(
        "INSERT INTO menu_items (restaurant_id, name, description, price, image) VALUES (?, ?, ?, ?, ?)",
        menu_items_data
    )

    conn.commit()

    # 4. Seed Users (Bcrypt hashing)
    print("Seeding default customer and restaurant users...")
    import bcrypt
    customer_hash = bcrypt.hashpw("password123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    restaurant_hash = bcrypt.hashpw("password123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    users_data = [
        ("Demo Customer", "customer@biterush.com", customer_hash, "customer"),
        ("The Flame Burger Co.", "restaurant@biterush.com", restaurant_hash, "restaurant")
    ]
    cursor.executemany(
        "INSERT INTO users (fullName, email, password_hash, role) VALUES (?, ?, ?, ?)",
        users_data
    )

    conn.commit()
    conn.close()
    print("SQLite database successfully created and seeded with pure-python logic and secure user accounts!")


if __name__ == "__main__":
    seed_pure_db()
