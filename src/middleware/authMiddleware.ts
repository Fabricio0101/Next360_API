import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";

export function authenticateToken(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	const token = req.headers.authorization?.split(" ")[1];

	if (!token) {
		return res.status(401).json({ error: "Token is required." });
	}

	try {
		const decoded = jwt.verify(token, JWT_SECRET);
		(req as any).user = decoded;
		next();
	} catch (error) {
		res.status(403).json({ error: "Invalid token." });
	}
}
