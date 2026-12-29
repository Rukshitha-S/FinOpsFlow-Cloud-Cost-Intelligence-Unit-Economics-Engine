{{ config(materialized='view') }}

SELECT
    CAST("lineItem/UsageStartDate" AS DATE) AS billing_date,
    "lineItem/UsageAccountId" AS account_id,
    "resourceTags/user:Project" AS project_id,
    "resourceTags/user:BusinessUnit" AS business_unit,
    "resourceTags/user:Environment" AS environment,
    "product/region" AS region,
    "product/ProductName" AS service,
    "lineItem/ResourceId" AS resource_detail,
    "lineItem/UsageAmount" AS usage_amount,
    "pricing/unit" AS usage_unit,
    "lineItem/NetAmortizedCost" AS cost,
    "lineItem/CurrencyCode" AS currency,
    "is_anomaly" AS is_anomaly
FROM raw_aws_billing