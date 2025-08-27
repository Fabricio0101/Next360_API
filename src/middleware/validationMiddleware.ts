import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

export const validateRequest = (schema: z.ZodSchema) => {
	return (req: Request, res: Response, next: NextFunction) => {
		try {
			schema.parse(req.body);
			next();
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map((err) => ({
					field: err.path.join("."),
					message: err.message,
				}));
				res.status(400).json({
					error: "Dados inválidos",
					details: errors,
				});
			} else {
				res.status(400).json({ error: "Erro de validação" });
			}
		}
	};
};

export const validateParams = (schema: z.ZodSchema) => {
	return (req: Request, res: Response, next: NextFunction) => {
		try {
			schema.parse(req.params);
			next();
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map((err) => ({
					field: err.path.join("."),
					message: err.message,
				}));
				res.status(400).json({
					error: "Parâmetros inválidos",
					details: errors,
				});
			} else {
				res.status(400).json({ error: "Erro de validação" });
			}
		}
	};
};
