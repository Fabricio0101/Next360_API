"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.systemContextMiddleware = systemContextMiddleware;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function systemContextMiddleware(req, res, next) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: "Usuário não autenticado" });
            return;
        }
        // Buscar o usuário com informações do sistema
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                system: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        status: true,
                    },
                },
            },
        });
        if (!user) {
            res.status(404).json({ error: "Usuário não encontrado" });
            return;
        }
        // Verificar se o sistema está ativo
        if (user.system.status !== "ACTIVE") {
            res.status(403).json({ error: "Sistema inativo ou suspenso" });
            return;
        }
        // Adicionar informações do sistema ao request
        req.systemContext = {
            systemId: user.systemId,
            systemName: user.system.name,
            systemSlug: user.system.slug,
            userRole: user.role,
        };
        next();
    }
    catch (error) {
        console.error("Erro no middleware de contexto do sistema:", error);
        res.status(500).json({ error: "Erro interno do servidor" });
    }
}
