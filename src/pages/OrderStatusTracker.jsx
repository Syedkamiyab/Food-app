import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  ArrowLeft, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Sparkles, 
  TrendingUp, 
  AlertCircle,
  Phone,
  User,
  ShieldCheck,
  Flame,
  Truck
} from 'lucide-react';

export default function OrderStatusTracker() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  // State details
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Time remaining countdown in seconds (defaults to 30 minutes = 1800s)
  const [timeLeft, setTimeLeft] = useState(1800);

  // Static Local Fallback order in case the database server is offline
  const localFallbackOrder = {
    id: orderId || '9845',
    customer_name: localStorage.getItem('userName') || 'Gourmet Foodie',
    customer_email: 'kamiyab.foodie@gmail.com',
    address: '123 Gourmet Boulevard, Food District',
    subtotal: 27.98,
    delivery_fee: 1.99,
    tax: 1.40,
    grand_total: 31.37,
    coupon: 'BITE20',
    status: 'Pending',
    items: [
      { name: 'Classic Double Cheeseburger', quantity: 2, price: 12.99 },
      { name: 'Golden Sweet Potato Fries', quantity: 1, price: 6.00 }
    ]
  };

  // Poll server for order updates every 3 seconds
  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:8000/api/orders/${orderId}`, {
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });

        if (response.status === 401 || response.status === 403) {
          alert('⚠️ Session expired or invalid security token. Please log in again.');
          localStorage.removeItem('token');
          localStorage.removeItem('isAuthenticated');
          localStorage.removeItem('userRole');
          localStorage.removeItem('userName');
          localStorage.removeItem('userEmail');
          navigate('/login');
          return;
        }

        if (!response.ok) throw new Error('Order not found');
        const data = await response.json();
        setOrder(data);
        setIsOffline(false);
      } catch (err) {
        console.warn('⚠️ Server offline or order not found. Simulating offline order status tracker:', err);
        setIsOffline(true);
        // Load fallback if not already set
        setOrder(prev => prev || localFallbackOrder);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
    const interval = setInterval(fetchOrderDetails, 3000);
    return () => clearInterval(interval);
  }, [orderId]);

  // Offline Simulation effect: if server is down, slowly progress the order local status anyway!
  useEffect(() => {
    if (!isOffline || !order) return;
    
    // Status sequence simulation
    const t1 = setTimeout(() => {
      setOrder(prev => ({ ...prev, status: 'Accepted' }));
    }, 8000); // Chef prepping after 8s

    const t2 = setTimeout(() => {
      setOrder(prev => ({ ...prev, status: 'Delivering' }));
    }, 18000); // Scooter transit after 18s

    const t3 = setTimeout(() => {
      setOrder(prev => ({ ...prev, status: 'Delivered' }));
    }, 28000); // Food arrived after 28s

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isOffline, loading]);

  // Countdown timer clock
  useEffect(() => {
    if (loading || !order) return;
    
    // Stop countdown if order is delivered
    if (order.status === 'Delivered') {
      setTimeLeft(0);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, order?.status]);

  // Map database status string to visual milestones
  // Progression: Pending ➔ Accepted ➔ Delivering ➔ Delivered
  const getDeliveryStep = (status) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Accepted': return 2;
      case 'Delivering': return 3;
      case 'Delivered': return 4;
      default: return 1;
    }
  };

  const currentStep = getDeliveryStep(order?.status);

  // Format remaining countdown time
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-center items-center py-20">
        <div className="flex flex-col items-center gap-4 text-center mt-20">
          <div className="inline-block w-12 h-12 border-4 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
          <p className="font-extrabold text-brand-dark tracking-tight">Accessing operations ledger...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between selection:bg-brand-orange selection:text-white relative overflow-x-hidden">
      
      {/* Background Blobs */}
      <div className="absolute top-10 left-[-150px] w-[500px] h-[500px] bg-brand-orange/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-150px] w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-brand-orange/10 px-4 md:px-8 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center text-white shadow-md">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-brand-orange to-amber-600 bg-clip-text text-transparent">
              Bite<span className="text-brand-dark">Rush</span>
            </span>
          </Link>
          <span className="text-xs font-black text-brand-orange bg-brand-orange/10 px-3.5 py-1.5 rounded-full border border-brand-orange/20 animate-pulse flex items-center gap-1.5 leading-none">
            <span className="h-1.5 w-1.5 bg-brand-orange rounded-full animate-ping"></span>
            <span>Live GPS active</span>
          </span>
        </div>
      </header>

      {/* DASHBOARD CONTENT CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-10 relative z-10 space-y-8">
        
        {/* Navigation back and offline notifier */}
        <div className="flex justify-between items-center">
          <Link 
            to="/customer-dashboard" 
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-dark/75 hover:text-brand-orange transition-colors duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
          
          {isOffline && (
            <span className="text-xs font-black text-brand-orange bg-brand-orange/10 px-3.5 py-1.5 rounded-full border border-brand-orange/20 animate-pulse flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4" />
              <span>Offline Simulation Active</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Progress tracker & Telemetry map */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Live Progress Tracker Header Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-brand-orange/5 shadow-xl space-y-8 text-center">
              
              <div className="flex flex-col items-center gap-2">
                <div className={`inline-flex h-14 w-14 rounded-full items-center justify-center shadow-lg transition-all ${
                  currentStep === 4 
                    ? 'bg-brand-emerald/10 border-2 border-brand-emerald text-brand-emerald animate-bounce shadow-brand-emerald/10' 
                    : 'bg-brand-orange/10 border-2 border-brand-orange text-brand-orange animate-pulse shadow-brand-orange/10'
                }`}>
                  {currentStep === 4 ? <CheckCircle className="h-8 w-8" /> : <Clock className="h-8 w-8" />}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-black text-brand-dark tracking-tight leading-none">
                    {order.status === 'Pending' && 'Order Placed!'}
                    {order.status === 'Accepted' && 'Chef Preparing!'}
                    {order.status === 'Delivering' && 'Courier Transit!'}
                    {order.status === 'Delivered' && 'Dispatched & Delivered!'}
                    {order.status === 'Rejected' && 'Order Declined'}
                  </h1>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase mt-2">Order Reference: #{order.id}</span>
                </div>
              </div>

              {/* Status progression bar */}
              <div className="relative max-w-xl mx-auto pt-2">
                {/* Connecting track */}
                <div className="absolute top-4 left-4 right-4 h-1 bg-gray-100 -z-10 rounded"></div>
                <div 
                  className="absolute top-4 left-4 h-1 bg-gradient-to-r from-brand-orange to-amber-500 -z-10 rounded transition-all duration-1000"
                  style={{
                    width: currentStep === 1 ? '5%' : currentStep === 2 ? '35%' : currentStep === 3 ? '70%' : '95%'
                  }}
                ></div>

                {/* Milestones bullets */}
                <div className="flex justify-between items-center font-bold">
                  {/* Step 1 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      currentStep >= 1 
                        ? 'bg-brand-orange text-white border-brand-orange ring-4 ring-brand-orange/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      1
                    </div>
                    <span className={`text-[9px] uppercase ${currentStep === 1 ? 'text-brand-orange font-black' : 'text-gray-400 font-semibold'}`}>Placed</span>
                  </div>

                  {/* Step 2 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      currentStep >= 2 
                        ? 'bg-brand-orange text-white border-brand-orange ring-4 ring-brand-orange/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      {currentStep >= 2 && currentStep < 4 ? <Flame className="h-4.5 w-4.5 animate-pulse" /> : '2'}
                    </div>
                    <span className={`text-[9px] uppercase ${currentStep === 2 ? 'text-brand-orange font-black' : 'text-gray-400 font-semibold'}`}>Preparing</span>
                  </div>

                  {/* Step 3 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      currentStep >= 3 
                        ? 'bg-brand-orange text-white border-brand-orange ring-4 ring-brand-orange/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      {currentStep >= 3 && currentStep < 4 ? <Truck className="h-4 w-4 animate-bounce" /> : '3'}
                    </div>
                    <span className={`text-[9px] uppercase ${currentStep === 3 ? 'text-brand-orange font-black' : 'text-gray-400 font-semibold'}`}>Delivering</span>
                  </div>

                  {/* Step 4 */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      currentStep >= 4 
                        ? 'bg-brand-emerald text-white border-brand-emerald ring-4 ring-brand-emerald/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      ✓
                    </div>
                    <span className={`text-[9px] uppercase ${currentStep === 4 ? 'text-brand-emerald font-black animate-pulse' : 'text-gray-400 font-semibold'}`}>Delivered</span>
                  </div>
                </div>
              </div>

              {/* Status context callout */}
              <div className="bg-brand-cream/35 border border-brand-orange/5 p-4 rounded-2xl max-w-xl mx-auto flex items-center gap-3 text-left">
                <div className="h-10 w-10 bg-brand-orange/10 text-brand-orange rounded-full flex items-center justify-center shrink-0 font-bold text-sm">
                  🏍️
                </div>
                <div>
                  <span className="block text-xs font-black text-brand-dark">Rohit Sharma (Your Dispatcher)</span>
                  <span className="block text-[10px] text-brand-slateLight font-semibold mt-0.5">
                    {order.status === 'Pending' && 'Rohit is waiting at the kitchen hub for chefs to accept the ticket.'}
                    {order.status === 'Accepted' && 'Chefs are currently baking your fresh dough and flame-grilling your patties!'}
                    {order.status === 'Delivering' && 'Rohit is zooming towards your destination! Live road coordinate sync is active.'}
                    {order.status === 'Delivered' && 'Rohit has arrived! Handing off your warm BiteRush meals bag. Enjoy! 🎉'}
                    {order.status === 'Rejected' && 'This order has been declined by the restaurant operations manager.'}
                  </span>
                </div>
              </div>

            </div>

            {/* Immersive SVG Live driver map */}
            <div className="bg-white rounded-3xl overflow-hidden border border-brand-orange/10 shadow-xl p-1">
              <div className="bg-brand-cream/20 py-2.5 border-b border-brand-orange/5 text-[10px] font-black text-brand-orange uppercase flex items-center justify-center gap-1.5 select-none leading-none">
                <span className="h-1.5 w-1.5 bg-brand-orange rounded-full animate-ping"></span>
                <span>Active Courier Path (Real-time telemetry)</span>
              </div>
              
              <div className="relative aspect-[21/9] w-full bg-[#f4ebd0] bg-opacity-25 rounded-b-2xl overflow-hidden">
                <svg viewBox="0 0 600 240" className="w-full h-full text-slate-400 fill-none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  {/* Grid roads */}
                  <path d="M 50 0 L 50 240 M 150 0 L 150 240 M 300 0 L 300 240 M 450 0 L 450 240 M 550 0 L 550 240" stroke="#ebd6a9" strokeDasharray="3 3" strokeWidth="1" />
                  <path d="M 0 50 L 600 50 M 0 120 L 600 120 M 0 180 L 600 180" stroke="#ebd6a9" strokeDasharray="3 3" strokeWidth="1" />
                  
                  {/* Delivery Route Path */}
                  <path 
                    id="deliveryRoute" 
                    d="M 80 180 L 250 180 L 250 80 L 480 80" 
                    stroke="#ff8243" 
                    strokeWidth="4" 
                    strokeLinecap="round" 
                    strokeDasharray="8 6" 
                  />

                  {/* Hub marker (Restaurant) */}
                  <circle cx="80" cy="180" r="10" fill="#2c3e50" stroke="#ff8243" strokeWidth="2" />
                  <text x="65" y="210" fill="#2c3e50" fontSize="10" fontWeight="900">🍔 BiteRush Hub</text>

                  {/* Destination marker (Customer) */}
                  <circle cx="480" cy="80" r="10" fill="#ff8243" stroke="#fff" strokeWidth="2" />
                  <text x="455" y="60" fill="#2c3e50" fontSize="10" fontWeight="900">🏠 Your House</text>

                  {/* Scooter telemetry indicator */}
                  <g 
                    className="transition-all duration-[2000ms] ease-in-out"
                    style={{
                      transform: `translate(${
                        currentStep === 1 ? '80px, 180px' : 
                        currentStep === 2 ? '180px, 180px' : 
                        currentStep === 3 ? '250px, 110px' : '480px, 80px'
                      })`,
                      transformBox: 'fill-box',
                      transformOrigin: 'center'
                    }}
                  >
                    <circle cx="0" cy="0" r="18" fill="#ff8243" fillOpacity="0.2" className="animate-ping" />
                    <circle cx="0" cy="0" r="10" fill="#ff8243" stroke="#fff" strokeWidth="2" />
                    <circle cx="0" cy="0" r="4" fill="#fff" />
                  </g>
                </svg>

                {/* Live dashboard footer box */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-xs p-3 rounded-2xl border border-brand-orange/10 flex justify-between items-center shadow-md select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-brand-orange uppercase bg-brand-orange/10 px-2 py-0.5 rounded-full animate-pulse">
                      Status: {order.status}
                    </span>
                  </div>
                  <span className="text-[10px] font-black text-brand-dark/50">Estimated arrival: 25 mins</span>
                </div>

              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Order specifications & Address Ledger */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick Stats Countdown Card */}
            <div className="bg-gradient-to-tr from-brand-dark to-slate-900 text-white rounded-3xl p-6 shadow-xl text-center space-y-3 relative overflow-hidden">
              <div className="absolute top-[-30px] right-[-30px] w-28 h-28 bg-brand-orange/10 rounded-full blur-[30px] pointer-events-none"></div>
              
              <Clock className="h-6 w-6 text-brand-orange mx-auto mb-1 animate-pulse" />
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-none">Physical Delivery Countdown</span>
              <span className="block text-3xl font-black font-mono tracking-widest text-brand-orange pt-1">{formatTime(timeLeft)}</span>
              <span className="block text-[9px] text-gray-400 font-semibold leading-relaxed">
                *Preparation time fluctuations are adjusted live.
              </span>
            </div>

            {/* Order Ledger Items Review */}
            <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl space-y-6">
              <h3 className="text-lg font-black text-brand-dark border-b border-brand-orange/5 pb-3">Dishes List</h3>
              
              <div className="space-y-3.5 max-h-60 overflow-y-auto scrollbar-thin pr-1">
                {order.items && order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center gap-3 p-1.5 hover:bg-brand-cream/15 rounded-xl transition-all">
                    <div>
                      <span className="block text-xs font-black text-brand-dark truncate max-w-[160px]">{item.name}</span>
                      <span className="block text-[9px] font-black text-brand-orange">Quantity: {item.quantity} × ${item.price.toFixed(2)}</span>
                    </div>
                    <span className="text-xs font-black text-brand-dark shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <hr className="border-brand-orange/5" />

              {/* Pricing Math totals */}
              <div className="space-y-2 text-xs font-bold text-brand-slateLight">
                <div className="flex justify-between">
                  <span>Food Subtotal</span>
                  <span className="text-brand-dark">${order.subtotal.toFixed(2)}</span>
                </div>
                {order.coupon && (
                  <div className="flex justify-between text-brand-emerald font-black">
                    <span>Discount Coupon ({order.coupon})</span>
                    <span>-${(order.subtotal * 0.2).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping dispatcher</span>
                  <span className="text-brand-dark">${order.delivery_fee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>5% GST Tax</span>
                  <span className="text-brand-dark">${order.tax.toFixed(2)}</span>
                </div>
                <hr className="border-brand-orange/5 my-1" />
                <div className="flex justify-between text-base font-black text-brand-dark pt-1">
                  <span>Grand Total</span>
                  <span className="text-brand-orange">${order.grand_total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery address details card */}
            <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl space-y-6">
              <h3 className="text-lg font-black text-brand-dark border-b border-brand-orange/5 pb-3">Destination Details</h3>
              
              <div className="space-y-4 text-xs font-semibold leading-relaxed">
                
                <div className="flex gap-2.5">
                  <User className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[8px] text-gray-400 font-bold uppercase">Customer Name</span>
                    <span className="text-brand-dark font-bold">{order.customer_name}</span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <MapPin className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[8px] text-gray-400 font-bold uppercase">Delivery Address</span>
                    <span className="text-brand-dark font-bold leading-normal">{order.address}</span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <Phone className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[8px] text-gray-400 font-bold uppercase">Delivery Dispatcher</span>
                    <span className="text-brand-dark font-bold">Rohit Sharma (+91 98450 12040)</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="w-full py-6 text-center text-xs font-semibold text-gray-400 border-t border-brand-orange/5 relative z-10">
        <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
      </footer>

    </div>
  );
}
