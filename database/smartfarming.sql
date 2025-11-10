-- =============================================================
-- UE23CS351A Mini Project - Smart Farming Database (Fixed Version)
-- Fully working MySQL 8.0 schema with seed data and triggers
-- =============================================================

-- 0️⃣ Drop & create database
DROP DATABASE IF EXISTS smartfarming;
CREATE DATABASE smartfarming CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE smartfarming;

-- =============================================================
-- 1️⃣ Core tables
-- =============================================================

CREATE TABLE farmer (
  farmer_id      BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  full_name      VARCHAR(120) NOT NULL,
  village        VARCHAR(120),
  contact_phone  VARCHAR(20),
  contact_email  VARCHAR(120),
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_farmer_phone (contact_phone),
  UNIQUE KEY uq_farmer_email (contact_email)
) ENGINE=InnoDB;

CREATE TABLE farm (
  farm_id     BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  farmer_id   BIGINT UNSIGNED NOT NULL,
  location    VARCHAR(200) NOT NULL,
  size_acres  DECIMAL(7,2) NOT NULL CHECK (size_acres > 0),
  soil_type   ENUM('Sandy','Loamy','Clay','Silty','Peaty','Chalky','Other') DEFAULT 'Other',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_farm_farmer FOREIGN KEY (farmer_id) REFERENCES farmer(farmer_id) ON DELETE CASCADE,
  INDEX ix_farm_farmer (farmer_id)
) ENGINE=InnoDB;

CREATE TABLE crop (
  crop_id       BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  crop_name     VARCHAR(100) NOT NULL,
  season        ENUM('Kharif','Rabi','Zaid','All') NOT NULL DEFAULT 'All',
  growth_days   INT NOT NULL CHECK (growth_days BETWEEN 1 AND 540),
  UNIQUE KEY uq_crop_name_season (crop_name, season)
) ENGINE=InnoDB;

-- Junction table (Farm ↔ Crop)
CREATE TABLE farm_crop (
  farm_crop_id     BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  farm_id          BIGINT UNSIGNED NOT NULL,
  crop_id          BIGINT UNSIGNED NOT NULL,
  sow_date         DATE NOT NULL,
  expected_harvest DATE NULL,
  harvest_date     DATE NULL,
  area_acres       DECIMAL(7,2) NOT NULL CHECK (area_acres > 0),
  status           ENUM('Sown','Growing','Harvested','Cancelled') NOT NULL DEFAULT 'Sown',
  yield_kg         DECIMAL(12,2) NULL CHECK (yield_kg IS NULL OR yield_kg >= 0),
  CONSTRAINT fk_farmcrop_farm FOREIGN KEY (farm_id) REFERENCES farm(farm_id) ON DELETE CASCADE,
  CONSTRAINT fk_farmcrop_crop FOREIGN KEY (crop_id) REFERENCES crop(crop_id) ON DELETE RESTRICT,
  INDEX ix_farmcrop_farm (farm_id),
  INDEX ix_farmcrop_crop (crop_id),
  CONSTRAINT uq_farm_crop_window UNIQUE (farm_id, crop_id, sow_date)
) ENGINE=InnoDB;

CREATE TABLE fertilizer (
  fert_id      BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  fert_name    VARCHAR(120) NOT NULL,
  fert_type    ENUM('N','P','K','NPK','Organic','Micronutrient','Other') DEFAULT 'Other',
  notes        VARCHAR(255),
  UNIQUE KEY uq_fert_name (fert_name)
) ENGINE=InnoDB;

CREATE TABLE fert_application (
  fert_app_id    BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  farm_crop_id   BIGINT UNSIGNED NOT NULL,
  fert_id        BIGINT UNSIGNED NOT NULL,
  applied_on     DATE NOT NULL,
  quantity_kg    DECIMAL(10,2) NOT NULL CHECK (quantity_kg > 0),
  remarks        VARCHAR(255),
  CONSTRAINT fk_fapp_farmcrop FOREIGN KEY (farm_crop_id) REFERENCES farm_crop(farm_crop_id) ON DELETE CASCADE,
  CONSTRAINT fk_fapp_fert FOREIGN KEY (fert_id) REFERENCES fertilizer(fert_id) ON DELETE RESTRICT,
  INDEX ix_fapp_farmcrop (farm_crop_id),
  INDEX ix_fapp_fert (fert_id)
) ENGINE=InnoDB;

