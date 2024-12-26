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

// Validação com Zod
const registerSchema = z.object({
	email: z.string().email("Invalid email address").min(1, "Email is required"),
	password: z.string().min(6, "Password must be at least 6 characters"),
	name: z.string().min(1, "Name is required"),
});

const loginSchema = z.object({
	email: z.string().email("Invalid email address").min(1, "Email is required"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

// Registro de usuário
export const register = async (req: Request, res: Response): Promise<void> => {
	try {
		const data = registerSchema.parse(req.body); // Valida os dados de entrada
		const { email, password, name } = data;

		// Hash da senha
		const hashedPassword = await hashPassword(password);

		// Criação do usuário no banco de dados
		const user = await prisma.user.create({
			data: { email, password: hashedPassword, name },
		});

		res.status(201).json({
			message: "User registered successfully.",
			user: { id: user.id, email: user.email, name: user.name }, // Não retorna a senha
		});
	} catch (error) {
		console.error("Erro no registro:", error);
		if (error instanceof z.ZodError) {
			res.status(400).json({ error: error.errors }); // Retorna os erros de validação
		} else {
			res.status(500).json({ error: "Erro interno" });
		}
	}
};

// Login do usuário
export const login = async (req: Request, res: Response): Promise<void> => {
	try {
		const data = loginSchema.parse(req.body); // Valida os dados de entrada
		const { email, password } = data;

		// Busca o usuário pelo e-mail
		const user = await prisma.user.findUnique({ where: { email } });

		// Verifica se o usuário existe
		if (!user) {
			res.status(401).json({ error: "Invalid credentials." });
			return;
		}

		// Valida a senha
		const isPasswordValid = await comparePassword(password, user.password);

		if (!isPasswordValid) {
			res.status(401).json({ error: "Invalid credentials." });
			return;
		}

		// Geração do token JWT
		const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
			expiresIn: "1h",
		});

		res.status(200).json({ message: "Login successful.", token });
	} catch (error) {
		console.error("Erro no login:", error);
		if (error instanceof z.ZodError) {
			res.status(400).json({ error: error.errors }); // Retorna os erros de validação
		} else {
			res.status(500).json({ error: "Erro interno" });
		}
	}
};
