"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoalsService = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class GoalsService {
    static async createGoal(userId, goalData) {
        // Buscar o usuário para obter o systemId
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        const sale = await prisma.sales.findUnique({
            where: { id: goalData.salesId },
        });
        if (!sale) {
            throw new Error("Venda não encontrada");
        }
        // Verificar se a venda pertence ao mesmo sistema do usuário
        if (sale.systemId !== user.systemId) {
            throw new Error("Você não tem permissão para usar esta venda");
        }
        // Verificar se a venda pertence ao usuário
        if (sale.userId !== userId) {
            throw new Error("Você não tem permissão para usar esta venda");
        }
        const existingGoal = await prisma.goal.findUnique({
            where: { salesId: goalData.salesId },
        });
        if (existingGoal) {
            throw new Error("Já existe uma meta para esta venda");
        }
        const { salesId, ...restGoalData } = goalData;
        return await prisma.goal.create({
            data: {
                ...restGoalData,
                systemId: user.systemId,
                userId: userId,
                salesId: goalData.salesId,
            },
            include: {
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
        });
    }
    static async updateMeanGoal(userId, goalId, meanGoal) {
        // Buscar o usuário para obter o systemId
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        const goal = await prisma.goal.findUnique({
            where: { id: goalId, systemId: user.systemId },
        });
        if (!goal) {
            throw new Error("Meta não encontrada");
        }
        // Verificar se a meta pertence ao usuário
        if (goal.userId !== userId) {
            throw new Error("Você não tem permissão para atualizar esta meta");
        }
        return await prisma.goal.update({
            where: { id: goalId },
            data: { meanGoal },
            include: {
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
        });
    }
    static async deleteGoal(userId, goalId) {
        // Buscar o usuário para obter o systemId
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        const goal = await prisma.goal.findUnique({
            where: { id: goalId, systemId: user.systemId },
        });
        if (!goal) {
            throw new Error("Meta não encontrada");
        }
        // Verificar se a meta pertence ao usuário
        if (goal.userId !== userId) {
            throw new Error("Você não tem permissão para deletar esta meta");
        }
        await prisma.goal.delete({ where: { id: goalId } });
    }
    static async getUserGoals(userId) {
        // Buscar o usuário para obter o systemId
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        return await prisma.goal.findMany({
            where: { userId, systemId: user.systemId },
            include: {
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
        });
    }
    static async getGoalById(userId, goalId) {
        // Buscar o usuário para obter o systemId
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        const goal = await prisma.goal.findUnique({
            where: { id: goalId, systemId: user.systemId },
            include: {
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
        });
        if (!goal) {
            throw new Error("Meta não encontrada");
        }
        // Verificar se a meta pertence ao usuário
        if (goal.userId !== userId) {
            throw new Error("Você não tem permissão para acessar esta meta");
        }
        return goal;
    }
    // Método para ADMIN ver todas as metas do sistema
    static async getSystemGoals(systemId) {
        return await prisma.goal.findMany({
            where: { systemId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
            orderBy: { creationData: "desc" },
        });
    }
}
exports.GoalsService = GoalsService;
