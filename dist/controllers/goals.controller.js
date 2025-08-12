"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGoals = exports.deleteGoal = exports.updateMeanGoal = exports.createGoals = void 0;
const client_1 = require("@prisma/client");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma = new client_1.PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables.");
}
const createGoals = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Token não fornecido" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const userId = decoded.userId;
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            res.status(404).json({ error: "Usuário não encontrado" });
            return;
        }
        const { name, creationData, duration, meanGoal, initialGoal, dailyGoal, superGoal, megaGoal, sparthaGoal, salesId, } = req.body;
        const sale = await prisma.sales.findUnique({
            where: { id: salesId },
            include: { Goal: true },
        });
        if (!sale) {
            res.status(404).json({ error: "Venda não encontrada" });
            return;
        }
        if (sale.userId !== userId) {
            res
                .status(403)
                .json({ error: "Você não tem permissão para usar esta venda" });
            return;
        }
        const newGoal = await prisma.goal.create({
            data: {
                name,
                creationData,
                duration,
                meanGoal,
                initialGoal,
                dailyGoal,
                superGoal,
                megaGoal,
                sparthaGoal,
                user: {
                    connect: { id: userId },
                },
                sales: {
                    connect: { id: salesId },
                },
            },
        });
        res.status(201).json(newGoal);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao criar a meta." });
    }
};
exports.createGoals = createGoals;
const updateMeanGoal = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Token não fornecido" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const userId = decoded.userId;
        const { goalId } = req.params;
        const { meanGoal } = req.body;
        if (meanGoal === undefined) {
            res.status(400).json({ error: "meanGoal é obrigatório" });
            return;
        }
        const goal = await prisma.goal.findUnique({
            where: { id: Number(goalId), userId },
        });
        if (!goal) {
            res.status(404).json({ error: "Meta não encontrada" });
            return;
        }
        const updatedGoal = await prisma.goal.update({
            where: { id: Number(goalId) },
            data: { meanGoal },
            include: {
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
        });
        res.status(200).json(updatedGoal);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao atualizar a meta." });
    }
};
exports.updateMeanGoal = updateMeanGoal;
const findGoalById = async (goalId) => {
    const goal = await prisma.goal.findUnique({ where: { id: goalId } });
    if (!goal)
        throw new Error("Meta não encontrada");
    return goal;
};
const deleteGoal = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Token não fornecido" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        if (!decoded) {
            res.status(401).json({ error: "Token inválido ou expirado" });
            return;
        }
        const { goalId } = req.params;
        const goal = await findGoalById(Number(goalId));
        if (goal.userId !== decoded.userId) {
            res.status(403).json({ error: "Acesso negado" });
            return;
        }
        await prisma.goal.delete({ where: { id: Number(goalId) } });
        res.status(200).json({ message: "Meta deletada com sucesso." });
    }
    catch (error) {
        console.error(error);
        if (error instanceof Error) {
            if (error.message === "Token inválido ou expirado") {
                res.status(401).json({ error: error.message });
            }
            else {
                res.status(404).json({ error: error.message });
            }
        }
        else {
            res.status(500).json({ error: "Erro ao deletar a meta." });
        }
    }
};
exports.deleteGoal = deleteGoal;
const getGoals = async (req, res) => {
    try {
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        const userIdFromToken = req.user?.id;
        const userGoals = await prisma.goal.findMany({
            where: { userId: userIdFromToken },
            include: {
                sales: {
                    include: {
                        client: true,
                    },
                },
            },
        });
        res.status(200).json(userGoals);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao buscar metas." });
    }
};
exports.getGoals = getGoals;
