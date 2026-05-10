-- UnionEase AI Database Setup
-- Run this file to setup the complete database from scratch

-- Drop existing tables if any (clean setup)
DROP TABLE IF EXISTS security_logs CASCADE;
DROP TABLE IF EXISTS ekyc CASCADE;
DROP TABLE IF EXISTS fixed_deposits CASCADE;
DROP TABLE IF EXISTS loans CASCADE;
DROP TABLE IF EXISTS complaints CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS customers CASCADE;

-- Customers table
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  balance DECIMAL(12,2) DEFAULT 0.00,
  email VARCHAR(100),
  aadhar_number VARCHAR(255),
  account_type VARCHAR(20) DEFAULT 'savings',
  joint_holder_name VARCHAR(100),
  joint_holder_aadhar VARCHAR(255),
  card_status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) NOT NULL,
  type VARCHAR(20) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description VARCHAR(200),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Complaints table
CREATE TABLE complaints (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) NOT NULL,
  category VARCHAR(50),
  description TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'open',
  ticket_number VARCHAR(20) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions table
CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) NOT NULL,
  otp VARCHAR(6),
  otp_expires TIMESTAMP,
  failed_attempts INT DEFAULT 0,
  locked_until TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Loans table
CREATE TABLE loans (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) NOT NULL,
  loan_type VARCHAR(20) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  tenure_months INT NOT NULL,
  emi DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Fixed Deposits table
CREATE TABLE fixed_deposits (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) NOT NULL,
  fd_number VARCHAR(20) UNIQUE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  tenure_months INT NOT NULL,
  maturity_amount DECIMAL(12,2) NOT NULL,
  maturity_date TIMESTAMP NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

-- eKYC table
CREATE TABLE ekyc (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) NOT NULL,
  aadhar_number VARCHAR(255) NOT NULL,
  pan_number VARCHAR(255),
  verification_status VARCHAR(20) DEFAULT 'pending',
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Security logs table
CREATE TABLE security_logs (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20),
  event_type VARCHAR(50) NOT NULL,
  ip_address VARCHAR(50),
  risk_score INT DEFAULT 0,
  details TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Admins table
CREATE TABLE admins (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Mock customer data
INSERT INTO customers (account_number, name, phone, balance, email, account_type) VALUES
('UB001234567', 'Rahul Sharma', '9876543210', 45230.50, 'rahul@gmail.com', 'savings'),
('UB002345678', 'Priya Patel', '9765432109', 128900.00, 'priya@gmail.com', 'current'),
('UB003456789', 'Amit Verma', '9654321098', 7500.75, 'amit@gmail.com', 'savings'),
('UB004567890', 'Sneha Kulkarni', '9543210987', 234500.00, 'sneha@gmail.com', 'salary'),
('UB005678901', 'Rohan Desai', '9432109876', 15670.25, 'rohan@gmail.com', 'savings');

-- Mock transaction data
INSERT INTO transactions (account_number, type, amount, description) VALUES
('UB001234567', 'credit', 10000.00, 'Salary credited'),
('UB001234567', 'debit', 2500.00, 'Electricity bill'),
('UB001234567', 'debit', 1500.00, 'Online shopping'),
('UB001234567', 'credit', 5000.00, 'Transfer received'),
('UB001234567', 'debit', 800.00, 'Mobile recharge'),
('UB001234567', 'debit', 20000.00, 'Transfer to UB002345678'),
('UB002345678', 'credit', 50000.00, 'FD maturity'),
('UB002345678', 'debit', 5000.00, 'Transfer to UB003456789'),
('UB002345678', 'credit', 20000.00, 'Transfer received from UB001234567'),
('UB002345678', 'debit', 3000.00, 'Insurance premium'),
('UB002345678', 'debit', 15000.00, 'Transfer to UB001234567'),
('UB003456789', 'credit', 5000.00, 'Transfer from UB002345678'),
('UB003456789', 'debit', 800.00, 'Mobile recharge'),
('UB003456789', 'credit', 2000.00, 'Freelance payment'),
('UB003456789', 'debit', 10000.00, 'Transfer to UB002345678'),
('UB004567890', 'credit', 100000.00, 'Property sale'),
('UB004567890', 'debit', 15000.00, 'Loan EMI'),
('UB004567890', 'debit', 10000.00, 'Transfer to UB005678901'),
('UB005678901', 'debit', 3000.00, 'Loan EMI'),
('UB005678901', 'credit', 15000.00, 'Freelance payment'),
('UB005678901', 'debit', 500.00, 'ATM withdrawal'),
('UB005678901', 'credit', 10000.00, 'Transfer from UB004567890'),
('UB005678901', 'debit', 8000.00, 'Transfer to UB004567890');

-- Mock security logs
INSERT INTO security_logs (account_number, event_type, risk_score, details) VALUES
('UB001234567', 'unusual_transfer', 50, 'Multiple large transfers detected'),
('UB002345678', 'multiple_otp_requests', 30, 'Multiple OTP requests in short time'),
('UB003456789', 'card_blocked', 20, 'Card blocked by customer request');

-- Admin data
INSERT INTO admins (username, password) VALUES
('unionadmin', 'admin123');