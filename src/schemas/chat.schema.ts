import { z } from "zod";

export const sendMessageSchema = z.object({
	receiverId: z.number().int().positive("ID do destinatário deve ser um número positivo"),
	content: z.string().min(1, "Conteúdo da mensagem é obrigatório").max(1000, "Mensagem muito longa"),
});

export const conversationSchema = z.object({
	userId1: z.string().regex(/^\d+$/, "ID do usuário 1 deve ser um número"),
	userId2: z.string().regex(/^\d+$/, "ID do usuário 2 deve ser um número"),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type ConversationInput = z.infer<typeof conversationSchema>;
