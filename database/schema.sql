-- ============================================================
-- Urban Link Flow — MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS urban_link_flow;
USE urban_link_flow;

-- Users table (all roles)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('supplier','transporter','retailer','admin') NOT NULL,
  zone VARCHAR(100),
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Delivery requests (created by suppliers)
CREATE TABLE deliveries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  transporter_id INT,
  destination VARCHAR(200) NOT NULL,
  item_name VARCHAR(150) NOT NULL,
  weight_kg DECIMAL(8,2) NOT NULL,
  priority ENUM('standard','express','fragile') DEFAULT 'standard',
  status ENUM('pending','assigned','in_transit','delivered','cancelled') DEFAULT 'pending',
  estimated_arrival DATETIME,
  actual_arrival DATETIME,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES users(id),
  FOREIGN KEY (transporter_id) REFERENCES users(id)
);

-- Route optimization records
CREATE TABLE routes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transporter_id INT NOT NULL,
  route_date DATE NOT NULL,
  stops JSON NOT NULL,
  original_distance_km DECIMAL(8,2),
  optimized_distance_km DECIMAL(8,2),
  fuel_saved_liters DECIMAL(8,2),
  co2_saved_kg DECIMAL(8,2),
  trips_consolidated INT DEFAULT 1,
  algorithm_used VARCHAR(50) DEFAULT 'dijkstra',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (transporter_id) REFERENCES users(id)
);

-- Delivery stops (many per delivery/route)
CREATE TABLE delivery_stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  route_id INT NOT NULL,
  delivery_id INT NOT NULL,
  stop_order INT NOT NULL,
  retailer_id INT,
  address VARCHAR(200),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  status ENUM('pending','reached','delivered') DEFAULT 'pending',
  arrived_at TIMESTAMP NULL,
  FOREIGN KEY (route_id) REFERENCES routes(id),
  FOREIGN KEY (delivery_id) REFERENCES deliveries(id),
  FOREIGN KEY (retailer_id) REFERENCES users(id)
);

-- Inventory (per retailer)
CREATE TABLE inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  retailer_id INT NOT NULL,
  item_name VARCHAR(150) NOT NULL,
  current_stock INT NOT NULL DEFAULT 0,
  max_stock INT NOT NULL DEFAULT 100,
  reorder_level INT DEFAULT 20,
  unit VARCHAR(30) DEFAULT 'units',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (retailer_id) REFERENCES users(id)
);

-- Replenishment requests (retailer → supplier)
CREATE TABLE replenishment_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  retailer_id INT NOT NULL,
  supplier_id INT,
  item_name VARCHAR(150) NOT NULL,
  quantity_needed INT NOT NULL,
  urgency ENUM('normal','urgent','critical') DEFAULT 'normal',
  status ENUM('pending','approved','in_delivery','fulfilled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (retailer_id) REFERENCES users(id),
  FOREIGN KEY (supplier_id) REFERENCES users(id)
);

-- Analytics snapshots (for admin dashboard)
CREATE TABLE analytics_daily (
  id INT AUTO_INCREMENT PRIMARY KEY,
  snapshot_date DATE UNIQUE NOT NULL,
  total_deliveries INT DEFAULT 0,
  trips_reduced INT DEFAULT 0,
  fuel_saved_liters DECIMAL(10,2) DEFAULT 0,
  co2_saved_kg DECIMAL(10,2) DEFAULT 0,
  active_vehicles INT DEFAULT 0,
  avg_route_saving_km DECIMAL(8,2) DEFAULT 0,
  congestion_score INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Seed Data
-- ============================================================

-- Passwords are bcrypt hashes of 'password123'
INSERT INTO users (name, email, password, role, zone, phone) VALUES
('Admin Authority', 'admin@miralink.example.test', '$2b$10$YourHashHere', 'admin', 'All Zones', NULL),
('Rajesh Kumar', 'supplier@rajeshexports.example.test', '$2b$10$YourHashHere', 'supplier', 'Mira Road', NULL),
('Priya Mehta', 'priya@globalfoods.example.test', '$2b$10$YourHashHere', 'supplier', 'Bhayander East', NULL),
('Vikram Nair', 'transporter@vikramlogistics.example.test', '$2b$10$YourHashHere', 'transporter', 'Mira Road', NULL),
('Sunita Patel', 'sunita@fastmoves.example.test', '$2b$10$YourHashHere', 'transporter', 'Bhayander West', NULL),
('Amit Shah', 'retailer@amitshahprovisions.example.test', '$2b$10$YourHashHere', 'retailer', 'Mira Road East', NULL),
('Kavita Rao', 'kavita@kavitatrade.example.test', '$2b$10$YourHashHere', 'retailer', 'Nalasopara', NULL);

INSERT INTO inventory (retailer_id, item_name, current_stock, max_stock, reorder_level) VALUES
(6, 'Electronics', 68, 100, 20),
(6, 'FMCG Goods', 22, 200, 40),
(6, 'Textiles', 45, 80, 15),
(6, 'Furniture', 12, 30, 5),
(6, 'Stationery', 5, 50, 10),
(6, 'Appliances', 80, 90, 20);

INSERT INTO analytics_daily (snapshot_date, total_deliveries, trips_reduced, fuel_saved_liters, co2_saved_kg, active_vehicles, avg_route_saving_km, congestion_score) VALUES
('2026-04-05', 142, 38, 115, 287, 45, 21, 62),
('2026-04-06', 158, 42, 128, 318, 47, 23, 58),
('2026-04-07', 131, 35, 104, 258, 43, 19, 71),
('2026-04-08', 175, 48, 142, 352, 50, 25, 55),
('2026-04-09', 189, 52, 155, 385, 52, 27, 48),
('2026-04-10', 201, 56, 168, 417, 54, 28, 44),
('2026-04-11', 167, 44, 133, 330, 48, 24, 60);
