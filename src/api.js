// عنوان الـ API: افتراضياً مجلد durar-api داخل htdocs في XAMPP.
// يمكن تغييره من ملف .env بالمتغير VITE_API_URL دون تعديل الكود.
export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost/durar-api";

// غلاف موحد لطلبات fetch: يرسل كوكي الجلسة دائماً (credentials)
// ويحوّل رسائل الخطأ من الخادم إلى استثناء يعرض في الواجهة.
export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}/${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(
      "تعذر الاتصال بالخادم. تأكد من تشغيل Apache وMySQL في XAMPP وأن مجلد backend موجود باسم durar-api داخل htdocs."
    );
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "حدث خطأ غير متوقع، حاول مرة أخرى");
  }
  return data;
}

export const formatPrice = (value) =>
  `${Number(value).toLocaleString("en-US")} ريال`;

export const orderStatusLabels = {
  pending: "قيد الانتظار",
  preparing: "قيد التحضير",
  completed: "مكتمل",
  cancelled: "ملغي",
};
