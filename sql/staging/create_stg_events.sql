CREATE OR REPLACE TABLE staging.stg_events AS
SELECT
    event_id,
    user_id,
    session_id,
    event_type,
    timestamp,
    country,
    device_type,

    JSON_VALUE(properties, '$.product_id')                   AS product_id,
    JSON_VALUE(properties, '$.order_id')                     AS order_id,
    CAST(JSON_VALUE(properties, '$.amount_cents') AS INT64)  AS amount_cents,
    CAST(JSON_VALUE(properties, '$.qty') AS INT64)           AS qty,
    CAST(JSON_VALUE(properties, '$.price_cents') AS INT64)   AS price_cents,
    CAST(JSON_VALUE(properties, '$.cart_value_cents') AS INT64) AS cart_value_cents,
    JSON_VALUE(properties, '$.signup_method')                AS signup_method
FROM raw_data.events_raw;