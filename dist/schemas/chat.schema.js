"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationSchema = exports.sendMessageSchema = void 0;
const zod_1 = require("zod");
exports.sendMessageSchema = zod_1.z.object({
    receiverId: zod_1.z.number().int().positive("ID do destinatário deve ser um número positivo"),
    content: zod_1.z.string().min(1, "Conteúdo da mensagem é obrigatório").max(1000, "Mensagem muito longa"),
});
exports.conversationSchema = zod_1.z.object({
    userId1: zod_1.z.string().regex(/^\d+$/, "ID do usuário 1 deve ser um número"),
    userId2: zod_1.z.string().regex(/^\d+$/, "ID do usuário 2 deve ser um número"),
});
