"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleError = exports.AppError = void 0;
class AppError extends Error {
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}
exports.AppError = AppError;
const handleError = (error, res) => {
    console.error("Erro:", error);
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            error: error.message,
        });
        return;
    }
    if (error instanceof Error) {
        const errorMessage = error.message;
        if (errorMessage.includes("não encontrada") || errorMessage.includes("não encontrado")) {
            res.status(404).json({ error: errorMessage });
            return;
        }
        if (errorMessage.includes("permissão") || errorMessage.includes("acesso negado")) {
            res.status(403).json({ error: errorMessage });
            return;
        }
        if (errorMessage.includes("já existe")) {
            res.status(409).json({ error: errorMessage });
            return;
        }
        res.status(500).json({ error: errorMessage });
        return;
    }
    res.status(500).json({ error: "Erro interno do servidor" });
};
exports.handleError = handleError;
