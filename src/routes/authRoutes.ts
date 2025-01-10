import express from "express";
import {
	createGoals,
	deleteGoal,
	getGoals,
	login,
	logout,
	register,
} from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/goals", authenticateToken, createGoals);
router.get("/goals/:userId", authenticateToken, getGoals);
router.delete("/goals/:goalId", authenticateToken, deleteGoal);

export default router;
