import express from "express";
import { getCrops, addCrop } from "../controllers/cropController.js";

const router = express.Router();

router.get("/", getCrops);
router.post("/", addCrop);

export default router;
