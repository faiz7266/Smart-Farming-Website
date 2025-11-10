import pool from "../config/database.js";

export const getSales = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM v_sales_detailed");
  res.json(rows);
};

export const getSalesByFarmerDate = async (req, res) => {
  const { farmer_id, start_date, end_date } = req.query;
  
  if (!farmer_id || !start_date || !end_date) {
    return res.status(400).json({ 
      message: "farmer_id, start_date, and end_date are required" 
    });
  }

  try {
    const [rows] = await pool.query(
      "CALL sp_sales_by_farmer_date(?, ?, ?)",
      [farmer_id, start_date, end_date]
    );
    res.json(rows[0] || []);
  } catch (error) {
    console.error("Error fetching sales by farmer date:", error);
    res.status(500).json({ message: "Failed to fetch sales" });
  }
};

export const addSale = async (req, res) => {
  const { farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, notes } = req.body;
  
  // Note: total_amount is set to 0, but trigger trg_sale_total_amount_bi will automatically calculate it
  await pool.query(
    `INSERT INTO sale (farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, total_amount, notes)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    [farm_crop_id, farmer_id, buyer_id, qty_kg, price_per_kg, sale_date, notes]
  );
  res.json({ message: "Sale recorded successfully" });
};
    