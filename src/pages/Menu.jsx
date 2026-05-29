import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  ArrowLeft, 
  Star, 
  Clock, 
  MapPin, 
  Plus, 
  Check, 
  Sparkles, 
  AlertCircle,
  LogOut,
  UtensilsCrossed
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';

// Static offline fallback menus in case backend API isn't active
const fallbackRestaurants = {
  1: {
    name: "Bella Italia Sourdough",
    cuisine: "🍕 Pizza & Italian",
    rating: 4.9,
    reviews: 320,
    deliveryTime: "20-30 min",
    address: "Gourmet Kitchen #01, Food Delivery Arena",
    menu: [
      { id: 101, name: "Margherita Sourdough Pizza", description: "Wood-fired crust with san marzano tomato base, organic mozzarella, fresh basil, and extra virgin olive oil.", price: 13.99, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80" },
      { id: 102, name: "Spicy Diavola Pepperoni Pizza", description: "Wood-fired sourdough crust topped with spicy artisanal pepperoni, fresh mozzarella, and hot honey drizzle.", price: 16.99, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80" },
      { id: 103, name: "Creamy Burrata & Basil Pesto Pizza", description: "Rich house-made basil pesto base, fresh cherry tomatoes, topped with cool burrata cheese and balsamic glaze.", price: 18.50, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80" },
      { id: 104, name: "Classic Lasagna Bolognese", description: "Layers of fresh egg pasta, slow-cooked beef ragu, creamy bechamel sauce, and baked parmesan cheese.", price: 15.00, image: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  2: {
    name: "The Flame Burger Co.",
    cuisine: "🍔 Burgers & American",
    rating: 4.8,
    reviews: 185,
    deliveryTime: "15-25 min",
    address: "Gourmet Kitchen #02, Food Delivery Arena",
    menu: [
      { id: 201, name: "Classic Double Cheeseburger", description: "Double flame-grilled Angus beef patties with premium cheddar, butter lettuce, tomato, and house burger sauce.", price: 12.99, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80" },
      { id: 202, name: "Truffle Mushroom Swiss Burger", description: "Juicy Angus patty topped with sautéed wild mushrooms, Swiss cheese, and luxurious black truffle aioli.", price: 14.50, image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80" },
      { id: 203, name: "Spicy BBQ Jalapeno Bacon Burger", description: "Gourmet patty, double crispy bacon, fire-roasted jalapenos, cheddar, and smoky honey BBQ sauce.", price: 15.20, image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80" },
      { id: 204, name: "Golden Sweet Potato Fries", description: "Crispy, perfectly salted sweet potato fries served with chipotle dipping aioli.", price: 6.00, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  3: {
    name: "Sakura Sushi & Ramen Bar",
    cuisine: "🍣 Asian & Sushi",
    rating: 4.9,
    reviews: 240,
    deliveryTime: "25-35 min",
    address: "Gourmet Kitchen #03, Food Delivery Arena",
    menu: [
      { id: 301, name: "Premium Dragon Sushi Roll", description: "Eel and cucumber inside, wrapped in sliced avocado and topped with sweet unagi eel sauce and sesame.", price: 17.50, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80" },
      { id: 302, name: "Spicy Tonkotsu Pork Ramen", description: "Rich, 16-hour pork bone broth, thin noodles, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and black garlic oil.", price: 16.00, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80" },
      { id: 303, name: "Crispy Tempura Prawns Platter", description: "Lightly battered jumbo prawns and seasonal vegetables served with warm dashi dipping sauce.", price: 12.00, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80" },
      { id: 304, name: "Sweet Matcha Green Tea Ice Cream", description: "Artisanal green tea ice cream topped with sweet red bean paste and white chocolate rolls.", price: 6.50, image: "https://images.unsplash.com/photo-1505394033343-e36179054117?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  4: {
    name: "The Green Garden Organics",
    cuisine: "🥗 Healthy & Bowls",
    rating: 4.7,
    reviews: 95,
    deliveryTime: "15-20 min",
    address: "Gourmet Kitchen #04, Food Delivery Arena",
    menu: [
      { id: 401, name: "Harvest Quinoa Avocado Bowl", description: "Organic warm quinoa, sliced avocado, roasted sweet potato, shredded kale, and lemon-tahini dressing.", price: 11.99, image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80" },
      { id: 402, name: "Grilled Salmon Caesar Salad", description: "Crisp romaine lettuce, garlic sourdough croutons, Flakes of Parmigiano, topped with seared Atlantic salmon fillet.", price: 15.99, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80" },
      { id: 403, name: "Organic Detox Green Juice", description: "Freshly cold-pressed organic celery, green apple, cucumber, spinach, lemon, and ginger root.", price: 7.00, image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80" },
      { id: 404, name: "Smashed Avocado Toast", description: "Toasted whole grain sourdough bread topped with creamy fresh avocado, microgreens, and a soft-boiled organic egg.", price: 9.50, image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  5: {
    name: "Royal Taj Curries",
    cuisine: "🍛 Indian Spices",
    rating: 4.8,
    reviews: 150,
    deliveryTime: "30-40 min",
    address: "Gourmet Kitchen #05, Food Delivery Arena",
    menu: [
      { id: 501, name: "Classic Butter Chicken with Naan", description: "Tender tandoori chicken simmered in a rich, buttery, creamy tomato sauce, served with butter naan.", price: 16.50, image: "https://images.unsplash.com/photo-1585938338392-50a59970d8ee?auto=format&fit=crop&w=600&q=80" },
      { id: 502, name: "Slow-cooked Lamb Rogan Josh", description: "Boneless lamb chunks cooked in a rich, authentic gravy of red chilies, yogurt, coriander, and exotic Kashmiri spices.", price: 18.00, image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80" },
      { id: 503, name: "Fragrant Vegetable Paneer Biryani", description: "Aromatic basmati rice cooked with fresh seasonal vegetables, saffron, paneer cheese cubes, served with mint raita.", price: 14.00, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80" },
      { id: 504, name: "Sweet Golden Mango Lassi", description: "Traditional Indian chilled yogurt drink blended with fresh sweet Alphonso mango pulp and cardamom.", price: 5.00, image: "https://images.unsplash.com/photo-1571115177098-24ec42ed635d?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  6: {
    name: "Sweet Heaven Bakery",
    cuisine: "🍰 Desserts & Bakery",
    rating: 4.6,
    reviews: 72,
    deliveryTime: "10-15 min",
    address: "Gourmet Kitchen #06, Food Delivery Arena",
    menu: [
      { id: 601, name: "Decadent Molten Lava Chocolate Cake", description: "Warm chocolate cake with a rich molten center, served with fresh raspberries and vanilla dust.", price: 8.50, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80" },
      { id: 602, name: "Strawberry Pistachio Pastry Tart", description: "Crispy butter crust filled with smooth pistachio pastry cream, topped with fresh organic strawberries.", price: 9.99, image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80" },
      { id: 603, name: "Classic Cream Cheese Cinnamon Roll", description: "Soft, baked cinnamon pastry glazed with fresh warm Madagascar vanilla cream cheese icing.", price: 6.00, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80" },
      { id: 604, name: "Cold Brew Iced Caramel Macchiato", description: "Rich, slow-dripped cold brew coffee blended with chilled organic milk and swirled with thick salted caramel syrup.", price: 5.50, image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80" }
    ]
  }
};

export default function Menu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const numericId = parseInt(restaurantId, 10);

  // Global Basket Context
  const { addToCart, toggleCart, cartCount } = useCart();

  // States
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  
  // Track adding animations for individual items
  const [addingItem, setAddingItem] = useState({});

  useEffect(() => {
    const fetchMenuData = async () => {
      setLoading(true);
      try {
        const resResponse = await fetch(`http://localhost:8000/api/restaurants/${numericId}`);
        if (!resResponse.ok) throw new Error('Restaurant fetch failed');
        const resData = await resResponse.json();

        const menuResponse = await fetch(`http://localhost:8000/api/restaurants/${numericId}/menu`);
        if (!menuResponse.ok) throw new Error('Menu items fetch failed');
        const menuData = await menuResponse.json();

        setRestaurant(resData);
        setMenuItems(menuData);
        setIsOffline(false);
      } catch (err) {
        console.warn("⚠️ API unavailable, reverting to premium offline placeholder database:", err);
        
        const localData = fallbackRestaurants[numericId] || fallbackRestaurants[1];
        setRestaurant({
          name: localData.name,
          cuisine: localData.cuisine,
          rating: localData.rating,
          reviews: localData.reviews,
          delivery_time: localData.deliveryTime,
          delivery_fee: 0,
          address: localData.address
        });
        setMenuItems(localData.menu);
        setIsOffline(true);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuData();
  }, [numericId]);

  const handleItemAdd = (item) => {
    // Add to global cart context
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image
    });
    
    // Set adding status for local checkmark animation
    setAddingItem(prev => ({ ...prev, [item.id]: true }));

    // Reset checkmark after 800ms
    setTimeout(() => {
      setAddingItem(prev => ({ ...prev, [item.id]: false }));
    }, 800);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between items-center py-20">
        <div className="flex flex-col items-center gap-4 text-center mt-20">
          <div className="inline-block w-12 h-12 border-4 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
          <p className="font-extrabold text-brand-dark tracking-tight">Loading Gourmet Menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between selection:bg-brand-orange selection:text-white relative overflow-x-hidden">
      
      {/* Decorative Blur Blobs */}
      <div className="absolute top-10 left-[-100px] w-96 h-96 bg-brand-orange/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-100px] w-[500px] h-[500px] bg-amber-400/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-brand-orange/10 px-4 md:px-8 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center text-white shadow-md">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-brand-orange to-amber-600 bg-clip-text text-transparent">
              Bite<span className="text-brand-dark">Rush</span>
            </span>
          </Link>

          {/* User & Logout CTA */}
          <div className="flex items-center gap-4">
            
            {/* Interactive Cart Indicator (Shopping Bag Hook) */}
            <div 
              onClick={toggleCart}
              className="relative p-2 rounded-xl cursor-pointer hover:bg-brand-orange/10 text-brand-dark transition-all duration-200 active:scale-95"
              title="Open cart basket"
            >
              <ShoppingBag className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce shadow-md">
                  {cartCount}
                </span>
              )}
            </div>

            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-bold text-brand-dark/75 hover:text-red-500 border border-brand-dark/10 hover:border-red-200 py-2 px-4 rounded-full transition-all duration-300"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* RETAIL BANNER DESCRIPTION */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-10 space-y-10 relative z-10">
        
        {/* Navigation & Back triggers */}
        <div className="flex items-center justify-between">
          <Link 
            to="/customer-dashboard" 
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-dark/75 hover:text-brand-orange transition-colors duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Browse</span>
          </Link>
          
          {isOffline && (
            <span className="text-xs font-black text-brand-orange bg-brand-orange/10 px-3.5 py-1.5 rounded-full border border-brand-orange/20 animate-pulse flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4" />
              <span>Offline Fallback Active</span>
            </span>
          )}
        </div>

        {/* Restaurant Profile Card */}
        <section className="bg-white rounded-3xl p-6 md:p-8 border border-brand-orange/5 shadow-xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          <div className="md:col-span-8 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-brand-orange bg-brand-orange/10 px-3 py-1 rounded-full uppercase tracking-wider">
                {restaurant?.cuisine}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-black text-brand-dark tracking-tight">
              {restaurant?.name}
            </h1>
            
            <p className="text-brand-slateLight text-sm font-semibold flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-brand-orange shrink-0" />
              <span>{restaurant?.address || "Gourmet Kitchen Delivery Area, Arena 4"}</span>
            </p>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-4 border-t md:border-t-0 md:border-l border-brand-orange/10 pt-6 md:pt-0 md:pl-8">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase block leading-none">Rating</span>
              <div className="flex items-center gap-1.5 text-base font-black text-brand-dark">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span>{restaurant?.rating}</span>
                <span className="text-xs text-brand-slateLight font-medium">({restaurant?.reviews})</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase block leading-none">Delivery Speed</span>
              <div className="flex items-center gap-1.5 text-base font-black text-brand-dark">
                <Clock className="h-5 w-5 text-brand-orange" />
                <span>{restaurant?.delivery_time || "20-30 min"}</span>
              </div>
            </div>
          </div>

        </section>

        {/* Dynamic Gourmet Menu Grid */}
        <section className="space-y-6">
          
          <div className="flex items-center gap-2 pl-1">
            <UtensilsCrossed className="h-6 w-6 text-brand-orange" />
            <h2 className="text-2xl font-black text-brand-dark">Order Gourmet Dishes</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {menuItems.map((item) => (
              <div 
                key={item.id}
                className="group bg-white rounded-3xl border border-brand-orange/5 p-4 flex flex-col sm:flex-row gap-5 shadow-lg hover:shadow-2xl hover:shadow-brand-orange/5 hover:-translate-y-1 transition-glow duration-300"
              >
                {/* Dish Image */}
                <div className="w-full sm:w-1/3 aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>

                {/* Dish Details */}
                <div className="flex-1 flex flex-col justify-between py-1">
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg font-black text-brand-dark group-hover:text-brand-orange transition-colors">
                        {item.name}
                      </h3>
                      <span className="text-xl font-black text-brand-dark shrink-0">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-brand-slateLight text-sm font-medium leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Add to Cart CTA */}
                  <div className="mt-4 flex justify-end">
                    <button 
                      onClick={() => handleItemAdd(item)}
                      className={`font-bold py-2.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                        addingItem[item.id]
                          ? 'bg-brand-emerald text-white shadow-brand-emerald/20 scale-95'
                          : 'bg-brand-dark hover:bg-brand-orange text-white hover:shadow-brand-orange/30 active:scale-95'
                      }`}
                    >
                      {addingItem[item.id] ? (
                        <>
                          <Check className="h-4.5 w-4.5 animate-bounce" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4.5 w-4.5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </div>
            ))}
          </div>

        </section>

      </main>

      {/* Cart Drawer Component */}
      <CartDrawer />

      {/* FOOTER */}
      <footer className="w-full py-6 text-center text-xs font-semibold text-gray-400 border-t border-brand-orange/5 relative z-10">
        <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
      </footer>

    </div>
  );
}
