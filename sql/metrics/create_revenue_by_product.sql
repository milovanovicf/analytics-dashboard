CREATE OR REPLACE TABLE `busines-analyzier.metrics.revenue_by_product` AS
SELECT 
  p.name, 
  p.product_id, 
  SUM(o.qty) as total_qty_sold, 
  SUM(line_revenue_cents) as total_revenue 
FROM busines-analyzier.raw_data.products_raw as p 
INNER JOIN busines-analyzier.staging.stg_order_items as o 
ON p.product_id = o.product_id 
GROUP BY p.product_id, p.name