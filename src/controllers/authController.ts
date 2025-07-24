import fs from "node:fs";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthenticatedRequest } from "src/types/express";
import { z } from "zod";
import cloudinary from "../lib/cloudinary";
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
	req: AuthenticatedRequest,
	res: Response,
): Promise<void> => {
	try {
		const data = registerSchema.parse(req.body);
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
				phone: true,
				address: true,
				imagemPerfil: true,
				imagemCapa: true,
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

		const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
			expiresIn: "1h",
		});

		res.status(200).json({
			message: "Login successful.",
			token,
			userId: user.id,
			user: {
				name: user.name,
				email: user.email,
				phone: user.phone,
				address: user.address,
				imagemPerfil: user.imagemPerfil,
				imagemCapa: user.imagemCapa,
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

// update User
export const updateUser = async (req: Request, res: Response) => {
	const userId = Number(req.params.id);
	const { name, email, phone, address } = req.body;
	const files = req.files as {
		imagemPerfil?: Express.Multer.File[];
		imagemCapa?: Express.Multer.File[];
	};

	try {
		let imagemPerfilUrl: string | undefined;
		let imagemCapaUrl: string | undefined;

		if (files?.imagemPerfil) {
			const result = await cloudinary.uploader.upload(
				files.imagemPerfil[0].path,
			);
			imagemPerfilUrl = result.secure_url;
			fs.unlinkSync(files.imagemPerfil[0].path);
		}

		if (files?.imagemCapa) {
			const result = await cloudinary.uploader.upload(files.imagemCapa[0].path);
			imagemCapaUrl = result.secure_url;
			fs.unlinkSync(files.imagemCapa[0].path);
		}

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const updateData: any = {};

		if (name !== undefined) updateData.name = name;
		if (email !== undefined) updateData.email = email;
		if (address !== undefined) updateData.address = address;
		if (phone !== undefined) updateData.phone = phone;

		if (imagemPerfilUrl) updateData.imagemPerfil = imagemPerfilUrl;
		if (imagemCapaUrl) updateData.imagemCapa = imagemCapaUrl;

		const updatedUser = await prisma.user.update({
			where: { id: userId },
			data: updateData,
		});

		res.json(updatedUser);
	} catch (error) {
		console.error("Erro ao atualizar usuário:", error);
		res.status(500).json({ error: "Erro interno ao atualizar o usuário." });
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

// Listar todos os usuários
export const getAllUsers = async (req: Request, res: Response) => {
	try {
		const users = await prisma.user.findMany({
			select: { id: true, name: true, email: true },
		});

		res.json(users);
	} catch (error) {
		res.status(500).json({ error: "Erro ao buscar usuários" });
	}
};

export const sendMessage = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { senderId, receiverId, content } = req.body;

	try {
		if (!senderId || !receiverId || !content) {
			res.status(400).json({ message: "Dados obrigatórios ausentes." });
			return;
		}

		const [sender, receiver] = await Promise.all([
			prisma.user.findUnique({ where: { id: Number(senderId) } }),
			prisma.user.findUnique({ where: { id: Number(receiverId) } }),
		]);

		if (!sender || !receiver) {
			res.status(404).json({ message: "Usuário(s) não encontrado(s)." });
			return;
		}

		const message = await prisma.message.create({
			data: {
				content,
				senderId: Number(senderId),
				receiverId: Number(receiverId),
			},
		});

		res.status(201).json(message);
		return;
	} catch (error) {
		console.error("Erro ao enviar mensagem:", error);
		res.status(500).json({ message: "Erro interno do servidor." });
		return;
	}
};

export const getConversation = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { userId1, userId2 } = req.params;

	try {
		const messages = await prisma.message.findMany({
			where: {
				OR: [
					{ senderId: Number(userId1), receiverId: Number(userId2) },
					{ senderId: Number(userId2), receiverId: Number(userId1) },
				],
			},
			orderBy: { createdAt: "asc" },
		});

		res.status(200).json(messages);
		return;
	} catch (error) {
		console.error("Erro ao buscar mensagens:", error);
		res.status(500).json({ message: "Erro interno do servidor." });
		return;
	}
};

export const getChatContacts = async (
	req: Request,
	res: Response,
): Promise<void> => {
	const { userId } = req.params;

	try {
		const id = Number(userId);

		const sentTo = await prisma.message.findMany({
			where: { senderId: id },
			select: { receiver: true },
		});

		const receivedFrom = await prisma.message.findMany({
			where: { receiverId: id },
			select: { sender: true },
		});

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const usersMap = new Map<number, any>();

		// biome-ignore lint/complexity/noForEach: <explanation>
		[...sentTo, ...receivedFrom].forEach((entry) => {
			const user = "receiver" in entry ? entry.receiver : entry.sender;
			if (user) usersMap.set(user.id, user);
		});

		const uniqueUsers = Array.from(usersMap.values());

		// Buscar última mensagem entre o userId e cada contato
		const contactsWithLastMessage = await Promise.all(
			uniqueUsers.map(async (user) => {
				const lastMessage = await prisma.message.findFirst({
					where: {
						OR: [
							{ senderId: id, receiverId: user.id },
							{ senderId: user.id, receiverId: id },
						],
					},
					orderBy: { createdAt: "desc" },
				});

				return {
					...user,
					lastMessage: lastMessage
						? {
								content: lastMessage.content,
								createdAt: lastMessage.createdAt,
								senderId: lastMessage.senderId,
							}
						: null,
				};
			}),
		);

		res.json(contactsWithLastMessage);
	} catch (error) {
		console.error("Erro ao buscar contatos:", error);
		res.status(500).json({ message: "Erro interno do servidor." });
	}
};
