"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientIdSchema = exports.updateClientSchema = exports.createClientSchema = void 0;
const zod_1 = require("zod");
exports.createClientSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo"),
    email: zod_1.z.string().email("Email deve ser válido"),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
});
exports.updateClientSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Nome é obrigatório").max(255, "Nome muito longo").optional(),
    email: zod_1.z.string().email("Email deve ser válido").optional(),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
});
exports.clientIdSchema = zod_1.z.object({
    id: zod_1.z.string().regex(/^\d+$/, "ID do cliente deve ser um número"),
});
