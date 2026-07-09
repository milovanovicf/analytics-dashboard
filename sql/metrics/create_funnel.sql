CREATE OR REPLACE TABLE `busines-analyzier.metrics.funnel` AS
   SELECT
    1 as step_order,
    'product_view' AS step,
    SUM(view) AS users
    FROM `busines-analyzier.metrics.user_funnel_steps`

    UNION ALL

    SELECT
    2 as step_order,
    'add_to_cart' AS step,
    SUM(cart) AS users
    FROM `busines-analyzier.metrics.user_funnel_steps`

    UNION ALL

    SELECT
    3 as step_order,
    'begin_checkout' AS step,
    SUM(checkout) AS users
    FROM `busines-analyzier.metrics.user_funnel_steps`

    UNION ALL

    SELECT
    4 as step_order,
    'purchase' AS step,
    SUM(purchase) AS users
    FROM `busines-analyzier.metrics.user_funnel_steps`

