-- Finance App Database Schema
-- Run this in phpMyAdmin or MySQL command line (XAMPP)
-- Usage: mysql -u root --password="" < schema.sql

CREATE DATABASE IF NOT EXISTS finance_db;
USE finance_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('income', 'expense') NOT NULL DEFAULT 'expense',
    icon VARCHAR(50) DEFAULT '💰',
    color VARCHAR(7) DEFAULT '#6B7280',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cat_id_user (id, user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT,
    amount DECIMAL(15,2) NOT NULL,
    type ENUM('income', 'expense') NOT NULL DEFAULT 'expense',
    payment_method ENUM('cash', 'transfer', 'card', 'ewallet', 'other') DEFAULT 'cash',
    transaction_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    notes VARCHAR(500) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id, user_id) REFERENCES categories(id, user_id) ON DELETE RESTRICT
);

-- Budgets table
CREATE TABLE IF NOT EXISTS budgets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    limit_amount DECIMAL(15,2) NOT NULL,
    month VARCHAR(7) NOT NULL COMMENT 'YYYY-MM format',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id, user_id) REFERENCES categories(id, user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_budget (user_id, category_id, month)
);

-- ===== DEMO SEED =====
-- Demo user (password: password123)
-- BCrypt hash of "password123" cost 10
INSERT INTO users (id, name, email, password)
VALUES (1, 'Demo User', 'demo@example.com', '$2b$10$5Or2aTTKQ5dsFEdlBo3.Fu/kPABSMpHhUQKkODK57tFgnleGQqisy')
ON DUPLICATE KEY UPDATE password = VALUES(password);

INSERT INTO categories (user_id, name, type, icon, color) VALUES
(1, 'Gaji', 'income', '💵', '#10B981'),
(1, 'Bonus', 'income', '🎁', '#059669'),
(1, 'Makan', 'expense', '🍽️', '#EF4444'),
(1, 'Transportasi', 'expense', '🚗', '#F59E0B'),
(1, 'Belanja', 'expense', '🛒', '#8B5CF6'),
(1, 'Hiburan', 'expense', '🎮', '#EC4899'),
(1, 'Kesehatan', 'expense', '🏥', '#06B6D4'),
(1, 'Lainnya', 'expense', '📦', '#6B7280');

INSERT INTO transactions (user_id, category_id, amount, type, payment_method, transaction_date, notes) VALUES
(1, 1, 8500000, 'income', 'transfer', CURDATE(), 'Gaji bulanan'),
(1, 3, 150000, 'expense', 'ewallet', CURDATE(), 'Makan siang'),
(1, 4, 80000, 'expense', 'cash', CURDATE(), 'Taksi ke kantor'),
(1, 5, 350000, 'expense', 'card', CURDATE(), 'Belanja bulanan'),
(1, 6, 120000, 'expense', 'ewallet', CURDATE(), 'Langganan streaming'),
(1, 3, 95000, 'expense', 'cash', DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Kopi dan snack'),
(1, 7, 200000, 'expense', 'transfer', DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Apotek'),
(1, 1, 8500000, 'income', 'transfer', DATE_SUB(CURDATE(), INTERVAL 30 DAY), 'Gaji bulan lalu');

INSERT INTO budgets (user_id, category_id, limit_amount, month) VALUES
(1, 3, 500000, DATE_FORMAT(CURDATE(), '%Y-%m')),
(1, 4, 300000, DATE_FORMAT(CURDATE(), '%Y-%m')),
(1, 5, 500000, DATE_FORMAT(CURDATE(), '%Y-%m'));

SELECT 'Database finance_db siap digunakan.' AS status;
