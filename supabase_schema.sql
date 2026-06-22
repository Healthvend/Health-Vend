-- Supabase Schema for Unified Vending Dashboard

CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Add any additional constraints or indexes as needed.

-- Example data insertion for testing
INSERT INTO customers (full_name, email, phone, department) VALUES
('John Doe', 'john.doe@example.com', '1234567890', 'Sales'),
('Jane Smith', 'jane.smith@example.com', '0987654321', 'Marketing'),
('Alice Johnson', 'alice.johnson@example.com', '1122334455', 'HR');