"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.goalIdSchema = exports.updateMeanGoalSchema = exports.createGoalSchema = void 0;
const zod_1 = require("zod");
exports.createGoalSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
    creationData: zod_1.z.string().datetime("Data de criação deve ser uma data válida"),
    duration: zod_1.z.number().int().positive("Duração deve ser um número positivo"),
    meanGoal: zod_1.z.number().min(0, "Meta média deve ser maior ou igual a 0"),
    initialGoal: zod_1.z.number().positive("Meta inicial deve ser um número positivo"),
    dailyGoal: zod_1.z.number().positive("Meta diária deve ser um número positivo"),
    superGoal: zod_1.z.number().positive("Super meta deve ser um número positivo"),
    megaGoal: zod_1.z.number().positive("Mega meta deve ser um número positivo"),
    sparthaGoal: zod_1.z.number().positive("Meta Spartha deve ser um número positivo"),
    salesId: zod_1.z.number().int().positive("ID da venda deve ser um número positivo"),
});
exports.updateMeanGoalSchema = zod_1.z.object({
    meanGoal: zod_1.z.number().min(0, "Meta média deve ser maior ou igual a 0"),
});
exports.goalIdSchema = zod_1.z.object({
    goalId: zod_1.z.string().regex(/^\d+$/, "ID da meta deve ser um número"),
});
