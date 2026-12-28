import "./Navbar.css";

function Navbar({
  cartCount = 0,
  favoritesCount = 0,
}) {
  return (
    <header className="navbar" dir="rtl">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-arabic">دُرر</div>

          <div className="brand-text">
            <strong>DURAR</strong>
            <span>درر القهوة المختصة</span>
          </div>
        </div>

        <nav className="navbar-links">
          <a className="active" href="#home">
            الرئيسية
          </a>

          <a href="#products">منتجاتنا</a>
          <a href="#about">من نحن</a>
          <a href="#contact">تواصل معنا</a>
        </nav>

        <div className="navbar-actions">
          <a className="cart-button" href="#favorites">
            <span className="cart-icon">❤️</span>

            {favoritesCount > 0 && (
              <span className="cart-count">
                {favoritesCount}
              </span>
            )}
          </a>

          <a className="cart-button" href="#cart">
            <span className="cart-icon">🛒</span>

            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </a>

          <a className="shop-button" href="#products">
            تسوق الآن
          </a>
        </div>
      </div>
    </header>
  );
}

export default Navbar;