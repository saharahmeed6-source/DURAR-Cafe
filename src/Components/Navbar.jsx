import "./Navbar.css";

function Navbar({
  cartCount = 0,
  favoritesCount = 0,
  user = null,
  onLoginClick,
  onLogout,
  onAdminClick,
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
          <a className="active" href="#home">الرئيسية</a>
          <a href="#products">منتجاتنا</a>
          <a href="#about">من نحن</a>
          <a href="#contact">تواصل معنا</a>
          {user && <a href="#orders">طلباتي</a>}
        </nav>

        <div className="navbar-actions">
          <a className="cart-button" href="#favorites" aria-label="المفضلة">
            <span className="cart-icon">❤️</span>
            {favoritesCount > 0 && (
              <span className="cart-count">{favoritesCount}</span>
            )}
          </a>

          <a className="cart-button" href="#cart" aria-label="عربة التسوق">
            <span className="cart-icon">🛒</span>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </a>

          {user ? (
            <div className="navbar-user">
              <span className="user-chip" title={user.email}>
                {user.name}
                {user.role === "admin" ? " (مدير)" : ""}
              </span>
              {user.role === "admin" && (
                <button type="button" className="nav-admin-btn" onClick={onAdminClick}>
                  لوحة التحكم
                </button>
              )}
              <button type="button" className="nav-logout-btn" onClick={onLogout}>
                خروج
              </button>
            </div>
          ) : (
            <button type="button" className="shop-button" onClick={onLoginClick}>
              تسجيل الدخول
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
