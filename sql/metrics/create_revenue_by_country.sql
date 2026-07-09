CREATE OR REPLACE TABLE `busines-analyzier.metrics.revenue_by_country` AS
SELECT 
  country, 
  COALESCE(SUM(line_revenue_cents), 0) as total_revenue
FROM busines-analyzier.staging.stg_order_items
GROUP BY country