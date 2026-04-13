-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum types
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'cashier', 'warehouse', 'accountant', 'technician');
CREATE TYPE sale_status AS ENUM ('pending', 'completed', 'cancelled', 'refunded');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'partial', 'refunded');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'digital_wallet', 'credit', 'split');
CREATE TYPE stock_movement_type AS ENUM ('purchase', 'sale', 'return', 'transfer', 'adjustment', 'damage');
CREATE TYPE employee_status AS ENUM ('active', 'inactive', 'suspended', 'terminated');
CREATE TYPE customer_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');
CREATE TYPE discount_type AS ENUM ('percentage', 'fixed', 'bogo', 'bundle');
CREATE TYPE discount_applicable AS ENUM ('all', 'category', 'product', 'customer');
CREATE TYPE product_condition AS ENUM ('new', 'open_box', 'refurbished', 'used_a', 'used_b', 'used_c', 'display');
