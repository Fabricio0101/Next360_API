import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import loginSchema from "../schemas/login.schema";
import { comparePassword } from "../utils/hash";

const prisma = new PrismaClient();
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	throw new Error("JWT_SECRET is not defined in the environment variables.");
}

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

		const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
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
