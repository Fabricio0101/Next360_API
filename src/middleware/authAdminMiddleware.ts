import type { NextFunction, Request, Response } from "express";

const allowedOrigin = "https://painel.seusistema.com";

export function restrictToOrigin(
	req: Request,
	res: Response,
	next: NextFunction,
): void {
	const origin = req.headers.origin;

	if (!origin) {
		console.warn("Bloqueado: requisição sem origem.");
		res.status(403).json({ message: "Origem ausente ou não autorizada." });
		return;
	}

	if (origin !== allowedOrigin) {
		console.warn(`Bloqueado: origem não permitida -> ${origin}`);
		res.status(403).json({ message: "Origem não autorizada." });
		return;
	}

	next();
}
