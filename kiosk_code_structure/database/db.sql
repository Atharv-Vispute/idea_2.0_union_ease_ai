-- UnionEase AI Database Setup

-- Customers table
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  balance DECIMAL(12,2) DEFAULT 0.00,
  email VARCHAR(100),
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

-- Mock customer data
INSERT INTO customers (account_number, name, phone, balance, email) VALUES
('UB001234567', 'Rahul Sharma', '9876543210', 45230.50, 'rahul@gmail.com'),
('UB002345678', 'Priya Patel', '9765432109', 128900.00, 'priya@gmail.com'),
('UB003456789', 'Amit Verma', '9654321098', 7500.75, 'amit@gmail.com'),
('UB004567890', 'Sneha Kulkarni', '9543210987', 234500.00, 'sneha@gmail.com'),
('UB005678901', 'Rohan Desai', '9432109876', 15670.25, 'rohan@gmail.com');

-- Mock transaction data
INSERT INTO transactions (account_number, type, amount, description) VALUES
('UB001234567', 'credit', 10000.00, 'Salary credited'),
('UB001234567', 'debit', 2500.00, 'electricity bill'),
('UB001234567', 'debit', 1500.00, 'online shopping'),
('UB002345678', 'credit', 50000.00, 'FD maturity'),
('UB002345678', 'debit', 5000.00, 'transfer to UB003456789'),
('UB003456789', 'credit', 5000.00, 'transfer from UB002345678'),
('UB003456789', 'debit', 800.00, 'mobile recharge'),
('UB004567890', 'credit', 100000.00, 'property sale'),
('UB005678901', 'debit', 3000.00, 'loan EMI'),
('UB005678901', 'credit', 15000.00, 'freelance payment');