CREATE OR REPLACE TABLE `busines-analyzier.metrics.user_funnel_steps` AS
    SELECT
        user_id,
        MAX(CASE WHEN event_type = 'product_view' THEN 1 ELSE 0 END) AS view,
        MAX(CASE WHEN event_type = 'add_to_cart' THEN 1 ELSE 0 END) AS cart,
        MAX(CASE WHEN event_type = 'begin_checkout' THEN 1 ELSE 0 END) AS checkout, 
        MAX(CASE WHEN event_type = 'purchase' THEN 1 ELSE 0 END) AS purchase
    FROM `busines-analyzier.staging.stg_events`
    GROUP BY user_id