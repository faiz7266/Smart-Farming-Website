import pool from "../config/database.js";

export const getDashboardStats = async (req, res) => {
  const [[{ farmerCount }]] = await pool.query("SELECT COUNT(*) AS farmerCount FROM farmer");
  const [[{ farmCount }]] = await pool.query("SELECT COUNT(*) AS farmCount FROM farm");
  const [[{ totalRevenue }]] = await pool.query(
    "SELECT SUM(total_amount) AS totalRevenue FROM sale"
  );

  res.json({ farmerCount, farmCount, totalRevenue });
};

export const getFarmerRevenue = async (req, res) => {
  const { farmer_id } = req.params;
  
  if (!farmer_id) {
    return res.status(400).json({ message: "farmer_id is required" });
  }

  try {
    // Using the stored function fn_total_sales_amount
    const [[{ totalRevenue }]] = await pool.query(
      "SELECT fn_total_sales_amount(?) AS totalRevenue",
      [farmer_id]
    );
    res.json({ farmer_id: parseInt(farmer_id), totalRevenue: totalRevenue || 0 });
  } catch (error) {
    console.error("Error fetching farmer revenue:", error);
    res.status(500).json({ message: "Failed to fetch farmer revenue" });
  }
};
