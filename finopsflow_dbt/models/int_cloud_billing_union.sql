{{ config(materialized='view') }}

-- AWS billing records
SELECT
    'AWS' AS cloud_provider,
    billing_date,
    account_id,
    project_id,
    business_unit,
    environment,
    region,
    service,
    resource_detail,
    CAST(usage_amount AS DOUBLE) AS usage_amount,
    usage_unit,
    CAST(cost AS DOUBLE) AS cost,
    currency,
    is_anomaly
FROM {{ ref('stg_aws_billing') }}

UNION ALL

-- Azure billing records
SELECT
    'AZURE' AS cloud_provider,
    billing_date,
    account_id,
    project_id,
    business_unit,
    environment,
    region,
    service,
    resource_detail,
    CAST(usage_amount AS DOUBLE) AS usage_amount,
    usage_unit,
    CAST(cost AS DOUBLE) AS cost,
    currency,
    is_anomaly
FROM {{ ref('stg_azure_billing') }}

UNION ALL

-- GCP billing records
SELECT
    'GCP' AS cloud_provider,
    billing_date,
    account_id,
    project_id,
    business_unit,
    environment,
    region,
    service,
    resource_detail,
    CAST(usage_amount AS DOUBLE) AS usage_amount,
    usage_unit,
    CAST(cost AS DOUBLE) AS cost,
    currency,
    is_anomaly
FROM {{ ref('stg_gcp_billing') }}
