import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { comparePassword, hashPassword } from "../utils/hash";

const prisma = new PrismaClient();
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	throw new Error("JWT_SECRET is not defined in the environment variables.");
}

const registerSchema = z.object({
	email: z.string().email("Invalid email address").min(1, "Email is required"),
	password: z.string().min(6, "Password must be at least 6 characters"),
	name: z.string().min(1, "Name is required"),
});

const loginSchema = z.object({
	email: z.string().email("Invalid email address").min(1, "Email is required"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

const getUserIdFromToken = (token: string): number => {
	try {
		const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
		return decoded.userId;
	} catch {
		throw new Error("Token inválido ou expirado");
	}
};

const findUserById = async (userId: number) => {
	const user = await prisma.user.findUnique({ where: { id: userId } });
	if (!user) throw new Error("Usuário não encontrado");
	return user;
};

const findGoalById = async (goalId: number) => {
	const goal = await prisma.goal.findUnique({ where: { id: goalId } });
	if (!goal) throw new Error("Meta não encontrada");
	return goal;
};

// Registro de Admin
export const registerAdmin = async (
	req: Request,
	res: Response,
): Promise<void> => {
	try {
		const data = registerSchema.parse(req.body);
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

// Registro de Colaborador
export const registerCollaborator = async (
	req: Request,
	res: Response,
): Promise<void> => {
	try {
		const data = registerSchema.parse(req.body);
		const hashedPassword = await hashPassword(data.password);

		const user = await prisma.user.create({
			data: {
				email: data.email,
				password: hashedPassword,
				name: data.name,
				role: "COLLABORATOR",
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

// Login do usuário
export const login = async (req: Request, res: Response): Promise<void> => {
	try {
		const data = loginSchema.parse(req.body);
		const { email, password } = data;

		const user = await prisma.user.findUnique({
			where: { email },
			select: {
				id: true,
				name: true,
				email: true,
				password: true,
				role: true,
			},
		});
		if (!user) {
			res.status(401).json({ error: "Invalid credentials." });
			return;
		}

		const isPasswordValid = await comparePassword(password, user.password);
		if (!isPasswordValid) {
			res.status(401).json({ error: "Invalid credentials." });
			return;
		}

		const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
			expiresIn: "1h",
		});

		res.status(200).json({
			message: "Login successful.",
			token,
			userId: user.id,
			user: {
				name: user.name,
				email: user.email,
				role: user.role,
			},
		});
	} catch (error) {
		console.error("Erro no login:", error);

		// Tratamento de erros
		if (error instanceof z.ZodError) {
			res.status(400).json({ error: error.errors });
		} else {
			res.status(500).json({ error: "Internal server error." });
		}
	}
};

// Logout do usuário
export const logout = async (req: Request, res: Response): Promise<void> => {
	try {
		const token = req.headers.authorization?.split(" ")[1];

		if (!token) {
			res.status(400).json({ error: "Token não fornecido." });
			return;
		}

		await prisma.revokedToken.create({
			data: {
				token,
			},
		});

		res.status(200).json({ message: "Logout bem-sucedido." });
	} catch (error) {
		console.error("Erro ao realizar logout:", error);
		res.status(500).json({ error: "Erro interno no servidor." });
	}
};

// Create Goal
export const createGoals = async (
	req: Request,
	res: Response,
): Promise<void> => {
	try {
		const token = req.headers.authorization?.split(" ")[1];
		if (!token) {
			res.status(401).json({ error: "Token não fornecido" });

			return;
		}

		const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
		const userId = decoded.userId;

		const user = await prisma.user.findUnique({
			where: { id: userId },
		});

		if (!user) {
			res.status(404).json({ error: "Usuário não encontrado" });

			return;
		}

		const {
			name,
			creationData,
			duration,
			meanGoal,
			initialGoal,
			dailyGoal,
			superGoal,
			megaGoal,
			sparthaGoal,
		} = req.body;

		const newGoal = await prisma.goal.create({
			data: {
				name,
				creationData,
				duration,
				meanGoal,
				initialGoal,
				dailyGoal,
				superGoal,
				megaGoal,
				sparthaGoal,
				user: {
					connect: {
						id: userId,
					},
				},
			},
		});

		res.status(201).json(newGoal);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Erro ao criar a meta." });
	}
};

// Update Goal
export const updateMeanGoal = async (
	req: Request,
	res: Response,
): Promise<void> => {
	try {
		const token = req.headers.authorization?.split(" ")[1];
		if (!token) {
			res.status(401).json({ error: "Token não fornecido" });
			return;
		}

		const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
		const userId = decoded.userId;

		const { goalId } = req.params; // Pegando o ID da meta pela URL
		const { meanGoal } = req.body; // Pegando apenas o campo a ser atualizado

		if (meanGoal === undefined) {
			res.status(400).json({ error: "meanGoal é obrigatório" });
			return;
		}

		// Verifica se a meta existe e pertence ao usuário autenticado
		const goal = await prisma.goal.findUnique({
			where: { id: Number(goalId), userId },
		});

		if (!goal) {
			res.status(404).json({ error: "Meta não encontrada" });
			return;
		}

		// Atualiza apenas o campo meanGoal
		const updatedGoal = await prisma.goal.update({
			where: { id: Number(goalId) },
			data: { meanGoal },
		});

		res.status(200).json(updatedGoal);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Erro ao atualizar a meta." });
	}
};

// Delete Goal
export const deleteGoal = async (
	req: Request,
	res: Response,
): Promise<void> => {
	try {
		// Validação do token
		const token = req.headers.authorization?.split(" ")[1];
		if (!token) {
			res.status(401).json({ error: "Token não fornecido" });
			return;
		}

		const userId = getUserIdFromToken(token);

		// Verificação do usuário
		await findUserById(userId);

		// Busca e verificação da meta
		const { goalId } = req.params;
		const goal = await findGoalById(Number(goalId));

		if (goal.userId !== userId) {
			res.status(403).json({ error: "Acesso negado" });
			return;
		}

		// Exclusão da meta
		await prisma.goal.delete({ where: { id: Number(goalId) } });
		res.status(200).json({ message: "Meta deletada com sucesso." });
	} catch (error) {
		console.error(error);
		if (error instanceof Error) {
			if (error.message === "Token inválido ou expirado") {
				res.status(401).json({ error: error.message });
			} else {
				res.status(404).json({ error: error.message });
			}
		} else {
			res.status(500).json({ error: "Erro ao deletar a meta." });
		}
	}
};

// Get Goal
export const getGoals = async (req: Request, res: Response): Promise<void> => {
	try {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const userIdFromToken = (req as any).user?.userId;

		if (!userIdFromToken) {
			res.status(401).json({ error: "Token inválido ou não fornecido" });
			return;
		}

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		if (userIdFromToken !== (req as any).user?.userId) {
			res.status(403).json({ error: "Acesso negado. Usuário não autorizado." });
			return;
		}

		const userGoals = await prisma.goal.findMany({
			where: { userId: userIdFromToken },
		});

		res.status(200).json(userGoals);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Erro ao buscar metas." });
	}
};
