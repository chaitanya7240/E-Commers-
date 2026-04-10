// App.js
import React, { useEffect, useMemo, useState } from 'react';
import { auth, provider, db } from './firebase';
import { signInWithPopup, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, addDoc, getDocs, Timestamp } from 'firebase/firestore';
import LoginModal from './LoginModal';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, Search, Camera, User, Settings, LogOut, Package, RefreshCw, X, Menu, Sun, Moon, MapPin, Star } from 'lucide-react';
import './App.css';



// 👉 Put your Clarifai API key here
const CLARIFAI_API_KEY = '69060d7da28e4391986f1e97df36cf03';

function App() {
  // ===== App State =====
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orderHistory, setOrderHistory] = useState([]);
  const [user, setUser] = useState(null);

  // Auth modal + fields
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  // Checkout fields
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');

  // UI/UX
  const [darkMode, setDarkMode] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [location, setLocation] = useState('your area');

  // Image scan
  const [scannedImage, setScannedImage] = useState(null);

  // Replacement form
  const [showReplacementForm, setShowReplacementForm] = useState(false);
  const [replacementOrderId, setReplacementOrderId] = useState('');
  const [replacementReason, setReplacementReason] = useState('');

  // Search / Filters / Sorting
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('default'); // default | lowToHigh | highToLow | newest | popular

  // AI personalization
  const [prefs, setPrefs] = useState(null); // {categoryCount:{}, brandCount:{}}

  // ===== Sample Catalog (you can replace with your API/DB) =====
  const sampleProducts = [
    // Electronics
    { id: 1, name: 'Samsung Galaxy S21', category: 'Electronics', price: 699, image: '/samsung.png.avif', rating: 4.5 },
    { id: 2, name: 'Sony WH-1000XM4', category: 'Electronics', price: 299, image: 'OPAC.jpg', rating: 4.7 },
    { id: 3, name: 'iPad Pro', category: 'Electronics', price: 999, image: 'OIP.webp', rating: 4.6 },
    { id: 4, name: 'MacBook Air', category: 'Electronics', price: 1299, image: 'opl.jpg', rating: 4.8 },
    { id: 5, name: 'Dell XPS 13', category: 'Electronics', price: 1099, image: 'a.jpg', rating: 4.4 },
    { id: 6, name: 'Canon EOS 1500D', category: 'Electronics', price: 549, image: 'b.webp', rating: 4.3 },
    { id: 7, name: 'Bose SoundLink', category: 'Electronics', price: 199, image: 'c.jpg', rating: 4.2 },
    { id: 8, name: 'Fitbit Versa 3', category: 'Electronics', price: 229, image: 'fitbit-versa-3.png', rating: 4.1 },
    { id: 9, name: 'Logitech MX Master 3', category: 'Electronics', price: 99, image: 'download.webp', rating: 4.6 },
    { id: 10, name: 'Apple AirPods Pro', category: 'Electronics', price: 249, image: 'airpodsmirror.jpg', rating: 4.7 },

    // Clothing
    { id: 11, name: "Levi's Denim Jacket", category: 'Clothing', price: 59, image: '3115ac46f729461192db3e959330922e.webp', rating: 4.0 },
    { id: 12, name: 'Nike Running Shoes', category: 'Clothing', price: 89, image: 'Nike-Running-Shoes.webp', rating: 4.3 },
    { id: 13, name: 'Adidas Hoodie', category: 'Clothing', price: 70, image: 'Fit-Hoodie.avif', rating: 4.1 },
    { id: 14, name: 'Puma Track Pants', category: 'Clothing', price: 45, image: 'Pants.avif', rating: 4.2 },
    { id: 15, name: 'Zara T-Shirt', category: 'Clothing', price: 30, image: 'zara.webp', rating: 3.9 },
    { id: 16, name: 'H&M Shorts', category: 'Clothing', price: 25, image: 'R.jpg', rating: 3.8 },
    { id: 17, name: 'Uniqlo Jacket', category: 'Clothing', price: 80, image: 'uniqlo-black.jpg', rating: 4.2 },
    { id: 18, name: 'Under Armour Tee', category: 'Clothing', price: 28, image: 'under-armour.jpg', rating: 4.0 },
    { id: 19, name: 'GAP Jeans', category: 'Clothing', price: 55, image: 'K12401s5.jpg', rating: 4.1 },
    { id: 20, name: 'Reebok Cap', category: 'Clothing', price: 20, image: 'reebok.webp', rating: 3.7 },

    // Watches
    { id: 21, name: 'Apple Watch Series 8', category: 'Watches', price: 399, image: 'Apple-Watch-Series-8.jpg', rating: 4.7 },
    { id: 22, name: 'Casio G-Shock', category: 'Watches', price: 150, image: 'casio_g_shock.webp', rating: 4.4 },
    { id: 23, name: 'Fossil Gen 6', category: 'Watches', price: 299, image: 'Fossil-Gen-6-series.jpg', rating: 4.2 },
    { id: 24, name: 'Garmin Instinct', category: 'Watches', price: 330, image: 'o12822182.webp', rating: 4.3 },
    { id: 25, name: 'Fitbit Charge 5', category: 'Watches', price: 179, image: 'uAgSmtX6zRGmnAdqunEzwH.jpg', rating: 4.1 },
    { id: 26, name: 'Samsung Galaxy Watch 5', category: 'Watches', price: 320, image: 'Samsung-Galaxy-Watch-5-Watch-5-Pro.jpg', rating: 4.5 },
    { id: 27, name: 'Noise ColorFit Ultra', category: 'Watches', price: 60, image: '4-2.jpg', rating: 3.9 },
    { id: 28, name: 'Boat Watch Xtend', category: 'Watches', price: 55, image: 'boAt-Xtend-Review.webp', rating: 3.8 },
    { id: 29, name: 'Titan Edge', category: 'Watches', price: 220, image: 'titan.jpg', rating: 4.2 },
    { id: 30, name: 'Timex Weekender', category: 'Watches', price: 90, image: '91foOZVt6PL._UY879_.jpg', rating: 3.9 },

    // Home Appliances
    { id: 31, name: 'LG Smart Refrigerator', category: 'Home Appliances', price: 1200, image: '1044x1334_new3.avif', rating: 4.4 },
    { id: 32, name: 'IFB Washing Machine', category: 'Home Appliances', price: 699, image: '61giwByCePL._SL1386_.jpg', rating: 4.1 },
    { id: 33, name: 'Samsung Microwave Oven', category: 'Home Appliances', price: 250, image: '81f4FWRHHaL.jpg', rating: 4.2 },
    { id: 34, name: 'Dyson Vacuum Cleaner', category: 'Home Appliances', price: 499, image: 'Category_Page_Range_Hero-Barrels.jpg', rating: 4.6 },
    { id: 35, name: 'Philips Air Fryer', category: 'Home Appliances', price: 150, image: 'jkp.jpg', rating: 4.0 },
    { id: 36, name: 'Prestige Mixer Grinder', category: 'Home Appliances', price: 85, image: 'ipo.jpg', rating: 3.9 },
    { id: 37, name: 'Orient Ceiling Fan', category: 'Home Appliances', price: 60, image: 'rdbuB6Vkl3.webp', rating: 3.8 },
    { id: 38, name: 'Whirlpool AC 1.5T', category: 'Home Appliances', price: 450, image: 'air.jpg', rating: 4.1 },
    { id: 39, name: 'Panasonic Water Purifier', category: 'Home Appliances', price: 120, image: 'water.jpg', rating: 4.0 },
    { id: 40, name: 'Havells Geyser', category: 'Home Appliances', price: 160, image: 'havells-geyser-500x500.webp', rating: 3.9 }
  ];

  // ===== Init Products / Derive Brands =====
  useEffect(() => {
    const withBrands = sampleProducts.map(p => ({
      ...p,
      brand: p.brand || p.name.split(' ')[0]
    }));
    setProducts(withBrands);
  }, []); // initial mount only

  // ===== Location (best-effort) =====
  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        if (data.city) {
          setLocation(data.city);
          if (!pincode && data.postal) setPincode(data.postal);
        } else {
          throw new Error("No city found");
        }
      } catch (err) {
        // Fallback to browser geolocation if IP geocoding fails
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords;
            try {
              const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
              const data = await res.json();
              setLocation(data.city || data.locality || 'your area');
            } catch {
              setLocation('your area');
            }
          }, () => setLocation('your area'));
        } else {
          setLocation('your area');
        }
      }
    };
    fetchLocation();
  }, [pincode]);

  // ===== Helpers: Save/Load (supports guest via localStorage) =====
  const saveUserData = async (field, value) => {
    try {
      if (user?.uid) {
        await setDoc(doc(db, 'users', user.uid), { [field]: value }, { merge: true });
      } else {
        localStorage.setItem(`guest_${field}`, JSON.stringify(value));
      }
    } catch (e) {
      console.error(`Error saving ${field}:`, e);
    }
  };

  const loadUserData = async (field) => {
    try {
      if (user?.uid) {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          return snap.data()[field] || [];
        }
      } else {
        const s = localStorage.getItem(`guest_${field}`);
        return s ? JSON.parse(s) : [];
      }
    } catch (e) {
      console.error(`Error loading ${field}:`, e);
    }
    return [];
  };

  // ===== Auth =====
  const handleEmailLogin = async () => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      setUser(result.user);
      setShowLogin(false);
    } catch (err) {
      alert('Login failed: ' + err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      setShowLogin(false);
    } catch (err) {
      alert('Google login failed: ' + err.message);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      // Keep guest data
      const guestCart = localStorage.getItem('guest_cart');
      const guestWishlist = localStorage.getItem('guest_wishlist');
      setCart(guestCart ? JSON.parse(guestCart) : []);
      setWishlist(guestWishlist ? JSON.parse(guestWishlist) : []);
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  // When user changes, hydrate cart/wishlist and prefs and orders
  useEffect(() => {
    (async () => {
      const loadedCart = await loadUserData('cart');
      const loadedWishlist = await loadUserData('wishlist');
      setCart(loadedCart);
      setWishlist(loadedWishlist);
      await loadPrefs(user?.uid);
      await loadOrderHistory();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // ===== Orders =====
  const loadOrderHistory = async () => {
    if (!user?.uid) {
      setOrderHistory([]);
      return;
    }
    try {
      const ordersSnapshot = await getDocs(collection(db, 'users', user.uid, 'orders'));
      const history = ordersSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrderHistory(history);
    } catch (err) {
      console.error('Error loading order history:', err);
    }
  };

  const placeOrder = async () => {
    if (!user?.uid || cart.length === 0) return alert('Please login and add items to cart.');
    if (!name.trim()) return alert('Please enter your name.');
    if (!pincode.trim()) return alert('Please enter your pin code.');
    if (!address.trim()) return alert('Please enter your delivery address.');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = {
      items: cart,
      name,
      pincode,
      address,
      paymentMode,
      total,
      status: 'Processing',
      timestamp: Timestamp.now()
    };

    try {
      await addDoc(collection(db, 'users', user.uid, 'orders'), order);
      setCart([]);
      await saveUserData('cart', []);
      alert('✅ Order placed successfully!');
      await loadOrderHistory();
    } catch (error) {
      console.error('❌ Order placement failed:', error);
      alert('Order failed. Try again.');
    }
  };

  // ===== Clarifai Image Scan -> updates search term =====
  const scanProductImage = async (file) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result.split(',')[1];
      setScannedImage(reader.result);
      try {
        const response = await fetch(
          'https://api.clarifai.com/v2/models/aaa03c23b3724a16a56b629203edc62c/outputs',
          {
            method: 'POST',
            headers: {
              Authorization: `Key ${"69060d7da28e4391986f1e97df36cf03"}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              inputs: [{ data: { image: { base64 } } }],
            }),
          }
        );
        const result = await response.json();
        const concepts = result?.outputs?.[0]?.data?.concepts || [];
        if (concepts.length > 0) {
          const top = concepts[0].name;
          setSearch(top);
          alert(`🧠 Clarifai detected: ${top}`);
        } else {
          alert('No recognizable product found.');
        }
      } catch (error) {
        console.error('Image scan error:', error);
        alert('Image scan failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  // ===== AI Personalization =====
  const localKey = user?.uid ? `prefs-${user.uid}` : 'prefs-guest';

  const loadPrefs = async (uid) => {
    try {
      if (uid) {
        const ref = doc(db, 'users', uid);
        const snap = await getDoc(ref);
        const data = snap.exists() ? snap.data() : {};
        const loaded =
          data.prefs ||
          JSON.parse(localStorage.getItem(localKey)) ||
          { categoryCount: {}, brandCount: {} };
        setPrefs(loaded);
      } else {
        const loaded =
          JSON.parse(localStorage.getItem(localKey)) ||
          { categoryCount: {}, brandCount: {} };
        setPrefs(loaded);
      }
    } catch (e) {
      console.error('Load prefs error', e);
      setPrefs({ categoryCount: {}, brandCount: {} });
    }
  };

  const persistPrefs = async (next) => {
    setPrefs(next);
    localStorage.setItem(localKey, JSON.stringify(next));
    if (user?.uid) {
      try {
        await setDoc(doc(db, 'users', user.uid), { prefs: next }, { merge: true });
      } catch (e) {
        console.error('Save prefs error', e);
      }
    }
  };

  const trackPreference = (product, action = 'view') => {
    const weight = action === 'cart' ? 3 : action === 'wishlist' ? 2 : 1;
    const curr = prefs || { categoryCount: {}, brandCount: {} };
    const next = {
      categoryCount: {
        ...curr.categoryCount,
        [product.category]: (curr.categoryCount?.[product.category] || 0) + weight,
      },
      brandCount: {
        ...curr.brandCount,
        [product.brand]: (curr.brandCount?.[product.brand] || 0) + weight,
      },
    };
    persistPrefs(next);
  };

  // Initial guest prefs load
  useEffect(() => {
    loadPrefs(user?.uid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Cart/Wishlist actions (safe for guests & users) =====
  const addToCart = (product) => {
    const existing = cart.find((i) => i.id === product.id);
    let updated;
    if (existing) {
      updated = cart.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      updated = [...cart, { ...product, quantity: 1 }];
    }
    setCart(updated);
    saveUserData('cart', updated);
    trackPreference(product, 'cart');
  };

  const toggleWishlist = (product) => {
    let updated;
    if (wishlist.find((w) => w.id === product.id)) {
      updated = wishlist.filter((w) => w.id !== product.id);
    } else {
      updated = [...wishlist, product];
      trackPreference(product, 'wishlist');
    }
    setWishlist(updated);
    saveUserData('wishlist', updated);
  };

  // ===== Derived: Brands / Price range =====
  const allBrands = useMemo(() => {
    const setB = new Set((products || []).map((p) => p.brand));
    return Array.from(setB).sort();
  }, [products]);

  const priceRange = useMemo(() => {
    if (!products.length) return { min: 0, max: 0 };
    let min = Infinity, max = -Infinity;
    products.forEach((p) => {
      if (p.price < min) min = p.price;
      if (p.price > max) max = p.price;
    });
    return { min, max };
  }, [products]);

  useEffect(() => {
    setMinPrice(priceRange.min || 0);
    setMaxPrice(priceRange.max || 2000);
  }, [priceRange.min, priceRange.max]);

  // ===== Filtering + Sorting =====
  const baseFiltered = useMemo(() => {
    return (products || [])
      .filter((p) => (category === 'All' || p.category === category))
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
      .filter((p) => p.price >= (Number(minPrice) || 0) && p.price <= (Number(maxPrice) || Infinity))
      .filter((p) => selectedBrands.length === 0 || selectedBrands.includes(p.brand))
      .filter((p) => (p.rating || 0) >= Number(minRating || 0));
  }, [products, category, search, minPrice, maxPrice, selectedBrands, minRating]);

  const sortedProducts = useMemo(() => {
    const arr = [...baseFiltered];
    if (sortBy === 'lowToHigh') arr.sort((a, b) => a.price - b.price);
    else if (sortBy === 'highToLow') arr.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') arr.sort((a, b) => b.id - a.id);
    else if (sortBy === 'popular') arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return arr;
  }, [baseFiltered, sortBy]);

  // ===== AI Recommendations =====
  const scoredProducts = useMemo(() => {
    const cc = prefs?.categoryCount || {};
    const bc = prefs?.brandCount || {};
    return (sortedProducts || []).map((p) => ({
      product: p,
      score: (cc[p.category] || 0) * 2 + (bc[p.brand] || 0) + (p.rating || 0) * 0.2,
    }));
  }, [sortedProducts, prefs]);

  const recommended = useMemo(() => {
    const recs = [...scoredProducts]
      .sort((a, b) => b.score - a.score)
      .filter((x) => x.score > 0)
      .slice(0, 5)
      .map((x) => x.product);
    return recs;
  }, [scoredProducts]);

  const remainingAfterRecs = useMemo(() => {
    const recIds = new Set(recommended.map((r) => r.id));
    return sortedProducts.filter((p) => !recIds.has(p.id));
  }, [sortedProducts, recommended]);
  // Apply theme class to body
  useEffect(() => {
    document.body.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="brand">
          <Package className="brand-icon" size={28} /> FastCart
        </div>

        {/* Search & Upload */}
        <div className="search-container">
          <Search size={18} color="var(--text-secondary)" style={{marginRight: '8px'}} />
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            type="file"
            id="image-upload"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              e.preventDefault();
              if (e.target.files?.[0]) scanProductImage(e.target.files[0]);
            }}
          />
          <label htmlFor="image-upload" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <Camera size={20} color="var(--text-secondary)" className="icon-btn" style={{padding:0}}/>
          </label>
        </div>

        <div className="nav-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Hi, {name || user.displayName?.split(' ')[0] || 'User'}</span>
              <button className="icon-btn" onClick={() => setShowOrders(true)} title="Orders"><Package size={22} /></button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setShowLogin(true)}><User size={18}/> Login</button>
          )}
          <button className="icon-btn" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={22} /> : <Moon size={22} />}
          </button>
        </div>
      </nav>

      {/* Banner */}
      <div style={{ background: 'var(--accent-color)', color: 'white', padding: '8px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 500 }}>
        🎁 Special offers in <MapPin size={14} style={{ display:'inline', verticalAlign:'middle' }}/> <strong>{location}</strong>! 
      </div>

      <div className="main-content">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside 
              className="sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h3>Filters</h3>
              <div className="sidebar-section">
                <div style={{fontWeight: 600, marginBottom: '8px'}}>Category</div>
                {['All', 'Electronics', 'Clothing', 'Watches', 'Home Appliances'].map((cat) => (
                  <label key={cat} className="custom-radio">
                    <input type="radio" value={cat} checked={category === cat} onChange={() => setCategory(cat)} />
                    {cat}
                  </label>
                ))}
              </div>

              <div className="sidebar-section">
                <div style={{fontWeight: 600, marginBottom: '8px'}}>Price Range</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="number" className="custom-input" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                  <input type="number" className="custom-input" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                </div>
              </div>

              <div className="sidebar-section">
                <div style={{fontWeight: 600, marginBottom: '8px'}}>Rating</div>
                <div>
                  {[0, 3, 4, 4.5].map((r) => (
                    <span key={r} className={`chip ${Number(minRating) === r ? 'active' : ''}`} onClick={() => setMinRating(r)}>
                      {r === 0 ? 'All' : `${r}★ & up`}
                    </span>
                  ))}
                </div>
              </div>

              <div className="sidebar-section">
                <div style={{fontWeight: 600, marginBottom: '8px'}}>Sort By</div>
                <select className="custom-input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="default">Relevance</option>
                  <option value="lowToHigh">Price: Low to High</option>
                  <option value="highToLow">Price: High to Low</option>
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              <button className="btn-secondary" style={{width: '100%', justifyContent: 'center'}} onClick={() => {
                setCategory('All'); setMinPrice(priceRange.min); setMaxPrice(priceRange.max); setSelectedBrands([]); setMinRating(0); setSortBy('default'); setSearch('');
              }}>Clear Filters</button>

            </motion.aside>
          )}
        </AnimatePresence>

        {/* Product Area */}
        <main className="product-area">
          {/* Recommended section */}
          {recommended.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <h2 className="section-title"><Star size={24} color="#f59e0b" fill="#f59e0b"/> Recommended for You</h2>
              <div className="grid">
                {recommended.map((p) => (
                  <div key={p.id} className="product-card">
                    <div className="product-image-wrapper">
                      <img src={p.image} alt={p.name} className="product-image" onClick={() => trackPreference(p, 'view')} />
                      <button 
                        className={`product-wishlist-btn ${wishlist.find(w => w.id === p.id) ? 'active' : ''}`}
                        onClick={(e) => { e.stopPropagation(); toggleWishlist(p); }}
                      >
                        <Heart size={20} fill={wishlist.find(w => w.id === p.id) ? "currentColor" : "none"} />
                      </button>
                    </div>
                    <div className="product-details">
                      <div className="product-brand">{p.brand} &bull; {p.category}</div>
                      <h3 className="product-name">{p.name}</h3>
                      <div className="product-rating">
                        <Star size={14} fill="currentColor" /> {p.rating?.toFixed(1) || '—'}
                      </div>
                      <div className="product-footer">
                        <div className="product-price">₹{p.price}</div>
                        <button className="btn-add" onClick={(e) => { e.stopPropagation(); addToCart(p); }}>
                          <ShoppingCart size={16} /> Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Products */}
          <h2 className="section-title"><Package size={24} color="var(--accent-color)"/> All Products</h2>
          {remainingAfterRecs.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No products found matching your criteria.</p>
          ) : (
            <div className="grid">
              {remainingAfterRecs.map((p) => (
                <div key={p.id} className="product-card">
                  <div className="product-image-wrapper">
                    <img src={p.image} alt={p.name} className="product-image" onClick={() => trackPreference(p, 'view')} />
                    <button 
                      className={`product-wishlist-btn ${wishlist.find(w => w.id === p.id) ? 'active' : ''}`}
                      onClick={(e) => { e.stopPropagation(); toggleWishlist(p); }}
                    >
                      <Heart size={20} fill={wishlist.find(w => w.id === p.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="product-details">
                    <div className="product-brand">{p.brand} &bull; {p.category}</div>
                    <h3 className="product-name">{p.name}</h3>
                    <div className="product-rating">
                      <Star size={14} fill="currentColor" /> {p.rating?.toFixed(1) || '—'}
                    </div>
                    <div className="product-footer">
                      <div className="product-price">₹{p.price}</div>
                      <button className="btn-add" onClick={(e) => { e.stopPropagation(); addToCart(p); }}>
                        <ShoppingCart size={16} /> Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Floating Buttons */}
      <button className="floating-action-btn" style={{ bottom: '80px' }} onClick={() => setSidebarOpen(!sidebarOpen)}>
        <Menu size={20} /> {sidebarOpen ? 'Hide' : 'Filters'}
      </button>

      <button className="floating-action-btn" style={{ right: '160px' }} onClick={() => setShowOrders(true)}>
        <Package size={20} /> Orders
      </button>

      <button className="floating-action-btn" onClick={() => setShowSettings(!showSettings)}>
         <span className="relative-icon">
            <ShoppingCart size={20} />
            {cart.length > 0 && <span className="badge">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>}
         </span>
         Cart
      </button>

      {/* Cart Drawer */}
      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div className="overlay-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowSettings(false)}></motion.div>
            <motion.div 
              className="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
            >
              <div className="drawer-header">
                <h3 className="drawer-title"><ShoppingCart size={24}/> Your Cart</h3>
                <button className="icon-btn" onClick={() => setShowSettings(false)}><X size={24}/></button>
              </div>

              {cart.length === 0 ? (
                <p style={{color:'var(--text-secondary)'}}>Your cart is currently empty.</p>
              ) : (
                <>
                  <div style={{ flex: 1, overflowY: 'auto' }}>
                    {cart.map((item) => (
                      <div key={item.id} className="cart-item">
                        <img src={item.image} alt={item.name} className="cart-item-img" />
                        <div className="cart-item-info">
                          <h4 className="cart-item-title">{item.name}</h4>
                          <div className="cart-item-price">₹{item.price}</div>
                          <div className="quantity-controls">
                            <button className="qty-btn" onClick={() => {
                              const updated = cart.map((c) => (c.id === item.id ? { ...c, quantity: Math.max(0, c.quantity - 1) } : c)).filter(c => c.quantity > 0);
                              setCart(updated); saveUserData('cart', updated);
                            }}>-</button>
                            <span>{item.quantity}</span>
                            <button className="qty-btn" onClick={() => {
                               const updated = cart.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
                               setCart(updated); saveUserData('cart', updated);
                            }}>+</button>
                            <button className="remove-btn" onClick={() => {
                               const updated = cart.filter(c => c.id !== item.id);
                               setCart(updated); saveUserData('cart', updated);
                            }}>Remove</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="cart-total">
                    <span>Total</span>
                    <span>₹{cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}</span>
                  </div>

                  <div className="checkout-form">
                    <input className="custom-input" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} />
                    <input className="custom-input" placeholder="Delivery Address" value={address} onChange={(e) => setAddress(e.target.value)} />
                    <input className="custom-input" placeholder="Pin Code" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                    <select className="custom-input" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                      <option value="UPI">UPI</option>
                      <option value="Card">Card</option>
                      <option value="Cash on Delivery">Cash on Delivery</option>
                    </select>
                    <button className="btn-primary" style={{width: '100%', justifyContent: 'center', marginTop: '8px'}} onClick={placeOrder}>Place Order</button>
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Orders Modal */}
      <AnimatePresence>
        {showOrders && (
          <>
            <motion.div className="overlay-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowOrders(false)}></motion.div>
            <motion.div 
              className="modal-content" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 101, width: '90%', maxWidth: '500px' }}
              initial={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%' }}
              animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%' }}
              exit={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%' }}
            >
              <div className="modal-header">
                <h3 className="modal-title" style={{display:'flex', alignItems:'center', gap:'8px'}}><Package /> Your Orders</h3>
                <button className="icon-btn" onClick={() => setShowOrders(false)}><X size={24}/></button>
              </div>

              {!user ? (
                 <p style={{color:'var(--text-secondary)'}}>Please login to view orders.</p>
              ) : Array.isArray(orderHistory) && orderHistory.length === 0 ? (
                <p style={{color:'var(--text-secondary)'}}>No past orders found.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {orderHistory.map((order) => (
                    <div key={order.id} style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                         <strong style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ID: {order.id?.slice(0, 8)}...</strong>
                         <span style={{ fontSize: '0.85rem', color: 'var(--accent-color)', fontWeight: 600 }}>{order.status}</span>
                      </div>
                      <div style={{ fontSize: '0.9rem', marginBottom: '8px' }}>
                        {order.timestamp?.toDate?.().toLocaleDateString()} &bull; ₹{order.total}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {order.address}, {order.pincode}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <LoginModal
        show={showLogin}
        onClose={() => setShowLogin(false)}
        onLoginSuccess={setUser}
        onGoogleLogin={handleGoogleLogin}
        onEmailLogin={handleEmailLogin}
        email={email} setEmail={setEmail}
        password={password} setPassword={setPassword}
        name={name} setName={setName}
      />

    </div>
  );
}

export default App;
