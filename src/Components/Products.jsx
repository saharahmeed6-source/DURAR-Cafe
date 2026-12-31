import { useState, useEffect } from "react";
import { api, formatPrice } from "../api";
import "./Products.css";

function Products({ onAddToCart, favorites = [], onToggleFavorite }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api("products.php"),
      api("categories.php").catch(() => ({ categories: [] })),
    ])
      .then(([productsData, categoriesData]) => {
        if (cancelled) return;
        setProducts(productsData.products || []);
        const fromApi = (categoriesData.categories || []).map((c) => c.name);
        const fromProducts = [
          ...new Set((productsData.products || []).map((p) => p.category)),
        ];
        setCategories(fromApi.length ? fromApi : fromProducts);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "الكل" || product.category === selectedCategory;
    const matchesSearch =
      product.name.includes(searchText) ||
      (product.description || "").includes(searchText);
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="products-section" id="products" dir="rtl">
      <div className="products-heading">
        <span>قائمة درر</span>
        <h2>اكتشف منتجاتنا</h2>
        <p>اختيارات متنوعة من القهوة اليمنية والمشروبات والحلويات</p>
      </div>

      <div className="products-controls">
        <div className="categories">
          {["الكل", ...categories].map((category) => (
            <button
              type="button"
              key={category}
              className={selectedCategory === category ? "selected" : ""}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="search-box">
          <input
            type="search"
            placeholder="ابحث عن منتج..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <span>⌕</span>
        </div>
      </div>

      {loading && <div className="no-products">جاري تحميل المنتجات...</div>}
      {error && <div className="no-products">{error}</div>}

      <div className="products-grid">
        {filteredProducts.map((product) => {
          const isFavorite = favorites.some((item) => item.id === product.id);
          const outOfStock = Number(product.stock) <= 0;
          return (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <button
                  type="button"
                  aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
                  className={`favorite-button ${isFavorite ? "favorite" : ""}`}
                  onClick={() => onToggleFavorite(product)}
                >
                  <span>{isFavorite ? "\u2665" : "\u2661"}</span>
                </button>
              </div>

              <div className="product-details">
                <span className="product-category">{product.category}</span>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <p className={outOfStock ? "stock-out" : "stock-in"}>
                  {outOfStock ? "غير متوفر حالياً" : `المتوفر: ${product.stock}`}
                </p>
                <div className="product-footer">
                  <strong>{formatPrice(product.price)}</strong>
                  <button
                    type="button"
                    className="add-button"
                    disabled={outOfStock}
                    onClick={() => onAddToCart(product)}
                  >
                    {outOfStock ? "نفد المخزون" : "أضف للسلة"}
                    <span>🛒</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="no-products">لا توجد منتجات مطابقة للبحث</div>
      )}
    </section>
  );
}

export default Products;
