import { PrismaClient } from "@prisma/client";
import type { Request, Response } from "express";

const prisma = new PrismaClient();

export const sendMessage = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { senderId, receiverId, content } = req.body;

	try {
		if (!senderId || !receiverId || !content) {
			res.status(400).json({ message: "Dados obrigatórios ausentes." });
			return;
		}

		const [sender, receiver] = await Promise.all([
			prisma.user.findUnique({ where: { id: Number(senderId) } }),
			prisma.user.findUnique({ where: { id: Number(receiverId) } }),
		]);

		if (!sender || !receiver) {
			res.status(404).json({ message: "Usuário(s) não encontrado(s)." });
			return;
		}

		const message = await prisma.message.create({
			data: {
				content,
				senderId: Number(senderId),
				receiverId: Number(receiverId),
			},
		});

		res.status(201).json(message);
		return;
	} catch (error) {
		console.error("Erro ao enviar mensagem:", error);
		res.status(500).json({ message: "Erro interno do servidor." });
		return;
	}
};

export const getConversation = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { userId1, userId2 } = req.params;

	try {
		const messages = await prisma.message.findMany({
			where: {
				OR: [
					{ senderId: Number(userId1), receiverId: Number(userId2) },
					{ senderId: Number(userId2), receiverId: Number(userId1) },
				],
			},
			orderBy: { createdAt: "asc" },
		});

		res.status(200).json(messages);
		return;
	} catch (error) {
		console.error("Erro ao buscar mensagens:", error);
		res.status(500).json({ message: "Erro interno do servidor." });
		return;
	}
};

export const getChatContacts = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { userId } = req.params;

	try {
		const id = Number(userId);

		const sentTo = await prisma.message.findMany({
			where: { senderId: id },
			select: { receiver: true },
		});

		const receivedFrom = await prisma.message.findMany({
			where: { receiverId: id },
			select: { sender: true },
		});

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const usersMap = new Map<number, any>();

		// biome-ignore lint/complexity/noForEach: <explanation>
		[...sentTo, ...receivedFrom].forEach((entry) => {
			const user = "receiver" in entry ? entry.receiver : entry.sender;
			if (user) usersMap.set(user.id, user);
		});

		const uniqueUsers = Array.from(usersMap.values());

		// Buscar última mensagem entre o userId e cada contato
		const contactsWithLastMessage = await Promise.all(
			uniqueUsers.map(async (user) => {
				const lastMessage = await prisma.message.findFirst({
					where: {
						OR: [
							{ senderId: id, receiverId: user.id },
							{ senderId: user.id, receiverId: id },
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
			}),
		);

		res.json(contactsWithLastMessage);
	} catch (error) {
		console.error("Erro ao buscar contatos:", error);
		res.status(500).json({ message: "Erro interno do servidor." });
	}
};
