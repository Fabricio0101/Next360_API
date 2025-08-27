import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface CreateSaleData {
	coupleName: string;
	value: number;
	qualification: string;
	userId: number;
	clientId: number;
}

export interface UpdateSaleData {
	coupleName?: string;
	value?: number;
	qualification?: string;
	clientId?: number;
}

export class SalesService {
	static async createSale(systemId: number, saleData: CreateSaleData) {
		// Verificar se o usuário pertence ao sistema
		const user = await prisma.user.findFirst({
			where: { 
				id: saleData.userId,
				systemId 
			},
		});

		if (!user) {
			throw new Error("Usuário não encontrado ou não pertence ao sistema");
		}

		// Verificar se o cliente pertence ao sistema
		const client = await prisma.client.findFirst({
			where: { 
				id: saleData.clientId,
				systemId 
			},
		});

		if (!client) {
			throw new Error("Cliente não encontrado ou não pertence ao sistema");
		}

		return await prisma.sales.create({
			data: {
				...saleData,
				systemId,
			},
			include: {
				client: true,
				user: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
			},
		});
	}

	static async getSystemSales(systemId: number) {
		return await prisma.sales.findMany({
			where: { systemId },
			include: {
				client: true,
				user: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
			},
			orderBy: { createdAt: "desc" },
		});
	}

	static async getUserSales(systemId: number, userId: number) {
		// Verificar se o usuário pertence ao sistema
		const user = await prisma.user.findFirst({
			where: { 
				id: userId,
				systemId 
			},
		});

		if (!user) {
			throw new Error("Usuário não encontrado ou não pertence ao sistema");
		}

		return await prisma.sales.findMany({
			where: { 
				systemId,
				userId 
			},
			include: {
				client: true,
				user: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
			},
			orderBy: { createdAt: "desc" },
		});
	}

	static async getSaleById(systemId: number, saleId: number) {
		const sale = await prisma.sales.findFirst({
			where: { 
				id: saleId,
				systemId 
			},
			include: {
				client: true,
				user: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
			},
		});

		if (!sale) {
			throw new Error("Venda não encontrada");
		}

		return sale;
	}

	static async updateSale(systemId: number, saleId: number, userId: number, updateData: UpdateSaleData) {
		const sale = await prisma.sales.findFirst({
			where: { 
				id: saleId,
				systemId 
			},
		});

		if (!sale) {
			throw new Error("Venda não encontrada");
		}

		// Verificar se o usuário pode atualizar a venda
		if (sale.userId !== userId) {
			throw new Error("Você não tem permissão para atualizar esta venda");
		}

		// Se estiver atualizando o cliente, verificar se pertence ao sistema
		if (updateData.clientId) {
			const client = await prisma.client.findFirst({
				where: { 
					id: updateData.clientId,
					systemId 
				},
			});

			if (!client) {
				throw new Error("Cliente não encontrado ou não pertence ao sistema");
			}
		}

		return await prisma.sales.update({
			where: { id: saleId },
			data: updateData,
			include: {
				client: true,
				user: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
			},
		});
	}

	static async deleteSale(systemId: number, saleId: number, userId: number) {
		const sale = await prisma.sales.findFirst({
			where: { 
				id: saleId,
				systemId 
			},
		});

		if (!sale) {
			throw new Error("Venda não encontrada");
		}

		// Verificar se o usuário pode deletar a venda
		if (sale.userId !== userId) {
			throw new Error("Você não tem permissão para deletar esta venda");
		}

		await prisma.sales.delete({ where: { id: saleId } });
	}
}
