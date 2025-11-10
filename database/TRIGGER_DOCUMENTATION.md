# Trigger Documentation - Smart Farming Database

## Overview
This document explains the three triggers in the Smart Farming database and how to test them.

---

## 1️⃣ `trg_sale_total_amount_bi` (BEFORE INSERT)

### Purpose
Automatically calculates the `total_amount` field when inserting a new sale record.

### What It Does
- **Trigger Event**: BEFORE INSERT on `sale` table
- **Action**: Calculates `total_amount = ROUND(qty_kg * price_per_kg, 2)`
- **Why**: Ensures `total_amount` is always accurate, even if the application passes 0 or incorrect values

### Formula
```sql
total_amount = ROUND(qty_kg * price_per_kg, 2)
```

### Example
```sql
-- Insert with total_amount = 0 (trigger will calculate it)
INSERT INTO sale (farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, total_amount, notes)
VALUES (1, 1, 1, 100.50, 25.75, '2025-12-01', 0, 'Test sale');

-- Result: total_amount will be automatically set to 2587.88 (100.50 * 25.75)
```

### How to Test
```sql
-- 1. Insert a sale with total_amount = 0
INSERT INTO sale (farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, total_amount, notes)
VALUES (1, 1, 1, 100.50, 25.75, '2025-12-01', 0, 'Test');

-- 2. Check if total_amount was calculated
SELECT sale_id, qty_kg, price_per_kg, total_amount,
       ROUND(qty_kg * price_per_kg, 2) AS expected
FROM sale WHERE notes = 'Test';
-- total_amount should equal expected value
```

---

## 2️⃣ `trg_sale_total_amount_bu` (BEFORE UPDATE)

### Purpose
Automatically recalculates the `total_amount` field when updating a sale record.

### What It Does
- **Trigger Event**: BEFORE UPDATE on `sale` table
- **Action**: Recalculates `total_amount = ROUND(qty_kg * price_per_kg, 2)` whenever `qty_kg` or `price_per_kg` changes
- **Why**: Ensures `total_amount` stays synchronized with quantity and price changes

### Formula
```sql
total_amount = ROUND(qty_kg * price_per_kg, 2)
```

### Example
```sql
-- Update qty_kg and price_per_kg
UPDATE sale 
SET qty_kg = 200.00, price_per_kg = 30.50, total_amount = 9999.99  -- Wrong value
WHERE sale_id = 1;

-- Result: total_amount will be automatically recalculated to 6100.00 (200.00 * 30.50)
-- Even though we tried to set it to 9999.99, the trigger overrides it
```

### How to Test
```sql
-- 1. Get a sale record
SELECT sale_id, qty_kg, price_per_kg, total_amount FROM sale LIMIT 1;

-- 2. Update with wrong total_amount
UPDATE sale 
SET qty_kg = 200.00, price_per_kg = 30.50, total_amount = 9999.99
WHERE sale_id = 1;

-- 3. Check if total_amount was recalculated
SELECT sale_id, qty_kg, price_per_kg, total_amount,
       ROUND(qty_kg * price_per_kg, 2) AS expected
FROM sale WHERE sale_id = 1;
-- total_amount should equal expected value (6100.00), not 9999.99
```

---

## 3️⃣ `trg_farmcrop_status_harvested` (BEFORE UPDATE)

### Purpose
Automatically sets the status to 'Harvested' and harvest_date when a yield is recorded for the first time.

### What It Does
- **Trigger Event**: BEFORE UPDATE on `farm_crop` table
- **Conditions**:
  1. `yield_kg` IS NOT NULL
  2. Previous `yield_kg` was NULL or 0
  3. Current status is NOT already 'Harvested'
- **Action**: 
  - Sets `status = 'Harvested'`
  - Sets `harvest_date = CURRENT_DATE()` if it's NULL

### Why
- Ensures data consistency: once a yield is recorded, the crop is marked as harvested
- Automatically timestamps the harvest date

