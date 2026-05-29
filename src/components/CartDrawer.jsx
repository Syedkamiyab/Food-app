import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  CheckCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function CartDrawer() {
  const { 
    cart, 
    isCartOpen, 
    closeCart, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    cartTotal,
    cartCount 
  } = useCart();

  const navigate = useNavigate();
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  if (!isCartOpen) return null;

  const deliveryFee = cartCount > 0 ? 1.99 : 0;
  const tax = cartTotal * 0.05; // 5% GST
  const grandTotal = cartTotal + deliveryFee + tax;

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      
      {/* Backdrop Backdrop Blur */}
      <div 
        onClick={closeCart}
        className="absolute inset-0 bg-brand-dark/45 backdrop-blur-xs cursor-pointer transition-opacity duration-300 animate-fadeIn"
      ></div>

      {/* Drawer Body Container */}
      <div className="relative w-full max-w-md h-full bg-white/95 border-l border-brand-orange/10 shadow-2xl flex flex-col justify-between p-6 z-10 glass-card animate-slideInRight">
        
        {/* Close Button */}
        <button 
          onClick={closeCart}
          className="absolute top-5 left-5 p-2 rounded-full hover:bg-brand-orange/10 text-brand-dark/50 hover:text-brand-orange transition-colors"
          title="Close basket"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Dynamic Inner Panel */}
        {!checkoutSuccess ? (
          <>
            {/* Header */}
            <div className="text-right border-b border-brand-orange/10 pb-4 pt-2">
              <h2 className="text-2xl font-black text-brand-dark flex items-center justify-end gap-2 leading-none">
                <span>Your Basket</span>
                <ShoppingBag className="h-6 w-6 text-brand-orange" />
              </h2>
              <span className="inline-block mt-1 bg-brand-orange/10 text-brand-orange text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                {cartCount} {cartCount === 1 ? 'Item' : 'Items'} selected
              </span>
            </div>

            {/* Scrollable Items List */}
            <div className="flex-1 overflow-y-auto py-6 space-y-4 pr-1 scrollbar-thin">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div 
                    key={item.id}
                    className="p-3 bg-brand-cream/35 border border-brand-orange/5 rounded-2xl flex gap-3.5 hover:border-brand-orange/15 transition-all duration-200"
                  >
                    {/* Item Image */}
                    {item.image && (
                      <div className="h-16 w-16 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                    )}

                    {/* Details and Actions */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-sm font-black text-brand-dark leading-tight line-clamp-1">{item.name}</h4>
                        <span className="text-sm font-black text-brand-dark shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center mt-2.5">
                        {/* Incrementor Controls */}
                        <div className="flex items-center bg-white border border-brand-orange/15 rounded-lg overflow-hidden p-0.5">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:bg-brand-orange/15 text-brand-dark/70 hover:text-brand-orange rounded transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-black text-brand-dark select-none">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:bg-brand-orange/15 text-brand-dark/70 hover:text-brand-orange rounded transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Trash Action */}
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 text-brand-dark/45 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                    </div>
                  </div>
                ))
              ) : (
                // Empty Cart State
                <div className="py-20 text-center space-y-4">
                  <div className="h-16 w-16 bg-brand-orange/5 text-brand-orange rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-black text-brand-dark">Your basket is empty</h3>
                  <p className="text-xs text-brand-slateLight font-semibold max-w-xs mx-auto leading-relaxed">
                    Browse our premium local kitchens and select your favorite culinary delicacies to seed your cart!
                  </p>
                </div>
              )}
            </div>

            {/* Subtotal Checkout Section (only visible if cart is not empty) */}
            {cart.length > 0 && (
              <div className="border-t border-brand-orange/10 pt-4 space-y-3.5 bg-white bg-opacity-40">
                <div className="space-y-1.5 text-xs font-bold text-brand-slateLight">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-brand-dark">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery dispatch fee</span>
                    <span className="text-brand-dark">${deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated 5% GST</span>
                    <span className="text-brand-dark">${tax.toFixed(2)}</span>
                  </div>
                  <hr className="border-brand-orange/5 my-1" />
                  <div className="flex justify-between text-base font-black text-brand-dark pt-1">
                    <span>Grand Total</span>
                    <span className="text-brand-orange">${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  className="w-full bg-brand-orange hover:bg-brand-orangeHover text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 group/chk cursor-pointer"
                >
                  <span>Checkout Order</span>
                  <ArrowRight className="h-4.5 w-4.5 transform group-hover/chk:translate-x-1 transition-transform duration-200" />
                </button>
              </div>
            )}
          </>
        ) : (
          // Checkout Success Promo Screen
          <div className="py-10 text-center space-y-6 animate-fadeIn my-auto">
            <CheckCircle className="h-20 w-20 text-brand-emerald mx-auto animate-bounce" />
            
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-brand-dark">Order Confirmed!</h2>
              <p className="text-sm font-semibold text-brand-slateLight max-w-xs mx-auto leading-relaxed">
                Your hot meal has been dispatched and is currently cooking in the kitchen! 
              </p>
            </div>

            <div className="bg-brand-orange/10 border border-brand-orange/20 p-5 rounded-2xl max-w-sm mx-auto space-y-2">
              <div className="flex items-center justify-center gap-1.5 text-brand-orange font-black text-sm">
                <Sparkles className="h-4 w-4 fill-brand-orange text-brand-orange" />
                <span>BONUS DISCOUNT CODE</span>
              </div>
              <p className="text-xs text-brand-slateLight font-semibold">
                Use this coupon during your next checkout for 20% off:
              </p>
              <div className="inline-block bg-white text-brand-dark px-6 py-2.5 rounded-xl font-black text-xl tracking-wider border border-brand-orange/15 shadow-sm select-all cursor-pointer">
                BITE20
              </div>
              <span className="block text-[10px] text-gray-400 font-bold">Copy code & apply during checkout.</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block animate-pulse">Syncing logistics now...</span>
              <div className="inline-block w-6 h-6 border-3 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
