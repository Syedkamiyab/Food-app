import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  MapPin, 
  Clock, 
  LogOut, 
  Heart, 
  CreditCard,
  ChevronRight,
  Search,
  Sparkles,
  UtensilsCrossed,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';
import RestaurantCard from '../components/RestaurantCard';

// Offline static fallback restaurants in case API server isn't active
const fallbackRestaurants = [
  {
    id: 1,
    name: 'Bella Italia Sourdough',
    cuisine: '🍕 Pizza & Italian',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviews: 320,
    deliveryTime: '20-30 min',
    deliveryFee: 0.00,
    featured: true
  },
  {
    id: 2,
    name: 'The Flame Burger Co.',
    cuisine: '🍔 Burgers & American',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviews: 185,
    deliveryTime: '15-25 min',
    deliveryFee: 1.99,
    featured: true
  },
  {
    id: 3,
    name: 'Sakura Sushi & Ramen Bar',
    cuisine: '🍣 Asian & Sushi',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviews: 240,
    deliveryTime: '25-35 min',
    deliveryFee: 0.00,
    featured: false
  },
  {
    id: 4,
    name: 'The Green Garden Organics',
    cuisine: '🥗 Healthy & Bowls',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviews: 95,
    deliveryTime: '15-20 min',
    deliveryFee: 2.50,
    featured: false
  },
  {
    id: 5,
    name: 'Royal Taj Curries',
    cuisine: '🍛 Indian Spices',
    image: 'https://images.unsplash.com/photo-1585938338392-50a59970d8ee?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviews: 150,
    deliveryTime: '30-40 min',
    deliveryFee: 0.00,
    featured: true
  },
  {
    id: 6,
    name: 'Sweet Heaven Bakery',
    cuisine: '🍰 Desserts & Bakery',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    rating: 4.6,
    reviews: 72,
    deliveryTime: '10-15 min',
    deliveryFee: 3.00,
    featured: false
  }
];

