-- ============================================================
-- Jalankan SQL ini di phpMyAdmin (http://localhost/phpmyadmin)
-- ============================================================

-- 1. Buat database
CREATE DATABASE IF NOT EXISTS express_api
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Gunakan database tersebut
USE express_api;

-- 3. Buat tabel products
CREATE TABLE IF NOT EXISTS products (
  id         INT           NOT NULL AUTO_INCREMENT,
  name       VARCHAR(255)  NOT NULL,
  category   VARCHAR(100)  NOT NULL,
  price      DECIMAL(15,2) NOT NULL,
  stock      INT           NOT NULL DEFAULT 0,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Insert data awal (opsional)
INSERT INTO products (name, category, price, stock) VALUES
  ('Laptop ASUS VivoBook',        'Elektronik', 8500000, 15),
  ('Mouse Logitech MX Master',    'Elektronik',  750000, 40),
  ('Mechanical Keyboard Keychron','Elektronik', 1200000, 25),
  ('Meja Kerja Minimalis',        'Furnitur',   2300000,  8),
  ('Kursi Ergonomis Herman Miller','Furnitur', 12000000,  5);
