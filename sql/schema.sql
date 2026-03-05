CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  material TEXT,
  plastic_grams NUMERIC(10,2) NOT NULL CHECK (plastic_grams >= 0),
  carbon_factor NUMERIC(10,2) NOT NULL CHECK (carbon_factor >= 0),
  is_local_sourced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference VARCHAR(120) UNIQUE NOT NULL,
  customer_name VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES products(id),
  quantity INT NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_name VARCHAR(80) NOT NULL,
  prompt_text TEXT NOT NULL,
  response_text TEXT,
  status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'failure')),
  error_message TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS catalog_ai_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name VARCHAR(255) NOT NULL,
  product_description TEXT NOT NULL,
  materials TEXT[] NOT NULL,
  primary_category VARCHAR(100) NOT NULL,
  sub_category VARCHAR(100) NOT NULL,
  seo_tags TEXT[] NOT NULL,
  sustainability_filters TEXT[] NOT NULL,
  ai_log_id UUID NOT NULL REFERENCES ai_logs(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS impact_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference VARCHAR(120) NOT NULL,
  plastic_saved_total NUMERIC(12,2) NOT NULL,
  carbon_avoided_total NUMERIC(12,2) NOT NULL,
  local_sourcing_summary TEXT NOT NULL,
  human_readable_impact TEXT NOT NULL,
  ai_log_id UUID NOT NULL REFERENCES ai_logs(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_local_source ON products(is_local_sourced);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_impact_reports_order_reference ON impact_reports(order_reference);
CREATE INDEX IF NOT EXISTS idx_ai_logs_module_name ON ai_logs(module_name);
