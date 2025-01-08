import cors from "cors";
import express from "express";
import {
	createGoals,
	deleteGoal,
	getGoals,
	login,
	register,
} from "../controllers/authController";

import { authenticateToken } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/goals", cors(), createGoals);
router.get("/goals/:userId", authenticateToken, getGoals);
router.delete("/goals/:goalId", deleteGoal);

export default router;