### Example
```sql
-- Update with yield_kg for the first time
UPDATE farm_crop 
SET yield_kg = 1500.00, status = 'Growing'  -- Try to keep status as 'Growing'
WHERE farm_crop_id = 1;

-- Result: 
--   status will be automatically changed to 'Harvested'
--   harvest_date will be set to CURRENT_DATE() if it was NULL
```

### How to Test
```sql
-- 1. Find a farm_crop that hasn't been harvested
SELECT farm_crop_id, status, yield_kg, harvest_date 
FROM farm_crop 
WHERE (yield_kg IS NULL OR yield_kg = 0) AND status != 'Harvested'
LIMIT 1;

-- 2. Update with yield_kg
UPDATE farm_crop 
SET yield_kg = 1500.00, status = 'Growing'  -- Try to keep status
WHERE farm_crop_id = 1;

-- 3. Check if status and harvest_date were updated
SELECT farm_crop_id, status, yield_kg, harvest_date
FROM farm_crop 
WHERE farm_crop_id = 1;
-- status should be 'Harvested'
-- harvest_date should be set to today's date
```

### Important Notes
- The trigger only fires when `yield_kg` changes from NULL/0 to a non-zero value
- If `yield_kg` is already set, updating it again will NOT trigger the status change
- If status is already 'Harvested', the trigger won't change it

---

## Running the Test Script

### Option 1: Using MySQL Command Line
```bash
mysql -u your_username -p smartfarming < database/test_triggers.sql
```

### Option 2: Using MySQL Workbench
1. Open `test_triggers.sql`
2. Execute the entire script
3. Review the results

### Option 3: Using Node.js (if you have a test script)
```javascript
const mysql = require('mysql2');
const fs = require('fs');
const sql = fs.readFileSync('database/test_triggers.sql', 'utf8');

// Execute the test script
```

---

## Expected Test Results

### Test 1: `trg_sale_total_amount_bi`
- ✅ **PASS**: `total_amount` is automatically calculated on INSERT
- Example: Insert with `qty_kg=100.50, price_per_kg=25.75` → `total_amount=2587.88`

### Test 2: `trg_sale_total_amount_bu`
- ✅ **PASS**: `total_amount` is automatically recalculated on UPDATE
- Example: Update to `qty_kg=200.00, price_per_kg=30.50` → `total_amount=6100.00`

### Test 3: `trg_farmcrop_status_harvested`
- ✅ **PASS**: Status changes to 'Harvested' and `harvest_date` is set when `yield_kg` is first set
- Example: Set `yield_kg=1500.00` → `status='Harvested'`, `harvest_date=CURRENT_DATE()`

---

## Troubleshooting

### Trigger Not Firing?
1. Check if triggers exist:
   ```sql
   SHOW TRIGGERS FROM smartfarming;
   ```

2. Check trigger definition:
   ```sql
   SHOW CREATE TRIGGER trg_sale_total_amount_bi;
   ```

3. Verify table structure:
   ```sql
   DESCRIBE sale;
   DESCRIBE farm_crop;
   ```

### Common Issues
- **Trigger not created**: Run the full `smartfarming.sql` script
- **Wrong database**: Make sure you're using `USE smartfarming;`
- **Permissions**: Ensure your MySQL user has TRIGGER privileges

---

## Summary

| Trigger | Table | Event | Purpose |
|---------|-------|-------|---------|
| `trg_sale_total_amount_bi` | `sale` | BEFORE INSERT | Calculate total_amount on insert |
| `trg_sale_total_amount_bu` | `sale` | BEFORE UPDATE | Recalculate total_amount on update |
| `trg_farmcrop_status_harvested` | `farm_crop` | BEFORE UPDATE | Auto-set status to 'Harvested' when yield is recorded |

All triggers ensure data integrity and consistency automatically, reducing the need for application-level calculations.






