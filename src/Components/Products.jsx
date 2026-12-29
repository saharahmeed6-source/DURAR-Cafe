import { useState, useEffect } from "react";
import "./Products.css";

function Products({
  onAddToCart,
  favorites = [],
  onToggleFavorite,
}) {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost/durar-api/products.php")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load products");
        }
        return response.json();
      })
      .then((data) => {
        const formattedProducts = data.map((product) => ({
          ...product,
          id: Number(product.id),
          price: Number(product.price),
          stock: Number(product.stock),
        }));

        setProducts(formattedProducts);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setError("تعذر تحميل المنتجات، يرجى المحاولة مرة أخرى");
        setLoading(false);
      });
  }, []);

  const categories = [
    "الكل",
    "المشروبات الساخنة",
    "قهوة التقطير",
    "المشروبات الباردة",
    "المعجنات",
    "الحلويات",
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "الكل" ||
      product.category === selectedCategory;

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
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={
                selectedCategory === category ? "selected" : ""
              }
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
            onChange={(event) =>
              setSearchText(event.target.value)
            }
          />
          <span>⌕</span>
        </div>
      </div>

      {loading && (
        <div className="no-products">
          جاري تحميل المنتجات...
        </div>
      )}

      {error && (
        <div className="no-products">
          {error}
        </div>
      )}

      <div className="products-grid">
        {filteredProducts.map((product) => {
          const isFavorite = favorites.some(
            (item) => item.id === product.id
          );

          return (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />

                <button
                  type="button"
                  className={`favorite-button ${
                    isFavorite ? "favorite" : ""
                  }`}
                  onClick={() => onToggleFavorite(product)}
                >
                  <span>
                    {isFavorite ? "\u2665" : "\u2661"}
                  </span>
                </button>
              </div>

              <div className="product-details">
                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="product-footer">
                  <strong>
                    {product.price.toLocaleString("en-US")} ريال
                  </strong>

                  <button
                    type="button"
                    className="add-button"
                    onClick={() => onAddToCart(product)}
                  >
                    أضف للسلة
                    <span>🛒</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="no-products">
          لا توجد منتجات مطابقة للبحث
        </div>
      )}
    </section>
  );
}

export default Products;