import { Router } from "express";
import {
	createGoal,
	deleteGoal,
	getGoals,
	getGoalById,
	updateMeanGoal,
} from "../controllers/goals.controller";
import { authenticateToken } from "../middleware/authMiddleware";
import { validateRequest, validateParams } from "../middleware/validationMiddleware";
import {
	createGoalSchema,
	updateMeanGoalSchema,
	goalIdSchema,
} from "../schemas/goals.schema";

const goalsRouter = Router();

goalsRouter.use(authenticateToken);

goalsRouter.post(
	"/create-goals",
	validateRequest(createGoalSchema),
	createGoal,
);

goalsRouter.get("/goals", getGoals);

goalsRouter.get(
	"/goals/:goalId",
	validateParams(goalIdSchema),
	getGoalById,
);

goalsRouter.put(
	"/update-goals/:goalId",
	validateParams(goalIdSchema),
	validateRequest(updateMeanGoalSchema),
	updateMeanGoal,
);

goalsRouter.delete(
	"/delete-goals/:goalId",
	validateParams(goalIdSchema),
	deleteGoal,
);

export default goalsRouter;
