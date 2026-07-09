CREATE OR REPLACE TABLE staging.stg_order_items AS
SELECT
    event_id,
    user_id,
    session_id,
    timestamp,
    country,
    JSON_VALUE(properties, '$.order_id')                  AS order_id,
    CAST(JSON_VALUE(item, '$.product_id') AS INT64)       AS product_id,
    CAST(JSON_VALUE(item, '$.qty') AS INT64)              AS qty,
    CAST(JSON_VALUE(item, '$.price_cents') AS INT64)      AS price_cents,
    CAST(JSON_VALUE(item, '$.qty') AS INT64)
      * CAST(JSON_VALUE(item, '$.price_cents') AS INT64)  AS line_revenue_cents
FROM raw_data.events_raw,
     UNNEST(JSON_QUERY_ARRAY(properties, '$.items')) AS item
WHERE event_type = 'purchase';