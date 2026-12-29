{{ config(materialized='view') }}

SELECT
    CAST("Date" AS DATE) AS billing_date,
    "SubscriptionId" AS account_id,
    "ResourceGroup" AS project_id,
    "CostCenterBusinessUnit" AS business_unit,
    "EnvironmentTag" AS environment,
    "ResourceLocation" AS region,
    "MeterCategory" AS service,
    "MeterSubCategory" AS resource_detail,
    "Quantity" AS usage_amount,
    "UnitOfMeasure" AS usage_unit,
    "CostInBillingCurrency" AS cost,
    "BillingCurrencyCode" AS currency,
    "is_anomaly" AS is_anomaly
FROM raw_azure_billing
