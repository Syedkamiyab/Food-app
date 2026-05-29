import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Search, 
  MapPin, 
  Clock, 
  Star, 
  ShieldCheck, 
  TrendingUp, 
  ArrowRight, 
  ShoppingBag, 
  Menu, 
  X, 
  ChevronRight, 
  ThumbsUp, 
  CheckCircle,
  Mail,
  User,
  Lock,
  Phone,
  Compass,
  Award
} from 'lucide-react';
import heroBurger from '../assets/food_hero_burger.png';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';

// Premium Sample Data
const categories = [
  { id: 'all', name: '🔥 All Offers' },
  { id: 'burgers', name: '🍔 Burgers' },
  { id: 'pizza', name: '🍕 Pizzas' },
  { id: 'healthy', name: '🥗 Salads & Healthy' },
  { id: 'desserts', name: '🍰 Desserts' }
];

const foodItems = [
  {
    id: 1,
    name: 'Classic Double Cheeseburger',
    category: 'burgers',
    price: 12.99,
    rating: 4.9,
    reviews: 142,
    tag: 'Best Seller',
    prepTime: '15-20 min',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    desc: 'Double flame-grilled Angus beef patties with premium cheddar, butter lettuce, and house sauce.'
  },
  {
    id: 2,
    name: 'Truffle Mushroom Swiss Burger',
    category: 'burgers',
    price: 14.50,
    rating: 4.8,
    reviews: 89,
    tag: 'Gourmet',
    prepTime: '20-25 min',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80',
    desc: 'Juicy Angus patty topped with sautéed wild mushrooms, Swiss cheese, and luxurious black truffle aioli.'
  },
  {
    id: 3,
    name: 'Signature Spicy Pepperoni Pizza',
    category: 'pizza',
    price: 16.99,
    rating: 4.9,
    reviews: 210,
    tag: 'Trending',
    prepTime: '20-25 min',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80',
    desc: 'Wood-fired sourdough crust topped with spicy artisanal pepperoni, fresh mozzarella, and hot honey drizzle.'
  },
  {
    id: 4,
    name: 'Creamy Burrata & Pesto Pizza',
    category: 'pizza',
    price: 18.50,
    rating: 4.7,
    reviews: 65,
    tag: 'Chef Choice',
    prepTime: '22-28 min',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    desc: 'Rich basil pesto base, cherry tomatoes, topped with fresh cool burrata cheese and balsamic glaze.'
  },
  {
    id: 5,
    name: 'Harvest Quinoa & Avocado Bowl',
    category: 'healthy',
    price: 11.99,
    rating: 4.8,
    reviews: 95,
    tag: 'Superfood',
    prepTime: '10-15 min',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    desc: 'Organic warm quinoa, sliced avocado, roasted sweet potato, kale, and lemon-tahini dressing.'
  },
  {
    id: 6,
    name: 'Grilled Salmon Caesar Salad',
    category: 'healthy',
    price: 15.99,
    rating: 4.9,
    reviews: 120,
    tag: 'High Protein',
    prepTime: '15-20 min',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    desc: 'Crisp romaine, garlic croutons, shaved parmesan, topped with a perfectly seared Atlantic salmon fillet.'
  },
  {
    id: 7,
    name: 'Decadent Lava Chocolate Cake',
    category: 'desserts',
    price: 8.50,
    rating: 4.9,
    reviews: 310,
    tag: 'Highly Rated',
    prepTime: '12-15 min',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    desc: 'Warm chocolate cake with a rich molten center, served with fresh raspberries and vanilla dust.'
  },
  {
    id: 8,
    name: 'Premium Strawberry Pistachio Tart',
    category: 'desserts',
    price: 9.99,
    rating: 4.6,
    reviews: 48,
    tag: 'Seasonal',
    prepTime: '10-12 min',
    image: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80',
    desc: 'Crispy butter crust filled with smooth pistachio pastry cream, topped with fresh organic strawberries.'
  }
];

