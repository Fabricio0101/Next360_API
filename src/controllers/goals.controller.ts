import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import { GoalsService } from "../services/goals.service";
import { handleError } from "../utils/errorHandler";

export const createGoal = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const userId = req.user!.id;
		const goalData = {
			...req.body,
			creationData: new Date(req.body.creationData),
		};

		const newGoal = await GoalsService.createGoal(userId, goalData);
		res.status(201).json(newGoal);
	} catch (error) {
		handleError(error, res);
	}
};

export const updateMeanGoal = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const userId = req.user!.id;
		const goalId = Number(req.params.goalId);
		const { meanGoal } = req.body;

		const updatedGoal = await GoalsService.updateMeanGoal(userId, goalId, meanGoal);
		res.status(200).json(updatedGoal);
	} catch (error) {
		handleError(error, res);
	}
};

export const deleteGoal = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const userId = req.user!.id;
		const goalId = Number(req.params.goalId);

		await GoalsService.deleteGoal(userId, goalId);
		res.status(200).json({ message: "Meta deletada com sucesso" });
	} catch (error) {
		handleError(error, res);
	}
};

export const getGoals = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const userId = req.user!.id;
		const userGoals = await GoalsService.getUserGoals(userId);
		res.status(200).json(userGoals);
	} catch (error) {
		handleError(error, res);
	}
};

export const getGoalById = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const userId = req.user!.id;
		const goalId = Number(req.params.goalId);

		const goal = await GoalsService.getGoalById(userId, goalId);
		res.status(200).json(goal);
	} catch (error) {
		handleError(error, res);
	}
};
