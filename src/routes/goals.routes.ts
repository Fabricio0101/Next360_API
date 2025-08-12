import { Router } from "express";
import {
	createGoals,
	deleteGoal,
	getGoals,
	updateMeanGoal,
} from "../controllers/goals.controller";
import { authenticateToken } from "../middleware/authMiddleware";

const goalsRouter = Router();

goalsRouter.post("/create-goals", authenticateToken, createGoals);
goalsRouter.get("/goals/:userId", authenticateToken, getGoals);
goalsRouter.put("/update-goals/:goalId", authenticateToken, updateMeanGoal);
goalsRouter.delete("/delete-goals/:goalId", authenticateToken, deleteGoal);

export default goalsRouter;
