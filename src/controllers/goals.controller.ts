import { PrismaClient } from "@prisma/client";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	throw new Error("JWT_SECRET is not defined in the environment variables.");
}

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

const findGoalById = async (goalId: number) => {
	const goal = await prisma.goal.findUnique({ where: { id: goalId } });
	if (!goal) throw new Error("Meta não encontrada");
	return goal;
};

export const deleteGoal = async (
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
		if (!decoded) {
			res.status(401).json({ error: "Token inválido ou expirado" });
			return;
		}

		const { goalId } = req.params;
		const goal = await findGoalById(Number(goalId));

		if (goal.userId !== decoded.userId) {
			res.status(403).json({ error: "Acesso negado" });
			return;
		}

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

export const getGoals = async (req: Request, res: Response): Promise<void> => {
	try {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const userIdFromToken = (req as any).user?.id;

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
