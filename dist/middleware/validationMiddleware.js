"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParams = exports.validateRequest = void 0;
const zod_1 = require("zod");
const validateRequest = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errors = error.errors.map((err) => ({
                    field: err.path.join("."),
                    message: err.message,
                }));
                res.status(400).json({
                    error: "Dados inválidos",
                    details: errors,
                });
            }
            else {
                res.status(400).json({ error: "Erro de validação" });
            }
        }
    };
};
exports.validateRequest = validateRequest;
const validateParams = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse(req.params);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errors = error.errors.map((err) => ({
                    field: err.path.join("."),
                    message: err.message,
                }));
                res.status(400).json({
                    error: "Parâmetros inválidos",
                    details: errors,
                });
            }
            else {
                res.status(400).json({ error: "Erro de validação" });
            }
        }
    };
};
exports.validateParams = validateParams;
