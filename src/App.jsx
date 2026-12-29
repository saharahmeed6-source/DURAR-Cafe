import { useState } from "react";

import Contact from "./Pages/Contact";
import Footer from "./Components/Footer.jsx";
import Navbar from "./components/Navbar";
import Products from "./components/Products";
import Home from "./pages/Home";
import About from "./pages/About";
import AdminDashboard from "./Components/AdminDashboard";
import "./App.css";

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);

  const addToCart = (product) => {
    setCartItems((currentItems) => {
      const existingProduct = currentItems.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    );
  };

  const toggleFavorite = (product) => {
    setFavorites((currentFavorites) => {
      const exists = currentFavorites.some(
        (item) => item.id === product.id
      );

      if (exists) {
        return currentFavorites.filter(
          (item) => item.id !== product.id
        );
      }

      return [...currentFavorites, product];
    });
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (showAdmin) {
    return (
      <div className="app">
        <button
          className="admin-toggle-btn"
          onClick={() => {
            setShowAdmin(false);
            window.scrollTo(0, 0);
          }}
        >
          العودة إلى الموقع
        </button>

        <AdminDashboard />
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar
        cartCount={cartCount}
        favoritesCount={favorites.length}
      />

      <button
        className="admin-toggle-btn"
        onClick={() => {
          setShowAdmin(true);
          window.scrollTo(0, 0);
        }}
      >
        ⚙️ لوحة التحكم
      </button>

      <main>
        <Home />

        <Products
          onAddToCart={addToCart}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />

        <section id="favorites" className="saved-section">
          <h2>المفضلة ❤️</h2>

          {favorites.length === 0 ? (
            <p>لا توجد منتجات في المفضلة.</p>
          ) : (
            <div className="saved-products">
              {favorites.map((product) => (
                <div className="saved-card" key={product.id}>
                  <img src={product.image} alt={product.name} />

                  <div>
                    <h3>{product.name}</h3>
                    <strong>
                      {Number(product.price).toLocaleString("en-US")} ريال
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(product)}
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="cart" className="saved-section">
          <h2>عربة التسوق 🛒</h2>

          {cartItems.length === 0 ? (
            <p>عربة التسوق فارغة.</p>
          ) : (
            <div className="saved-products">
              {cartItems.map((product) => (
                <div className="saved-card" key={product.id}>
                  <img src={product.image} alt={product.name} />

                  <div>
                    <h3>{product.name}</h3>
                    <p>الكمية: {product.quantity}</p>

                    <strong>
                      {(
                        product.price * product.quantity
                      ).toLocaleString("en-US")}{" "}
                      ريال
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <About />
        <Contact />
        <Footer />
      </main>
    </div>
  );
}

export default App;