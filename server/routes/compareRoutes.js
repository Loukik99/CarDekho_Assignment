import express from "express";
import { postCompare } from "../controllers/compareController.js";

const router = express.Router();

router.post("/", postCompare);

export default router;
