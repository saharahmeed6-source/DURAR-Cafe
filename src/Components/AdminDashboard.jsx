import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API = "http://localhost/durar-api";

const emptyProduct = {
  name: "",
  description: "",
  price: "",
  category: "المشروبات الساخنة",
  image: "",
  stock: 0,
};

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const categories = [
    "المشروبات الساخنة",
    "قهوة التقطير",
    "المشروبات الباردة",
    "المعجنات",
    "الحلويات",
  ];

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API}/products.php`);
      if (!response.ok) throw new Error();
      const data = await response.json();
      setProducts(data);
    } catch {
      setMessage("تعذر تحميل المنتجات");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(emptyProduct);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = editingId
      ? `${API}/update_product.php`
      : `${API}/add_product.php`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          id: editingId,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage(
          editingId
            ? "تم تعديل المنتج بنجاح"
            : "تم إضافة المنتج بنجاح"
        );

        resetForm();
        fetchProducts();
      } else {
        setMessage("لم تنجح العملية");
      }
    } catch {
      setMessage("حدث خطأ في الاتصال بالخادم");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      category: product.category,
      image: product.image || "",
      stock: product.stock,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل تريد حذف هذا المنتج؟")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/delete_product.php`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage("تم حذف المنتج بنجاح");

        if (editingId === id) resetForm();

        fetchProducts();
      } else {
        setMessage("تعذر حذف المنتج");
      }
    } catch {
      setMessage("حدث خطأ في الاتصال بالخادم");
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-dashboard" dir="rtl">

      <header className="admin-header">
        <h1>لوحة التحكم</h1>
        <p>DURAR Café | إدارة المنتجات</p>
      </header>

      <div className="admin-stats">

        <div className="stat-card">
          <h3>إجمالي المنتجات</h3>
          <strong>{products.length}</strong>
        </div>

        <div className="stat-card">
          <h3>التصنيفات</h3>
          <strong>{categories.length}</strong>
        </div>

        <div className="stat-card">
          <h3>إجمالي المخزون</h3>
          <strong>
            {products.reduce(
              (total, product) =>
                total + Number(product.stock),
              0
            )}
          </strong>
        </div>

      </div>

      {message && (
        <div className="admin-message" role="status">
          {message}
        </div>
      )}

      <section className="admin-form-section">

        <h2>
          {editingId ? "تعديل المنتج" : "إضافة منتج جديد"}
        </h2>

        <form onSubmit={handleSubmit} className="admin-form">

          <input
            name="name"
            placeholder="اسم المنتج"
            value={form.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="وصف المنتج"
            value={form.description}
            onChange={handleChange}
          />

          <input
            type="number"
            name="price"
            placeholder="السعر"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            name="image"
            placeholder="مسار صورة المنتج"
            value={form.image}
            onChange={handleChange}
          />

          <input
            type="number"
            name="stock"
            placeholder="الكمية"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            required
          />

          <button type="submit" className="save-btn">
            {editingId ? "حفظ التعديلات" : "إضافة المنتج"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-btn"
              onClick={resetForm}
            >
              إلغاء التعديل
            </button>
          )}

        </form>

      </section>

      <section className="admin-products">

        <h2>إدارة المنتجات</h2>

        <input
          className="admin-search"
          placeholder="ابحث عن منتج..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="table-container">

          <table className="admin-table">

            <thead>
              <tr>
                <th>الصورة</th>
                <th>الاسم</th>
                <th>التصنيف</th>
                <th>السعر</th>
                <th>المخزون</th>
                <th>الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>

                  <td>
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                      />
                    )}
                  </td>

                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.price} ر.ي</td>
                  <td>{product.stock}</td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(product)}
                    >
                      تعديل
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(product.id)}
                    >
                      حذف
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default AdminDashboard;