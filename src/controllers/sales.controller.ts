import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import { SalesService } from "../services/sales.service";
import { handleError } from "../utils/errorHandler";

export const createSale = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = req.user!.id;

		const saleData = {
			...req.body,
			userId, // Usar o ID do usuário autenticado
		};

		const sale = await SalesService.createSale(systemId, saleData);
		res.status(201).json(sale);
	} catch (error) {
		handleError(error, res);
	}
};

export const getAllSales = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const sales = await SalesService.getSystemSales(systemId);
		res.status(200).json(sales);
	} catch (error) {
		handleError(error, res);
	}
};

export const getUserSales = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = req.user!.id;

		const sales = await SalesService.getUserSales(systemId, userId);
		res.status(200).json(sales);
	} catch (error) {
		handleError(error, res);
	}
};

export const getSaleById = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const saleId = Number(req.params.id);

		const sale = await SalesService.getSaleById(systemId, saleId);
		res.status(200).json(sale);
	} catch (error) {
		handleError(error, res);
	}
};

export const updateSale = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const saleId = Number(req.params.id);
		const userId = req.user!.id;
		const updateData = req.body;

		const sale = await SalesService.updateSale(systemId, saleId, userId, updateData);
		res.status(200).json(sale);
	} catch (error) {
		handleError(error, res);
	}
};

export const deleteSale = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const saleId = Number(req.params.id);
		const userId = req.user!.id;

		await SalesService.deleteSale(systemId, saleId, userId);
		res.status(200).json({ message: "Venda deletada com sucesso" });
	} catch (error) {
		handleError(error, res);
	}
};
