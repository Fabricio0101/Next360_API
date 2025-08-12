import { PrismaClient } from "@prisma/client";
import type { Request, Response } from "express";

const prisma = new PrismaClient();

export const createClient = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { name, email, phone, address, userId } = req.body;

	if (!userId || typeof userId !== "number") {
		res
			.status(400)
			.json({ error: "userId é obrigatório e deve ser um número" });
		return;
	}

	try {
		const client = await prisma.client.create({
			data: { name, email, phone, address, userId },
		});

		res.status(201).json(client);
		return;
	} catch (error) {
		res.status(400).json({ error: "Erro ao criar cliente", details: error });
		return;
	}
};

export const getAllClients = async (
	_req: Request,
	res: Response,
): Promise<void> => {
	try {
		const clients = await prisma.client.findMany();
		res.status(200).json(clients);
		return;
	} catch (error) {
		res.status(500).json({ error: "Erro ao buscar clientes" });
		return;
	}
};

export const getClientById = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { id } = req.params;

	try {
		const client = await prisma.client.findUnique({
			where: { id: Number(id) },
		});

		if (!client) res.status(404).json({ error: "Cliente não encontrado" });

		res.status(200).json(client);
		return;
	} catch (error) {
		res.status(500).json({ error: "Erro ao buscar cliente" });
		return;
	}
};

export const updateClient = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { id } = req.params;
	const { name, email, phone, address } = req.body;

	try {
		const client = await prisma.client.update({
			where: { id: Number(id) },
			data: { name, email, phone, address },
		});

		res.status(200).json(client);
		return;
	} catch (error) {
		res
			.status(400)
			.json({ error: "Erro ao atualizar cliente", details: error });
		return;
	}
};

export const deleteClient = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { id } = req.params;

	try {
		await prisma.client.delete({ where: { id: Number(id) } });
		res.status(204).send();
		return;
	} catch (error) {
		res.status(400).json({ error: "Erro ao deletar cliente", details: error });
		return;
	}
};
