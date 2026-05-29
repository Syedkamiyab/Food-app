import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import RestaurantDashboard from './pages/RestaurantDashboard';
import Menu from './pages/Menu';
import Checkout from './pages/Checkout';
import OrderStatusTracker from './pages/OrderStatusTracker';
import { CartProvider } from './context/CartContext';

// Zero-dependency client-side JWT parser
const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

// Protected Route Component (Secured via JWT and Expiration validation)
const ProtectedRoute = ({ allowedRole }) => {
  const token = localStorage.getItem('token');
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');

  // Verify token format and expiration
  const jwtPayload = token ? parseJwt(token) : null;
  const isExpired = jwtPayload ? jwtPayload.exp * 1000 < Date.now() : true;

  if (!isAuthenticated || !token || isExpired) {
    // Session is invalid or expired. Clear session details.
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && userRole !== allowedRole) {
    // If logged in but with wrong role, navigate to their correct portal
    if (userRole === 'restaurant') {
      return <Navigate to="/restaurant-dashboard" replace />;
    } else if (userRole === 'customer') {
      return <Navigate to="/customer-dashboard" replace />;
    } else {
      return <Navigate to="/login" replace />;
    }
  }

  // Render the protected component
  return <Outlet />;
};


function App() {
  return (
    <CartProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Customer Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="customer" />}>
            <Route path="/customer-dashboard" element={<CustomerDashboard />} />
            <Route path="/menu/:restaurantId" element={<Menu />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-tracker/:orderId" element={<OrderStatusTracker />} />
          </Route>

          {/* Restaurant Protected Route */}
          <Route element={<ProtectedRoute allowedRole="restaurant" />}>
            <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
          </Route>

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;
