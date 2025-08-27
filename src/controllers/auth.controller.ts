import dotenv from "dotenv";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import loginSchema from "../schemas/login.schema";
import { comparePassword } from "../utils/hash";
import { UserService } from "../services/user.service";
import { handleError } from "../utils/errorHandler";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	throw new Error("JWT_SECRET is not defined in the environment variables.");
}

export const login = async (req: Request, res: Response): Promise<void> => {
	try {
		const data = loginSchema.parse(req.body);
		const { email, password } = data;

		const user = await UserService.getUserByEmail(email);
		
		if (!user) {
			res.status(401).json({ error: "Credenciais inválidas" });
			return;
		}

		// Verificar se o sistema está ativo
		if (user.system.status !== "ACTIVE") {
			res.status(403).json({ error: "Sistema inativo ou suspenso" });
			return;
		}

		const isPasswordValid = await comparePassword(password, user.password);
		if (!isPasswordValid) {
			res.status(401).json({ error: "Credenciais inválidas" });
			return;
		}

		// Criar token com informações do sistema
		const token = jwt.sign(
			{ 
				id: user.id, 
				role: user.role,
				systemId: user.systemId,
				systemSlug: user.system.slug,
			}, 
			JWT_SECRET, 
			{ expiresIn: "1h" }
		);

		res.status(200).json({
			message: "Login realizado com sucesso",
			token,
			user: {
				id: user.id,
				name: user.name,
				email: user.email,
				phone: user.phone,
				address: user.address,
				imagemPerfil: user.imagemPerfil,
				imagemCapa: user.imagemCapa,
				role: user.role,
				system: {
					id: user.system.id,
					name: user.system.name,
					slug: user.system.slug,
				},
			},
		});
	} catch (error) {
		handleError(error, res);
	}
};
