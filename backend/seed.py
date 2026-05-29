from database import SessionLocal, engine
import models

def seed_database():
    db = SessionLocal()
    
    # Check if database is already seeded
    if db.query(models.Restaurant).count() > 0:
        print("Database already contains data. Skipping seeder.")
        db.close()
        return

    print("Seeding BiteRush database tables...")

    # 1. MOCK RESTAURANTS LIST
    restaurants = [
        models.Restaurant(
            id=1,
            name="Bella Italia Sourdough",
            cuisine="🍕 Pizza & Italian",
            image="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
            rating=4.9,
            reviews=320,
            delivery_time="20-30 min",
            delivery_fee=0.00,
            featured=True
        ),
        models.Restaurant(
            id=2,
            name="The Flame Burger Co.",
            cuisine="🍔 Burgers & American",
            image="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
            rating=4.8,
            reviews=185,
            delivery_time="15-25 min",
            delivery_fee=1.99,
            featured=True
        ),
        models.Restaurant(
            id=3,
            name="Sakura Sushi & Ramen Bar",
            cuisine="🍣 Asian & Sushi",
            image="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
            rating=4.9,
            reviews=240,
            delivery_time="25-35 min",
            delivery_fee=0.00,
            featured=False
        ),
        models.Restaurant(
            id=4,
            name="The Green Garden Organics",
            cuisine="🥗 Healthy & Bowls",
            image="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
            rating=4.7,
            reviews=95,
            delivery_time="15-20 min",
            delivery_fee=2.50,
            featured=False
        ),
        models.Restaurant(
            id=5,
            name="Royal Taj Curries",
            cuisine="🍛 Indian Spices",
            image="https://images.unsplash.com/photo-1585938338392-50a59970d8ee?auto=format&fit=crop&w=600&q=80",
            rating=4.8,
            reviews=150,
            delivery_time="30-40 min",
            delivery_fee=0.00,
            featured=True
        ),
        models.Restaurant(
            id=6,
            name="Sweet Heaven Bakery",
            cuisine="🍰 Desserts & Bakery",
            image="https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
            rating=4.6,
            reviews=72,
            delivery_time="10-15 min",
            delivery_fee=3.00,
            featured=False
        )
    ]

    # Add restaurants first
    db.add_all(restaurants)
    db.commit()

    # 2. SEED GOURMET MENU ITEMS FOR EACH RESTAURANT
    menu_items = [
        # --- Bella Italia Sourdough (ID: 1) ---
        models.MenuItem(
            restaurant_id=1,
            name="Margherita Sourdough Pizza",
            description="Wood-fired crust with san marzano tomato base, organic mozzarella, fresh basil, and extra virgin olive oil.",
            price=13.99,
            image="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=1,
            name="Spicy Diavola Pepperoni Pizza",
            description="Wood-fired sourdough crust topped with spicy artisanal pepperoni, fresh mozzarella, and hot honey drizzle.",
            price=16.99,
            image="https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=1,
            name="Creamy Burrata & Basil Pesto Pizza",
            description="Rich house-made basil pesto base, fresh cherry tomatoes, topped with cool burrata cheese and balsamic glaze.",
            price=18.50,
            image="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=1,
            name="Classic Lasagna Bolognese",
            description="Layers of fresh egg pasta, slow-cooked beef ragu, creamy bechamel sauce, and baked parmesan cheese.",
            price=15.00,
            image="https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80"
        ),

        # --- The Flame Burger Co. (ID: 2) ---
        models.MenuItem(
            restaurant_id=2,
            name="Classic Double Cheeseburger",
            description="Double flame-grilled Angus beef patties with premium cheddar, butter lettuce, tomato, and house burger sauce.",
            price=12.99,
            image="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=2,
            name="Truffle Mushroom Swiss Burger",
            description="Juicy Angus patty topped with sautéed wild mushrooms, Swiss cheese, and luxurious black truffle aioli.",
            price=14.50,
            image="https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=2,
            name="Spicy BBQ Jalapeno Bacon Burger",
            description="Gourmet patty, double crispy bacon, fire-roasted jalapenos, cheddar, and smoky honey BBQ sauce.",
            price=15.20,
            image="https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=2,
            name="Golden Sweet Potato Fries",
            description="Crispy, perfectly salted sweet potato fries served with chipotle dipping aioli.",
            price=6.00,
            image="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80"
        ),

        # --- Sakura Sushi & Ramen Bar (ID: 3) ---
        models.MenuItem(
            restaurant_id=3,
            name="Premium Dragon Sushi Roll",
            description="Eel and cucumber inside, wrapped in sliced avocado and topped with sweet unagi eel sauce and sesame.",
            price=17.50,
            image="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=3,
            name="Spicy Tonkotsu Pork Ramen",
            description="Rich, 16-hour pork bone broth, thin noodles, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and black garlic oil.",
            price=16.00,
            image="https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=3,
            name="Crispy Tempura Prawns Platter",
            description="Lightly battered jumbo prawns and seasonal vegetables served with warm dashi dipping sauce.",
            price=12.00,
            image="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=3,
            name="Sweet Matcha Green Tea Ice Cream",
            description="Artisanal green tea ice cream topped with sweet red bean paste and white chocolate rolls.",
            price=6.50,
            image="https://images.unsplash.com/photo-1505394033343-e36179054117?auto=format&fit=crop&w=600&q=80"
        ),

        # --- The Green Garden Organics (ID: 4) ---
        models.MenuItem(
            restaurant_id=4,
            name="Harvest Quinoa Avocado Bowl",
            description="Organic warm quinoa, sliced avocado, roasted sweet potato, shredded kale, and lemon-tahini dressing.",
            price=11.99,
            image="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=4,
            name="Grilled Salmon Caesar Salad",
            description="Crisp romaine lettuce, garlic sourdough croutons, parmesan flakes, topped with seared Atlantic salmon fillet.",
            price=15.99,
            image="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=4,
            name="Organic Detox Green Juice",
            description="Freshly cold-pressed organic celery, green apple, cucumber, spinach, lemon, and ginger root.",
            price=7.00,
            image="https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=4,
            name="Smashed Avocado Toast",
            description="Toasted whole grain sourdough bread topped with creamy fresh avocado, microgreens, and a soft-boiled organic egg.",
            price=9.50,
            image="https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80"
        ),

        # --- Royal Taj Curries (ID: 5) ---
        models.MenuItem(
            restaurant_id=5,
            name="Classic Butter Chicken with Naan",
            description="Tender tandoori chicken simmered in a rich, buttery, creamy tomato sauce, served with butter naan.",
            price=16.50,
            image="https://images.unsplash.com/photo-1585938338392-50a59970d8ee?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=5,
            name="Slow-cooked Lamb Rogan Josh",
            description="Boneless lamb chunks cooked in a rich, authentic gravy of red chilies, yogurt, coriander, and exotic Kashmiri spices.",
            price=18.00,
            image="https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=5,
            name="Fragrant Vegetable Paneer Biryani",
            description="Aromatic basmati rice cooked with fresh seasonal vegetables, saffron, paneer cheese cubes, served with mint raita.",
            price=14.00,
            image="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=5,
            name="Sweet Golden Mango Lassi",
            description="Traditional Indian chilled yogurt drink blended with fresh sweet Alphonso mango pulp and cardamom.",
            price=5.00,
            image="https://images.unsplash.com/photo-1571115177098-24ec42ed635d?auto=format&fit=crop&w=600&q=80"
        ),

        # --- Sweet Heaven Bakery (ID: 6) ---
        models.MenuItem(
            restaurant_id=6,
            name="Decadent Molten Lava Chocolate Cake",
            description="Warm chocolate cake with a rich molten center, served with fresh raspberries and vanilla dust.",
            price=8.50,
            image="https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=6,
            name="Strawberry Pistachio Pastry Tart",
            description="Crispy butter crust filled with smooth pistachio pastry cream, topped with fresh organic strawberries.",
            price=9.99,
            image="https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=6,
            name="Classic Cream Cheese Cinnamon Roll",
            description="Soft, baked cinnamon pastry glazed with fresh warm Madagascar vanilla cream cheese icing.",
            price=6.00,
            image="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
        ),
        models.MenuItem(
            restaurant_id=6,
            name="Cold Brew Iced Caramel Macchiato",
            description="Rich, slow-dripped cold brew coffee blended with chilled organic milk and swirled with thick salted caramel syrup.",
            price=5.50,
            image="https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80"
        )
    ]

    db.add_all(menu_items)
    db.commit()

    # 3. SEED DEFAULT AUTH USER ACCOUNTS (with Bcrypt Hashing)
    print("Seeding default auth user accounts...")
    import bcrypt
    customer_pw_hash = bcrypt.hashpw("password123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    restaurant_pw_hash = bcrypt.hashpw("password123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    users = [
        models.User(
            fullName="Demo Customer",
            email="customer@biterush.com",
            password_hash=customer_pw_hash,
            role="customer"
        ),
        models.User(
            fullName="The Flame Burger Co.",
            email="restaurant@biterush.com",
            password_hash=restaurant_pw_hash,
            role="restaurant"
        )
    ]
    db.add_all(users)
    db.commit()

    print("Successfully seeded database with restaurants, menu items, and secure user accounts!")
    db.close()


if __name__ == "__main__":
    # Create the tables just in case, then seed
    models.Base.metadata.create_all(bind=engine)
    seed_database()
