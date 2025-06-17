import { PrismaClient } from "@prisma/client";
import type { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthenticatedRequest } from "../types/express";

const JWT_SECRET = process.env.JWT_SECRET || "";
const prisma = new PrismaClient();

export async function authenticateToken(
	req: AuthenticatedRequest,
	res: Response,
	next: NextFunction,
): Promise<void> {
	const token = req.headers.authorization?.split(" ")[1];

	if (!token) {
		res.status(401).json({ error: "Token é necessário." });
		return;
	}

	try {
		const revokedToken = await prisma.revokedToken.findUnique({
			where: { token },
		});

		if (revokedToken) {
			res.status(403).json({ error: "Token foi revogado." });
			return;
		}

		const decoded = jwt.verify(token, JWT_SECRET) as {
			id: number;
			role: "ADMIN" | "COLLABORATOR";
			exp: number;
		};

		const currentTime = Math.floor(Date.now() / 1000);
		if (decoded.exp < currentTime) {
			await prisma.revokedToken.create({
				data: { token },
			});
			res.status(403).json({ error: "Token expirado. Você foi desconectado." });
			return;
		}

		req.user = { id: decoded.id, role: decoded.role };

		next();
	} catch (error) {
		res.status(403).json({ error: "Token inválido ou expirado." });
	}
}
