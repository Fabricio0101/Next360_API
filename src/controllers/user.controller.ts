import { PrismaClient } from "@prisma/client";
import type { Response } from "express";
import registerUserSchema from "src/schemas/users.schema";
import type { AuthenticatedRequest } from "src/types/express";
import { hashPassword } from "src/utils/hash";
import { z } from "zod";

const prisma = new PrismaClient();

export const registerAdmin = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const data = registerUserSchema.parse(req.body);
		const hashedPassword = await hashPassword(data.password);

		const user = await prisma.user.create({
			data: {
				email: data.email,
				password: hashedPassword,
				name: data.name,
				role: "ADMIN",
			},
		});

		res.status(201).json({
			message: "User registered successfully.",
			user: { id: user.id, email: user.email, name: user.name },
		});
	} catch (error) {
		console.error("Erro no registro:", error);
		if (error instanceof z.ZodError) {
			res.status(400).json({ error: error.errors });
		} else {
			res.status(500).json({ error: "Erro interno" });
		}
	}
};

export const registerCollaborator = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const data = registerUserSchema.parse(req.body);
		const hashedPassword = await hashPassword(data.password);

		if (!req.user || req.user.role !== "ADMIN") {
			res.status(403).json({
				error: "Apenas administradores podem cadastrar colaboradores.",
			});
			return;
		}

		const adminId = req.user.id;

		const user = await prisma.user.create({
			data: {
				email: data.email,
				password: hashedPassword,
				name: data.name,
				role: "COLLABORATOR",
				admin: { connect: { id: adminId } },
			},
		});

		res.status(201).json({
			message: "User registered successfully.",
			user: { id: user.id, email: user.email, name: user.name },
		});
	} catch (error) {
		console.error("Erro no registro:", error);
		if (error instanceof z.ZodError) {
			res.status(400).json({ error: error.errors });
		} else {
			res.status(500).json({ error: "Erro interno" });
		}
	}
};

export const getAllUsers = async (res: Response) => {
	try {
		const users = await prisma.user.findMany({
			select: { id: true, name: true, email: true },
		});

		res.json(users);
	} catch (error) {
		res.status(500).json({ error: "Erro ao buscar usuários" });
	}
};

export const getCollaborators = async (
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		if (!req.user || req.user.role !== "ADMIN") {
			res.status(403).json({
				error: "Apenas administradores podem acessar colaboradores.",
			});
			return;
		}

		const collaborators = await prisma.user.findMany({
			where: { role: "COLLABORATOR", adminId: req.user.id },
			select: { id: true, name: true, email: true },
		});

		res.json(collaborators);
	} catch (error) {
		console.error("Erro ao buscar colaboradores:", error);
		res.status(500).json({ error: "Erro interno" });
	}
};
