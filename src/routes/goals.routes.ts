import { Router } from "express";
import {
	createGoals,
	deleteGoal,
	getGoals,
	updateMeanGoal,
} from "../controllers/goals.controller";
// import { authenticateToken } from "../middleware/authMiddleware";

const goalsRouter = Router();

goalsRouter.post("/create-goals", createGoals);
goalsRouter.get("/goals/:userId", getGoals);
goalsRouter.put("/update-goals/:goalId", updateMeanGoal);
goalsRouter.delete("/delete-goals/:goalId", deleteGoal);

export default goalsRouter;
