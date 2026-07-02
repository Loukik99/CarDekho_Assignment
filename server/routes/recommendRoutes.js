import express from "express";
import { postRecommend } from "../controllers/recommendController.js";

const router = express.Router();

router.post("/", postRecommend);

export default router;
