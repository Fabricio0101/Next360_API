"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.systemSlugSchema = exports.systemIdSchema = exports.updateSystemSchema = exports.createSystemSchema = void 0;
const zod_1 = require("zod");
exports.createSystemSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
    slug: zod_1.z.string().min(3, "Slug deve ter pelo menos 3 caracteres")
        .max(50, "Slug muito longo")
        .regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens"),
    description: zod_1.z.string().optional(),
    adminName: zod_1.z.string().min(1, "Nome do administrador é obrigatório").max(255, "Nome muito longo"),
    adminEmail: zod_1.z.string().email("Email do administrador deve ser válido"),
    adminPassword: zod_1.z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});
exports.updateSystemSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo").optional(),
    description: zod_1.z.string().optional(),
    status: zod_1.z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
});
exports.systemIdSchema = zod_1.z.object({
    systemId: zod_1.z.string().regex(/^\d+$/, "ID do sistema deve ser um número"),
});
exports.systemSlugSchema = zod_1.z.object({
    slug: zod_1.z.string().min(1, "Slug é obrigatório"),
});
