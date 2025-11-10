import pool from "../config/database.js";

export const getCrops = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM crop");
  res.json(rows);
};

export const addCrop = async (req, res) => {
  const { crop_name, season, growth_days } = req.body;
  await pool.query(
    `INSERT INTO crop (crop_name, season, growth_days) VALUES (?, ?, ?)`,
    [crop_name, season, growth_days]
  );
  res.json({ message: "Crop added successfully" });
};
