{{ config(materialized='view') }}

SELECT
    billing_date,
    business_unit,

    SUM(CASE
        WHEN cloud_provider = 'AWS' THEN cost
        ELSE 0
    END) AS aws_cost,

    SUM(CASE
        WHEN cloud_provider = 'AZURE' THEN cost
        ELSE 0
    END) AS azure_cost,

    SUM(CASE
        WHEN cloud_provider = 'GCP' THEN cost
        ELSE 0
    END) AS gcp_cost,

    SUM(cost) AS total_cloud_cost

FROM {{ ref('int_cloud_billing_union') }}

GROUP BY
    billing_date,
    business_unit
