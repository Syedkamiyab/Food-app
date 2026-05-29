import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  Clock, 
  LogOut, 
  Award, 
  CheckCircle, 
  TrendingUp, 
  Flame, 
  ChefHat, 
  Settings, 
  Plus, 
  Trash2, 
  Edit2, 
  AlertCircle,
  FileText,
  UtensilsCrossed,
  X,
  Sparkles
} from 'lucide-react';

export default function RestaurantDashboard() {
  const navigate = useNavigate();

  // Read authenticated session details
  const sessionName = localStorage.getItem('userName') || 'Chef Syed Kamiyab';

  // 1. Dashboard Tab Switcher: 'orders' or 'menu'
  const [activeTab, setActiveTab] = useState('orders');

  // 2. Live Orders Persistence & API States
  const mockOfflineOrders = [
    { id: 9811, customer_name: 'David Miller', customer_email: 'david.grill@gmail.com', address: '456 Oak Avenue, Apt 4B', grand_total: 35.18, status: 'Pending', items: [{ name: 'Classic Double Cheeseburger', quantity: 2, price: 12.99 }, { name: 'Golden Sweet Potato Fries', quantity: 1, price: 6.00 }] },
    { id: 9820, customer_name: 'Alice Johnson', customer_email: 'alice.lover@gmail.com', address: '789 Maple Drive, Foodtown', grand_total: 21.20, status: 'Pending', items: [{ name: 'Spicy BBQ Jalapeno Bacon Burger', quantity: 1, price: 15.20 }, { name: 'Golden Sweet Potato Fries', quantity: 1, price: 6.00 }] },
    { id: 9835, customer_name: 'Sophia Garcia', customer_email: 'sophia.cook@gmail.com', address: '101 Pine Circle', grand_total: 14.50, status: 'Accepted', items: [{ name: 'Truffle Mushroom Swiss Burger', quantity: 1, price: 14.50 }] }
  ];

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersSubTab, setOrdersSubTab] = useState('pending'); // 'pending' or 'accepted'

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/restaurants/2/orders', {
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

      if (!response.ok) throw new Error('Failed to load orders');
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.warn('⚠️ Server offline, using local fallback state for Restaurant Orders panel:', err);
      // Fallback
      setOrders(prev => prev.length > 0 ? prev : mockOfflineOrders);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    if (isOfflineMode) {
      // In-memory simulated state changes
      setOrders(prev => prev.map(order => 
         order.id === orderId ? { ...order, status: newStatus } : order
      ));
    } else {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:8000/api/orders/${orderId}/status`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ status: newStatus })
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

        if (!response.ok) throw new Error('Failed to update status');
        await fetchOrders();
      } catch (err) {
        console.error('Failed to update order status:', err);
        // Direct local state correction if the API fails
        setOrders(prev => prev.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
      }
    }
  };

  // 3. Menu CRUD & API States
  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  
  // Form input states
  const [formMode, setFormMode] = useState('add'); // 'add' or 'edit'
  const [editItemId, setEditItemId] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('🍔 Burgers');
  const [itemDescription, setItemDescription] = useState('');
  const [itemImage, setItemImage] = useState('');

  // Form error state
  const [errors, setErrors] = useState({});

  // Static Local Fallback Menu Items (For demo fallback)
  const defaultFallbackMenu = [
    { id: 201, name: 'Classic Double Cheeseburger', price: 12.99, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80', description: '[🍔 Burgers] Double flame-grilled Angus beef patties with premium cheddar, butter lettuce.' },
    { id: 202, name: 'Truffle Mushroom Swiss Burger', price: 14.50, image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80', description: '[🍔 Burgers] Juicy Angus patty topped with sautéed wild mushrooms, Swiss cheese.' },
    { id: 203, name: 'Spicy BBQ Jalapeno Bacon Burger', price: 15.20, image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80', description: '[🍔 Burgers] Gourmet patty, double crispy bacon, fire-roasted jalapenos.' },
    { id: 204, name: 'Golden Sweet Potato Fries', price: 6.00, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80', description: '[🥤 Drinks] Crispy, perfectly salted sweet potato fries served with chipotle.' }
  ];

  // Fetch Menu from sqlite3 database via endpoint (Using default restaurant_id = 2 representing "The Flame Burger Co.")
  const fetchMenu = async () => {
    setLoadingMenu(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/restaurants/2/menu', {
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      if (!response.ok) throw new Error('Failed to load menu items');
      const data = await response.json();
      setMenuItems(data);
      setIsOfflineMode(false);
    } catch (err) {
      console.warn('⚠️ Server offline, using local fallback state for Restaurant Menu CRUD simulator:', err);
      setMenuItems(defaultFallbackMenu);
      setIsOfflineMode(true);
    } finally {
      setLoadingMenu(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  // Helper to parse Category and Description from description string
  const parseDescription = (descString) => {
    if (!descString) return { category: '🍔 Burgers', cleanDesc: '' };
    
    // Check if description has category prefix like [Category]
    const match = descString.match(/^\[(.*?)\]\s*(.*)$/);
    if (match) {
      return {
        category: match[1],
        cleanDesc: match[2]
      };
    }
    
    // Default in case of no prefix
    return {
      category: '🍔 Burgers',
      cleanDesc: descString
    };
  };

  // Open Add Modal
  const openAddMode = () => {
    setFormMode('add');
    setEditItemId(null);
    setItemName('');
    setItemPrice('');
    setItemCategory('🍔 Burgers');
    setItemDescription('');
    setItemImage('');
    setErrors({});
    setShowFormModal(true);
  };

  // Open Edit Modal
  const openEditMode = (item) => {
    const { category, cleanDesc } = parseDescription(item.description);
    
    setFormMode('edit');
    setEditItemId(item.id);
    setItemName(item.name);
    setItemPrice(item.price.toString());
    setItemCategory(category);
    setItemDescription(cleanDesc);
    setItemImage(item.image || '');
    setErrors({});
    setShowFormModal(true);
  };

  // Submit Menu Item (Add or Edit)
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Form validation
    const tempErrors = {};
    if (!itemName.trim()) tempErrors.name = '⚠️ Name is required';
    if (!itemPrice.trim() || isNaN(itemPrice) || parseFloat(itemPrice) <= 0) {
      tempErrors.price = '⚠️ Valid positive price is required';
    }

    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    const payload = {
      name: itemName,
      price: parseFloat(itemPrice),
      category: itemCategory,
      description: itemDescription,
      image: itemImage.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'
    };

    if (isOfflineMode) {
      // IN-MEMORY OFFLINE SIMULATOR
      if (formMode === 'add') {
        const newItem = {
          id: Math.floor(1000 + Math.random() * 9000),
          restaurant_id: 2,
          name: payload.name,
          price: payload.price,
          image: payload.image,
          description: `[${payload.category}] ${payload.description}`
        };
        setMenuItems(prev => [...prev, newItem]);
      } else {
        setMenuItems(prev => prev.map(item => 
          item.id === editItemId 
            ? { ...item, name: payload.name, price: payload.price, image: payload.image, description: `[${payload.category}] ${payload.description}` }
            : item
        ));
      }
      setShowFormModal(false);
    } else {
      // ACTUAL API CRUDS DISPATCH
      try {
        const token = localStorage.getItem('token');
        let response;
        if (formMode === 'add') {
          response = await fetch('http://localhost:8000/api/restaurants/2/menu', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            body: JSON.stringify(payload)
          });
        } else {
          response = await fetch(`http://localhost:8000/api/menu/${editItemId}`, {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json',
              ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            body: JSON.stringify(payload)
          });
        }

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

        if (!response.ok) throw new Error('API request failed');
        
        // Refresh live items
        await fetchMenu();
        setShowFormModal(false);
      } catch (err) {
        console.error('Failed to commit CRUD payload:', err);
        alert('Could not sync item with the active database server.');
      }
    }
  };

  // Delete Menu Item Trigger
  const handleDeleteItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this gourmet dish from your live menu?')) return;

    if (isOfflineMode) {
      // Offline Simulated delete
      setMenuItems(prev => prev.filter(item => item.id !== itemId));
    } else {
      // Live API Delete
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:8000/api/menu/${itemId}`, {
          method: 'DELETE',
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

        if (!response.ok) throw new Error('Failed to delete item');
        
        // Refresh table list
        await fetchMenu();
      } catch (err) {
        console.error('Failed to delete menu item:', err);
        alert('Could not complete deletion in the database.');
      }
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col justify-between selection:bg-brand-orange selection:text-white relative">
      
      {/* Background blobs */}
      <div className="absolute top-10 left-[-150px] w-96 h-96 bg-brand-orange/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-[-150px] w-96 h-96 bg-brand-dark/5 rounded-full blur-[100px] pointer-events-none"></div>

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

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="h-9 w-9 bg-brand-orange/10 text-brand-orange rounded-full flex items-center justify-center">
                <ChefHat className="h-5 w-5" />
              </div>
              <span className="text-sm font-black text-brand-dark">The Flame Grill House</span>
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

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Side: Chef Stats */}
        <section className="lg:col-span-4 space-y-6">
          
          <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl flex flex-col items-center text-center">
            <div className="h-20 w-20 bg-brand-orange/10 border-2 border-brand-orange text-brand-orange rounded-full flex items-center justify-center mb-4">
              <ChefHat className="h-10 w-10" />
            </div>
            <h2 className="text-xl font-extrabold text-brand-dark">The Flame Grill House</h2>
            <p className="text-brand-slateLight text-xs font-semibold">Managed by: Chef Syed Kamiyab</p>

            <div className="flex items-center gap-2 mt-3">
              <span className="inline-block bg-brand-orange/10 text-brand-orange text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                4 Cooks Online
              </span>
              <span className="inline-block bg-brand-emerald/10 text-brand-emerald text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1">
                <Flame className="h-3 w-3 fill-brand-emerald text-brand-emerald" />
                <span>Active Kitchen</span>
              </span>
            </div>

            <hr className="w-full my-5 border-brand-orange/10" />

            <div className="w-full space-y-4 text-left">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-brand-orange shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase">Operating Hours</span>
                  <span className="text-sm font-semibold text-brand-dark">11:00 AM - 11:00 PM</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-brand-orange shrink-0" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase">Chef Status</span>
                  <span className="text-sm font-semibold text-brand-dark">Superchef Tier 1 Partner</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-brand-orange/5 shadow-lg flex flex-col items-center justify-center text-center">
              <Flame className="h-6 w-6 text-brand-orange mb-2 animate-bounce" />
              <span className="text-xl font-black text-brand-dark">
                {orders.filter(o => o.status === 'Accepted').length}
              </span>
              <span className="text-xs text-brand-slateLight font-bold">Prep Queue</span>
            </div>
            
            <div className="bg-white p-5 rounded-2xl border border-brand-orange/5 shadow-lg flex flex-col items-center justify-center text-center">
              <TrendingUp className="h-6 w-6 text-brand-emerald mb-2" />
              <span className="text-xl font-black text-brand-dark">$1,248.50</span>
              <span className="text-xs text-brand-slateLight font-bold">Today's Sales</span>
            </div>
          </div>

        </section>

        {/* Right Side: Tab Controller & Content */}
        <section className="lg:col-span-8 space-y-6">
          
          {/* Main Dashboard Navigation Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 border border-brand-orange/5 rounded-3xl shadow-lg">
            
            {/* Tab Controls */}
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={() => setActiveTab('orders')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20 scale-105'
                    : 'bg-brand-cream/40 text-brand-dark/75 hover:bg-brand-orange/10'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>Orders Panel</span>
                {orders.filter(o => o.status === 'Pending' || o.status === 'Accepted').length > 0 && (
                  <span className={`px-2 py-0.5 text-[9px] rounded-full font-extrabold ${activeTab === 'orders' ? 'bg-white text-brand-orange' : 'bg-brand-orange text-white'}`}>
                    {orders.filter(o => o.status === 'Pending' || o.status === 'Accepted').length}
                  </span>
                )}
              </button>

              <button 
                onClick={() => setActiveTab('menu')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  activeTab === 'menu'
                    ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20 scale-105'
                    : 'bg-brand-cream/40 text-brand-dark/75 hover:bg-brand-orange/10'
                }`}
              >
                <UtensilsCrossed className="h-4 w-4" />
                <span>Menu Catalog</span>
              </button>
            </div>

            {/* Offline Status Badge */}
            {isOfflineMode ? (
              <span className="text-[10px] font-black text-brand-orange bg-brand-orange/10 px-3 py-1.5 rounded-full border border-brand-orange/20 animate-pulse flex items-center gap-1.5 self-end sm:self-auto">
                <AlertCircle className="h-4.5 w-4.5" />
                <span>Offline Demo Active</span>
              </span>
            ) : (
              <span className="text-[10px] font-black text-brand-emerald bg-brand-emerald/10 px-3 py-1.5 rounded-full border border-brand-emerald/20 flex items-center gap-1.5 self-end sm:self-auto">
                <span className="h-2 w-2 bg-brand-emerald rounded-full animate-ping"></span>
                <span>Active Server Sync</span>
              </span>
            )}

          </div>

          {/* TAB 1: ORDERS MANAGEMENT HUB */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl space-y-6 animate-fadeIn">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-orange/5 pb-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5.5 w-5.5 text-brand-orange" />
                  <h3 className="text-lg font-black text-brand-dark">Kitchen Orders Operations</h3>
                </div>
                
                {/* Sub-tab Navigation */}
                <div className="flex bg-brand-cream/50 p-1 rounded-xl border border-brand-orange/5 w-full sm:w-auto">
                  <button
                    onClick={() => setOrdersSubTab('pending')}
                    className={`flex-1 sm:flex-none text-[10px] font-black uppercase tracking-wider py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      ordersSubTab === 'pending'
                        ? 'bg-white text-brand-orange shadow-xs font-black'
                        : 'text-brand-dark/60 hover:text-brand-dark'
                    }`}
                  >
                    <span>Incoming Requests</span>
                    {orders.filter(o => o.status === 'Pending').length > 0 && (
                      <span className="bg-brand-orange text-white text-[8px] font-bold rounded-full h-4.5 w-4.5 flex items-center justify-center ml-1">
                        {orders.filter(o => o.status === 'Pending').length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setOrdersSubTab('accepted')}
                    className={`flex-1 sm:flex-none text-[10px] font-black uppercase tracking-wider py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      ordersSubTab === 'accepted'
                        ? 'bg-white text-brand-orange shadow-xs font-black'
                        : 'text-brand-dark/60 hover:text-brand-dark'
                    }`}
                  >
                    <span>Active Cooking</span>
                    {orders.filter(o => o.status === 'Accepted' || o.status === 'Delivering').length > 0 && (
                      <span className="bg-brand-emerald text-white text-[8px] font-bold rounded-full h-4.5 w-4.5 flex items-center justify-center ml-1">
                        {orders.filter(o => o.status === 'Accepted' || o.status === 'Delivering').length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Loader or Content */}
              {loadingOrders ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <div className="inline-block w-6 h-6 border-3 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs font-bold text-brand-slateLight">Retrieving operations ledger...</span>
                </div>
              ) : (
                <>
                  {/* Incoming Requests Sub-tab */}
                  {ordersSubTab === 'pending' && (
                    <div className="space-y-4">
                      {orders.filter(o => o.status === 'Pending').length > 0 ? (
                        orders.filter(o => o.status === 'Pending').map((order) => (
                          <div 
                            key={order.id}
                            className="p-5 bg-brand-cream/35 border border-brand-orange/5 rounded-2xl space-y-4 hover:border-brand-orange/20 transition-all duration-300"
                          >
                            {/* Order Header */}
                            <div className="flex flex-wrap justify-between items-center gap-2 pb-3 border-b border-brand-orange/5">
                              <div>
                                <span className="text-xs font-black text-brand-orange bg-brand-orange/10 px-3 py-1 rounded-full uppercase">Order #{order.id}</span>
                                <span className="text-xs text-brand-slateLight font-bold ml-2">Client: {order.customer_name}</span>
                              </div>
                              <span className="text-sm font-black text-brand-dark font-mono">${order.grand_total.toFixed(2)}</span>
                            </div>

                            {/* Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                              <div>
                                <span className="block text-[9px] text-gray-400 font-bold uppercase">Delivery Address</span>
                                <span className="text-brand-dark font-bold leading-relaxed">{order.address}</span>
                              </div>
                              <div>
                                <span className="block text-[9px] text-gray-400 font-bold uppercase">Ordered Dishes</span>
                                <div className="space-y-1 mt-1">
                                  {order.items && order.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between text-brand-dark font-bold">
                                      <span>{item.name}</span>
                                      <span className="text-brand-orange">x{item.quantity}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Actions Accept/Reject */}
                            <div className="flex justify-end gap-3 pt-2">
                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, 'Rejected')}
                                className="bg-red-50 hover:bg-red-100 text-red-500 font-bold py-2.5 px-6 rounded-xl border border-red-200 active:scale-95 transition-all text-xs cursor-pointer"
                              >
                                Reject Order
                              </button>
                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, 'Accepted')}
                                className="bg-brand-emerald hover:bg-brand-emeraldHover text-white font-bold py-2.5 px-6 rounded-xl shadow-md hover:-translate-y-0.5 active:scale-95 transition-all text-xs cursor-pointer"
                              >
                                Accept & Cook
                              </button>
                            </div>

                          </div>
                        ))
                      ) : (
                        <div className="py-16 text-center space-y-3 bg-brand-cream/10 rounded-2xl border border-dashed border-brand-orange/10">
                          <CheckCircle className="h-12 w-12 text-brand-emerald mx-auto animate-bounce" />
                          <h4 className="text-sm font-black text-brand-dark">No Pending Requests</h4>
                          <p className="text-xs text-brand-slateLight max-w-xs mx-auto">
                            All incoming customer food requests have been dispatched. Awaiting new cravings!
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Active Prep Cooking Queue Sub-tab */}
                  {ordersSubTab === 'accepted' && (
                    <div className="space-y-4">
                      {orders.filter(o => o.status === 'Accepted' || o.status === 'Delivering').length > 0 ? (
                        orders.filter(o => o.status === 'Accepted' || o.status === 'Delivering').map((order) => (
                          <div 
                            key={order.id}
                            className="p-5 bg-brand-cream/35 border border-brand-orange/5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-brand-orange/20 transition-all duration-300"
                          >
                            <div className="space-y-3 flex-1">
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="font-black text-brand-dark text-xs bg-brand-orange/10 text-brand-orange px-2.5 py-0.5 rounded-full"># {order.id}</span>
                                <span className="text-xs text-brand-slateLight font-bold">Client: {order.customer_name}</span>
                                <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                                  order.status === 'Accepted' 
                                    ? 'bg-amber-100 text-amber-600 border border-amber-200' 
                                    : 'bg-blue-100 text-blue-600 border border-blue-200'
                                }`}>
                                  {order.status === 'Accepted' ? 'Chef Prepping' : 'In Transit'}
                                </span>
                              </div>
                              
                              {/* Items */}
                              <div className="text-sm font-black text-brand-dark space-y-1">
                                {order.items && order.items.map((item, idx) => (
                                  <div key={idx} className="flex gap-2">
                                    <span className="text-brand-orange">{item.quantity}x</span>
                                    <span>{item.name}</span>
                                  </div>
                                ))}
                              </div>
                              
                              <div className="flex items-center gap-4 text-xs font-semibold text-brand-slateLight">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4 text-brand-orange" />
                                  <span>
                                    {order.status === 'Accepted' ? 'Prep: Cooking LIVE' : 'Courier Transit Telemetry Active'}
                                  </span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <Flame className="h-4 w-4 text-brand-orange animate-pulse" />
                                  <span>{order.status === 'Accepted' ? 'Flame Active' : 'Zooming to customer'}</span>
                                </span>
                              </div>
                            </div>

                            {order.status === 'Accepted' ? (
                              <button 
                                onClick={() => handleUpdateOrderStatus(order.id, 'Delivering')}
                                className="bg-brand-orange hover:bg-brand-orangeHover text-white font-bold py-2.5 px-5 rounded-xl shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2 self-end md:self-auto text-xs shrink-0 cursor-pointer"
                              >
                                <Truck className="h-4 w-4 animate-bounce" />
                                <span>Dispatch Delivery</span>
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleUpdateOrderStatus(order.id, 'Delivered')}
                                className="bg-brand-emerald hover:bg-brand-emeraldHover text-white font-bold py-2.5 px-5 rounded-xl shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2 self-end md:self-auto text-xs shrink-0 cursor-pointer"
                              >
                                <CheckCircle className="h-4 w-4" />
                                <span>Mark Delivered</span>
                              </button>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="py-16 text-center space-y-3 bg-brand-cream/10 rounded-2xl border border-dashed border-brand-orange/10">
                          <Flame className="h-12 w-12 text-brand-orange mx-auto animate-pulse" />
                          <h4 className="text-sm font-black text-brand-dark">Prep Cooking Queue Empty</h4>
                          <p className="text-xs text-brand-slateLight max-w-xs mx-auto">
                            All accepted dishes have been prepared, plated, and handed off to our delivery dispatchers!
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

            </div>
          )}

          {/* TAB 2: MENU CATALOG CRUD */}
          {activeTab === 'menu' && (
            <div className="bg-white rounded-3xl p-6 border border-brand-orange/5 shadow-xl space-y-6 animate-fadeIn">
              
              {/* Header with Add CTA */}
              <div className="flex justify-between items-center border-b border-brand-orange/5 pb-3.5 gap-4">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="h-5.5 w-5.5 text-brand-orange" />
                  <h3 className="text-lg font-black text-brand-dark">Dish Menu Catalog</h3>
                </div>
                
                <button 
                  onClick={openAddMode}
                  className="bg-brand-dark hover:bg-brand-orange text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Dish</span>
                </button>
              </div>

              {/* Loader */}
              {loadingMenu ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3">
                  <div className="inline-block w-8 h-8 border-3 border-brand-orange border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs font-bold text-brand-slateLight">Synchronizing dishes database...</span>
                </div>
              ) : (
                
                // TABLE GRID VIEW
                <div className="overflow-x-auto rounded-2xl border border-brand-orange/10">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="bg-brand-cream/40 text-[10px] font-black uppercase text-brand-slateLight border-b border-brand-orange/10">
                        <th className="py-3.5 px-4 w-20">Preview</th>
                        <th className="py-3.5 px-4 w-40">Dish Details</th>
                        <th className="py-3.5 px-4 w-28">Category</th>
                        <th className="py-3.5 px-4 w-20">Price</th>
                        <th className="py-3.5 px-4">Description</th>
                        <th className="py-3.5 px-4 text-center w-28">Actions</th>
                      </tr>
                    </thead>
                    
                    <tbody className="divide-y divide-brand-orange/5 text-sm font-semibold">
                      {menuItems.map((item) => {
                        const { category, cleanDesc } = parseDescription(item.description);
                        
                        return (
                          <tr key={item.id} className="hover:bg-brand-cream/10 transition-colors">
                            
                            {/* Image Thumbnail */}
                            <td className="py-3 px-4">
                              <div className="h-12 w-12 rounded-xl overflow-hidden bg-brand-cream border border-brand-orange/15 shadow-xs">
                                <img 
                                  src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'} 
                                  alt={item.name} 
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            </td>

                            {/* Name */}
                            <td className="py-3 px-4">
                              <span className="block text-brand-dark font-extrabold truncate max-w-[150px]">{item.name}</span>
                              <span className="block text-[8px] text-gray-400 font-bold uppercase">ID: #{item.id}</span>
                            </td>

                            {/* Category tag */}
                            <td className="py-3 px-4">
                              <span className="inline-block bg-brand-cream border border-brand-orange/15 text-[10px] font-black text-brand-dark px-2.5 py-0.5 rounded-full truncate leading-none">
                                {category}
                              </span>
                            </td>

                            {/* Price */}
                            <td className="py-3 px-4">
                              <span className="font-extrabold text-brand-dark">${item.price.toFixed(2)}</span>
                            </td>

                            {/* Description */}
                            <td className="py-3 px-4">
                              <p className="text-xs text-brand-slateLight font-medium line-clamp-2 max-w-[200px] leading-relaxed">
                                {cleanDesc || "No description provided."}
                              </p>
                            </td>

                            {/* Actions CRUD triggers */}
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => openEditMode(item)}
                                  className="p-2 text-brand-slateLight hover:text-brand-orange hover:bg-brand-orange/10 rounded-xl transition-all cursor-pointer"
                                  title="Edit Dish details"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-2 text-brand-slateLight hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                                  title="Delete Dish"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  
                  {menuItems.length === 0 && (
                    <div className="py-12 text-center text-xs font-bold text-gray-400">
                      No gourmet dishes registered. Click "Add Dish" to begin!
                    </div>
                  )}
                </div>

              )}

            </div>
          )}

        </section>

      </main>

      {/* DYNAMIC FORM MODAL OVERLAY (ADD/EDIT POPUP DRAWER) */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            onClick={() => setShowFormModal(false)}
            className="absolute inset-0 bg-brand-dark/45 backdrop-blur-xs transition-opacity cursor-pointer"
          ></div>
          
          {/* Modal Container */}
          <div className="relative bg-white rounded-3xl border border-brand-orange/15 shadow-2xl p-6 md:p-8 max-w-md w-full z-10 glass-card animate-fadeIn">
            
            <button 
              onClick={() => setShowFormModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-brand-orange/10 text-gray-400 hover:text-brand-orange transition-colors cursor-pointer"
            >
              <X className="h-5.5 w-5.5" />
            </button>

            {/* Modal Title Header */}
            <div className="space-y-1.5 mb-6 text-left">
              <div className="inline-flex h-9 w-9 bg-brand-orange/10 rounded-xl items-center justify-center text-brand-orange">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-black text-brand-dark">
                {formMode === 'add' ? 'Add New Gourmet Dish' : 'Edit Gourmet Dish'}
              </h3>
              <p className="text-xs text-brand-slateLight font-semibold">
                Manage your kitchen delicacies with live database commits.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
              
              {/* Dish Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Dish Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Avocado Toast with Egg" 
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 focus:ring-2 focus:ring-brand-orange/15 focus:border-brand-orange outline-none rounded-xl text-sm font-semibold"
                />
                {errors.name && <span className="text-[10px] font-bold text-red-500 pl-1">{errors.name}</span>}
              </div>

              {/* Price & Category Grid */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Price */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Price ($)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 12.99" 
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 focus:ring-2 focus:ring-brand-orange/15 focus:border-brand-orange outline-none rounded-xl text-sm font-semibold text-center"
                  />
                  {errors.price && <span className="text-[10px] font-bold text-red-500 pl-1">{errors.price}</span>}
                </div>

                {/* Category select dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Category</label>
                  <select 
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full px-3 py-3 bg-brand-cream/40 border border-brand-orange/10 focus:ring-2 focus:ring-brand-orange/15 focus:border-brand-orange outline-none rounded-xl text-sm font-semibold"
                  >
                    <option value="🍔 Burgers">🍔 Burgers</option>
                    <option value="🍕 Pizza">🍕 Pizza</option>
                    <option value="🍣 Sushi">🍣 Sushi</option>
                    <option value="🥗 Healthy">🥗 Healthy</option>
                    <option value="🍛 Indian">🍛 Indian</option>
                    <option value="🍰 Desserts">🍰 Desserts</option>
                    <option value="🥤 Drinks">🥤 Drinks</option>
                  </select>
                </div>

              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Dish Description</label>
                <textarea 
                  rows="2"
                  placeholder="Gourmet details, allergen warnings..." 
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 focus:ring-2 focus:ring-brand-orange/15 focus:border-brand-orange outline-none rounded-xl text-sm font-semibold resize-none"
                ></textarea>
              </div>

              {/* Image URL */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Image URL (Optional)</label>
                <input 
                  type="text" 
                  placeholder="Paste direct unsplash / web link..." 
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  className="w-full px-4 py-3 bg-brand-cream/40 border border-brand-orange/10 focus:ring-2 focus:ring-brand-orange/15 focus:border-brand-orange outline-none rounded-xl text-xs font-semibold"
                />
              </div>

              {/* Submit triggers */}
              <div className="flex gap-3 pt-2.5">
                <button 
                  type="button" 
                  onClick={() => setShowFormModal(false)}
                  className="flex-1 border border-brand-dark/10 hover:bg-gray-50 text-brand-dark font-bold text-sm py-3 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-brand-orange hover:bg-brand-orangeHover text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-brand-orange/20 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  {formMode === 'add' ? 'Add Dish' : 'Save Changes'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="w-full py-6 text-center text-xs font-semibold text-gray-400 border-t border-brand-orange/5 relative z-10">
        <span>&copy; {new Date().getFullYear()} BiteRush Platforms Inc. All rights reserved.</span>
      </footer>

    </div>
  );
}
