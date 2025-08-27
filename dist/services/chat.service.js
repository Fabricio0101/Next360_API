"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class ChatService {
    static async sendMessage(systemId, messageData) {
        // Verificar se o remetente pertence ao sistema
        const sender = await prisma.user.findFirst({
            where: {
                id: messageData.senderId,
                systemId
            },
        });
        if (!sender) {
            throw new Error("Remetente não encontrado ou não pertence ao sistema");
        }
        // Verificar se o destinatário pertence ao sistema
        const receiver = await prisma.user.findFirst({
            where: {
                id: messageData.receiverId,
                systemId
            },
        });
        if (!receiver) {
            throw new Error("Destinatário não encontrado ou não pertence ao sistema");
        }
        return await prisma.message.create({
            data: {
                ...messageData,
                systemId,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }
    static async getConversation(systemId, userId1, userId2) {
        // Verificar se ambos os usuários pertencem ao sistema
        const [user1, user2] = await Promise.all([
            prisma.user.findFirst({
                where: {
                    id: userId1,
                    systemId
                },
            }),
            prisma.user.findFirst({
                where: {
                    id: userId2,
                    systemId
                },
            }),
        ]);
        if (!user1 || !user2) {
            throw new Error("Usuário(s) não encontrado(s) ou não pertence(m) ao sistema");
        }
        return await prisma.message.findMany({
            where: {
                systemId,
                OR: [
                    { senderId: userId1, receiverId: userId2 },
                    { senderId: userId2, receiverId: userId1 },
                ],
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: "asc" },
        });
    }
    static async getChatContacts(systemId, userId) {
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
        // Buscar mensagens enviadas
        const sentTo = await prisma.message.findMany({
            where: {
                senderId: userId,
                systemId
            },
            select: {
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                }
            },
        });
        // Buscar mensagens recebidas
        const receivedFrom = await prisma.message.findMany({
            where: {
                receiverId: userId,
                systemId
            },
            select: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                }
            },
        });
        // Criar mapa de usuários únicos
        const usersMap = new Map();
        [...sentTo, ...receivedFrom].forEach((entry) => {
            const user = "receiver" in entry ? entry.receiver : entry.sender;
            if (user)
                usersMap.set(user.id, user);
        });
        const uniqueUsers = Array.from(usersMap.values());
        // Buscar última mensagem entre o userId e cada contato
        const contactsWithLastMessage = await Promise.all(uniqueUsers.map(async (user) => {
            const lastMessage = await prisma.message.findFirst({
                where: {
                    systemId,
                    OR: [
                        { senderId: userId, receiverId: user.id },
                        { senderId: user.id, receiverId: userId },
                    ],
                },
                orderBy: { createdAt: "desc" },
            });
            return {
                ...user,
                lastMessage: lastMessage
                    ? {
                        content: lastMessage.content,
                        createdAt: lastMessage.createdAt,
                        senderId: lastMessage.senderId,
                    }
                    : null,
            };
        }));
        return contactsWithLastMessage;
    }
    static async getSystemMessages(systemId) {
        return await prisma.message.findMany({
            where: { systemId },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                receiver: {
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
}
exports.ChatService = ChatService;
