-- قاعدة بيانات DURAR Café
-- الاستيراد: phpMyAdmin > Import > اختر هذا الملف، أو من سطر الأوامر:
-- mysql -u root < durar_cafe.sql
-- الحسابات التجريبية (غيّر كلمات المرور قبل أي نشر حقيقي):
--   المدير:  admin@durar.local    / admin123
--   الزبون:  customer@durar.local / customer123
-- كلمات المرور مخزنة مجزأة بـ password_hash (bcrypt) وليست نصاً صريحاً.

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS durar_cafe
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE durar_cafe;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','customer') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id INT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  image VARCHAR(255) NOT NULL DEFAULT '',
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE favorites (
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_favorites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_favorites_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cart_items (
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('pending','preparing','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NULL,
  product_name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT INTO users (id, name, email, password_hash, role) VALUES
(1, 'مدير درر', 'admin@durar.local', '$2y$10$UEyKgDvZbI/Ec/ZlbymyR.V0ARIx994UGCJPIOJ69PXggr8sZjbyG', 'admin'),
(2, 'زبون تجريبي', 'customer@durar.local', '$2y$10$tfwGEM20fm2SKiycqJ43Q.SqGF9MjRRwIx7tThHzr9MM5NiRRPOwK', 'customer');

INSERT INTO categories (id, name) VALUES
(1, 'المشروبات الساخنة'),
(2, 'قهوة التقطير'),
(3, 'المشروبات الباردة'),
(4, 'المعجنات'),
(5, 'الحلويات');

INSERT INTO products (id, category_id, name, description, price, image, stock) VALUES
(1, 1, 'كابتشينو', 'قهوة إسبريسو مع الحليب المبخر وطبقة كثيفة من الرغوة', 1300, '/products/cappuccino.jpg', 20),
(2, 1, 'كافيه لاتيه', 'قهوة إسبريسو مع 200 مل من الحليب المبخر', 1400, '/products/cafe-latte.jpg', 20),
(3, 1, 'سبانش لاتيه', 'قهوة إسبريسو مع إضافة الحليب المحلى', 1500, '/products/spanish-latte.jpg', 20),
(4, 1, 'أمريكانو', 'قهوة خفيفة التركيز محضرة من الإسبريسو والماء الساخن', 1200, '/products/americano.jpg', 20),
(5, 2, 'قهوة بالتقطير', 'قهوة محضرة بأداة V60 بمحاصيل مميزة من اختيارك', 1000, '/products/v60.jpg', 20),
(6, 2, 'كيمكس', 'قهوة مقطرة بأداة كيمكس وبمحصول من اختيارك', 2000, '/products/chemex.jpg', 15),
(7, 2, 'فرنش برس', 'قهوة محضرة بأداة فرنسية بطريقة الكبس', 1250, '/products/french-press.jpg', 15),
(8, 3, 'كولد برو', 'قهوة مقطرة مسبقًا لمدة 12 ساعة وتقدم مع مكعبات الثلج', 1000, '/products/cold-brew.jpg', 20),
(9, 3, 'آيس أمريكانو', 'قهوة خفيفة التركيز محضرة من الإسبريسو البارد والثلج', 1200, '/products/iced-americano.jpg', 20),
(10, 3, 'آيس سبانش لاتيه', 'قهوة إسبريسو مع الحليب المحلى ومكعبات الثلج', 1800, '/products/iced-spanish-latte.jpg', 20),
(11, 3, 'آيس لاتيه', 'قهوة إسبريسو بالحليب تقدم مع مكعبات الثلج', 1700, '/products/iced-latte.jpg', 20),
(12, 4, 'كرواسون سادة', 'معجنات فرنسية هشة وخفيفة مخبوزة بزبدة حيوانية', 1000, '/products/plain-croissant.jpg', 12),
(13, 4, 'كرواسون جبنة', 'معجنات فرنسية هشة محشوة بالجبنة', 1000, '/products/cheese-croissant.jpg', 12),
(14, 5, 'تشيز كيك', 'بسكويت هش بطبقة من الجبنة الكريمية', 1500, '/products/cheesecake.jpg', 10),
(15, 5, 'براوني كوكيز', 'بسكويت طري ومقرمش بحبيبات الشوكولاتة الفاخرة', 600, '/products/brownie-cookies.jpg', 25);

-- طلب تجريبي مكتمل للزبون التجريبي حتى تظهر بيانات في لوحة التحكم وصفحة طلباتي.
INSERT INTO orders (id, user_id, total, status) VALUES (1, 2, 2700, 'completed');
INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES
(1, 1, 'كابتشينو', 1300, 1),
(1, 2, 'كافيه لاتيه', 1400, 1);
