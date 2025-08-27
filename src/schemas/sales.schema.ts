import { z } from "zod";

export const createSaleSchema = z.object({
	coupleName: z.string().min(1, "Nome do casal é obrigatório").max(255, "Nome muito longo"),
	value: z.number().positive("Valor deve ser positivo"),
	qualification: z.string().min(1, "Qualificação é obrigatória").max(255, "Qualificação muito longa"),
	clientId: z.number().int().positive("ID do cliente deve ser um número positivo"),
});

export const updateSaleSchema = z.object({
	coupleName: z.string().min(1, "Nome do casal é obrigatório").max(255, "Nome muito longo").optional(),
	value: z.number().positive("Valor deve ser positivo").optional(),
	qualification: z.string().min(1, "Qualificação é obrigatória").max(255, "Qualificação muito longa").optional(),
	clientId: z.number().int().positive("ID do cliente deve ser um número positivo").optional(),
});

export const saleIdSchema = z.object({
	id: z.string().regex(/^\d+$/, "ID da venda deve ser um número"),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
export type SaleIdInput = z.infer<typeof saleIdSchema>;
