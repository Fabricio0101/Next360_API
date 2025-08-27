import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import { ClientService } from "../services/client.service";
import { handleError } from "../utils/errorHandler";

export const createClient = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = req.user!.id;

		const clientData = {
			...req.body,
			userId, // Usar o ID do usuário autenticado
		};

		const client = await ClientService.createClient(systemId, clientData);
		res.status(201).json(client);
	} catch (error) {
		handleError(error, res);
	}
};

export const getAllClients = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const clients = await ClientService.getSystemClients(systemId);
		res.status(200).json(clients);
	} catch (error) {
		handleError(error, res);
	}
};

export const getUserClients = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = req.user!.id;

		const clients = await ClientService.getUserClients(systemId, userId);
		res.status(200).json(clients);
	} catch (error) {
		handleError(error, res);
	}
};

export const getClientById = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const clientId = Number(req.params.id);

		const client = await ClientService.getClientById(systemId, clientId);
		res.status(200).json(client);
	} catch (error) {
		handleError(error, res);
	}
};

export const updateClient = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const clientId = Number(req.params.id);
		const userId = req.user!.id;
		const updateData = req.body;

		const client = await ClientService.updateClient(systemId, clientId, userId, updateData);
		res.status(200).json(client);
	} catch (error) {
		handleError(error, res);
	}
};

export const deleteClient = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const clientId = Number(req.params.id);
		const userId = req.user!.id;

		await ClientService.deleteClient(systemId, clientId, userId);
		res.status(200).json({ message: "Cliente deletado com sucesso" });
	} catch (error) {
		handleError(error, res);
	}
};
