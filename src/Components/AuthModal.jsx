import { useState } from "react";
import { api } from "../api";
import "./AuthModal.css";

// نافذة تسجيل الدخول وإنشاء الحساب. عند النجاح نمرر المستخدم للأب (App)
// الذي يعيد تحميل السلة والمفضلة والطلبات الخاصة بهذا الحساب.
function AuthModal({ onClose, onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api(
        mode === "login" ? "auth_login.php" : "auth_register.php",
        { method: "POST", body: form }
      );
      onAuthenticated(data.user, data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-overlay" role="dialog" aria-modal="true" dir="rtl">
      <div className="auth-card">
        <button type="button" className="auth-close" onClick={onClose} aria-label="إغلاق">
          ×
        </button>
        <div className="auth-brand">دُرر</div>
        <h2>{mode === "login" ? "تسجيل الدخول" : "إنشاء حساب جديد"}</h2>
        <p>
          {mode === "login"
            ? "أهلاً بعودتك إلى DURAR Café"
            : "أنشئ حسابك لحفظ السلة والمفضلة ومتابعة طلباتك"}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "selected" : ""}
            onClick={() => setMode("login")}
          >
            دخول
          </button>
          <button
            type="button"
            className={mode === "register" ? "selected" : ""}
            onClick={() => setMode("register")}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <label>
              الاسم الكامل
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="مثال: أحمد محمد"
                required
              />
            </label>
          )}
          <label>
            البريد الإلكتروني
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
              dir="ltr"
              required
            />
          </label>
          <label>
            كلمة المرور
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="6 أحرف على الأقل"
              minLength={6}
              required
            />
          </label>
          {error && <div className="auth-error">{error}</div>}
          <button type="submit" className="auth-submit" disabled={busy}>
            {busy
              ? "جارٍ التنفيذ..."
              : mode === "login"
                ? "تسجيل الدخول"
                : "إنشاء الحساب"}
          </button>
        </form>

        <div className="auth-demo">
          حسابات تجريبية للمناقشة:
          <br />
          مدير: admin@durar.local / admin123
          <br />
          زبون: customer@durar.local / customer123
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
