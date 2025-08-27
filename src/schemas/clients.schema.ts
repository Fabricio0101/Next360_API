import { z } from "zod";

export const createClientSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
	email: z.string().email("Email deve ser válido"),
	phone: z.string().optional(),
	address: z.string().optional(),
});

export const updateClientSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo").optional(),
	email: z.string().email("Email deve ser válido").optional(),
	phone: z.string().optional(),
	address: z.string().optional(),
});

export const clientIdSchema = z.object({
	id: z.string().regex(/^\d+$/, "ID do cliente deve ser um número"),
});

export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
export type ClientIdInput = z.infer<typeof clientIdSchema>;
