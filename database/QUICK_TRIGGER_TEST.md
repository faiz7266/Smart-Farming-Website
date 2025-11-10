# Quick Trigger Test Guide

## Quick Test Commands

### 1. Test `trg_sale_total_amount_bi` (BEFORE INSERT)

```sql
USE smartfarming;

-- Insert a sale with total_amount = 0
INSERT INTO sale (farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, total_amount, notes)
VALUES (1, 1, 1, 100.50, 25.75, '2025-12-01', 0, 'Trigger Test');

-- Check result (should show total_amount = 2587.88)
SELECT sale_id, qty_kg, price_per_kg, total_amount,
       ROUND(qty_kg * price_per_kg, 2) AS expected,
       CASE WHEN total_amount = ROUND(qty_kg * price_per_kg, 2) THEN '✅ PASS' ELSE '❌ FAIL' END AS result
FROM sale WHERE notes = 'Trigger Test';
```

**Expected**: `total_amount` should be `2587.88` (100.50 × 25.75)

---

### 2. Test `trg_sale_total_amount_bu` (BEFORE UPDATE)

```sql
USE smartfarming;

-- Get the test sale ID
SET @sale_id = (SELECT MAX(sale_id) FROM sale WHERE notes = 'Trigger Test');

-- Update with wrong total_amount
UPDATE sale 
SET qty_kg = 200.00, price_per_kg = 30.50, total_amount = 9999.99
WHERE sale_id = @sale_id;

-- Check result (should show total_amount = 6100.00, not 9999.99)
SELECT sale_id, qty_kg, price_per_kg, total_amount,
       ROUND(qty_kg * price_per_kg, 2) AS expected,
       CASE WHEN total_amount = ROUND(qty_kg * price_per_kg, 2) THEN '✅ PASS' ELSE '❌ FAIL' END AS result
FROM sale WHERE sale_id = @sale_id;
```

**Expected**: `total_amount` should be `6100.00` (200.00 × 30.50), NOT 9999.99

---

### 3. Test `trg_farmcrop_status_harvested` (BEFORE UPDATE)

```sql
USE smartfarming;

-- Find a farm_crop that hasn't been harvested
SELECT farm_crop_id, status, yield_kg, harvest_date 
FROM farm_crop 
WHERE (yield_kg IS NULL OR yield_kg = 0) AND status != 'Harvested'
LIMIT 1;

-- Set yield_kg (trigger should change status to 'Harvested')
UPDATE farm_crop 
SET yield_kg = 1500.00, status = 'Growing'  -- Try to keep status as 'Growing'
WHERE farm_crop_id = 2;  -- Use the ID from above query

-- Check result
SELECT farm_crop_id, status, yield_kg, harvest_date,
       CASE 
           WHEN status = 'Harvested' AND harvest_date IS NOT NULL THEN '✅ PASS'
           WHEN status = 'Harvested' THEN '⚠️ PARTIAL'
           ELSE '❌ FAIL'
       END AS result
FROM farm_crop WHERE farm_crop_id = 2;
```

**Expected**: 
- `status` should be `'Harvested'` (not 'Growing')
- `harvest_date` should be set to today's date

---

## Verify Triggers Exist

```sql
USE smartfarming;
SHOW TRIGGERS;
```

You should see:
- `trg_sale_total_amount_bi`
- `trg_sale_total_amount_bu`
- `trg_farmcrop_status_harvested`

---

## Cleanup Test Data (Optional)

```sql
USE smartfarming;
DELETE FROM sale WHERE notes = 'Trigger Test';
```






