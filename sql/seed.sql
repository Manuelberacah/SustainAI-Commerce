INSERT INTO products (name, description, material, plastic_grams, carbon_factor, is_local_sourced)
VALUES
('Compostable Food Box', 'Plant-fiber takeaway container for food service.', 'bagasse', 18.50, 0.42, true),
('Recycled Paper Mailer', 'Durable paper mailer for ecommerce shipments.', 'recycled kraft paper', 22.00, 0.35, false),
('Bamboo Cutlery Set', 'Reusable bamboo fork, knife, and spoon.', 'bamboo', 12.00, 0.21, true),
('Refillable Glass Bottle', 'Long-life glass bottle for liquid products.', 'glass', 30.00, 0.55, false),
('Biodegradable Garbage Bag', 'Compostable waste bag for institutional use.', 'PLA blend', 16.00, 0.29, true);

INSERT INTO orders (order_reference, customer_name)
VALUES ('ORD-2026-001', 'Green Retail Co.'), ('ORD-2026-002', 'Eco Foods Supply');

INSERT INTO order_items (order_id, product_id, quantity)
SELECT o.id, 1, 120 FROM orders o WHERE o.order_reference = 'ORD-2026-001';

INSERT INTO order_items (order_id, product_id, quantity)
SELECT o.id, 3, 60 FROM orders o WHERE o.order_reference = 'ORD-2026-001';

INSERT INTO order_items (order_id, product_id, quantity)
SELECT o.id, 2, 200 FROM orders o WHERE o.order_reference = 'ORD-2026-002';
