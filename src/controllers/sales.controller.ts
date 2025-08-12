import { PrismaClient } from "@prisma/client";
import type { Request, Response } from "express";

const prisma = new PrismaClient();

export const createSale = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { coupleName, value, qualification, userId, clientId } = req.body;

	try {
		const sale = await prisma.sales.create({
			data: { coupleName, value, qualification, userId, clientId },
		});

		res.status(201).json(sale);
		return;
	} catch (error) {
		res.status(400).json({ error: "Erro ao criar venda", details: error });
		return;
	}
};

export const getAllSales = async (
	_req: Request,
	res: Response,
): Promise<void> => {
	try {
		const sales = await prisma.sales.findMany({
			include: {
				client: true,
				user: true,
			},
		});

		res.status(200).json(sales);
		return;
	} catch (error) {
		res.status(500).json({ error: "Erro ao buscar vendas" });
		return;
	}
};

export const getSaleById = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { id } = req.params;

	try {
		const sale = await prisma.sales.findUnique({
			where: { id: Number(id) },
			include: {
				client: true,
				user: true,
			},
		});

		if (!sale) res.status(404).json({ error: "Venda não encontrada" });

		res.status(200).json(sale);
		return;
	} catch (error) {
		res.status(500).json({ error: "Erro ao buscar venda" });
		return;
	}
};

export const updateSale = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { id } = req.params;
	const { coupleName, value, qualification, clientId } = req.body;

	try {
		const sale = await prisma.sales.update({
			where: { id: Number(id) },
			data: { coupleName, value, qualification, clientId },
		});

		res.status(200).json(sale);
		return;
	} catch (error) {
		res.status(400).json({ error: "Erro ao atualizar venda", details: error });
		return;
	}
};

export const deleteSale = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { id } = req.params;

	try {
		await prisma.sales.delete({ where: { id: Number(id) } });
		res.status(204).send();
		return;
	} catch (error) {
		res.status(400).json({ error: "Erro ao deletar venda", details: error });
		return;
	}
};
