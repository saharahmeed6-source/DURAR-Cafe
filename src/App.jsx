import { useCallback, useEffect, useState } from "react";

import Contact from "./Pages/Contact.jsx";
import Footer from "./Components/Footer.jsx";
import Navbar from "./Components/Navbar.jsx";
import Products from "./Components/Products.jsx";
import Home from "./Pages/Home.jsx";
import About from "./Pages/About.jsx";
import AdminDashboard from "./Components/AdminDashboard.jsx";
import AuthModal from "./Components/AuthModal.jsx";
import { api, formatPrice, orderStatusLabels } from "./api.js";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [orders, setOrders] = useState([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const showNotice = useCallback((message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4500);
  }, []);

  // تحميل بيانات الحساب من قاعدة البيانات: السلة والمفضلة والطلبات.
  const loadAccountData = useCallback(async () => {
    const [cart, favs, ords] = await Promise.all([
      api("cart.php"),
      api("favorites.php"),
      api("orders.php"),
    ]);
    setCartItems(cart.items || []);
    setFavorites(favs.items || []);
    setOrders(ords.orders || []);
  }, []);

  // عند فتح الموقع نتحقق من وجود جلسة سابقة (كوكي PHP).
  useEffect(() => {
    api("auth_me.php")
      .then(async (data) => {
        setUser(data.user);
        await loadAccountData();
      })
      .catch(() => setUser(null));
  }, [loadAccountData]);

  const requireUser = () => {
    if (user) return true;
    setAuthOpen(true);
    showNotice("سجل الدخول أولاً لحفظ السلة والمفضلة والطلبات في حسابك");
    return false;
  };

  const handleAuthenticated = async (loggedUser, message) => {
    setUser(loggedUser);
    setAuthOpen(false);
    showNotice(message || "تم تسجيل الدخول");
    try {
      await loadAccountData();
    } catch (err) {
      showNotice(err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await api("auth_logout.php", { method: "POST", body: {} });
    } catch {
      // حتى لو فشل الطلب نمسح الحالة محلياً.
    }
    setUser(null);
    setShowAdmin(false);
    setCartItems([]);
    setFavorites([]);
    setOrders([]);
    showNotice("تم تسجيل الخروج");
    window.scrollTo(0, 0);
  };

  const addToCart = async (product) => {
    if (!requireUser()) return;
    try {
      const data = await api("cart.php", {
        method: "POST",
        body: { product_id: product.id, quantity: 1 },
      });
      setCartItems(data.items || []);
      showNotice(`تمت إضافة «${product.name}» إلى السلة`);
    } catch (err) {
      showNotice(err.message);
    }
  };

  const updateQuantity = async (product, quantity) => {
    try {
      const data = await api("cart.php", {
        method: "PUT",
        body: { product_id: product.id, quantity },
      });
      setCartItems(data.items || []);
    } catch (err) {
      showNotice(err.message);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const data = await api("cart.php", {
        method: "DELETE",
        body: { product_id: productId },
      });
      setCartItems(data.items || []);
      showNotice("تم حذف المنتج من السلة");
    } catch (err) {
      showNotice(err.message);
    }
  };

  const toggleFavorite = async (product) => {
    if (!requireUser()) return;
    const exists = favorites.some((item) => item.id === product.id);
    try {
      const data = await api("favorites.php", {
        method: exists ? "DELETE" : "POST",
        body: { product_id: product.id },
      });
      setFavorites(data.items || []);
      showNotice(data.message);
    } catch (err) {
      showNotice(err.message);
    }
  };

  const checkout = async () => {
    if (!requireUser() || cartItems.length === 0) return;
    setBusy(true);
    try {
      const data = await api("orders.php", { method: "POST", body: {} });
      showNotice(`${data.message} — رقم الطلب #${data.order.id}`);
      await loadAccountData();
      document.getElementById("orders")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      showNotice(err.message);
    } finally {
      setBusy(false);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm("هل تريد إلغاء هذا الطلب؟")) return;
    try {
      const data = await api("order_status.php", {
        method: "PUT",
        body: { id: orderId, status: "cancelled" },
      });
      showNotice(data.message);
      await loadAccountData();
    } catch (err) {
      showNotice(err.message);
    }
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  if (showAdmin && user?.role === "admin") {
    return (
      <div className="app">
        <button
          type="button"
          className="admin-toggle-btn"
          onClick={() => {
            setShowAdmin(false);
            window.scrollTo(0, 0);
          }}
        >
          العودة إلى الموقع
        </button>
        <AdminDashboard user={user} />
        {notice && <div className="app-notice">{notice}</div>}
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar
        cartCount={cartCount}
        favoritesCount={favorites.length}
        user={user}
        onLoginClick={() => setAuthOpen(true)}
        onLogout={handleLogout}
        onAdminClick={() => {
          setShowAdmin(true);
          window.scrollTo(0, 0);
        }}
      />

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
      {notice && <div className="app-notice">{notice}</div>}

      <main>
        <Home />

        <Products
          onAddToCart={addToCart}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />

        <section id="favorites" className="saved-section">
          <h2>المفضلة ❤️</h2>
          {!user ? (
            <p>
              سجل الدخول لعرض منتجاتك المفضلة المحفوظة في حسابك.{" "}
              <button type="button" className="inline-login" onClick={() => setAuthOpen(true)}>
                تسجيل الدخول
              </button>
            </p>
          ) : favorites.length === 0 ? (
            <p>لا توجد منتجات في المفضلة.</p>
          ) : (
            <div className="saved-products">
              {favorites.map((product) => (
                <div className="saved-card" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div>
                    <h3>{product.name}</h3>
                    <strong>{formatPrice(product.price)}</strong>
                  </div>
                  <button type="button" onClick={() => addToCart(product)}>
                    أضف للسلة
                  </button>
                  <button type="button" onClick={() => toggleFavorite(product)}>
                    حذف
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="cart" className="saved-section">
          <h2>عربة التسوق 🛒</h2>
          {!user ? (
            <p>
              سجل الدخول لعرض سلتك المحفوظة في حسابك.{" "}
              <button type="button" className="inline-login" onClick={() => setAuthOpen(true)}>
                تسجيل الدخول
              </button>
            </p>
          ) : cartItems.length === 0 ? (
            <p>عربة التسوق فارغة.</p>
          ) : (
            <>
              <div className="saved-products">
                {cartItems.map((product) => (
                  <div className="saved-card" key={product.id}>
                    <img src={product.image} alt={product.name} />
                    <div>
                      <h3>{product.name}</h3>
                      <div className="quantity-controls">
                        <button
                          type="button"
                          aria-label="إنقاص الكمية"
                          onClick={() => updateQuantity(product, product.quantity - 1)}
                        >
                          −
                        </button>
                        <span>{product.quantity}</span>
                        <button
                          type="button"
                          aria-label="زيادة الكمية"
                          onClick={() => updateQuantity(product, product.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong>{formatPrice(product.price * product.quantity)}</strong>
                    </div>
                    <button type="button" onClick={() => removeFromCart(product.id)}>
                      حذف
                    </button>
                  </div>
                ))}
              </div>
              <div className="cart-summary">
                <strong>المجموع: {formatPrice(cartTotal)}</strong>
                <button type="button" className="checkout-btn" onClick={checkout} disabled={busy}>
                  {busy ? "جارٍ إنشاء الطلب..." : "إتمام الطلب"}
                </button>
              </div>
            </>
          )}
        </section>

        {user && (
          <section id="orders" className="saved-section">
            <h2>طلباتي 🧾</h2>
            {orders.length === 0 ? (
              <p>لا توجد طلبات بعد. أضف منتجات إلى السلة ثم أتمم الطلب.</p>
            ) : (
              <div className="saved-products">
                {orders.map((order) => (
                  <div className="saved-card order-card" key={order.id}>
                    <div>
                      <h3>طلب #{order.id}</h3>
                      <p className="order-meta">
                        {new Date(order.created_at.replace(" ", "T")).toLocaleString("ar-EG")}
                      </p>
                      <ul className="order-items">
                        {order.items.map((item, index) => (
                          <li key={index}>
                            {item.product_name} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                          </li>
                        ))}
                      </ul>
                      <strong>المجموع: {formatPrice(order.total)}</strong>
                    </div>
                    <div className="order-side">
                      <span className={`order-status status-${order.status}`}>
                        {orderStatusLabels[order.status] || order.status}
                      </span>
                      {order.status === "pending" && (
                        <button type="button" onClick={() => cancelOrder(order.id)}>
                          إلغاء الطلب
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <About />
        <Contact />
        <Footer />
      </main>
    </div>
  );
}

export default App;
