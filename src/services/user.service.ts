import { PrismaClient } from "@prisma/client";
import { hashPassword } from "src/utils/hash";

const prisma = new PrismaClient();

export interface CreateUserData {
	name: string;
	email: string;
	password: string;
	role: "ADMIN" | "COLLABORATOR";
	phone?: string;
	address?: string;
	imagemPerfil?: string;
	imagemCapa?: string;
}

export interface UpdateUserData {
	name?: string;
	email?: string;
	phone?: string;
	address?: string;
	imagemPerfil?: string;
	imagemCapa?: string;
}

export class UserService {
	static async createUser(systemId: number, userData: CreateUserData, adminId?: number) {
		// Verificar se o email já existe no sistema
		const existingUser = await prisma.user.findFirst({
			where: { 
				email: userData.email,
				systemId 
			},
		});

		if (existingUser) {
			throw new Error("Email já está em uso neste sistema");
		}

		const hashedPassword = await hashPassword(userData.password);

		return await prisma.user.create({
			data: {
				...userData,
				password: hashedPassword,
				systemId,
				adminId: adminId || null,
			},
			select: {
				id: true,
				name: true,
				email: true,
				role: true,
				phone: true,
				address: true,
				imagemPerfil: true,
				imagemCapa: true,
				createdAt: true,
			},
		});
	}

	static async getSystemUsers(systemId: number) {
		return await prisma.user.findMany({
			where: { systemId },
			select: {
				id: true,
				name: true,
				email: true,
				role: true,
				phone: true,
				address: true,
				imagemPerfil: true,
				imagemCapa: true,
				createdAt: true,
			},
			orderBy: { createdAt: "desc" },
		});
	}

	static async getCollaborators(systemId: number, adminId: number) {
		return await prisma.user.findMany({
			where: { 
				systemId,
				role: "COLLABORATOR",
				adminId 
			},
			select: {
				id: true,
				name: true,
				email: true,
				phone: true,
				address: true,
				imagemPerfil: true,
				imagemCapa: true,
				createdAt: true,
			},
			orderBy: { createdAt: "desc" },
		});
	}

	static async getUserById(systemId: number, userId: number) {
		const user = await prisma.user.findFirst({
			where: { 
				id: userId,
				systemId 
			},
			select: {
				id: true,
				name: true,
				email: true,
				role: true,
				phone: true,
				address: true,
				imagemPerfil: true,
				imagemCapa: true,
				createdAt: true,
			},
		});

		if (!user) {
			throw new Error("Usuário não encontrado");
		}

		return user;
	}

	static async updateUser(systemId: number, userId: number, updateData: UpdateUserData) {
		const user = await prisma.user.findFirst({
			where: { 
				id: userId,
				systemId 
			},
		});

		if (!user) {
			throw new Error("Usuário não encontrado");
		}

		return await prisma.user.update({
			where: { id: userId },
			data: updateData,
			select: {
				id: true,
				name: true,
				email: true,
				role: true,
				phone: true,
				address: true,
				imagemPerfil: true,
				imagemCapa: true,
				updatedAt: true,
			},
		});
	}

	static async deleteUser(systemId: number, userId: number) {
		const user = await prisma.user.findFirst({
			where: { 
				id: userId,
				systemId 
			},
		});

		if (!user) {
			throw new Error("Usuário não encontrado");
		}

		await prisma.user.delete({ where: { id: userId } });
	}

	static async getUserByEmail(email: string) {
		return await prisma.user.findUnique({
			where: { email },
			include: {
				system: {
					select: {
						id: true,
						name: true,
						slug: true,
						status: true,
					},
				},
			},
		});
	}
}
