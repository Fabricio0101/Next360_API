"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saleIdSchema = exports.updateSaleSchema = exports.createSaleSchema = void 0;
const zod_1 = require("zod");
exports.createSaleSchema = zod_1.z.object({
    coupleName: zod_1.z.string().min(1, "Nome do casal é obrigatório").max(255, "Nome muito longo"),
    value: zod_1.z.number().positive("Valor deve ser positivo"),
    qualification: zod_1.z.string().min(1, "Qualificação é obrigatória").max(255, "Qualificação muito longa"),
    clientId: zod_1.z.number().int().positive("ID do cliente deve ser um número positivo"),
});
exports.updateSaleSchema = zod_1.z.object({
    coupleName: zod_1.z.string().min(1, "Nome do casal é obrigatório").max(255, "Nome muito longo").optional(),
    value: zod_1.z.number().positive("Valor deve ser positivo").optional(),
    qualification: zod_1.z.string().min(1, "Qualificação é obrigatória").max(255, "Qualificação muito longa").optional(),
    clientId: zod_1.z.number().int().positive("ID do cliente deve ser um número positivo").optional(),
});
exports.saleIdSchema = zod_1.z.object({
    id: zod_1.z.string().regex(/^\d+$/, "ID da venda deve ser um número"),
});
