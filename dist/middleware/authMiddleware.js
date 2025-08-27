"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = authenticateToken;
const client_1 = require("@prisma/client");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || "";
const prisma = new client_1.PrismaClient();
async function authenticateToken(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        res.status(401).json({ error: "Token é necessário" });
        return;
    }
    try {
        const revokedToken = await prisma.revokedToken.findUnique({
            where: { token },
        });
        if (revokedToken) {
            res.status(403).json({ error: "Token foi revogado" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const currentTime = Math.floor(Date.now() / 1000);
        if (decoded.exp < currentTime) {
            await prisma.revokedToken.create({
                data: { token },
            });
            res.status(403).json({ error: "Token expirado. Você foi desconectado" });
            return;
        }
        // Para SUPER_ADMIN, não precisamos verificar sistema
        if (decoded.role === "SUPER_ADMIN") {
            req.user = {
                id: decoded.id,
                role: decoded.role
            };
            next();
            return;
        }
        // Para outros usuários, verificar se o sistema existe e está ativo
        const system = await prisma.system.findUnique({
            where: { id: decoded.systemId },
        });
        if (!system) {
            res.status(403).json({ error: "Sistema não encontrado" });
            return;
        }
        if (system.status !== "ACTIVE") {
            res.status(403).json({ error: "Sistema inativo ou suspenso" });
            return;
        }
        req.user = {
            id: decoded.id,
            role: decoded.role
        };
        next();
    }
    catch (error) {
        res.status(403).json({ error: "Token inválido ou expirado" });
    }
}
