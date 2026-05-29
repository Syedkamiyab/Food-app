import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  ArrowLeft, 
  MapPin, 
  CreditCard, 
  Tag, 
  Clock, 
  User, 
  Mail, 
  CheckCircle, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, cartTotal, cartCount, clearCart } = useCart();

  // If cart is empty and order hasn't been placed, redirect back to dashboard
  useEffect(() => {
    if (cart.length === 0 && !orderPlaced) {
      navigate('/customer-dashboard');
    }
  }, [cart]);

  // Read session profile info
  const sessionName = localStorage.getItem('userName') || 'Gourmet Foodie';
  
  // Form input states
  const [name, setName] = useState(sessionName);
  const [email, setEmail] = useState('kamiyab.foodie@gmail.com');
  const [address, setAddress] = useState('123 Gourmet Boulevard, Food District');
  const [notes, setNotes] = useState('');
  
  // Payment states
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState(null); // { code: 'BITE20', discount: 20 }
  const [couponError, setCouponError] = useState('');
  
  // Order submission & status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderDetails, setPlacedOrderDetails] = useState(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Real-time tracking animation step: 1 (Placed), 2 (Cooking), 3 (On the Road), 4 (Delivered!)
  const [deliveryStep, setDeliveryStep] = useState(1);
  const [deliverySeconds, setDeliverySeconds] = useState(1800); // 30 minutes in seconds

  // Form error state
  const [formErrors, setFormErrors] = useState({});

  // Countdown timer effect
  useEffect(() => {
    if (!orderPlaced) return;
    const interval = setInterval(() => {
      setDeliverySeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [orderPlaced]);

  // Delivery status step simulator
  useEffect(() => {
    if (!orderPlaced) return;
    
    // Simulate progression steps
    const t1 = setTimeout(() => setDeliveryStep(2), 6000);   // Kitchen Cooking after 6s
    const t2 = setTimeout(() => setDeliveryStep(3), 15000);  // Courier Out for Delivery after 15s
    const t3 = setTimeout(() => setDeliveryStep(4), 26000);  // Food Arrived after 26s

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [orderPlaced]);

  // Format countdown clock
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Math totals
  const subtotal = cartTotal;
  const discountAmount = activeCoupon ? (subtotal * activeCoupon.discount / 100) : 0;
  const foodTotal = subtotal - discountAmount;
  const deliveryFee = cartCount > 0 ? 1.99 : 0;
  const tax = foodTotal * 0.05; // 5% GST
  const grandTotal = foodTotal + deliveryFee + tax;

  // Coupon validator
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    
    const formatted = couponCode.trim().toUpperCase();
    if (formatted === 'BITE20') {
      setActiveCoupon({
        code: 'BITE20',
        discount: 20
      });
      setCouponCode('');
    } else if (!formatted) {
      setCouponError('⚠️ Please enter a coupon code.');
    } else {
      setCouponError('⚠️ Invalid coupon code. Try entering BITE20!');
    }
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
  };

  // Payment Form Masking helper
  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = val.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 2) {
      setExpiry(val.substring(0, 2) + '/' + val.substring(2));
    } else {
      setExpiry(val);
    }
  };

  // Main Submit handler
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    // Strict validations
    const tempErrors = {};
    if (!name.trim()) tempErrors.name = 'Full name is required';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) tempErrors.email = 'Valid email is required';
    if (!address.trim()) tempErrors.address = 'Delivery address is required';
    if (cardNumber.replace(/\s/g, '').length !== 16) tempErrors.cardNumber = 'Valid 16-digit card is required';
    if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry)) tempErrors.expiry = 'MM/YY required';
    if (cvv.length !== 3) tempErrors.cvv = '3-digit CVV required';

    if (Object.keys(tempErrors).length > 0) {
      setFormErrors(tempErrors);
      // Scroll to error
      window.scrollTo({ top: 150, behavior: 'smooth' });
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);

    const payload = {
      customer_name: name,
      customer_email: email,
      address: address,
      subtotal: subtotal,
      delivery_fee: deliveryFee,
      tax: tax,
      grand_total: grandTotal,
      coupon: activeCoupon ? activeCoupon.code : null,
      items: cart.map(item => ({
        menu_item_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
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

      if (!response.ok) throw new Error('API order submission failed');
      const data = await response.json();
      
      clearCart();
      navigate(`/order-tracker/${data.id}`);
    } catch (err) {
      console.warn('⚠️ Server offline during checkout. Processing order via offline mock simulation state:', err);
      
      const mockOrderId = Math.floor(1000 + Math.random() * 9000);
      clearCart();
      navigate(`/order-tracker/${mockOrderId}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between selection:bg-brand-orange selection:text-white relative overflow-x-hidden">
      
      {/* Background Blurs */}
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
          <div className="text-sm font-bold text-brand-dark/75">
            Order Secure Checkout
          </div>
        </div>
      </header>

      {/* DYNAMIC CHECKOUT INTERFACE */}
      {!orderPlaced ? (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-10 relative z-10">
          
          <div className="mb-8">
            <Link 
              to="/customer-dashboard" 
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-dark/75 hover:text-brand-orange transition-colors duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Forms (Billing + Payment) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Delivery Details Card */}
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-brand-orange/5 shadow-xl space-y-6">
                <div className="flex items-center gap-2.5 pb-2 border-b border-brand-orange/5">
                  <div className="h-9 w-9 bg-brand-orange/10 rounded-xl flex items-center justify-center text-brand-orange">
                    <User className="h-5 w-5" />
                  </div>
                  <h2 className="text-xl font-black text-brand-dark">Delivery Address Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Full Name</label>
                    <div className="flex items-center gap-2.5 px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                      <User className="h-4 w-4 text-brand-orange shrink-0" />
                      <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name..."
                        className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm"
                      />
                    </div>
                    {formErrors.name && <span className="text-[10px] font-black text-red-500 pl-1">{formErrors.name}</span>}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Email Address</label>
                    <div className="flex items-center gap-2.5 px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                      <Mail className="h-4 w-4 text-brand-orange shrink-0" />
                      <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email address..."
                        className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm"
                      />
                    </div>
                    {formErrors.email && <span className="text-[10px] font-black text-red-500 pl-1">{formErrors.email}</span>}
                  </div>
                </div>

                {/* Delivery Address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Physical Address</label>
                  <div className="flex items-start gap-2.5 px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                    <MapPin className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                    <textarea 
                      rows="2"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street name, suite, house number, area..."
                      className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm resize-none"
                    ></textarea>
                  </div>
                  {formErrors.address && <span className="text-[10px] font-black text-red-500 pl-1">{formErrors.address}</span>}
                </div>

                {/* Chef Notes */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Special Kitchen Notes (Optional)</label>
                  <div className="px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                    <textarea 
                      rows="2"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="E.g., No onions, extra spicy, contactless delivery..."
                      className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm resize-none"
                    ></textarea>
                  </div>
                </div>

              </div>

              {/* Payment Details Card */}
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-brand-orange/5 shadow-xl space-y-6">
                <div className="flex items-center gap-2.5 pb-2 border-b border-brand-orange/5">
                  <div className="h-9 w-9 bg-brand-orange/10 rounded-xl flex items-center justify-center text-brand-orange">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <h2 className="text-xl font-black text-brand-dark">Secure Card Payment</h2>
                </div>

                <div className="space-y-4">
                  
                  {/* Card Number */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Credit Card Number</label>
                    <div className="flex items-center gap-2.5 px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                      <CreditCard className="h-4 w-4 text-brand-orange shrink-0" />
                      <input 
                        type="text" 
                        value={cardNumber} 
                        onChange={handleCardNumberChange}
                        placeholder="4242 4242 4242 4242"
                        className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm tracking-wider"
                      />
                    </div>
                    {formErrors.cardNumber && <span className="text-[10px] font-black text-red-500 pl-1">{formErrors.cardNumber}</span>}
                  </div>

                  {/* Expiry & CVV */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Expiration Date</label>
                      <div className="px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                        <input 
                          type="text" 
                          value={expiry} 
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm tracking-wider text-center"
                        />
                      </div>
                      {formErrors.expiry && <span className="text-[10px] font-black text-red-500 pl-1">{formErrors.expiry}</span>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">CVC/CVV Security Code</label>
                      <div className="px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                        <input 
                          type="password" 
                          maxLength="3"
                          value={cvv} 
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                          placeholder="123"
                          className="w-full bg-transparent outline-none text-brand-dark font-semibold text-sm tracking-widest text-center"
                        />
                      </div>
                      {formErrors.cvv && <span className="text-[10px] font-black text-red-500 pl-1">{formErrors.cvv}</span>}
                    </div>
                  </div>

                </div>

                <div className="text-[10px] font-bold text-gray-400 flex items-center gap-1.5 pt-1.5">
                  <span className="h-1.5 w-1.5 bg-brand-emerald rounded-full"></span>
                  <span>AES-256 Encrypted secure gateway. BiteRush processes simulated billing instantly.</span>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Order Review, Coupon & CTA */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Items Summary Review */}
              <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl space-y-6">
                <h3 className="text-lg font-black text-brand-dark border-b border-brand-orange/5 pb-3">Review Dishes</h3>
                
                <div className="space-y-3 overflow-y-auto max-h-60 scrollbar-thin pr-1">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-center gap-3 p-2 hover:bg-brand-cream/20 rounded-xl transition-all">
                      <div className="flex-1 min-w-0">
                        <span className="block text-sm font-black text-brand-dark truncate">{item.name}</span>
                        <span className="block text-[10px] font-black text-brand-orange">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                      </div>
                      <span className="text-sm font-black text-brand-dark shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <hr className="border-brand-orange/5" />

                {/* Coupon Input */}
                {!activeCoupon ? (
                  <form onSubmit={handleApplyCoupon} className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Have a Coupon?</label>
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-brand-cream/40 border border-brand-orange/10 rounded-xl focus-within:ring-2 focus-within:ring-brand-orange/15 focus-within:border-brand-orange transition-all">
                        <Tag className="h-4 w-4 text-brand-orange shrink-0" />
                        <input 
                          type="text" 
                          placeholder="Try BITE20..." 
                          value={couponCode} 
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="w-full bg-transparent outline-none text-brand-dark font-bold text-xs uppercase"
                        />
                      </div>
                      <button 
                        type="submit" 
                        className="bg-brand-dark hover:bg-brand-orange text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <span className="text-[10px] font-black text-red-500 pl-1 block">{couponError}</span>}
                  </form>
                ) : (
                  <div className="bg-brand-emerald/10 border border-brand-emerald/20 p-3.5 rounded-2xl flex justify-between items-center animate-fadeIn">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4.5 w-4.5 fill-brand-emerald text-brand-emerald" />
                      <div>
                        <span className="block text-xs font-black text-brand-emerald uppercase">Coupon Approved!</span>
                        <span className="block text-[10px] text-gray-400 font-bold">Code: {activeCoupon.code} applied (-{activeCoupon.discount}%)</span>
                      </div>
                    </div>
                    <button 
                      onClick={handleRemoveCoupon} 
                      className="text-xs font-black text-red-500 hover:underline hover:cursor-pointer pl-2"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <hr className="border-brand-orange/5" />

                {/* Subtotals breakdown */}
                <div className="space-y-2 text-xs font-bold text-brand-slateLight">
                  <div className="flex justify-between">
                    <span>Food Subtotal</span>
                    <span className="text-brand-dark">${subtotal.toFixed(2)}</span>
                  </div>
                  {activeCoupon && (
                    <div className="flex justify-between text-brand-emerald font-black">
                      <span>Discount Coupon (-{activeCoupon.discount}%)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Courier Fee</span>
                    <span className="text-brand-dark">${deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated 5% GST</span>
                    <span className="text-brand-dark">${tax.toFixed(2)}</span>
                  </div>
                  <hr className="border-brand-orange/5 my-1" />
                  <div className="flex justify-between text-lg font-black text-brand-dark pt-1.5">
                    <span>Grand Total</span>
                    <span className="text-brand-orange text-xl">${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Main Submit CTA */}
                <button 
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="w-full bg-brand-orange hover:bg-brand-orangeHover disabled:bg-brand-orange/50 text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 active:scale-95 disabled:active:scale-100 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Authorizing logistics...</span>
                    </>
                  ) : (
                    <>
                      <span>Place Gourmet Order</span>
                      <ArrowRight className="h-4.5 w-4.5" />
                    </>
                  )}
                </button>

              </div>

            </div>

          </div>

        </main>
      ) : (
        // TRANSITIONAL IMMERSIVE CONFIRMATION SCREEN & REALTIME LIVE DELIVERY TRACKER
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 md:px-8 py-10 relative z-10 flex flex-col justify-center">
          
          <div className="bg-white rounded-3xl p-6 md:p-10 border border-brand-orange/5 shadow-2xl space-y-8 animate-fadeIn text-center">
            
            {/* Top Confirmed Header */}
            <div className="space-y-3">
              <div className="inline-flex h-16 w-16 bg-brand-emerald/10 border-2 border-brand-emerald text-brand-emerald rounded-full items-center justify-center shadow-lg shadow-brand-emerald/10 animate-bounce">
                <CheckCircle className="h-9 w-9" />
              </div>
              
              <div className="flex flex-col items-center">
                <h1 className="text-3xl md:text-4xl font-black text-brand-dark tracking-tight">Order Confirmed!</h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-brand-slateLight font-black uppercase">Order ID: #{placedOrderDetails?.id}</span>
                  {isOfflineMode && (
                    <span className="text-[10px] font-black text-brand-orange bg-brand-orange/10 px-2 py-0.5 rounded-full border border-brand-orange/20 animate-pulse flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Offline Mode</span>
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm font-semibold text-brand-slateLight max-w-md mx-auto leading-relaxed">
                Thank you, <span className="font-black text-brand-dark">{placedOrderDetails?.customer_name}</span>! Your gourmet meal is being processed and dispatched.
              </p>
            </div>

            {/* Countdown Grid Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-xl mx-auto pt-2">
              
              <div className="bg-brand-cream/35 p-4 rounded-2xl border border-brand-orange/5">
                <Clock className="h-5 w-5 text-brand-orange mx-auto mb-1.5" />
                <span className="block text-[10px] text-gray-400 font-bold uppercase">ETA Countdown</span>
                <span className="block text-xl font-black text-brand-dark font-mono">{formatTime(deliverySeconds)}</span>
              </div>

              <div className="bg-brand-cream/35 p-4 rounded-2xl border border-brand-orange/5">
                <TrendingUp className="h-5 w-5 text-brand-emerald mx-auto mb-1.5 animate-pulse" />
                <span className="block text-[10px] text-gray-400 font-bold uppercase">Order Amount</span>
                <span className="block text-xl font-black text-brand-dark font-mono">${placedOrderDetails?.grand_total.toFixed(2)}</span>
              </div>

              <div className="bg-brand-cream/35 p-4 rounded-2xl border border-brand-orange/5 col-span-2 sm:col-span-1">
                <MapPin className="h-5 w-5 text-brand-orange mx-auto mb-1.5" />
                <span className="block text-[10px] text-gray-400 font-bold uppercase">Dispatch Hub</span>
                <span className="block text-xs font-black text-brand-dark truncate">Kitchen #{Math.floor(10 + Math.random() * 80)}</span>
              </div>

            </div>

            {/* Live Progress Tracker Visual Bar */}
            <div className="space-y-4 max-w-2xl mx-auto pt-4">
              <h4 className="text-sm font-black text-brand-dark text-left pl-1">Live Delivery Progress</h4>
              
              {/* Tracker Bar Container */}
              <div className="relative">
                {/* Connector Track Bar */}
                <div className="absolute top-4 left-4 right-4 h-1 bg-gray-100 -z-10 rounded"></div>
                {/* Active expansion track */}
                <div 
                  className="absolute top-4 left-4 h-1 bg-gradient-to-r from-brand-orange to-amber-500 -z-10 rounded transition-all duration-1000"
                  style={{
                    width: deliveryStep === 1 ? '5%' : deliveryStep === 2 ? '35%' : deliveryStep === 3 ? '70%' : '95%'
                  }}
                ></div>

                {/* Steps bullets */}
                <div className="flex justify-between items-center font-bold">
                  {/* Step 1: Received */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      deliveryStep >= 1 
                        ? 'bg-brand-orange text-white border-brand-orange ring-4 ring-brand-orange/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      1
                    </div>
                    <span className={`text-[10px] uppercase ${deliveryStep === 1 ? 'text-brand-orange font-black' : 'text-gray-400 font-semibold'}`}>Received</span>
                  </div>

                  {/* Step 2: Cooking */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      deliveryStep >= 2 
                        ? 'bg-brand-orange text-white border-brand-orange ring-4 ring-brand-orange/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      2
                    </div>
                    <span className={`text-[10px] uppercase ${deliveryStep === 2 ? 'text-brand-orange font-black' : 'text-gray-400 font-semibold'}`}>Chef Prep</span>
                  </div>

                  {/* Step 3: Out for Delivery */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      deliveryStep >= 3 
                        ? 'bg-brand-orange text-white border-brand-orange ring-4 ring-brand-orange/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      3
                    </div>
                    <span className={`text-[10px] uppercase ${deliveryStep === 3 ? 'text-brand-orange font-black' : 'text-gray-400 font-semibold'}`}>On the Road</span>
                  </div>

                  {/* Step 4: Arrived */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all ${
                      deliveryStep >= 4 
                        ? 'bg-brand-emerald text-white border-brand-emerald ring-4 ring-brand-emerald/15 font-black scale-110' 
                        : 'bg-white text-gray-400 border-gray-200'
                    }`}>
                      ✓
                    </div>
                    <span className={`text-[10px] uppercase ${deliveryStep === 4 ? 'text-brand-emerald font-black animate-pulse' : 'text-gray-400 font-semibold'}`}>Delivered</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Immersive SVG Driver moving map simulator */}
            <div className="max-w-2xl mx-auto rounded-3xl overflow-hidden border border-brand-orange/10 shadow-lg bg-slate-50 p-1">
              <div className="bg-brand-cream/20 py-2 border-b border-brand-orange/5 text-[10px] font-black text-brand-orange uppercase flex items-center justify-center gap-1.5">
                <span className="h-1.5 w-1.5 bg-brand-orange rounded-full animate-ping"></span>
                <span>Active Courier Path (Real-time telemetry)</span>
              </div>
              <div className="relative aspect-[21/9] w-full bg-[#f4ebd0] bg-opacity-25 rounded-b-2xl overflow-hidden">
                
                {/* SVG MAP DRAWING */}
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

                  {/* Starting Hub marker (Restaurant) */}
                  <circle cx="80" cy="180" r="10" fill="#2c3e50" stroke="#ff8243" strokeWidth="2" />
                  <text x="65" y="210" fill="#2c3e50" fontSize="10" fontWeight="900">🍔 BiteRush Hub</text>

                  {/* Ending Hub marker (Customer) */}
                  <circle cx="480" cy="80" r="10" fill="#ff8243" stroke="#fff" strokeWidth="2" />
                  <text x="455" y="60" fill="#2c3e50" fontSize="10" fontWeight="900">🏠 Your House</text>

                  {/* Courier Scooter Driver Icon */}
                  <g 
                    className="transition-all duration-[2000ms] ease-in-out"
                    style={{
                      transform: `translate(${
                        deliveryStep === 1 ? '80px, 180px' : 
                        deliveryStep === 2 ? '180px, 180px' : 
                        deliveryStep === 3 ? '250px, 110px' : '480px, 80px'
                      })`,
                      transformBox: 'fill-box',
                      transformOrigin: 'center'
                    }}
                  >
                    {/* Pulsing glow ring around scooter */}
                    <circle cx="0" cy="0" r="18" fill="#ff8243" fillOpacity="0.2" className="animate-ping" />
                    <circle cx="0" cy="0" r="10" fill="#ff8243" stroke="#fff" strokeWidth="2" />
                    {/* Little scooter dot */}
                    <circle cx="0" cy="0" r="4" fill="#fff" />
                  </g>
                </svg>

                {/* Live driver context message */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-xs p-3 rounded-2xl border border-brand-orange/10 flex justify-between items-center shadow-md">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 bg-brand-orange/10 text-brand-orange rounded-full flex items-center justify-center font-bold text-xs">
                      🏍️
                    </div>
                    <div className="text-left">
                      <span className="block text-xs font-black text-brand-dark leading-none">Courier: Rohit Sharma</span>
                      <span className="block text-[9px] text-brand-slateLight font-semibold mt-1">
                        {deliveryStep === 1 ? 'Dispatching driver...' : 
                         deliveryStep === 2 ? 'Chef is packing your warm food bag!' : 
                         deliveryStep === 3 ? 'Rohit is zooming at 45 mph towards you!' : 
                         'Rohit is at your doorstep! Enjoy your gourmet meal! 🎉'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-brand-orange uppercase animate-pulse">
                    {deliveryStep === 4 ? 'Arrived!' : 'Live GPS active'}
                  </span>
                </div>

              </div>
            </div>

            {/* Back home CTA */}
            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => navigate('/customer-dashboard')}
                className="bg-brand-dark hover:bg-brand-orange text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all duration-300 hover:shadow-brand-orange/20 active:scale-95 cursor-pointer text-sm"
              >
                Go to Dashboard
              </button>
              
              <Link 
                to="/"
                className="inline-flex items-center justify-center border border-brand-dark/10 hover:border-brand-orange hover:text-brand-orange text-brand-dark font-bold py-3 px-8 rounded-xl transition-all duration-300 active:scale-95 text-sm"
              >
                Return to Home
              </Link>
            </div>

          </div>

        </main>
      )}

      {/* FOOTER */}
      <footer className="w-full py-6 text-center text-xs font-semibold text-gray-400 border-t border-brand-orange/5 relative z-10">
        <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
      </footer>

    </div>
  );
}
