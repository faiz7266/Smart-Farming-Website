-- =============================================================
-- TEST SCRIPTS FOR TRIGGERS
-- Smart Farming Database - Trigger Testing
-- =============================================================

USE smartfarming;

-- =============================================================
-- 1️⃣ TEST: trg_sale_total_amount_bi (BEFORE INSERT)
-- =============================================================
-- This trigger automatically calculates total_amount when inserting a new sale
-- Formula: total_amount = qty_kg * price_per_kg (rounded to 2 decimals)

SELECT '=== Testing trg_sale_total_amount_bi (BEFORE INSERT) ===' AS test_name;

-- Show current sales before test
SELECT 'Current sales before test:' AS info;
SELECT sale_id, farm_crop_id, qty_kg, price_per_kg, total_amount, sale_date 
FROM sale 
ORDER BY sale_id DESC 
LIMIT 3;

-- Test INSERT: Insert a sale with total_amount = 0 (trigger will calculate it)
SELECT 'Inserting new sale with total_amount = 0...' AS info;
INSERT INTO sale (farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, total_amount, notes)
VALUES (1, 1, 1, 100.50, 25.75, '2025-12-01', 0, 'Test sale - trigger should calculate total_amount');

-- Check if trigger calculated total_amount correctly
-- Expected: total_amount = 100.50 * 25.75 = 2587.875 ≈ 2587.88
SELECT 'After INSERT - checking if trigger calculated total_amount:' AS info;
SELECT 
    sale_id,
    qty_kg,
    price_per_kg,
    total_amount AS calculated_by_trigger,
    ROUND(qty_kg * price_per_kg, 2) AS expected_value,
    CASE 
        WHEN total_amount = ROUND(qty_kg * price_per_kg, 2) THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS test_result
FROM sale 
WHERE notes = 'Test sale - trigger should calculate total_amount'
ORDER BY sale_id DESC 
LIMIT 1;

-- =============================================================
-- 2️⃣ TEST: trg_sale_total_amount_bu (BEFORE UPDATE)
-- =============================================================
-- This trigger automatically recalculates total_amount when updating a sale
-- Formula: total_amount = qty_kg * price_per_kg (rounded to 2 decimals)

SELECT '=== Testing trg_sale_total_amount_bu (BEFORE UPDATE) ===' AS test_name;

-- Get the last sale ID for testing
SET @test_sale_id = (SELECT MAX(sale_id) FROM sale WHERE notes = 'Test sale - trigger should calculate total_amount');

-- Show current values before update
SELECT 'Current values before UPDATE:' AS info;
SELECT sale_id, qty_kg, price_per_kg, total_amount 
FROM sale 
WHERE sale_id = @test_sale_id;

-- Test UPDATE: Update qty_kg and price_per_kg (trigger should recalculate total_amount)
SELECT 'Updating qty_kg and price_per_kg...' AS info;
UPDATE sale 
SET qty_kg = 200.00, price_per_kg = 30.50, total_amount = 9999.99  -- Setting wrong total_amount
WHERE sale_id = @test_sale_id;

-- Check if trigger recalculated total_amount correctly
-- Expected: total_amount = 200.00 * 30.50 = 6100.00
SELECT 'After UPDATE - checking if trigger recalculated total_amount:' AS info;
SELECT 
    sale_id,
    qty_kg,
    price_per_kg,
    total_amount AS calculated_by_trigger,
    ROUND(qty_kg * price_per_kg, 2) AS expected_value,
    CASE 
        WHEN total_amount = ROUND(qty_kg * price_per_kg, 2) THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS test_result
FROM sale 
WHERE sale_id = @test_sale_id;

-- =============================================================
-- 3️⃣ TEST: trg_farmcrop_status_harvested (BEFORE UPDATE)
-- =============================================================
-- This trigger automatically sets status to 'Harvested' and harvest_date when yield_kg is set
-- Conditions:
--   - yield_kg IS NOT NULL AND (old yield_kg was NULL or 0)
--   - status is not already 'Harvested'

SELECT '=== Testing trg_farmcrop_status_harvested (BEFORE UPDATE) ===' AS test_name;

-- Show current farm_crop records
SELECT 'Current farm_crop records:' AS info;
SELECT farm_crop_id, farm_id, crop_id, status, yield_kg, harvest_date 
FROM farm_crop 
ORDER BY farm_crop_id 
LIMIT 5;

-- Find a farm_crop that is NOT harvested yet (for testing)
SET @test_farm_crop_id = (
    SELECT farm_crop_id 
    FROM farm_crop 
    WHERE (yield_kg IS NULL OR yield_kg = 0) 
      AND status != 'Harvested'
    LIMIT 1
);

-- If no suitable record, create one for testing
IF @test_farm_crop_id IS NULL THEN
    INSERT INTO farm_crop (farm_id, crop_id, sow_date, area_acres, status)
    VALUES (1, 1, '2025-12-01', 1.0, 'Growing');
    SET @test_farm_crop_id = LAST_INSERT_ID();
    SELECT CONCAT('Created test farm_crop with ID: ', @test_farm_crop_id) AS info;
END IF;

-- Show values before update
SELECT 'Values before UPDATE (setting yield_kg):' AS info;
SELECT farm_crop_id, status, yield_kg, harvest_date 
FROM farm_crop 
WHERE farm_crop_id = @test_farm_crop_id;

-- Test UPDATE: Set yield_kg (trigger should set status to 'Harvested' and harvest_date)
SELECT 'Setting yield_kg = 1500.00 (trigger should update status and harvest_date)...' AS info;
UPDATE farm_crop 
SET yield_kg = 1500.00, status = 'Growing'  -- Try to keep status as 'Growing'
WHERE farm_crop_id = @test_farm_crop_id;

-- Check if trigger updated status and harvest_date
SELECT 'After UPDATE - checking if trigger updated status and harvest_date:' AS info;
SELECT 
    farm_crop_id,
    status AS current_status,
    yield_kg,
    harvest_date,
    CASE 
        WHEN status = 'Harvested' AND harvest_date IS NOT NULL THEN '✅ PASS'
        WHEN status = 'Harvested' THEN '⚠️ PARTIAL (status updated but harvest_date is NULL)'
        ELSE '❌ FAIL (status not updated)'
    END AS test_result
FROM farm_crop 
WHERE farm_crop_id = @test_farm_crop_id;

-- Test UPDATE: Try to set yield_kg again (should NOT trigger, as yield_kg was already set)
SELECT 'Testing: Setting yield_kg again (should NOT trigger)...' AS info;
UPDATE farm_crop 
SET yield_kg = 2000.00, status = 'Growing'  -- Try to change status back
WHERE farm_crop_id = @test_farm_crop_id;

-- Check that status remains 'Harvested' (trigger should not fire again)
SELECT 'After second UPDATE - status should remain Harvested:' AS info;
SELECT 
    farm_crop_id,
    status,
    yield_kg,
    CASE 
        WHEN status = 'Harvested' THEN '✅ PASS (status correctly maintained)'
        ELSE '❌ FAIL (status changed incorrectly)'
    END AS test_result
FROM farm_crop 
WHERE farm_crop_id = @test_farm_crop_id;

-- =============================================================
-- CLEANUP: Remove test data (optional)
-- =============================================================
-- Uncomment the following lines to clean up test data:

-- DELETE FROM sale WHERE notes = 'Test sale - trigger should calculate total_amount';
-- DELETE FROM farm_crop WHERE farm_crop_id = @test_farm_crop_id AND sow_date = '2025-12-01';

SELECT '=== Trigger Testing Complete ===' AS final_message;






