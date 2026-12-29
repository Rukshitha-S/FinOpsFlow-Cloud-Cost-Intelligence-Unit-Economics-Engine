{{ config(materialized='view') }}

WITH daily_dau AS (

    SELECT
        activity_date AS billing_date,
        business_unit,
        user_tier,
        daily_active_users,
        api_calls
    FROM {{ ref('stg_daily_active_users') }}

),

daily_cost AS (

    SELECT
        billing_date,
        business_unit,
        aws_cost,
        azure_cost,
        gcp_cost,
        total_cloud_cost
    FROM {{ ref('int_daily_cloud_cost') }}

),

allocated_cost AS (

    SELECT
        d.billing_date,
        d.business_unit,
        d.user_tier,
        d.daily_active_users,
        d.api_calls,
        c.aws_cost,
        c.azure_cost,
        c.gcp_cost,
        c.total_cloud_cost,

        c.total_cloud_cost
        * d.daily_active_users
        / NULLIF(
            SUM(d.daily_active_users) OVER (
                PARTITION BY d.billing_date, d.business_unit
            ),
            0
        ) AS allocated_cloud_cost

    FROM daily_dau d
    INNER JOIN daily_cost c
        ON d.billing_date = c.billing_date
        AND d.business_unit = c.business_unit

)

SELECT
    *,
    ROUND(
        allocated_cloud_cost /
        NULLIF(daily_active_users, 0),
        6
    ) AS cost_per_tier_active_user

FROM allocated_cost
