import { z } from "zod";

export const createUserSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
	email: z.string().email("Email deve ser válido"),
	password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
	phone: z.string().optional(),
	address: z.string().optional(),
	imagemPerfil: z.string().optional(),
	imagemCapa: z.string().optional(),
});

export const updateUserSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo").optional(),
	email: z.string().email("Email deve ser válido").optional(),
	phone: z.string().optional(),
	address: z.string().optional(),
	imagemPerfil: z.string().optional(),
	imagemCapa: z.string().optional(),
});

export const userIdSchema = z.object({
	userId: z.string().regex(/^\d+$/, "ID do usuário deve ser um número"),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserIdInput = z.infer<typeof userIdSchema>;

export default createUserSchema;
