import re
import os

filepath = r"frontend\src\App.js"
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add imports at the top
if 'lucide-react' not in content:
    import_statement = """import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, Search, Camera, User, Settings, LogOut, Package, RefreshCw, X, Menu, Sun, Moon, MapPin, Star } from 'lucide-react';
import './App.css';
"""
    content = content.replace("import LoginModal from './LoginModal';", "import LoginModal from './LoginModal';\n" + import_statement)

# 2. Extract logic before return (
match = re.search(r'(\s*// ===== Styles =====.*?)(\s*return \()', content, re.DOTALL)
if match:
    pre_return_index = match.start(1) # Start of styles comment
    
    new_jsx = """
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
"""
    
    new_content = content[:pre_return_index] + new_jsx
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print("Successfully refactored App.js")
else:
    print("Could not find insertion point!")
