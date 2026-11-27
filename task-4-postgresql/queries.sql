-- 1. All orders for one customer, with the order total, newest first.
-- Bind $1 to the customer ID.
SELECT
  o.id AS order_id,
  o.status,
  o.created_at,
  COALESCE(SUM(oi.qty * oi.unit_price), 0)::NUMERIC(12, 2) AS total
FROM orders AS o
LEFT JOIN order_items AS oi ON oi.order_id = o.id
WHERE o.customer_id = $1
GROUP BY o.id
ORDER BY o.created_at DESC;

-- 2. Five best-selling products, counting quantities on paid orders only.
SELECT
  p.id AS product_id,
  p.name,
  SUM(oi.qty) AS quantity_sold
FROM orders AS o
JOIN order_items AS oi ON oi.order_id = o.id
JOIN products AS p ON p.id = oi.product_id
WHERE o.status = 'paid'
GROUP BY p.id, p.name
ORDER BY quantity_sold DESC, p.id
LIMIT 5;

-- 3. Customers with no orders.
SELECT c.id, c.email, c.name
FROM customers AS c
WHERE NOT EXISTS (
  SELECT 1
  FROM orders AS o
  WHERE o.customer_id = c.id
);
