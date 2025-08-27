import { z } from "zod";

export const createGoalSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
	creationData: z.string().datetime("Data de criação deve ser uma data válida"),
	duration: z.number().int().positive("Duração deve ser um número positivo"),
	meanGoal: z.number().min(0, "Meta média deve ser maior ou igual a 0"),
	initialGoal: z.number().positive("Meta inicial deve ser um número positivo"),
	dailyGoal: z.number().positive("Meta diária deve ser um número positivo"),
	superGoal: z.number().positive("Super meta deve ser um número positivo"),
	megaGoal: z.number().positive("Mega meta deve ser um número positivo"),
	sparthaGoal: z.number().positive("Meta Spartha deve ser um número positivo"),
	salesId: z.number().int().positive("ID da venda deve ser um número positivo"),
});

export const updateMeanGoalSchema = z.object({
	meanGoal: z.number().min(0, "Meta média deve ser maior ou igual a 0"),
});

export const goalIdSchema = z.object({
	goalId: z.string().regex(/^\d+$/, "ID da meta deve ser um número"),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateMeanGoalInput = z.infer<typeof updateMeanGoalSchema>;
export type GoalIdInput = z.infer<typeof goalIdSchema>;
