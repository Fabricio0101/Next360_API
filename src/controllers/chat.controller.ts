import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import { ChatService } from "../services/chat.service";
import { handleError } from "../utils/errorHandler";

export const sendMessage = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const senderId = req.user!.id;

		const messageData = {
			...req.body,
			senderId, // Usar o ID do usuário autenticado como remetente
		};

		const message = await ChatService.sendMessage(systemId, messageData);
		res.status(201).json(message);
	} catch (error) {
		handleError(error, res);
	}
};

export const getConversation = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId1 = Number(req.params.userId1);
		const userId2 = Number(req.params.userId2);

		// Verificar se o usuário autenticado é parte da conversa
		const currentUserId = req.user!.id;
		if (currentUserId !== userId1 && currentUserId !== userId2) {
			res.status(403).json({ error: "Sem permissão para acessar esta conversa" });
			return;
		}

		const messages = await ChatService.getConversation(systemId, userId1, userId2);
		res.status(200).json(messages);
	} catch (error) {
		handleError(error, res);
	}
};

export const getChatContacts = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = req.user!.id;

		const contacts = await ChatService.getChatContacts(systemId, userId);
		res.status(200).json(contacts);
	} catch (error) {
		handleError(error, res);
	}
};

export const getSystemMessages = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas ADMIN pode ver todas as mensagens do sistema
		if (req.user!.role !== "ADMIN") {
			res.status(403).json({ error: "Apenas administradores podem ver todas as mensagens" });
			return;
		}

		const systemId = req.systemContext!.systemId;
		const messages = await ChatService.getSystemMessages(systemId);
		res.status(200).json(messages);
	} catch (error) {
		handleError(error, res);
	}
};
