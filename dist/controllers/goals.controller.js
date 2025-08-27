"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGoalById = exports.getGoals = exports.deleteGoal = exports.updateMeanGoal = exports.createGoal = void 0;
const goals_service_1 = require("../services/goals.service");
const errorHandler_1 = require("../utils/errorHandler");
const createGoal = async (req, res) => {
    try {
        const userId = req.user.id;
        const goalData = {
            ...req.body,
            creationData: new Date(req.body.creationData),
        };
        const newGoal = await goals_service_1.GoalsService.createGoal(userId, goalData);
        res.status(201).json(newGoal);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.createGoal = createGoal;
const updateMeanGoal = async (req, res) => {
    try {
        const userId = req.user.id;
        const goalId = Number(req.params.goalId);
        const { meanGoal } = req.body;
        const updatedGoal = await goals_service_1.GoalsService.updateMeanGoal(userId, goalId, meanGoal);
        res.status(200).json(updatedGoal);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.updateMeanGoal = updateMeanGoal;
const deleteGoal = async (req, res) => {
    try {
        const userId = req.user.id;
        const goalId = Number(req.params.goalId);
        await goals_service_1.GoalsService.deleteGoal(userId, goalId);
        res.status(200).json({ message: "Meta deletada com sucesso" });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.deleteGoal = deleteGoal;
const getGoals = async (req, res) => {
    try {
        const userId = req.user.id;
        const userGoals = await goals_service_1.GoalsService.getUserGoals(userId);
        res.status(200).json(userGoals);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getGoals = getGoals;
const getGoalById = async (req, res) => {
    try {
        const userId = req.user.id;
        const goalId = Number(req.params.goalId);
        const goal = await goals_service_1.GoalsService.getGoalById(userId, goalId);
        res.status(200).json(goal);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getGoalById = getGoalById;
