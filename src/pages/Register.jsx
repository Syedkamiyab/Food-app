import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  ShieldCheck, 
  ShoppingBag, 
  ArrowRight, 
  CheckCircle,
  ArrowLeft
} from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();

  // Input states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // Default to customer

  // Error and Success states
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  // Simple form validator
  const validateForm = () => {
    const tempErrors = {};
    
    if (!fullName.trim()) {
      tempErrors.fullName = '⚠️ Full Name is required';
    }

    if (!email.trim()) {
      tempErrors.email = '⚠️ Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = '⚠️ Please enter a valid email format';
    }

    if (!password) {
      tempErrors.password = '⚠️ Password is required';
    } else if (password.length < 6) {
      tempErrors.password = '⚠️ Password must be at least 6 characters';
    }

    if (!role) {
      tempErrors.role = '⚠️ Please select a role';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      try {
        const response = await fetch('http://localhost:8000/api/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName,
            email,
            password,
            role
          })
        });

        const data = await response.json();

        if (response.ok) {
          setSuccess(true);
          setErrors({});
          setTimeout(() => {
            navigate('/login');
          }, 1800);
        } else {
          setErrors({ apiError: data.detail || '⚠️ Registration failed. Please check inputs.' });
        }
      } catch (err) {
        setErrors({ apiError: '⚠️ Cannot connect to server. Please verify the backend is running.' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between overflow-x-hidden relative selection:bg-brand-orange selection:text-white">
      
      {/* Decorative Blur Blobs */}
      <div className="absolute top-10 left-[-100px] w-96 h-96 bg-brand-orange/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-100px] w-[500px] h-[500px] bg-amber-400/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* HEADER NAVBAR */}
      <header className="w-full max-w-7xl mx-auto px-4 md:px-8 py-6 flex items-center justify-between relative z-10">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center text-white shadow-lg shadow-brand-orange/20 transform group-hover:rotate-12 transition-transform duration-300">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-brand-orange to-amber-600 bg-clip-text text-transparent">
            Bite<span className="text-brand-dark">Rush</span>
          </span>
        </Link>
        <Link 
          to="/" 
          className="flex items-center gap-2 text-sm font-bold text-brand-dark/75 hover:text-brand-orange transition-colors duration-200"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* REGISTRATION FORM CARD */}
      <main className="flex-1 flex items-center justify-center p-4 relative z-10 my-10">
        <div className="bg-white/95 rounded-3xl p-8 max-w-md w-full border border-brand-orange/10 shadow-2xl relative glass-card animate-fadeIn">
          
          {/* Form Header */}
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-3xl font-black text-brand-dark tracking-tight">Create Account</h1>
            <p className="text-brand-slateLight text-sm font-semibold">
              Join the BiteRush foodie platform today
            </p>
          </div>

          {!success ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              
              {errors.apiError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-bold text-red-500 animate-shake">
                  {errors.apiError}
                </div>
              )}
              
              {/* Name Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-brand-dark uppercase tracking-wider block">Full Name</label>
                <div className={`flex items-center gap-2.5 px-4 py-3.5 bg-brand-cream/60 border ${errors.fullName ? 'border-red-400 focus-within:ring-red-100' : 'border-brand-orange/10 focus-within:ring-brand-orange/15'} rounded-xl focus-within:ring-2 focus-within:border-brand-orange transition-all duration-200`}>
                  <User className="h-5 w-5 text-brand-orange shrink-0" />
                  <input 
                    type="text" 
                    placeholder="e.g. Syed Kamiyab" 
                    value={fullName}
                    onChange={(e) => { setFullName(e.target.value); if(errors.fullName) setErrors(prev=>({...prev, fullName: ''})); }}
                    className="w-full bg-transparent outline-none text-brand-dark font-medium text-sm"
                  />
                </div>
                {errors.fullName && (
                  <p className="text-xs font-bold text-red-500 pl-1">{errors.fullName}</p>
                )}
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-brand-dark uppercase tracking-wider block">Email Address</label>
                <div className={`flex items-center gap-2.5 px-4 py-3.5 bg-brand-cream/60 border ${errors.email ? 'border-red-400 focus-within:ring-red-100' : 'border-brand-orange/10 focus-within:ring-brand-orange/15'} rounded-xl focus-within:ring-2 focus-within:border-brand-orange transition-all duration-200`}>
                  <Mail className="h-5 w-5 text-brand-orange shrink-0" />
                  <input 
                    type="email" 
                    placeholder="e.g. foodlover@gmail.com" 
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if(errors.email) setErrors(prev=>({...prev, email: ''})); }}
                    className="w-full bg-transparent outline-none text-brand-dark font-medium text-sm"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs font-bold text-red-500 pl-1">{errors.email}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-brand-dark uppercase tracking-wider block">Password</label>
                <div className={`flex items-center gap-2.5 px-4 py-3.5 bg-brand-cream/60 border ${errors.password ? 'border-red-400 focus-within:ring-red-100' : 'border-brand-orange/10 focus-within:ring-brand-orange/15'} rounded-xl focus-within:ring-2 focus-within:border-brand-orange transition-all duration-200`}>
                  <Lock className="h-5 w-5 text-brand-orange shrink-0" />
                  <input 
                    type="password" 
                    placeholder="Min 6 characters..." 
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); if(errors.password) setErrors(prev=>({...prev, password: ''})); }}
                    className="w-full bg-transparent outline-none text-brand-dark font-medium text-sm"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs font-bold text-red-500 pl-1">{errors.password}</p>
                )}
              </div>

              {/* Role Select Input (Requirement) */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-brand-dark uppercase tracking-wider block">Who are you?</label>
                <div className="flex gap-3">
                  
                  {/* Customer Card */}
                  <label className={`flex-1 border p-4 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
                    role === 'customer' 
                      ? 'border-brand-orange bg-brand-orange/5 text-brand-orange shadow-lg' 
                      : 'border-brand-orange/15 hover:border-brand-orange/30 text-brand-dark bg-brand-cream/20'
                  }`}>
                    <input 
                      type="radio" 
                      name="role" 
                      value="customer" 
                      checked={role === 'customer'} 
                      onChange={(e) => setRole(e.target.value)} 
                      className="sr-only"
                    />
                    <User className="h-6 w-6" />
                    <span className="text-sm font-extrabold">Customer</span>
                  </label>

                  {/* Restaurant Card */}
                  <label className={`flex-1 border p-4 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
                    role === 'restaurant' 
                      ? 'border-brand-orange bg-brand-orange/5 text-brand-orange shadow-lg' 
                      : 'border-brand-orange/15 hover:border-brand-orange/30 text-brand-dark bg-brand-cream/20'
                  }`}>
                    <input 
                      type="radio" 
                      name="role" 
                      value="restaurant" 
                      checked={role === 'restaurant'} 
                      onChange={(e) => setRole(e.target.value)} 
                      className="sr-only"
                    />
                    <ShieldCheck className="h-6 w-6" />
                    <span className="text-sm font-extrabold">Restaurant</span>
                  </label>

                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-2.5 text-xs font-semibold text-brand-slateLight pt-1">
                <input 
                  type="checkbox" 
                  required
                  id="terms" 
                  className="rounded border-brand-orange/20 text-brand-orange focus:ring-brand-orange/15 mt-0.5" 
                />
                <label htmlFor="terms" className="cursor-pointer select-none leading-relaxed">
                  I agree to BiteRush's <a href="#" className="text-brand-orange hover:underline">Terms of Service</a> & <a href="#" className="text-brand-orange hover:underline">Privacy Policy</a>
                </label>
              </div>

              {/* Submit CTA */}
              <button 
                type="submit"
                className="w-full bg-brand-orange hover:bg-brand-orangeHover text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-orange/20 hover:shadow-brand-orange/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <span>Register Account</span>
                <ArrowRight className="h-4 w-4" />
              </button>

            </form>
          ) : (
            // Animated Success Card
            <div className="py-8 text-center space-y-4 animate-fadeIn">
              <CheckCircle className="h-16 w-16 text-brand-emerald mx-auto animate-bounce" />
              <h2 className="text-2xl font-black text-brand-dark">Registration Successful!</h2>
              <p className="text-sm font-semibold text-brand-slateLight">
                Welcome to BiteRush. We are redirecting you to the sign-in portal...
              </p>
              <div className="inline-block w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Login Footnote Link */}
          {!success && (
            <div className="mt-8 text-center text-xs font-semibold text-brand-slateLight border-t border-brand-orange/10 pt-4">
              <span>Already registered? </span>
              <Link to="/login" className="text-brand-orange hover:underline font-bold">Sign In here</Link>
            </div>
          )}

        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full py-6 text-center text-xs font-semibold text-gray-400 border-t border-brand-orange/5 relative z-10">
        <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
      </footer>

    </div>
  );
}
