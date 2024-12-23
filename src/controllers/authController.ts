import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { comparePassword, hashPassword } from "../utils/hash";

const prisma = new PrismaClient();
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	throw new Error("JWT_SECRET is not defined in the environment variables.");
}

export const register = async (req: Request, res: Response): Promise<void> => {
	const { email, password, name } = req.body;

	if (!email || !password || !name) {
		res.status(400).json({ error: "Email, password, and name are required." });
		return;
	}

	try {
		const hashedPassword = await hashPassword(password);

		const user = await prisma.user.create({
			data: {
				email,
				password: hashedPassword,
				name,
			},
		});

		res.status(201).json({ message: "User registered successfully.", user });
	} catch (error) {
		res.status(500).json({ error: "Erro interno" });
		return;
	}
};

export const login = async (req: Request, res: Response): Promise<void> => {
	const { email, password } = req.body;

	if (!email || !password) {
		res.status(400).json({ error: "Email and password are required." });
		return;
	}

	try {
		const user = await prisma.user.findUnique({ where: { email } });

		if (!user) {
			res.status(404).json({ error: "User not found." });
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

		res.status(200).json({ message: "Login successful.", token });
	} catch (error) {
		res.status(500).json({ error: "Erro interno" });
		return;
	}
};
