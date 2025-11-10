import pool from "../config/database.js";

export const getFertilizers = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM fertilizer");
  res.json(rows);
};

export const applyFertilizer = async (req, res) => {
  const { farm_crop_id, fert_id, date, qty, remarks } = req.body;
  await pool.query("CALL sp_apply_fertilizer(?, ?, ?, ?, ?)", [
    farm_crop_id,
    fert_id,
    date,
    qty,
    remarks,
  ]);
  res.json({ message: "Fertilizer applied successfully" });
};
