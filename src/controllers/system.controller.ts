import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import { SystemService } from "../services/system.service";
import { handleError } from "../utils/errorHandler";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const createSystem = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas SUPER_ADMIN pode criar sistemas
		if (req.user!.role !== "SUPER_ADMIN") {
			res.status(403).json({ error: "Apenas super administradores podem criar sistemas" });
			return;
		}

		const systemData = req.body;
		const result = await SystemService.createSystem(systemData);
		
		res.status(201).json({
			message: "Sistema criado com sucesso",
			system: result.system,
			admin: result.admin,
		});
	} catch (error) {
		handleError(error, res);
	}
};

export const getSystemBySlug = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const { slug } = req.params;
		const system = await SystemService.getSystemBySlug(slug);
		res.status(200).json(system);
	} catch (error) {
		handleError(error, res);
	}
};

export const updateSystem = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const { systemId } = req.params;
		const updateData = req.body;

		// Apenas SUPER_ADMIN ou ADMIN do próprio sistema pode atualizar
		if (req.user!.role !== "SUPER_ADMIN") {
			// Verificar se é admin do sistema
			const user = await prisma.user.findUnique({
				where: { id: req.user!.id },
			});

			if (!user || user.systemId !== Number(systemId) || user.role !== "ADMIN") {
				res.status(403).json({ error: "Sem permissão para atualizar este sistema" });
				return;
			}
		}

		const updatedSystem = await SystemService.updateSystem(Number(systemId), updateData);
		res.status(200).json(updatedSystem);
	} catch (error) {
		handleError(error, res);
	}
};

export const deleteSystem = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas SUPER_ADMIN pode deletar sistemas
		if (req.user!.role !== "SUPER_ADMIN") {
			res.status(403).json({ error: "Apenas super administradores podem deletar sistemas" });
			return;
		}

		const { systemId } = req.params;
		await SystemService.deleteSystem(Number(systemId));
		
		res.status(200).json({ message: "Sistema deletado com sucesso" });
	} catch (error) {
		handleError(error, res);
	}
};

export const getAllSystems = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas SUPER_ADMIN pode ver todos os sistemas
		if (req.user!.role !== "SUPER_ADMIN") {
			res.status(403).json({ error: "Apenas super administradores podem ver todos os sistemas" });
			return;
		}

		const systems = await SystemService.getAllSystems();
		res.status(200).json(systems);
	} catch (error) {
		handleError(error, res);
	}
};

export const getSystemStats = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const { systemId } = req.params;
		const stats = await SystemService.getSystemStats(Number(systemId));
		res.status(200).json(stats);
	} catch (error) {
		handleError(error, res);
	}
};
