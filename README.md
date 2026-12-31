# DURAR Café — درر للقهوة المختصة

موقع كافيه جامعي كامل: واجهة **React + Vite**، وخلفية **PHP**، وقاعدة بيانات
**MySQL** تعمل محلياً عبر **XAMPP**. الزبون يتصفح المنتجات، وينشئ حساباً،
ويحفظ السلة والمفضلة في قاعدة البيانات، وينشئ الطلبات ويتابع حالتها.
المدير يدير المنتجات والتصنيفات والطلبات والمستخدمين من لوحة تحكم محمية.

## المزايا

- تسجيل دخول وإنشاء حساب وتسجيل خروج بجلسات PHP آمنة.
- صلاحيتان: **مدير** و**زبون**، محميتان في الواجهة وفي الخادم معاً.
- منتجات وتصنيفات من قاعدة البيانات مع بحث وتصفية حسب التصنيف.
- سلة ومفضلة مرتبطتان بحساب الزبون وتبقيان بعد تحديث الصفحة.
- إنشاء طلب من السلة داخل معاملة قاعدة بيانات (Transaction) مع خصم المخزون.
- متابعة حالة الطلب، وإلغاء الزبون لطلبه قيد الانتظار مع إعادة المخزون.
- لوحة تحكم: إحصاءات، وCRUD كامل للمنتجات والتصنيفات، وإدارة حالات
  الطلبات، وإدارة المستخدمين وأدوارهم.
- كلمات مرور مجزأة بـ `password_hash`، واستعلامات `prepared statements`
  ضد حقن SQL، وتحقق من المدخلات في الخادم.

## طريقة التشغيل على XAMPP (خطوة بخطوة)

### 1) تشغيل XAMPP
افتح XAMPP Control Panel وشغّل **Apache** و**MySQL**.

### 2) استيراد قاعدة البيانات
افتح <http://localhost/phpmyadmin> ثم **Import** واختر الملف
`database/durar_cafe.sql` واضغط **Import**. سينشئ قاعدة `durar_cafe`
وجداولها وبيانات تجريبية (15 منتجاً، 5 تصنيفات، حسابا مدير وزبون، طلب تجريبي).

> تنبيه: إعادة استيراد الملف تحذف الجداول وتعيد إنشاءها من الصفر.

### 3) وضع الخلفية في htdocs
انسخ مجلد `backend` كاملاً إلى `C:\xampp\htdocs\` ثم أعد تسمية النسخة إلى
`durar-api`، بحيث يصبح المسار `C:\xampp\htdocs\durar-api\products.php`.
اختبر الاتصال بفتح <http://localhost/durar-api/test.php>؛ يجب أن تظهر رسالة
نجاح الاتصال بقاعدة البيانات.

إعداد الاتصال في `backend/db.php` افتراضياً مناسب لـ XAMPP
(`localhost`، المستخدم `root`، بدون كلمة مرور، القاعدة `durar_cafe`)،
ويمكن تجاوزه بمتغيرات بيئة `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD`.

### 4) تشغيل الواجهة
من مجلد المشروع:

```bash
npm install
npm run dev
```

ثم افتح <http://localhost:5173>. الواجهة تتصل افتراضياً بـ
`http://localhost/durar-api`، ويمكن تغييره بنسخ `.env.example` إلى `.env`
وتعديل `VITE_API_URL`.

للبناء النهائي والفحص:

```bash
npm run build
npm run lint
```

## الحسابات التجريبية

| الدور | البريد | كلمة المرور |
|---|---|---|
| مدير | `admin@durar.local` | `admin123` |
| زبون | `customer@durar.local` | `customer123` |

غيّر كلمات المرور قبل أي نشر حقيقي. التسجيل العام من الموقع ينشئ حساب
**زبون** دائماً؛ ترقية أي حساب إلى مدير تتم من لوحة التحكم فقط.

## بنية المشروع

```text
DURAR-Cafe/
├── src/
│   ├── App.jsx                  # تجميع الصفحات وحالة الحساب والسلة والطلبات
│   ├── api.js                   # غلاف fetch الموحد وإرسال كوكي الجلسة
│   ├── Components/
│   │   ├── Navbar.jsx           # شريط التنقل وحالة المستخدم
│   │   ├── Products.jsx         # عرض المنتجات والبحث والتصنيفات
│   │   ├── AuthModal.jsx        # نافذة الدخول وإنشاء الحساب
│   │   ├── AdminDashboard.jsx   # لوحة تحكم المدير (4 تبويبات)
│   │   └── Footer.jsx
│   └── Pages/                   # Home / About / Contact
├── backend/                     # نقاط API بلغة PHP (تُنسخ إلى htdocs/durar-api)
│   ├── db.php                   # الاتصال بـ MySQL
│   ├── helpers.php              # CORS + الجلسة + التحقق من الصلاحيات
│   ├── auth_*.php               # إنشاء حساب / دخول / خروج / الجلسة الحالية
│   ├── products.php, add_product.php, update_product.php, delete_product.php
│   ├── categories.php, category_save.php, category_delete.php
│   ├── cart.php, favorites.php  # سلة ومفضلة الزبون
│   ├── orders.php, order_status.php
│   └── admin_stats.php, admin_users.php, admin_user_update.php, admin_user_delete.php
├── database/durar_cafe.sql      # إنشاء الجداول والبيانات التجريبية
├── docs/DISCUSSION.md           # شرح الأكواد وأسئلة المناقشة المتوقعة
└── public/products/             # صور المنتجات
```

## جداول قاعدة البيانات

`users` (المستخدمون والأدوار)، `categories`، `products` (مرتبطة بتصنيف)،
`favorites` و`cart_items` (مفتاح مركب: مستخدم + منتج)،
`orders` و`order_items` (تفاصيل الطلب تحفظ اسم المنتج وسعره وقت الشراء
حتى لا يتغير الطلب القديم إذا عُدّل المنتج لاحقاً).

## ملخص الـ API

| الملف | الطريقة | الصلاحية | الوظيفة |
|---|---|---|---|
| `auth_register.php` | POST | عام | إنشاء حساب زبون وبدء جلسة |
| `auth_login.php` | POST | عام | تسجيل الدخول |
| `auth_logout.php` | POST | مسجل | إنهاء الجلسة |
| `auth_me.php` | GET | مسجل | بيانات المستخدم الحالي |
| `products.php` / `categories.php` | GET | عام | عرض المنتجات/التصنيفات |
| `add_product.php` / `update_product.php` / `delete_product.php` | POST/PUT/DELETE | مدير | CRUD المنتجات |
| `category_save.php` / `category_delete.php` | POST/PUT/DELETE | مدير | CRUD التصنيفات |
| `cart.php` | GET/POST/PUT/DELETE | مسجل | سلة المستخدم الحالي |
| `favorites.php` | GET/POST/DELETE | مسجل | مفضلة المستخدم الحالي |
| `orders.php` | GET / POST | مسجل | طلباتي (الكل للمدير) / إنشاء طلب من السلة |
| `order_status.php` | PUT | مدير، أو صاحب الطلب للإلغاء | تغيير حالة الطلب |
| `admin_stats.php` / `admin_users.php` | GET | مدير | إحصاءات / قائمة المستخدمين |
| `admin_user_update.php` / `admin_user_delete.php` | PUT/DELETE | مدير | تعديل/حذف مستخدم |

شرح تفصيلي للأكواد وأسئلة المناقشة المتوقعة في
[docs/DISCUSSION.md](docs/DISCUSSION.md).
