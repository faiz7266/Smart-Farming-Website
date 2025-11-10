import pool from "../config/database.js";

export const getFarmers = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM farmer");
  res.json(rows);
};

export const addFarmer = async (req, res) => {
  const { full_name, village, contact_phone, contact_email } = req.body;
  const sql = `INSERT INTO farmer (full_name, village, contact_phone, contact_email)
               VALUES (?, ?, ?, ?)`;
  await pool.query(sql, [full_name, village, contact_phone, contact_email]);
  res.json({ message: "Farmer added successfully" });
};
