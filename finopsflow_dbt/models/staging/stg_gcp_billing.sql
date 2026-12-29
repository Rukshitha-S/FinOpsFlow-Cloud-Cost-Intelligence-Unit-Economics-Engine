{{ config(materialized='view') }}

SELECT
    CAST("usage_start_time" AS DATE) AS billing_date,
    "billing_account_id" AS account_id,
    "project.id" AS project_id,
    "labels.business_unit" AS business_unit,
    "labels.environment" AS environment,
    "location.region" AS region,
    "service.description" AS service,
    "sku.description" AS resource_detail,
    "usage.amount" AS usage_amount,
    "usage.unit" AS usage_unit,
    "cost" AS cost,
    "currency" AS currency,
    "is_anomaly" AS is_anomaly
FROM raw_gcp_billing