const testimonials = [
  {
    id: 1,
    name: 'Sarah Jenkins',
    role: 'Product Designer',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80',
    comment: 'BiteRush completely transformed my lunch routines! The food arrives piping hot, and the courier is incredibly friendly. Easily 5 stars.'
  },
  {
    id: 2,
    name: 'Dr. Michael Chen',
    role: 'Nutritionist',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    comment: 'I highly appreciate the clean, healthy options menu. Being able to track delivery live helps me schedule meals around busy patient clinics.'
  },
  {
    id: 3,
    name: 'Emma Rodriguez',
    role: 'Food Blogger',
    rating: 4.9,
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&h=120&q=80',
    comment: 'The gourmet selection is insane. Tried the Truffle Swiss Burger and it tasted identical to an upscale 5-star steakhouse. Highly recommended!'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const { addToCart, toggleCart, cartCount } = useCart();
  const [address, setAddress] = useState('');
  const [addressMessage, setAddressMessage] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  
  // Login modal state
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Cart animation helper
  const [animateCart, setAnimateCart] = useState(false);

  const handleAddToCart = (item) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image
    });
    setAnimateCart(true);
    setTimeout(() => setAnimateCart(false), 500);
  };

  const handleAddressSearch = (e) => {
    e.preventDefault();
    if (!address.trim()) {
      setAddressMessage('⚠️ Please enter a delivery address first.');
      return;
    }
    setAddressMessage('🎉 Great! We found 48 premium restaurants delivering hot food to your area.');
    setTimeout(() => {
      // scroll to dishes
      const element = document.getElementById('menu-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 1200);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setIsSubscribed(true);
    setEmailInput('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginEmail.includes('@') || loginPassword.length < 6) {
      setLoginError('❌ Please enter a valid email and minimum 6 character password.');
      return;
    }
    setLoginError('');
    setLoginSuccess(true);
    setTimeout(() => {
      setIsLoginOpen(false);
      setLoginSuccess(false);
      setLoginEmail('');
      setLoginPassword('');
    }, 1500);
  };

  const filteredItems = activeCategory === 'all' 
    ? foodItems 
    : foodItems.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-brand-cream text-brand-dark overflow-x-hidden selection:bg-brand-orange selection:text-white">
      
      {/* ==================== NAVBAR ==================== */}
      <header className="sticky top-0 z-50 w-full glass-effect border-b border-brand-orange/10 px-4 md:px-8 py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center text-white shadow-lg shadow-brand-orange/20 transform group-hover:rotate-12 transition-transform duration-300">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-brand-orange to-amber-600 bg-clip-text text-transparent">
              Bite<span className="text-brand-dark">Rush</span>
            </span>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 font-medium">
            <a href="#how-it-works" className="hover:text-brand-orange transition-colors relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-brand-orange hover:after:w-full after:transition-all after:duration-300">How It Works</a>
            <a href="#menu-section" className="hover:text-brand-orange transition-colors relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-brand-orange hover:after:w-full after:transition-all after:duration-300">Explore Menu</a>
            <a href="#features" className="hover:text-brand-orange transition-colors relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-brand-orange hover:after:w-full after:transition-all after:duration-300">Our Services</a>
            <a href="#reviews" className="hover:text-brand-orange transition-colors relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-brand-orange hover:after:w-full after:transition-all after:duration-300">Testimonials</a>
          </nav>

          {/* Nav CTAs */}
          <div className="flex items-center gap-4">
            {/* Interactive Cart Indicator */}
            <div 
              onClick={toggleCart}
              className={`relative p-2 rounded-xl cursor-pointer hover:bg-brand-orange/10 transition-colors duration-200 ${animateCart ? 'scale-125 text-brand-orange' : 'text-brand-dark'}`}
            >
              <ShoppingBag className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce shadow-md">
                  {cartCount}
                </span>
              )}
            </div>

            {/* Login CTA */}
            <button 
              onClick={() => navigate('/login')}
              className="hidden md:flex font-semibold text-brand-dark hover:text-brand-orange py-2.5 px-5 rounded-full border border-brand-dark/10 hover:border-brand-orange transition-all duration-300"
            >
              Sign In
            </button>

            {/* Main Order CTA */}
            <a 
              href="#menu-section"
              className="bg-brand-orange hover:bg-brand-orangeHover text-white font-semibold py-2.5 px-6 rounded-full shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
            >
              Order Now
            </a>

            {/* Mobile Hamburger Toggle */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-brand-dark focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-brand-cream border-b border-brand-orange/10 py-6 px-6 shadow-2xl flex flex-col gap-5 animate-fadeIn">
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-brand-orange transition-colors">How It Works</a>
            <a href="#menu-section" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-brand-orange transition-colors">Explore Menu</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-brand-orange transition-colors">Our Services</a>
            <a href="#reviews" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-brand-orange transition-colors">Testimonials</a>
            <hr className="border-brand-dark/5" />
            <div className="flex gap-4">
              <button 
                onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}
                className="flex-1 font-semibold text-center border border-brand-dark/20 text-brand-dark py-3 px-5 rounded-full hover:border-brand-orange hover:text-brand-orange transition-colors"
              >
                Sign In
              </button>
              <a 
                href="#menu-section"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 bg-brand-orange hover:bg-brand-orangeHover text-white text-center font-semibold py-3 px-5 rounded-full shadow-lg"
              >
                Get Started
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative overflow-hidden pt-12 pb-24 md:py-24 px-4 md:px-8">
        {/* Soft abstract backdrops */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-orange/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute top-10 right-0 w-[500px] h-[500px] bg-amber-400/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Hero Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left space-y-6 md:space-y-8">
            {/* Promo Tag */}
            <div className="inline-flex items-center gap-2 bg-brand-orange/10 text-brand-orange px-4 py-2 rounded-full font-bold text-sm tracking-wide border border-brand-orange/20 animate-pulse-subtle">
              <Award className="h-4 w-4" />
              <span>Ranked #1 Food Delivery App 2026</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-brand-dark leading-[1.1] tracking-tight">
              Craving Happiness?<br className="hidden sm:inline" /> 
              We Deliver It <span className="bg-gradient-to-r from-brand-orange to-amber-600 bg-clip-text text-transparent">Hot & Fast</span>.
            </h1>

            {/* Description */}
            <p className="text-brand-slateLight text-lg md:text-xl font-medium max-w-xl">
              Indulge in fresh recipes prepared by local master chefs, delivered with zero contact directly to your doorstep in under 25 minutes.
            </p>

            {/* Interactive Zip Code / Delivery Form */}
            <div className="w-full max-w-md">
              <form onSubmit={handleAddressSearch} className="flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-2xl sm:rounded-full border border-brand-orange/20 focus-within:ring-4 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all duration-300 shadow-xl shadow-brand-dark/5">
                <div className="flex items-center gap-2 px-3 py-2 flex-1">
                  <MapPin className="text-brand-orange h-6 w-6 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Enter your delivery address..." 
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); setAddressMessage(''); }}
                    className="w-full outline-none text-brand-dark font-medium bg-transparent text-sm md:text-base placeholder:text-gray-400"
                  />
                </div>
                <button 
                  type="submit"
                  className="bg-brand-orange hover:bg-brand-orangeHover text-white font-bold py-3.5 px-8 rounded-xl sm:rounded-full flex items-center justify-center gap-2 shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 shrink-0"
                >
                  <Search className="h-4 w-4" />
                  <span>Find Food</span>
                </button>
              </form>
              {addressMessage && (
                <div className="mt-3 text-sm font-semibold text-brand-dark animate-fadeIn px-2">
                  {addressMessage}
                </div>
              )}
            </div>

            {/* Dual CTA Buttons (Request Requirement) */}
            <div className="flex flex-wrap items-center gap-4">
              <a 
                href="#menu-section"
                className="bg-gradient-to-r from-brand-orange to-amber-500 hover:from-brand-orangeHover hover:to-amber-600 text-white font-bold py-4 px-8 rounded-full shadow-xl shadow-brand-orange/30 hover:shadow-brand-orange/50 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2"
              >
                <span>Explore Menu</span>
                <ChevronRight className="h-5 w-5" />
              </a>
              <button 
                onClick={() => navigate('/login')}
                className="bg-white/80 hover:bg-white text-brand-dark font-semibold py-4 px-8 rounded-full border border-brand-dark/15 hover:border-brand-orange hover:text-brand-orange shadow-lg shadow-brand-dark/5 hover:-translate-y-1 transition-all duration-300"
              >
                Login
              </button>
            </div>

            {/* Micro Stats Section */}
            <div className="pt-4 grid grid-cols-3 gap-6 sm:gap-10 border-t border-brand-orange/10 w-full max-w-lg">
              <div>
                <span className="block text-3xl font-black text-brand-dark">500+</span>
                <span className="text-brand-slateLight text-sm font-bold">Top Kitchens</span>
              </div>
              <div>
                <span className="block text-3xl font-black text-brand-dark">20 min</span>
                <span className="text-brand-slateLight text-sm font-bold">Avg. Delivery</span>
              </div>
              <div>
                <span className="block text-3xl font-black text-brand-dark">4.9/5</span>
                <span className="text-brand-slateLight text-sm font-bold">Client Rating</span>
              </div>
            </div>
          </div>

          {/* Hero Graphic (Visual representation) */}
          <div className="lg:col-span-6 flex justify-center relative select-none">
            {/* Rotating Decorative Circle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96 md:w-[480px] h-80 sm:h-96 md:h-[480px] bg-gradient-to-tr from-brand-orange/10 to-amber-500/5 rounded-full border border-brand-orange/10 animate-spin-[20s] pointer-events-none"></div>
            
            {/* Generated Hero Image Asset */}
            <div className="relative z-10 w-full max-w-md sm:max-w-lg animate-float-slow filter drop-shadow-[0_25px_40px_rgba(255,94,26,0.25)]">
              <img 
                src={heroBurger} 
                alt="Delicious Gourmet Burger Delivery" 
                className="w-full object-contain rounded-3xl"
              />

              {/* Floating Stat Widget 1 - Delivery Speed */}
              <div className="absolute top-1/4 -left-6 sm:-left-12 bg-white/95 p-3 rounded-2xl border border-brand-orange/10 shadow-2xl flex items-center gap-3 animate-float-medium glass-card">
                <div className="h-10 w-10 rounded-xl bg-amber-500/20 text-brand-orange flex items-center justify-center font-bold">
                  <Clock className="h-5 w-5 text-brand-orange" />
                </div>
                <div>
                  <span className="block text-xs text-gray-500 font-bold">Fast Delivery</span>
                  <span className="block text-sm font-black text-brand-dark">Under 25 mins</span>
                </div>
              </div>

              {/* Floating Stat Widget 2 - Five Stars */}
              <div className="absolute bottom-10 -right-6 sm:-right-8 bg-white/95 p-3.5 rounded-2xl border border-brand-emerald/15 shadow-2xl flex items-center gap-3 glass-card">
                <div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                </div>
                <div>
                  <span className="block text-xs text-gray-500 font-bold">Client Love</span>
                  <span className="block text-sm font-black text-brand-dark">4.9 (12k+ Reviews)</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ==================== FEATURES SECTION (VISUAL FEATURES) ==================== */}
      <section id="features" className="py-20 px-4 md:px-8 bg-white border-y border-brand-orange/5 relative">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-brand-orange font-black text-sm tracking-widest uppercase block mb-2">Our Secret Recipe</span>
            <h2 className="text-3xl md:text-4xl font-black text-brand-dark tracking-tight">
              Why Hungry Foodies Pick BiteRush
            </h2>
            <p className="text-brand-slateLight font-medium mt-3">
              We engineered our service from order checkout to doorstep arrival to deliver the perfect dining experience at home.
            </p>
          </div>

          {/* Visual Features Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 - Fast Delivery */}
            <div className="group bg-brand-cream/40 p-8 rounded-3xl border border-brand-orange/5 hover:border-brand-orange/20 shadow-lg hover:shadow-2xl hover:shadow-brand-orange/5 hover:-translate-y-1.5 transition-glow duration-300">
              <div className="h-16 w-16 bg-brand-orange/10 rounded-2xl flex items-center justify-center text-brand-orange mb-6 group-hover:scale-110 group-hover:bg-brand-orange group-hover:text-white transition-all duration-300">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-extrabold text-brand-dark mb-3">Lightning Fast Delivery</h3>
              <p className="text-brand-slateLight font-medium">
                Our optimized local dispatch routing maps our couriers to deliver your meal within 20-30 minutes, guaranteeing hot food straight from the stove.
              </p>
              <div className="mt-6 flex items-center gap-2 text-brand-orange font-bold group-hover:gap-3 transition-all duration-200">
                <span>See dispatch details</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>

            {/* Feature 2 - Trusted Restaurants */}
            <div className="group bg-brand-cream/40 p-8 rounded-3xl border border-brand-orange/5 hover:border-brand-orange/20 shadow-lg hover:shadow-2xl hover:shadow-brand-orange/5 hover:-translate-y-1.5 transition-glow duration-300">
              <div className="h-16 w-16 bg-brand-emerald/10 rounded-2xl flex items-center justify-center text-brand-emerald mb-6 group-hover:scale-110 group-hover:bg-brand-emerald group-hover:text-white transition-all duration-300">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-extrabold text-brand-dark mb-3">Trusted Top Restaurants</h3>
              <p className="text-brand-slateLight font-medium">
                We partner strictly with highly audited, hygiene-checked, and premium local culinary kitchens to ensure top-notch culinary quality in every dish.
              </p>
              <div className="mt-6 flex items-center gap-2 text-brand-emerald font-bold group-hover:gap-3 transition-all duration-200">
                <span>Explore hygiene reports</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>

            {/* Feature 3 - Live Tracking */}
            <div className="group bg-brand-cream/40 p-8 rounded-3xl border border-brand-orange/5 hover:border-brand-orange/20 shadow-lg hover:shadow-2xl hover:shadow-brand-orange/5 hover:-translate-y-1.5 transition-glow duration-300">
              <div className="h-16 w-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                <Compass className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-extrabold text-brand-dark mb-3">Live Order Tracking</h3>
              <p className="text-brand-slateLight font-medium">
                Watch your delivery driver in real-time on our interactively updating GPS maps, starting from chef kitchen pickup directly to your doorstep.
              </p>
              <div className="mt-6 flex items-center gap-2 text-blue-600 font-bold group-hover:gap-3 transition-all duration-200">
                <span>View GPS capabilities</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section id="how-it-works" className="py-20 px-4 md:px-8 bg-brand-cream">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-brand-orange font-black text-sm tracking-widest uppercase block mb-2">Zero Friction</span>
            <h2 className="text-3xl md:text-4xl font-black text-brand-dark tracking-tight">
              Order Your Feast In 3 Quick Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Visual connecting dashed lines (Desktop only) */}
            <div className="hidden md:block absolute top-1/4 left-[20%] right-[20%] h-0.5 border-t-2 border-dashed border-brand-orange/20 z-0"></div>

            {/* Step 1 */}
            <div className="flex flex-col items-center text-center relative z-10 group">
              <div className="h-16 w-16 bg-white border-2 border-brand-orange/30 group-hover:border-brand-orange text-brand-dark font-extrabold text-xl rounded-full flex items-center justify-center mb-6 shadow-xl transition-all duration-300">
                1
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-2">Enter Your Address</h3>
              <p className="text-brand-slateLight font-medium max-w-xs">
                Provide your location to discover the premium gourmet kitchens delivering right now in your neighborhood.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center relative z-10 group">
              <div className="h-16 w-16 bg-white border-2 border-brand-orange/30 group-hover:border-brand-orange text-brand-dark font-extrabold text-xl rounded-full flex items-center justify-center mb-6 shadow-xl transition-all duration-300">
                2
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-2">Select Your Recipe</h3>
              <p className="text-brand-slateLight font-medium max-w-xs">
                Pick your gourmet meal from our deeply categorized restaurant menus, customizing toppings and portions.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center relative z-10 group">
              <div className="h-16 w-16 bg-white border-2 border-brand-orange/30 group-hover:border-brand-orange text-brand-dark font-extrabold text-xl rounded-full flex items-center justify-center mb-6 shadow-xl transition-all duration-300">
                3
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-2">Piping Hot Doorstep</h3>
              <p className="text-brand-slateLight font-medium max-w-xs">
                Sit back and relax as our driver delivers your freshly cooked food to your doorstep in pristine record speeds.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ==================== EXPLORE MENU (INTERACTIVE CATALOG) ==================== */}
      <section id="menu-section" className="py-20 px-4 md:px-8 bg-white border-y border-brand-orange/5">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-brand-orange font-black text-sm tracking-widest uppercase block mb-2">Fresh Highlights</span>
              <h2 className="text-3xl md:text-4xl font-black text-brand-dark tracking-tight">
                Our Trending Delicious Dishes
              </h2>
            </div>
            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`py-2 px-5 rounded-full font-bold text-sm transition-all duration-300 ${
                    activeCategory === cat.id 
                      ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20 -translate-y-0.5' 
                      : 'bg-brand-cream hover:bg-brand-orange/10 text-brand-dark hover:text-brand-orange border border-brand-orange/5'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Dishes Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredItems.map((item) => (
              <div 
                key={item.id}
                className="group flex flex-col bg-brand-cream/35 rounded-3xl border border-brand-orange/5 overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-brand-orange/5 hover:-translate-y-1.5 transition-glow duration-300"
              >
                {/* Image Container with Badges */}
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    <span className="bg-brand-orange text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
                      {item.tag}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/95 px-2.5 py-1 rounded-lg text-xs font-black shadow-md flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-brand-orange" />
                    <span>{item.prepTime}</span>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    {/* Rating Review */}
                    <div className="flex items-center gap-1.5 text-sm font-bold text-brand-dark">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{item.rating}</span>
                      <span className="text-brand-slateLight font-medium">({item.reviews} reviews)</span>
                    </div>

                    <h3 className="text-lg font-extrabold text-brand-dark leading-snug group-hover:text-brand-orange transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-brand-slateLight text-sm line-clamp-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-brand-orange/5 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-500 font-bold block uppercase leading-none">Price</span>
                      <span className="text-2xl font-black text-brand-dark">${item.price.toFixed(2)}</span>
                    </div>
                    
                    {/* Quick Add CTA */}
                    <button 
                      onClick={() => handleAddToCart(item)}
                      className="bg-brand-dark group-hover:bg-brand-orange text-white font-bold p-3 rounded-full hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center shadow-lg shadow-brand-dark/10 hover:shadow-brand-orange/30 cursor-pointer"
                      title="Add to cart"
                    >
                      <ShoppingBag className="h-5 w-5" />
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ==================== SOCIAL PROOF TESTIMONIALS ==================== */}
      <section id="reviews" className="py-20 px-4 md:px-8 bg-brand-cream relative">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-brand-orange font-black text-sm tracking-widest uppercase block mb-2">Verified Trust</span>
            <h2 className="text-3xl md:text-4xl font-black text-brand-dark tracking-tight">
              Feedback From Our Happy Foodies
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test) => (
              <div 
                key={test.id} 
                className="bg-white p-8 rounded-3xl border border-brand-orange/5 shadow-xl hover:shadow-2xl transition-shadow duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex gap-1 mb-5">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`h-5 w-5 ${
                          i < Math.floor(test.rating) 
                            ? 'fill-yellow-400 text-yellow-400' 
                            : 'text-gray-200'
                        }`} 
                      />
                    ))}
                  </div>
                  <p className="text-brand-slateLight font-medium leading-relaxed italic mb-6">
                    "{test.comment}"
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-brand-orange/5">
                  <img 
                    src={test.avatar} 
                    alt={test.name} 
                    className="h-12 w-12 rounded-full object-cover border-2 border-brand-orange/20"
                  />
                  <div>
                    <h4 className="text-base font-black text-brand-dark leading-none">{test.name}</h4>
                    <span className="text-xs text-brand-slateLight font-bold mt-1 block">{test.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive trust badge footer bar */}
          <div className="mt-16 flex flex-wrap justify-center items-center gap-8 md:gap-16 border-t border-brand-orange/10 pt-10 text-center">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-brand-emerald" />
              <span className="font-extrabold text-brand-dark text-sm md:text-base">100% Safe Payments</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle className="h-6 w-6 text-brand-emerald" />
              <span className="font-extrabold text-brand-dark text-sm md:text-base">Safe Contactless Delivery</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ThumbsUp className="h-6 w-6 text-brand-emerald" />
              <span className="font-extrabold text-brand-dark text-sm md:text-base">Freshness Guaranteed Or Refund</span>
            </div>
          </div>

        </div>
      </section>

      {/* ==================== CONVERSION NEWSLETTER CTA ==================== */}
      <section className="py-20 px-4 md:px-8 bg-white overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-48 h-48 bg-brand-orange/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-5xl mx-auto bg-gradient-to-tr from-brand-dark to-slate-900 text-white rounded-3xl p-8 md:p-16 relative overflow-hidden shadow-2xl">
          {/* Subtle background abstract shapes */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-orange/20 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="max-w-2xl relative z-10 space-y-6">
            <span className="text-brand-orange font-black text-sm tracking-widest uppercase block">Join the Elite Foodies</span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              Get <span className="text-brand-orange">20% Off</span> Your Very First Order!
            </h2>
            <p className="text-gray-300 font-medium text-base md:text-lg">
              Sign up for our newsletter today and receive immediate coupons, weekly chef updates, and premium discount codes straight to your inbox.
            </p>

            {/* Subscribe Form */}
            {!isSubscribed ? (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 mt-8">
                <div className="flex items-center gap-2 px-4 py-3.5 bg-white/10 rounded-xl sm:rounded-full border border-white/10 flex-1 focus-within:border-brand-orange focus-within:ring-2 focus-within:ring-brand-orange/20 transition-all duration-300">
                  <Mail className="text-brand-orange h-5 w-5 shrink-0" />
                  <input 
                    type="email" 
                    placeholder="Enter your best email address..." 
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    required
                    className="w-full bg-transparent outline-none text-white font-medium text-sm md:text-base placeholder:text-gray-400"
                  />
                </div>
                <button 
                  type="submit"
                  className="bg-brand-orange hover:bg-brand-orangeHover text-white font-bold py-3.5 px-8 rounded-xl sm:rounded-full flex items-center justify-center gap-2 shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                >
                  <span>Subscribe Now</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>
            ) : (
              <div className="mt-8 bg-brand-orange/20 border border-brand-orange/30 p-6 rounded-2xl animate-fadeIn space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-7 w-7 text-brand-orange" />
                  <h3 className="text-xl font-bold">Successfully Subscribed!</h3>
                </div>
                <p className="text-gray-300 font-medium">
                  Welcome to the foodie club. Use this premium code during your first checkout for your 20% savings:
                </p>
                <div className="inline-block bg-white text-brand-dark px-6 py-2.5 rounded-xl font-black text-xl tracking-wider select-all cursor-pointer border border-brand-orange/20 hover:scale-105 transition-transform duration-200">
                  BITE20
                </div>
                <span className="block text-xs text-gray-400">Copy code and apply at checkout.</span>
              </div>
            )}
            
            <p className="text-xs text-gray-400 font-medium pt-2">
              No spam. Unsubscribe with a single click anytime. Safe and secure.
            </p>
          </div>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-brand-dark text-gray-300 pt-16 pb-10 px-4 md:px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/5">
            
            {/* Column 1 - Brand Info */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center text-white shadow-lg">
                  <ShoppingBag className="h-4.5 w-4.5" />
                </div>
                <span className="font-extrabold text-xl tracking-tight text-white">
                  Bite<span className="text-brand-orange">Rush</span>
                </span>
              </div>
              <p className="text-sm text-gray-400 font-medium leading-relaxed">
                Satisfying culinary cravings one premium doorstep at a time. The ultimate destination for high-quality gourmet local food deliveries.
              </p>
              
              {/* App badges */}
              <div className="flex flex-wrap gap-3 pt-2">
                <div className="bg-white/5 border border-white/10 hover:border-brand-orange/30 px-3 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors duration-200">
                  <div className="h-5 w-5 bg-apple flex items-center justify-center">
                    <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24"><path d="M18.71,19.5C17.88,20.74,17,21.95,15.66,22a1.44,1.44,0,0,1-1.32-.82c-.65-2.22-3.11-2.22-3.8,0A1.44,1.44,0,0,1,9.22,22c-1.31-.05-2.29-1.29-3.13-2.5C4.39,17.05,3,11.93,4.39,9.53A3.75,3.75,0,0,1,7.57,7.41c1-.05,1.9.64,2.5.64s1.61-.71,2.83-.59a3.52,3.52,0,0,1,2.82,1.86,3.64,3.64,0,0,0-2.22,3.3A3.59,3.59,0,0,0,15.75,16,8.74,8.74,0,0,1,18.71,19.5M15.9,4.17a3.54,3.54,0,0,0,.86-2.5,3.64,3.64,0,0,0-2.45,1.26,3.29,3.29,0,0,0-.89,2.4A3.08,3.08,0,0,0,15.9,4.17Z"/></svg>
                  </div>
                  <div>
                    <span className="block text-[8px] text-gray-400 font-bold uppercase leading-none">Download on</span>
                    <span className="block text-[10px] text-white font-extrabold leading-none mt-0.5">App Store</span>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 hover:border-brand-orange/30 px-3 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors duration-200">
                  <div className="h-5 w-5 bg-android flex items-center justify-center">
                    <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24"><path d="M17.523 15.3l-2.038-2.038A2.99 2.99 0 0 0 16 11.5c0-1.66-1.34-3-3-3s-3 1.34-3 3c0 .69.23 1.33.62 1.838L8.477 15.3A4.982 4.982 0 0 1 7 11.5C7 8.46 9.46 6 12.5 6S18 8.46 18 11.5c0 1.42-.54 2.72-1.423 3.7zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>
                  </div>
                  <div>
                    <span className="block text-[8px] text-gray-400 font-bold uppercase leading-none">Get it on</span>
                    <span className="block text-[10px] text-white font-extrabold leading-none mt-0.5">Google Play</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2 - Quick Links */}
            <div className="lg:col-span-2 space-y-4">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2.5 text-sm font-medium">
                <li><a href="#how-it-works" className="hover:text-brand-orange transition-colors">How It Works</a></li>
                <li><a href="#menu-section" className="hover:text-brand-orange transition-colors">Explore Menu</a></li>
                <li><a href="#features" className="hover:text-brand-orange transition-colors">Our Services</a></li>
                <li><a href="#reviews" className="hover:text-brand-orange transition-colors">Reviews & Ratings</a></li>
              </ul>
            </div>

            {/* Column 3 - Categories */}
            <div className="lg:col-span-2 space-y-4">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Categories</h4>
              <ul className="space-y-2.5 text-sm font-medium">
                <li><a href="#menu-section" className="hover:text-brand-orange transition-colors">Premium Burgers</a></li>
                <li><a href="#menu-section" className="hover:text-brand-orange transition-colors">Wood-fired Pizzas</a></li>
                <li><a href="#menu-section" className="hover:text-brand-orange transition-colors">Avocado Salad Bowls</a></li>
                <li><a href="#menu-section" className="hover:text-brand-orange transition-colors">Molten Chocolate Cakes</a></li>
              </ul>
            </div>

            {/* Column 4 - Legal / Contact */}
            <div className="lg:col-span-4 space-y-4">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Support & Help</h4>
              <ul className="space-y-2.5 text-sm font-medium text-gray-400">
                <li className="flex items-center gap-2">
                  <Phone className="h-4.5 w-4.5 text-brand-orange shrink-0" />
                  <span>Support Hotlines: +1 (800) 555-FOOD</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4.5 w-4.5 text-brand-orange shrink-0" />
                  <span>Email Help: concierge@biterush.com</span>
                </li>
                <li className="pt-2"><a href="#" className="text-white hover:text-brand-orange transition-colors block">Terms of Service & Agreements</a></li>
                <li><a href="#" className="text-white hover:text-brand-orange transition-colors block">Privacy Policy Declarations</a></li>
              </ul>
            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-500">
            <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Security Details</a>
              <a href="#" className="hover:text-white transition-colors">Sitemap</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policies</a>
            </div>
          </div>

        </div>
      </footer>

      {/* ==================== PORTAL: PREMIUM LOGIN MODAL ==================== */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <div 
            onClick={() => setIsLoginOpen(false)}
            className="absolute inset-0 bg-brand-dark/45 backdrop-blur-sm cursor-pointer"
          ></div>

          {/* Modal Container */}
          <div className="bg-white/95 rounded-3xl p-8 max-w-md w-full border border-brand-orange/20 shadow-2xl relative z-10 glass-card animate-fadeIn">
            {/* Close Button */}
            <button 
              onClick={() => setIsLoginOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-brand-orange/10 text-brand-dark/50 hover:text-brand-orange transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Header */}
            <div className="text-center space-y-2 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center text-white mx-auto shadow-md">
                <User className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black text-brand-dark">Welcome Back</h3>
              <p className="text-xs text-brand-slateLight font-bold">
                Access your orders, saved addresses, and VIP perks.
              </p>
            </div>

            {/* Simulated Form */}
            {!loginSuccess ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                
                {/* Email Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-brand-dark uppercase tracking-wider block">Email Address</label>
                  <div className="flex items-center gap-2 px-4 py-3 bg-brand-cream/60 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all duration-200">
                    <Mail className="h-4.5 w-4.5 text-brand-orange shrink-0" />
                    <input 
                      type="email" 
                      placeholder="e.g. foodlover@gmail.com" 
                      value={loginEmail}
                      onChange={(e) => { setLoginEmail(e.target.value); setLoginError(''); }}
                      required
                      className="w-full bg-transparent outline-none text-brand-dark font-medium text-sm"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-brand-dark uppercase tracking-wider block">Password</label>
                  <div className="flex items-center gap-2 px-4 py-3 bg-brand-cream/60 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all duration-200">
                    <Lock className="h-4.5 w-4.5 text-brand-orange shrink-0" />
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      value={loginPassword}
                      onChange={(e) => { setLoginPassword(e.target.value); setLoginError(''); }}
                      required
                      className="w-full bg-transparent outline-none text-brand-dark font-medium text-sm"
                    />
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs font-bold text-red-500 animate-fadeIn">{loginError}</p>
                )}

                <div className="flex items-center justify-between text-xs font-bold pt-1">
                  <label className="flex items-center gap-1.5 text-brand-slateLight cursor-pointer">
                    <input type="checkbox" className="rounded text-brand-orange focus:ring-brand-orange/20" />
                    <span>Remember me</span>
                  </label>
                  <a href="#" className="text-brand-orange hover:underline">Forgot password?</a>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-brand-orange hover:bg-brand-orangeHover text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                >
                  Sign In
                </button>

              </form>
            ) : (
              <div className="py-8 text-center space-y-3 animate-fadeIn">
                <CheckCircle className="h-16 w-16 text-brand-emerald mx-auto animate-bounce" />
                <h4 className="text-xl font-black text-brand-dark">Sign In Successful!</h4>
                <p className="text-sm font-semibold text-brand-slateLight">
                  Welcome back to BiteRush. Syncing your address profile now...
                </p>
              </div>
            )}

            {/* Footnote */}
            <div className="mt-6 text-center text-xs font-semibold text-brand-slateLight border-t border-brand-orange/10 pt-4">
              <span>New to BiteRush? </span>
              <a href="#" className="text-brand-orange hover:underline">Create an account</a>
            </div>

          </div>
        </div>
      )}

      {/* Global Basket Drawer */}
      <CartDrawer />

    </div>
  );
}