export default function CustomerDashboard() {
  const navigate = useNavigate();

  // Read authenticated session details
  const sessionName = localStorage.getItem('userName') || 'Gourmet Foodie';

  // Global Basket Context
  const { toggleCart, cartCount } = useCart();

  const user = {
    name: sessionName,
    email: 'kamiyab.foodie@gmail.com',
    memberSince: 'May 2026',
    address: '123 Gourmet Boulevard, Food District'
  };

  const pastOrders = [
    { id: 'BR-9843', date: 'May 28, 2026', items: 'Double Cheeseburger x2, Large Fries', price: '29.98', status: 'Delivered' },
    { id: 'BR-8102', date: 'May 25, 2026', items: 'Spicy Pepperoni Pizza (Wood-fired)', price: '16.99', status: 'Delivered' },
    { id: 'BR-7612', date: 'May 20, 2026', items: 'Avocado Salad Bowl, Berry Smoothie', price: '18.50', status: 'Delivered' }
  ];

  // States for dynamic backend data
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Fetch live restaurants from FastAPI backend
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        const response = await fetch("http://localhost:8000/api/restaurants");
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        
        // Reformat backend casing if needed to match card props
        const reformatted = data.map(res => ({
          id: res.id,
          name: res.name,
          cuisine: res.cuisine,
          image: res.image,
          rating: res.rating,
          reviews: res.reviews,
          deliveryTime: res.delivery_time,
          deliveryFee: res.delivery_fee,
          featured: res.featured
        }));

        setRestaurants(reformatted);
        setIsOffline(false);
      } catch (error) {
        console.warn("⚠️ FastAPI backend unavailable. Loading offline fallback mock database:", error);
        setRestaurants(fallbackRestaurants);
        setIsOffline(true);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleViewMenu = (id) => {
    navigate(`/menu/${id}`);
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between selection:bg-brand-orange selection:text-white">
      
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
            
            {/* Interactive Cart Indicator */}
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

            <div className="hidden sm:flex items-center gap-2">
              <div className="h-9 w-9 bg-brand-orange/10 text-brand-orange rounded-full flex items-center justify-center font-bold text-sm">
                {user.name.substring(0, 2).toUpperCase()}
              </div>
              <span className="text-sm font-black text-brand-dark">{user.name}</span>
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

      {/* DASHBOARD CONTENT */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Column - User Profile Card */}
        <section className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl flex flex-col items-center text-center">
            <div className="h-20 w-20 bg-brand-orange/10 border-2 border-brand-orange text-brand-orange font-black text-2xl rounded-full flex items-center justify-center mb-4">
              {user.name.substring(0, 2).toUpperCase()}
            </div>
            <h2 className="text-xl font-extrabold text-brand-dark">{user.name}</h2>
            <p className="text-brand-slateLight text-xs font-semibold">{user.email}</p>
            <span className="inline-block mt-3 bg-brand-orange/10 text-brand-orange text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
              VIP Customer
            </span>

            <hr className="w-full my-5 border-brand-orange/10" />

            <div className="w-full space-y-4 text-left">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase">Delivery Address</span>
                  <span className="text-sm font-semibold text-brand-dark">{user.address}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-brand-orange shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase">Member Since</span>
                  <span className="text-sm font-semibold text-brand-dark">{user.memberSince}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-brand-orange/5 shadow-lg flex flex-col items-center justify-center text-center">
              <Heart className="h-6 w-6 text-brand-orange mb-2" />
              <span className="text-xl font-black text-brand-dark">12</span>
              <span className="text-xs text-brand-slateLight font-bold">Fave Dishes</span>
            </div>
            
            <div className="bg-white p-5 rounded-2xl border border-brand-orange/5 shadow-lg flex flex-col items-center justify-center text-center">
              <CreditCard className="h-6 w-6 text-brand-emerald mb-2" />
              <span className="text-xl font-black text-brand-dark">$182.40</span>
              <span className="text-xs text-brand-slateLight font-bold">Saved Rewards</span>
            </div>
          </div>
        </section>

        {/* Right Column - Browse Local Flavors & Restaurant Grid */}
        <section className="lg:col-span-8 space-y-8">
          
          {/* Main Requested Title Block */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-brand-orange" />
              <h1 className="text-3xl font-black text-brand-dark tracking-tight">Browse Local Flavors</h1>
            </div>
            
            {isOffline ? (
              <span className="text-xs font-black text-brand-orange bg-brand-orange/10 px-3.5 py-1.5 rounded-full border border-brand-orange/20 animate-pulse flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" />
                <span>Offline Fallback Active</span>
              </span>
            ) : (
              <span className="text-sm font-bold text-brand-emerald bg-brand-emerald/10 px-3.5 py-1.5 rounded-full border border-brand-emerald/20 flex items-center gap-1.5">
                <span className="h-2 w-2 bg-brand-emerald rounded-full animate-ping"></span>
                <span>Live API Connection</span>
              </span>
            )}
          </div>

          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-brand-orange to-amber-500 text-white rounded-3xl p-8 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight">Welcome, {user.name.split(' ')[0]}!</h2>
              <p className="font-semibold text-white/90">
                Are you ready to order some mouth-watering food today?
              </p>
            </div>
          </div>

          {/* Search Mock Section */}
          <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl flex items-center gap-3">
            <Search className="h-5 w-5 text-brand-orange shrink-0" />
            <input 
              type="text" 
              placeholder="Search dishes, restaurants, or cuisines..." 
              className="w-full outline-none text-brand-dark font-medium text-sm md:text-base placeholder:text-gray-400"
            />
          </div>

          {/* Dynamic Mock Restaurant Grid */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-brand-dark pl-1">Trending Restaurants Nearby</h3>
            
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                <div className="inline-block w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm font-bold text-brand-slateLight">Fetching local kitchens...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map((res) => (
                  <RestaurantCard 
                    key={res.id}
                    name={res.name}
                    cuisine={res.cuisine}
                    image={res.image}
                    rating={res.rating}
                    reviews={res.reviews}
                    deliveryTime={res.deliveryTime}
                    deliveryFee={res.deliveryFee}
                    featured={res.featured}
                    onViewMenu={() => handleViewMenu(res.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Past Orders History Section */}
          <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-brand-dark">Past Orders History</h3>
              <span className="text-brand-orange font-bold text-xs cursor-pointer hover:underline">View all</span>
            </div>

            <div className="space-y-4">
              {pastOrders.map((order) => (
                <div 
                  key={order.id}
                  className="p-4 bg-brand-cream/35 border border-brand-orange/5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-brand-orange/25 transition-all duration-300"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-black text-brand-dark text-sm">{order.id}</span>
                      <span className="text-xs text-brand-slateLight font-bold">{order.date}</span>
                    </div>
                    <p className="text-sm font-semibold text-brand-dark/85">{order.items}</p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-0 pt-3 sm:pt-0 border-brand-orange/5">
                    <span className="text-base font-black text-brand-dark block">${order.price}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-brand-emerald bg-green-50 px-2 py-0.5 rounded-full mt-1 border border-brand-emerald/10">
                      <span>●</span>
                      <span>{order.status}</span>
                    </span>
                  </div>

                </div>
              ))}
            </div>
          </div>

        </section>

      </main>

      {/* Global Basket Drawer */}
      <CartDrawer />

      {/* FOOTER */}
      <footer className="w-full py-6 text-center text-xs font-semibold text-gray-400 border-t border-brand-orange/5 relative z-10">
        <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
      </footer>

    </div>
  );
}
