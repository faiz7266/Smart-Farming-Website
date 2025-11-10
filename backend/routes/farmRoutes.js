import express from "express";
import { getFarms, addFarm, getCropsPerFarm } from "../controllers/farmController.js";

const router = express.Router();

router.get("/", getFarms);
router.get("/crops", getCropsPerFarm); // Uses v_crops_per_farm view
router.post("/", addFarm);

export default router;
