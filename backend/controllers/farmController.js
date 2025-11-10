import pool from "../config/database.js";

export const getFarms = async (req, res) => {
  const [rows] = await pool.query(`
    SELECT f.*, fr.full_name AS farmer_name 
    FROM farm f JOIN farmer fr ON f.farmer_id = fr.farmer_id`);
  res.json(rows);
};

export const getCropsPerFarm = async (req, res) => {
  // Using the view v_crops_per_farm
  const [rows] = await pool.query("SELECT * FROM v_crops_per_farm");
  res.json(rows);
};

export const addFarm = async (req, res) => {
  const { farmer_id, location, size_acres, soil_type } = req.body;
  await pool.query(
    `INSERT INTO farm (farmer_id, location, size_acres, soil_type)
     VALUES (?, ?, ?, ?)`,
    [farmer_id, location, size_acres, soil_type]
  );
  res.json({ message: "Farm added successfully" });
};
