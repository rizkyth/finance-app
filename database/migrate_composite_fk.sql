-- Migration: Tambah composite FK (category_id, user_id) → categories(id, user_id)
-- Jalankan satu kali setelah database lama sudah ada.
-- Usage: mysql -u root --password="" finance_db < migrate_composite_fk.sql

USE finance_db;

-- Tambah unique index di categories (butuh untuk composite FK)
ALTER TABLE categories
  ADD UNIQUE KEY uq_cat_id_user (id, user_id);

-- Hapus FK lama single-column (jika masih ada)
-- Nama constraint bisa berbeda, cek dulu dengan:
--   SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
--   WHERE TABLE_NAME='transactions' AND CONSTRAINT_TYPE='FOREIGN KEY';
ALTER TABLE transactions
  DROP FOREIGN KEY transactions_ibfk_2;

ALTER TABLE transactions
  ADD CONSTRAINT fk_transactions_category_user
  FOREIGN KEY (category_id, user_id)
  REFERENCES categories (id, user_id)
  ON DELETE RESTRICT;

ALTER TABLE budgets
  DROP FOREIGN KEY budgets_ibfk_2;

ALTER TABLE budgets
  ADD CONSTRAINT fk_budgets_category_user
  FOREIGN KEY (category_id, user_id)
  REFERENCES categories (id, user_id)
  ON DELETE CASCADE;

SELECT 'Migration composite FK selesai.' AS status;