CREATE TABLE buyer (
  buyer_id     BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  buyer_name   VARCHAR(150) NOT NULL,
  contact      VARCHAR(120),
  UNIQUE KEY uq_buyer_name (buyer_name)
) ENGINE=InnoDB;

CREATE TABLE sale (
  sale_id        BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  farm_crop_id   BIGINT UNSIGNED NOT NULL,
  farmer_id      BIGINT UNSIGNED NOT NULL,
  buyer_id       BIGINT UNSIGNED NULL,
  qty_kg         DECIMAL(12,2) NOT NULL CHECK (qty_kg > 0),
  price_per_kg   DECIMAL(10,2) NOT NULL CHECK (price_per_kg >= 0),
  sale_date      DATE NOT NULL,
  total_amount   DECIMAL(14,2) NOT NULL,
  notes          VARCHAR(255),
  CONSTRAINT fk_sale_farmcrop FOREIGN KEY (farm_crop_id) REFERENCES farm_crop(farm_crop_id) ON DELETE RESTRICT,
  CONSTRAINT fk_sale_farmer FOREIGN KEY (farmer_id) REFERENCES farmer(farmer_id) ON DELETE CASCADE,
  CONSTRAINT fk_sale_buyer FOREIGN KEY (buyer_id) REFERENCES buyer(buyer_id) ON DELETE SET NULL,
  INDEX ix_sale_farmer_date (farmer_id, sale_date),
  INDEX ix_sale_farmcrop (farm_crop_id)
) ENGINE=InnoDB;

-- =============================================================
-- 2️⃣ Triggers
-- =============================================================
DELIMITER $$

CREATE TRIGGER trg_sale_total_amount_bi
BEFORE INSERT ON sale
FOR EACH ROW
BEGIN
  SET NEW.total_amount = ROUND(NEW.qty_kg * NEW.price_per_kg, 2);
END$$

CREATE TRIGGER trg_sale_total_amount_bu
BEFORE UPDATE ON sale
FOR EACH ROW
BEGIN
  SET NEW.total_amount = ROUND(NEW.qty_kg * NEW.price_per_kg, 2);
END$$

CREATE TRIGGER trg_farmcrop_status_harvested
BEFORE UPDATE ON farm_crop
FOR EACH ROW
BEGIN
  IF NEW.yield_kg IS NOT NULL AND (OLD.yield_kg IS NULL OR OLD.yield_kg = 0)
     AND NEW.status <> 'Harvested' THEN
    SET NEW.status = 'Harvested';
    IF NEW.harvest_date IS NULL THEN
      SET NEW.harvest_date = CURRENT_DATE();
    END IF;
  END IF;
END$$

DELIMITER ;

-- =============================================================
-- 3️⃣ Stored Function and Procedures
-- =============================================================

DELIMITER $$

CREATE FUNCTION fn_total_sales_amount(f_in BIGINT)
RETURNS DECIMAL(18,2) DETERMINISTIC
BEGIN
  DECLARE total DECIMAL(18,2);
  SELECT IFNULL(SUM(total_amount),0) INTO total FROM sale WHERE farmer_id = f_in;
  RETURN total;
END$$

CREATE PROCEDURE sp_sales_by_farmer_date(
  IN p_farmer_id BIGINT,
  IN p_start DATE,
  IN p_end DATE
)
BEGIN
  SELECT * FROM v_sales_detailed
  WHERE farmer = (SELECT full_name FROM farmer WHERE farmer_id = p_farmer_id)
    AND sale_date BETWEEN p_start AND p_end
  ORDER BY sale_date;
END$$

CREATE PROCEDURE sp_apply_fertilizer(
  IN p_farm_crop_id BIGINT,
  IN p_fert_id BIGINT,
  IN p_date DATE,
  IN p_qty DECIMAL(10,2),
  IN p_remarks VARCHAR(255)
)
BEGIN
  INSERT INTO fert_application(farm_crop_id, fert_id, applied_on, quantity_kg, remarks)
  VALUES (p_farm_crop_id, p_fert_id, p_date, p_qty, p_remarks);
