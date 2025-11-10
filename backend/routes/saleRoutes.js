import express from "express";
import { getSales, addSale, getSalesByFarmerDate } from "../controllers/saleController.js";

const router = express.Router();

router.get("/", getSales);
router.get("/by-farmer-date", getSalesByFarmerDate); // Uses sp_sales_by_farmer_date
router.post("/", addSale);

export default router;
