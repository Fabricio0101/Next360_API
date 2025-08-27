import type { Response } from "express";

export class AppError extends Error {
	constructor(
		public message: string,
		public statusCode: number = 500,
		public isOperational: boolean = true,
	) {
		super(message);
		Object.setPrototypeOf(this, AppError.prototype);
	}
}

export const handleError = (error: unknown, res: Response): void => {
	console.error("Erro:", error);

	if (error instanceof AppError) {
		res.status(error.statusCode).json({
			error: error.message,
		});
		return;
	}

	if (error instanceof Error) {
		const errorMessage = error.message;
		
		if (errorMessage.includes("não encontrada") || errorMessage.includes("não encontrado")) {
			res.status(404).json({ error: errorMessage });
			return;
		}
		
		if (errorMessage.includes("permissão") || errorMessage.includes("acesso negado")) {
			res.status(403).json({ error: errorMessage });
			return;
		}
		
		if (errorMessage.includes("já existe")) {
			res.status(409).json({ error: errorMessage });
			return;
		}
		
		res.status(500).json({ error: errorMessage });
		return;
	}

	res.status(500).json({ error: "Erro interno do servidor" });
};
