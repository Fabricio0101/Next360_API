import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import { UserService } from "../services/user.service";
import { handleError } from "../utils/errorHandler";

export const registerAdmin = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas SUPER_ADMIN pode criar admins
		if (req.user!.role !== "SUPER_ADMIN") {
			res.status(403).json({ error: "Apenas super administradores podem criar admins" });
			return;
		}

		const { systemId, ...userData } = req.body;

		if (!systemId) {
			res.status(400).json({ error: "systemId é obrigatório" });
			return;
		}

		const newUser = await UserService.createUser(systemId, {
			...userData,
			role: "ADMIN",
		});

		res.status(201).json({
			message: "Admin registrado com sucesso",
			user: newUser,
		});
	} catch (error) {
		handleError(error, res);
	}
};

export const registerCollaborator = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas ADMIN pode criar colaboradores
		if (req.user!.role !== "ADMIN") {
			res.status(403).json({ error: "Apenas administradores podem cadastrar colaboradores" });
			return;
		}

		const systemId = req.systemContext!.systemId;
		const adminId = req.user!.id;

		const newUser = await UserService.createUser(systemId, {
			...req.body,
			role: "COLLABORATOR",
		}, adminId);

		res.status(201).json({
			message: "Colaborador registrado com sucesso",
			user: newUser,
		});
	} catch (error) {
		handleError(error, res);
	}
};

export const getAllUsers = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const users = await UserService.getSystemUsers(systemId);
		res.status(200).json(users);
	} catch (error) {
		handleError(error, res);
	}
};

export const getCollaborators = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas ADMIN pode ver colaboradores
		if (req.user!.role !== "ADMIN") {
			res.status(403).json({ error: "Apenas administradores podem acessar colaboradores" });
			return;
		}

		const systemId = req.systemContext!.systemId;
		const adminId = req.user!.id;

		const collaborators = await UserService.getCollaborators(systemId, adminId);
		res.status(200).json(collaborators);
	} catch (error) {
		handleError(error, res);
	}
};

export const getUserById = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = Number(req.params.userId);

		const user = await UserService.getUserById(systemId, userId);
		res.status(200).json(user);
	} catch (error) {
		handleError(error, res);
	}
};

export const updateUser = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const systemId = req.systemContext!.systemId;
		const userId = Number(req.params.userId);
		const updateData = req.body;

		// Verificar se o usuário pode atualizar (próprio perfil ou admin)
		if (req.user!.id !== userId && req.user!.role !== "ADMIN") {
			res.status(403).json({ error: "Sem permissão para atualizar este usuário" });
			return;
		}

		const updatedUser = await UserService.updateUser(systemId, userId, updateData);
		res.status(200).json(updatedUser);
	} catch (error) {
		handleError(error, res);
	}
};

export const deleteUser = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		// Apenas ADMIN pode deletar usuários
		if (req.user!.role !== "ADMIN") {
			res.status(403).json({ error: "Apenas administradores podem deletar usuários" });
			return;
		}

		const systemId = req.systemContext!.systemId;
		const userId = Number(req.params.userId);

		// Não permitir que admin delete a si mesmo
		if (req.user!.id === userId) {
			res.status(400).json({ error: "Não é possível deletar seu próprio usuário" });
			return;
		}

		await UserService.deleteUser(systemId, userId);
		res.status(200).json({ message: "Usuário deletado com sucesso" });
	} catch (error) {
		handleError(error, res);
	}
};
