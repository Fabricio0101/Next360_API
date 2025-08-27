"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientService = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class ClientService {
    static async createClient(systemId, clientData) {
        // Verificar se o usuário pertence ao sistema
        const user = await prisma.user.findFirst({
            where: {
                id: clientData.userId,
                systemId
            },
        });
        if (!user) {
            throw new Error("Usuário não encontrado ou não pertence ao sistema");
        }
        // Verificar se o email já existe no sistema
        const existingClient = await prisma.client.findFirst({
            where: {
                email: clientData.email,
                systemId
            },
        });
        if (existingClient) {
            throw new Error("Email já está em uso neste sistema");
        }
        return await prisma.client.create({
            data: {
                ...clientData,
                systemId,
            },
        });
    }
    static async getSystemClients(systemId) {
        return await prisma.client.findMany({
            where: { systemId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getUserClients(systemId, userId) {
        // Verificar se o usuário pertence ao sistema
        const user = await prisma.user.findFirst({
            where: {
                id: userId,
                systemId
            },
        });
        if (!user) {
            throw new Error("Usuário não encontrado ou não pertence ao sistema");
        }
        return await prisma.client.findMany({
            where: {
                systemId,
                userId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getClientById(systemId, clientId) {
        const client = await prisma.client.findFirst({
            where: {
                id: clientId,
                systemId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
        if (!client) {
            throw new Error("Cliente não encontrado");
        }
        return client;
    }
    static async updateClient(systemId, clientId, userId, updateData) {
        const client = await prisma.client.findFirst({
            where: {
                id: clientId,
                systemId
            },
        });
        if (!client) {
            throw new Error("Cliente não encontrado");
        }
        // Verificar se o usuário pode atualizar o cliente
        if (client.userId !== userId) {
            throw new Error("Você não tem permissão para atualizar este cliente");
        }
        // Se estiver atualizando o email, verificar se já existe no sistema
        if (updateData.email && updateData.email !== client.email) {
            const existingClient = await prisma.client.findFirst({
                where: {
                    email: updateData.email,
                    systemId,
                    id: { not: clientId }
                },
            });
            if (existingClient) {
                throw new Error("Email já está em uso neste sistema");
            }
        }
        return await prisma.client.update({
            where: { id: clientId },
            data: updateData,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }
    static async deleteClient(systemId, clientId, userId) {
        const client = await prisma.client.findFirst({
            where: {
                id: clientId,
                systemId
            },
        });
        if (!client) {
            throw new Error("Cliente não encontrado");
        }
        // Verificar se o usuário pode deletar o cliente
        if (client.userId !== userId) {
            throw new Error("Você não tem permissão para deletar este cliente");
        }
        // Verificar se o cliente tem vendas associadas
        const sales = await prisma.sales.findFirst({
            where: { clientId },
        });
        if (sales) {
            throw new Error("Não é possível deletar um cliente que possui vendas associadas");
        }
        await prisma.client.delete({ where: { id: clientId } });
    }
}
exports.ClientService = ClientService;
