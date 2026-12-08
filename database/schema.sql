-- Run this complete script in phpMyAdmin > SQL.
-- Use fictional records for practice. Back up important existing data first.
CREATE DATABASE IF NOT EXISTS college_management
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE college_management;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(25) NOT NULL,
  course VARCHAR(100) NOT NULL,
  department VARCHAR(100) NOT NULL,
  semester TINYINT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO students (full_name, email, phone, course, department, semester)
VALUES
 ('Aarav Patel', 'aarav@example.com', '+91 9876543210', 'MCA', 'Computer Applications', 2),
 ('Diya Shah', 'diya@example.com', '+91 9876501234', 'BCA', 'Computer Applications', 4),
 ('Rohan Mehta', 'rohan@example.com', '+91 9876512340', 'B.Tech', 'Computer Engineering', 3);