END$$

DELIMITER ;

-- =============================================================
-- 4️⃣ Sample Data
-- =============================================================

INSERT INTO farmer (full_name, village, contact_phone, contact_email)
VALUES ('Faiz Munshi','Bengaluru Rural','9999990001','faiz@example.com'),
       ('Aditya Sharma','Maddur','9999990002','aditya@example.com'),
       ('Ramesh katti','Chikkodi','9999990003','ramesh@example.com');

INSERT INTO farm (farmer_id, location, size_acres, soil_type)
VALUES (1,'Field-Alpha, Village A', 2.50, 'Loamy'),
       (1,'Field-Beta, Village A', 1.25, 'Sandy'),
       (2,'Plot-Gamma, Village B', 3.00, 'Clay');

INSERT INTO crop (crop_name, season, growth_days)
VALUES ('Paddy','Kharif',120),
       ('Wheat','Rabi',110),
       ('Tomato','All',90);

INSERT INTO fertilizer (fert_name, fert_type, notes)
VALUES ('Urea','N','46% Nitrogen'),
       ('DAP','P','18-46-0'),
       ('Compost','Organic','Farmyard manure'),
       
INSERT INTO buyer (buyer_name, contact)
VALUES ('GreenGrocer Pvt Ltd','080-123456'),
       ('City Agri Market','080-654321');

INSERT INTO farm_crop (farm_id, crop_id, sow_date, expected_harvest, area_acres, status)
VALUES (1,1,'2025-07-01','2025-10-29',2.0,'Sown'),
       (2,3,'2025-08-15','2025-11-13',1.0,'Growing'),
       (3,2,'2025-11-01','2026-02-19',2.5,'Sown');

CALL sp_apply_fertilizer(1,1,'2025-08-01',50.00,'Basal dose');
CALL sp_apply_fertilizer(1,2,'2025-08-20',30.00,'Top dressing');
CALL sp_apply_fertilizer(2,3,'2025-09-05',200.00,'Soil amendment');

UPDATE farm_crop SET yield_kg = 5200.00, harvest_date='2025-11-05' WHERE farm_crop_id = 1;

INSERT INTO sale (farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, total_amount, notes)
VALUES (1,1,1,2000.00,22.50,'2025-11-06',0,'First lot'),
       (1,1,2,1500.00,23.00,'2025-11-07',0,'Second lot');

-- =============================================================
-- 5️⃣ Views
-- =============================================================

CREATE OR REPLACE VIEW v_crops_per_farm AS
SELECT
  f.farm_id, f.location, f.size_acres, fr.full_name AS farmer,
  c.crop_name, c.season, fc.sow_date, fc.harvest_date, fc.status, fc.area_acres, fc.yield_kg
FROM farm f
JOIN farmer fr ON fr.farmer_id = f.farmer_id
JOIN farm_crop fc ON fc.farm_id = f.farm_id
JOIN crop c ON c.crop_id = fc.crop_id;

CREATE OR REPLACE VIEW v_sales_detailed AS
SELECT
  s.sale_id, s.sale_date, fr.full_name AS farmer, b.buyer_name,
  c.crop_name, s.qty_kg, s.price_per_kg, s.total_amount,
  f.location, fc.farm_crop_id
FROM sale s
JOIN farm_crop fc ON fc.farm_crop_id = s.farm_crop_id
JOIN farm f ON f.farm_id = fc.farm_id
JOIN farmer fr ON fr.farmer_id = s.farmer_id
JOIN crop c ON c.crop_id = fc.crop_id
LEFT JOIN buyer b ON b.buyer_id = s.buyer_id;

-- =============================================================
-- 6️⃣ Test Queries
-- =============================================================

SELECT * FROM v_crops_per_farm;
SELECT * FROM v_sales_detailed;
CALL sp_sales_by_farmer_date(1,'2025-11-01','2025-11-30');
SELECT fr.full_name, SUM(s.total_amount) AS total_revenue
FROM sale s JOIN farmer fr ON fr.farmer_id = s.farmer_id
GROUP BY fr.full_name;
