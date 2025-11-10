import express from "express";
import { getFarmers, addFarmer } from "../controllers/farmerController.js";

const router = express.Router();

router.get("/", getFarmers);
router.post("/", addFarmer);

export default router;   // ✅ VERY IMPORTANT
