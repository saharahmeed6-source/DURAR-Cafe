import { useCallback, useEffect, useState } from "react";
import { api, formatPrice, orderStatusLabels } from "../api";
import "./AdminDashboard.css";

const emptyProduct = {
  name: "",
  description: "",
  price: "",
  category_id: "",
  image: "",
  stock: 0,
};

// لوحة تحكم المدير: منتجات وتصنيفات وطلبات ومستخدمون.
// الحماية الحقيقية في الخادم (require_admin)؛ إخفاء الواجهة هنا للتجربة فقط.
function AdminDashboard({ user }) {
  const [tab, setTab] = useState("products");
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [categoryForm, setCategoryForm] = useState({ id: null, name: "" });
  const [userForm, setUserForm] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [statsData, productsData, categoriesData, ordersData, usersData] =
        await Promise.all([
          api("admin_stats.php"),
          api("products.php"),
          api("categories.php"),
          api("orders.php"),
          api("admin_users.php"),
        ]);
      setStats(statsData.stats);
      setProducts(productsData.products || []);
      setCategories(categoriesData.categories || []);
      setOrders(ordersData.orders || []);
      setUsers(usersData.users || []);
    } catch (err) {
      setMessage(err.message);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const run = async (action, successMessage) => {
    try {
      const data = await action();
      setMessage(successMessage || data.message || "تمت العملية");
      await loadAll();
      return true;
    } catch (err) {
      setMessage(err.message);
      return false;
    }
  };

  const handleProductSubmit = async (event) => {
    event.preventDefault();
    const body = {
      ...form,
      id: editingId,
      category_id: Number(form.category_id),
      price: Number(form.price),
      stock: Number(form.stock),
    };
    const ok = await run(() =>
      api(editingId ? "update_product.php" : "add_product.php", {
        method: editingId ? "PUT" : "POST",
        body,
      })
    );
    if (ok) {
      setForm(emptyProduct);
      setEditingId(null);
    }
  };

  const handleCategorySubmit = async (event) => {
    event.preventDefault();
    const ok = await run(() =>
      api("category_save.php", {
        method: categoryForm.id ? "PUT" : "POST",
        body: categoryForm,
      })
    );
    if (ok) setCategoryForm({ id: null, name: "" });
  };

  const handleUserSubmit = async (event) => {
    event.preventDefault();
    const ok = await run(() =>
      api("admin_user_update.php", { method: "PUT", body: userForm })
    );
    if (ok) setUserForm(null);
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const tabs = [
    ["products", "المنتجات"],
    ["categories", "التصنيفات"],
    ["orders", "الطلبات"],
    ["users", "المستخدمون"],
  ];

  return (
    <div className="admin-dashboard" dir="rtl">
      <header className="admin-header">
        <h1>لوحة التحكم</h1>
        <p>
          DURAR Café | مرحباً {user?.name} — إدارة المنتجات والتصنيفات والطلبات
          والمستخدمين
        </p>
      </header>

      {stats && (
        <div className="admin-stats">
          <div className="stat-card"><h3>المنتجات</h3><strong>{stats.products}</strong></div>
          <div className="stat-card"><h3>التصنيفات</h3><strong>{stats.categories}</strong></div>
          <div className="stat-card"><h3>المستخدمون</h3><strong>{stats.users}</strong></div>
          <div className="stat-card"><h3>الطلبات</h3><strong>{stats.orders}</strong></div>
          <div className="stat-card"><h3>طلبات قيد الانتظار</h3><strong>{stats.pending_orders}</strong></div>
          <div className="stat-card"><h3>إجمالي المخزون</h3><strong>{stats.stock}</strong></div>
          <div className="stat-card"><h3>إجمالي المبيعات</h3><strong>{formatPrice(stats.revenue)}</strong></div>
        </div>
      )}

      {message && <div className="admin-message" role="status">{message}</div>}

      <div className="admin-tabs">
        {tabs.map(([key, label]) => (
          <button
            type="button"
            key={key}
            className={tab === key ? "selected" : ""}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <>
          <section className="admin-form-section">
            <h2>{editingId ? "تعديل المنتج" : "إضافة منتج جديد"}</h2>
            <form onSubmit={handleProductSubmit} className="admin-form">
              <input
                name="name" placeholder="اسم المنتج" value={form.name} required
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <textarea
                name="description" placeholder="وصف المنتج" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <input
                type="number" name="price" placeholder="السعر" min="0" step="0.01"
                value={form.price} required
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              <select
                name="category_id" value={form.category_id} required
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              >
                <option value="" disabled>اختر التصنيف</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <input
                name="image" placeholder="مسار صورة المنتج مثال: /products/v60.jpg"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
              <input
                type="number" name="stock" placeholder="الكمية" min="0" step="1"
                value={form.stock} required
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
              <button type="submit" className="save-btn">
                {editingId ? "حفظ التعديلات" : "إضافة المنتج"}
              </button>
              {editingId && (
                <button
                  type="button" className="cancel-btn"
                  onClick={() => { setForm(emptyProduct); setEditingId(null); }}
                >
                  إلغاء التعديل
                </button>
              )}
            </form>
          </section>

          <section className="admin-products">
            <h2>إدارة المنتجات</h2>
            <input
              className="admin-search" placeholder="ابحث عن منتج..." value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>الصورة</th><th>الاسم</th><th>التصنيف</th>
                    <th>السعر</th><th>المخزون</th><th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>{product.image && <img src={product.image} alt={product.name} />}</td>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>
                        <button
                          type="button" className="edit-btn"
                          onClick={() => {
                            setEditingId(product.id);
                            setForm({
                              name: product.name,
                              description: product.description || "",
                              price: product.price,
                              category_id: product.category_id,
                              image: product.image || "",
                              stock: product.stock,
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          تعديل
                        </button>
                        <button
                          type="button" className="delete-btn"
                          onClick={() => {
                            if (window.confirm("هل تريد حذف هذا المنتج؟")) {
                              run(() => api("delete_product.php", {
                                method: "DELETE", body: { id: product.id },
                              }));
                            }
                          }}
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
        </>
      )}

      {tab === "categories" && (
        <section className="admin-products">
          <h2>{categoryForm.id ? "تعديل تصنيف" : "إضافة تصنيف"}</h2>
          <form onSubmit={handleCategorySubmit} className="admin-inline-form">
            <input
              placeholder="اسم التصنيف" value={categoryForm.name} required
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
            />
            <button type="submit" className="save-btn">
              {categoryForm.id ? "حفظ التعديل" : "إضافة"}
            </button>
            {categoryForm.id && (
              <button type="button" className="cancel-btn"
                onClick={() => setCategoryForm({ id: null, name: "" })}>
                إلغاء
              </button>
            )}
          </form>
          <div className="table-container">
            <table className="admin-table">
              <thead><tr><th>التصنيف</th><th>عدد المنتجات</th><th>الإجراءات</th></tr></thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>{category.name}</td>
                    <td>{category.products_count}</td>
                    <td>
                      <button type="button" className="edit-btn"
                        onClick={() => setCategoryForm({ id: category.id, name: category.name })}>
                        تعديل
                      </button>
                      <button type="button" className="delete-btn"
                        onClick={() => {
                          if (window.confirm("هل تريد حذف هذا التصنيف؟")) {
                            run(() => api("category_delete.php", {
                              method: "DELETE", body: { id: category.id },
                            }));
                          }
                        }}>
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "orders" && (
        <section className="admin-products">
          <h2>إدارة الطلبات</h2>
          {orders.length === 0 ? <p>لا توجد طلبات بعد.</p> : (
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>رقم الطلب</th><th>الزبون</th><th>المنتجات</th>
                    <th>المجموع</th><th>التاريخ</th><th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customer_name}<br /><small>{order.customer_email}</small></td>
                      <td>
                        {order.items.map((item, i) => (
                          <div key={i}>{item.product_name} × {item.quantity}</div>
                        ))}
                      </td>
                      <td>{formatPrice(order.total)}</td>
                      <td>{new Date(order.created_at.replace(" ", "T")).toLocaleString("ar-EG")}</td>
                      <td>
                        <select
                          value={order.status}
                          disabled={order.status === "cancelled"}
                          onChange={(e) =>
                            run(() => api("order_status.php", {
                              method: "PUT",
                              body: { id: order.id, status: e.target.value },
                            }))
                          }
                        >
                          {Object.entries(orderStatusLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "users" && (
        <section className="admin-products">
          <h2>إدارة المستخدمين</h2>
          {userForm && (
            <form onSubmit={handleUserSubmit} className="admin-inline-form">
              <input
                placeholder="الاسم" value={userForm.name} required
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              />
              <input
                type="email" placeholder="البريد" value={userForm.email} required dir="ltr"
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              />
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="customer">زبون</option>
                <option value="admin">مدير</option>
              </select>
              <button type="submit" className="save-btn">حفظ</button>
              <button type="button" className="cancel-btn" onClick={() => setUserForm(null)}>
                إلغاء
              </button>
            </form>
          )}
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الاسم</th><th>البريد</th><th>الدور</th>
                  <th>عدد الطلبات</th><th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account.id}>
                    <td>{account.name}</td>
                    <td dir="ltr">{account.email}</td>
                    <td>{account.role === "admin" ? "مدير" : "زبون"}</td>
                    <td>{account.orders_count}</td>
                    <td>
                      <button type="button" className="edit-btn"
                        onClick={() => setUserForm({
                          id: account.id, name: account.name,
                          email: account.email, role: account.role,
                        })}>
                        تعديل
                      </button>
                      <button type="button" className="delete-btn"
                        disabled={account.id === user?.id}
                        onClick={() => {
                          if (window.confirm("هل تريد حذف هذا المستخدم وطلباته؟")) {
                            run(() => api("admin_user_delete.php", {
                              method: "DELETE", body: { id: account.id },
                            }));
                          }
                        }}>
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminDashboard;
