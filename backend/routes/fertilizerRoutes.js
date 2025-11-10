import express from "express";
import { getFertilizers, applyFertilizer } from "../controllers/fertilizerController.js";

const router = express.Router();

router.get("/", getFertilizers);
router.post("/apply", applyFertilizer);

export default router;
