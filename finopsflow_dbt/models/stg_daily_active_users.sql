
{{ config(materialized='view') }}

SELECT
    CAST(date AS DATE) AS activity_date,
    TRIM(business_unit) AS business_unit,
    TRIM(user_tier) AS user_tier,
    CAST(daily_active_users AS BIGINT) AS daily_active_users,
    CAST(api_calls AS BIGINT) AS api_calls
FROM raw_daily_active_users
