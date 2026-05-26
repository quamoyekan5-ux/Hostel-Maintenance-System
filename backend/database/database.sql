-- =============================================
-- Hostel MS Database Schema & Seed Data
-- Run: mysql -u root -p < database.sql
-- =============================================

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('Student', 'Staff', 'Admin') NOT NULL DEFAULT 'Student',
  room_number VARCHAR(20) DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  specialization VARCHAR(100) DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- ROOMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(20) NOT NULL UNIQUE,
  wing VARCHAR(10) NOT NULL,
  capacity INT NOT NULL DEFAULT 2,
  current_occupancy INT NOT NULL DEFAULT 0,
  status ENUM('Active', 'Maintenance', 'Vacant') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- TICKETS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_ref VARCHAR(20) NOT NULL UNIQUE,
  student_id INT NOT NULL,
  room_id INT NOT NULL,
  category ENUM('Plumbing','Electrical','HVAC','Furniture','Cleaning','Internet/IT','Other') NOT NULL,
  description TEXT NOT NULL,
  urgency ENUM('Low','Medium','Urgent') NOT NULL DEFAULT 'Medium',
  status ENUM('Pending','In Progress','Resolved') NOT NULL DEFAULT 'Pending',
  assigned_to INT DEFAULT NULL,
  scheduled_date DATE DEFAULT NULL,
  completion_notes TEXT DEFAULT NULL,
  resolved_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- =============================================
-- ASSETS / INVENTORY TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_ref VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  category ENUM('Electrical','Plumbing','Furniture','HVAC','Other') NOT NULL,
  room_id INT DEFAULT NULL,
  last_maintenance_date DATE DEFAULT NULL,
  status ENUM('Good','Needs Service','Out of Order') DEFAULT 'Good',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
);

-- =============================================
-- HOUSEKEEPING CHECKLISTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS checklists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id INT NOT NULL,
  checklist_type ENUM('Room Cleaning','Bathroom') NOT NULL,
  task_label VARCHAR(200) NOT NULL,
  is_done BOOLEAN DEFAULT FALSE,
  done_at TIMESTAMP DEFAULT NULL,
  checklist_date DATE NOT NULL,
  FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =============================================
-- SEED: ROOMS
-- =============================================
INSERT INTO rooms (room_number, wing, capacity, current_occupancy, status) VALUES
('101','A',2,2,'Active'),('102','A',2,2,'Active'),('103','A',2,1,'Active'),
('201','B',3,3,'Active'),('202','B',3,2,'Active'),('203','B',3,3,'Active'),
('301','C',2,2,'Maintenance'),('302','C',2,0,'Active'),
('Common Area','All',0,0,'Active'),('Cafeteria','All',0,0,'Active');

-- =============================================
-- SEED: USERS
-- All passwords below are bcrypt hash of "Password@1234"
-- Change all passwords after first login!
-- =============================================
INSERT INTO users (name, email, password, role) VALUES
('Dr. Wanjiku Admin','admin@hostelfix.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y','Admin');

INSERT INTO users (name, email, password, role, specialization) VALUES
('Ali Hassan','ali@hostelfix.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y','Staff','Plumbing'),
('David Okonkwo','david@hostelfix.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y','Staff','Electrical'),
('Priya Rajan','priya@hostelfix.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y','Staff','HVAC'),
('John Mwenda','john@hostelfix.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y','Staff','General');

INSERT INTO users (name, email, password, role, room_number) VALUES
('Sarah Omondi','sarah@hostelfix.com','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y','Student','102');

-- =============================================
-- SEED: ASSETS
-- =============================================
INSERT INTO assets (asset_ref, name, category, room_id, last_maintenance_date, status) VALUES
('AST-001','Water Heater','Plumbing',1,'2024-06-01','Good'),
('AST-002','Ceiling Fan','Electrical',2,'2024-05-15','Good'),
('AST-003','AC Unit','HVAC',7,'2024-03-20','Needs Service'),
('AST-004','Generator','Electrical',9,'2024-07-01','Good'),
('AST-005','Water Purifier','Plumbing',9,'2024-04-10','Needs Service');
