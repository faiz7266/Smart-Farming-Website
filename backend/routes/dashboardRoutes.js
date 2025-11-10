import express from "express";
import { getDashboardStats, getFarmerRevenue } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/", getDashboardStats);
router.get("/farmer/:farmer_id/revenue", getFarmerRevenue); // Uses fn_total_sales_amount

export default router;
