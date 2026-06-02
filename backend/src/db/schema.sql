-- Supplier & Purchase Order Ledger schema
CREATE DATABASE IF NOT EXISTS po_ledger
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE po_ledger;

CREATE TABLE IF NOT EXISTS suppliers (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  company_name    VARCHAR(180) NOT NULL,
  contact_person  VARCHAR(120),
  email           VARCHAR(180) NOT NULL,
  phone           VARCHAR(40),
  status          ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_suppliers_email (email)
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  po_number    VARCHAR(40) NOT NULL UNIQUE,
  supplier_id  INT NOT NULL,
  order_date   DATE NOT NULL,
  total_cost   DECIMAL(14,2) NOT NULL DEFAULT 0,
  status       ENUM('PENDING','APPROVED','RECEIVED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_po_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE IF NOT EXISTS po_items (
  id                   INT AUTO_INCREMENT PRIMARY KEY,
  purchase_order_id    INT NOT NULL,
  item_description     VARCHAR(255) NOT NULL,
  quantity             INT NOT NULL CHECK (quantity > 0),
  contract_unit_price  DECIMAL(14,2) NOT NULL,
  CONSTRAINT fk_item_po FOREIGN KEY (purchase_order_id)
    REFERENCES purchase_orders(id) ON DELETE CASCADE
);

-- Seed
INSERT INTO suppliers (company_name, contact_person, email, phone, status) VALUES
  ('Atlas Industrial Co.', 'Marta Lin',   'marta@atlas-ind.com', '+1-415-555-0110', 'ACTIVE'),
  ('Northwind Components', 'Eric Hahn',   'eric@northwind.io',   '+1-206-555-0118', 'ACTIVE'),
  ('Helios Logistics',     'Priya Rao',   'priya@helios.co',     '+44-20-7946-1122','INACTIVE')
ON DUPLICATE KEY UPDATE company_name=VALUES(company_name);
