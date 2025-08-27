"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userIdSchema = exports.updateUserSchema = exports.createUserSchema = void 0;
const zod_1 = require("zod");
exports.createUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
    email: zod_1.z.string().email("Email deve ser válido"),
    password: zod_1.z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
    imagemPerfil: zod_1.z.string().optional(),
    imagemCapa: zod_1.z.string().optional(),
});
exports.updateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo").optional(),
    email: zod_1.z.string().email("Email deve ser válido").optional(),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
    imagemPerfil: zod_1.z.string().optional(),
    imagemCapa: zod_1.z.string().optional(),
});
exports.userIdSchema = zod_1.z.object({
    userId: zod_1.z.string().regex(/^\d+$/, "ID do usuário deve ser um número"),
});
exports.default = exports.createUserSchema;
