import { Router } from "express";
import { authenticateToken } from "src/middleware/authMiddleware";
import {
	createGoals,
	deleteGoal,
	getGoals,
	updateMeanGoal,
} from "../controllers/goals.controller";

const goalsRouter = Router();

goalsRouter.post("/goals", authenticateToken, createGoals);
goalsRouter.patch("/goals/:goalId", authenticateToken, updateMeanGoal);
goalsRouter.get("/goals", authenticateToken, getGoals);
goalsRouter.delete("/goals/:goalId", authenticateToken, deleteGoal);

export default goalsRouter;
