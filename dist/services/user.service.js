"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const client_1 = require("@prisma/client");
const hash_1 = require("src/utils/hash");
const prisma = new client_1.PrismaClient();
class UserService {
    static async createUser(systemId, userData, adminId) {
        // Verificar se o email já existe no sistema
        const existingUser = await prisma.user.findFirst({
            where: {
                email: userData.email,
                systemId
            },
        });
        if (existingUser) {
            throw new Error("Email já está em uso neste sistema");
        }
        const hashedPassword = await (0, hash_1.hashPassword)(userData.password);
        return await prisma.user.create({
            data: {
                ...userData,
                password: hashedPassword,
                systemId,
                adminId: adminId || null,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                createdAt: true,
            },
        });
    }
    static async getSystemUsers(systemId) {
        return await prisma.user.findMany({
            where: { systemId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                createdAt: true,
            },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getCollaborators(systemId, adminId) {
        return await prisma.user.findMany({
            where: {
                systemId,
                role: "COLLABORATOR",
                adminId
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                createdAt: true,
            },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getUserById(systemId, userId) {
        const user = await prisma.user.findFirst({
            where: {
                id: userId,
                systemId
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                createdAt: true,
            },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        return user;
    }
    static async updateUser(systemId, userId, updateData) {
        const user = await prisma.user.findFirst({
            where: {
                id: userId,
                systemId
            },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        return await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                updatedAt: true,
            },
        });
    }
    static async deleteUser(systemId, userId) {
        const user = await prisma.user.findFirst({
            where: {
                id: userId,
                systemId
            },
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        await prisma.user.delete({ where: { id: userId } });
    }
    static async getUserByEmail(email) {
        return await prisma.user.findUnique({
            where: { email },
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
    }
}
exports.UserService = UserService;
