CREATE OR REPLACE TABLE `busines-analyzier.metrics.daily_active_users` AS
SELECT 
  DATE(timestamp) as date, 
  COUNT(DISTINCT user_id) as daily_active_users
FROM `busines-analyzier.staging.stg_events`
WHERE event_type IN ("product_view", "begin_checkout", "purchase", "add_to_cart")
GROUP BY date
