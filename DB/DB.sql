-- MyPS Console Rental — PostgreSQL Schema (v2.0)
-- Synchronized with source-code/prisma/schema.prisma

CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "ConsolePlatform" AS ENUM ('PLAYSTATION', 'XBOX', 'NINTENDO', 'ACCESSORY');
CREATE TYPE "DeliveryMethod" AS ENUM ('DELIVERY', 'PICKUP');
CREATE TYPE "PaymentMethod" AS ENUM ('QRIS', 'BANK_TRANSFER', 'EWALLET', 'CASH');
CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'PAID', 'REFUNDED');
CREATE TYPE "TransactionStatus" AS ENUM (
  'PENDING',
  'CONFIRMED',
  'IN_DELIVERY',
  'ACTIVE',
  'COMPLETED',
  'CANCELLED',
  'REJECTED'
);
CREATE TYPE "GuaranteeType" AS ENUM ('KTP', 'SIM', 'KTM', 'KK', 'PASSPORT');
CREATE TYPE "DiscountType" AS ENUM ('PERCENT', 'FIXED');

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255),
  role "Role" NOT NULL DEFAULT 'USER',
  phone VARCHAR(30),
  address TEXT,
  image TEXT,
  provider VARCHAR(50) NOT NULL DEFAULT 'credentials',
  provider_id VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  provider VARCHAR(50) NOT NULL,
  provider_account_id VARCHAR(255) NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type VARCHAR(50),
  scope TEXT,
  id_token TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (provider, provider_account_id)
);

CREATE TABLE IF NOT EXISTS consoles (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  platform "ConsolePlatform" NOT NULL,
  series VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  specs TEXT[] NOT NULL DEFAULT '{}',
  included_games TEXT[] NOT NULL DEFAULT '{}',
  price_per_day INTEGER NOT NULL CHECK (price_per_day >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_consoles_platform_active ON consoles(platform, is_active);

CREATE TABLE IF NOT EXISTS promo_codes (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL,
  discount_type "DiscountType" NOT NULL,
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  min_order INTEGER NOT NULL DEFAULT 0,
  max_discount INTEGER,
  usage_limit INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  booking_code VARCHAR(40) NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  console_id INTEGER NOT NULL REFERENCES consoles(id) ON DELETE RESTRICT,
  promo_code_id INTEGER REFERENCES promo_codes(id) ON DELETE SET NULL,
  customer_name VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  customer_address TEXT NOT NULL,
  delivery_method "DeliveryMethod" NOT NULL DEFAULT 'DELIVERY',
  guarantee_type "GuaranteeType" NOT NULL DEFAULT 'KTP',
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  price_per_day INTEGER NOT NULL,
  subtotal INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  admin_fee INTEGER NOT NULL DEFAULT 0,
  total_price INTEGER NOT NULL,
  payment_method "PaymentMethod" NOT NULL,
  payment_channel VARCHAR(60) NOT NULL,
  payment_status "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
  status "TransactionStatus" NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_status_created ON transactions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_booking_code ON transactions(booking_code);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  console_id INTEGER REFERENCES consoles(id) ON DELETE SET NULL,
  transaction_id INTEGER UNIQUE REFERENCES transactions(id) ON DELETE SET NULL,
  author_name VARCHAR(120) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reviews_rating_created ON reviews(rating, created_at DESC);
