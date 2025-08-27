"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemService = void 0;
const client_1 = require("@prisma/client");
const hash_1 = require("src/utils/hash");
const prisma = new client_1.PrismaClient();
class SystemService {
    static async createSystem(systemData) {
        // Verificar se o slug já existe
        const existingSystem = await prisma.system.findUnique({
            where: { slug: systemData.slug },
        });
        if (existingSystem) {
            throw new Error("Sistema com este slug já existe");
        }
        // Verificar se o email do admin já existe globalmente
        const existingUser = await prisma.user.findUnique({
            where: { email: systemData.adminEmail },
        });
        if (existingUser) {
            throw new Error("Email do administrador já está em uso");
        }
        // Criar o sistema e o admin em uma transação
        return await prisma.$transaction(async (tx) => {
            // Criar o sistema
            const system = await tx.system.create({
                data: {
                    name: systemData.name,
                    slug: systemData.slug,
                    description: systemData.description,
                },
            });
            // Criar o admin do sistema
            const hashedPassword = await (0, hash_1.hashPassword)(systemData.adminPassword);
            const admin = await tx.user.create({
                data: {
                    name: systemData.adminName,
                    email: systemData.adminEmail,
                    password: hashedPassword,
                    role: "ADMIN",
                    systemId: system.id,
                },
            });
            return {
                system,
                admin: {
                    id: admin.id,
                    name: admin.name,
                    email: admin.email,
                    role: admin.role,
                },
            };
        });
    }
    static async getSystemBySlug(slug) {
        const system = await prisma.system.findUnique({
            where: { slug },
            include: {
                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        createdAt: true,
                    },
                },
                _count: {
                    select: {
                        users: true,
                        clients: true,
                        sales: true,
                        goals: true,
                    },
                },
            },
        });
        if (!system) {
            throw new Error("Sistema não encontrado");
        }
        return system;
    }
    static async updateSystem(systemId, updateData) {
        const system = await prisma.system.findUnique({
            where: { id: systemId },
        });
        if (!system) {
            throw new Error("Sistema não encontrado");
        }
        return await prisma.system.update({
            where: { id: systemId },
            data: updateData,
        });
    }
    static async deleteSystem(systemId) {
        const system = await prisma.system.findUnique({
            where: { id: systemId },
        });
        if (!system) {
            throw new Error("Sistema não encontrado");
        }
        // Deletar o sistema (cascade irá deletar todos os dados relacionados)
        await prisma.system.delete({
            where: { id: systemId },
        });
    }
    static async getAllSystems() {
        return await prisma.system.findMany({
            include: {
                _count: {
                    select: {
                        users: true,
                        clients: true,
                        sales: true,
                        goals: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getSystemStats(systemId) {
        const system = await prisma.system.findUnique({
            where: { id: systemId },
            include: {
                _count: {
                    select: {
                        users: true,
                        clients: true,
                        sales: true,
                        goals: true,
                    },
                },
                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: "desc" },
                },
            },
        });
        if (!system) {
            throw new Error("Sistema não encontrado");
        }
        return system;
    }
}
exports.SystemService = SystemService;
