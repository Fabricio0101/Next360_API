import { z } from "zod";

export const createSystemSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
	slug: z.string().min(3, "Slug deve ter pelo menos 3 caracteres")
		.max(50, "Slug muito longo")
		.regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens"),
	description: z.string().optional(),
	adminName: z.string().min(1, "Nome do administrador é obrigatório").max(255, "Nome muito longo"),
	adminEmail: z.string().email("Email do administrador deve ser válido"),
	adminPassword: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export const updateSystemSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo").optional(),
	description: z.string().optional(),
	status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
});

export const systemIdSchema = z.object({
	systemId: z.string().regex(/^\d+$/, "ID do sistema deve ser um número"),
});

export const systemSlugSchema = z.object({
	slug: z.string().min(1, "Slug é obrigatório"),
});

export type CreateSystemInput = z.infer<typeof createSystemSchema>;
export type UpdateSystemInput = z.infer<typeof updateSystemSchema>;
export type SystemIdInput = z.infer<typeof systemIdSchema>;
export type SystemSlugInput = z.infer<typeof systemSlugSchema>;
