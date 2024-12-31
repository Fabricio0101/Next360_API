import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "";

export function authenticateToken(
	req: Request,
	res: Response,
	next: NextFunction,
): void {
	const token = req.headers.authorization?.split(" ")[1];

	if (!token) {
		res.status(401).json({ error: "Token é necessário." });

		return;
	}

	try {
		const decoded = jwt.verify(token, JWT_SECRET);
		console.log("Decoded JWT:", decoded);
		(req as any).user = decoded;
		next();
	} catch (error) {
		res.status(403).json({ error: "Token inválido." });
	}
}
