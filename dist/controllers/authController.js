"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGoals = exports.deleteGoal = exports.updateMeanGoal = exports.createGoals = exports.logout = exports.login = exports.register = void 0;
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const hash_1 = require("../utils/hash");
const prisma = new client_1.PrismaClient();
dotenv_1.default.config();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables.");
}
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address").min(1, "Email is required"),
    password: zod_1.z.string().min(6, "Password must be at least 6 characters"),
    name: zod_1.z.string().min(1, "Name is required"),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email("Invalid email address").min(1, "Email is required"),
    password: zod_1.z.string().min(6, "Password must be at least 6 characters"),
});
const getUserIdFromToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        return decoded.userId;
    }
    catch {
        throw new Error("Token inválido ou expirado");
    }
};
const findUserById = async (userId) => {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new Error("Usuário não encontrado");
    return user;
};
const findGoalById = async (goalId) => {
    const goal = await prisma.goal.findUnique({ where: { id: goalId } });
    if (!goal)
        throw new Error("Meta não encontrada");
    return goal;
};
// Registro de usuário
const register = async (req, res) => {
    try {
        const data = registerSchema.parse(req.body);
        const { email, password, name } = data;
        const hashedPassword = await (0, hash_1.hashPassword)(password);
        const user = await prisma.user.create({
            data: { email, password: hashedPassword, name },
        });
        res.status(201).json({
            message: "User registered successfully.",
            user: { id: user.id, email: user.email, name: user.name },
        });
    }
    catch (error) {
        console.error("Erro no registro:", error);
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.errors });
        }
        else {
            res.status(500).json({ error: "Erro interno" });
        }
    }
};
exports.register = register;
// Login do usuário
const login = async (req, res) => {
    try {
        const data = loginSchema.parse(req.body);
        const { email, password } = data;
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                email: true,
                password: true,
            },
        });
        if (!user) {
            res.status(401).json({ error: "Invalid credentials." });
            return;
        }
        const isPasswordValid = await (0, hash_1.comparePassword)(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ error: "Invalid credentials." });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, JWT_SECRET, {
            expiresIn: "1h",
        });
        res.status(200).json({
            message: "Login successful.",
            token,
            userId: user.id,
            user: {
                name: user.name,
                email: user.email,
            },
        });
    }
    catch (error) {
        console.error("Erro no login:", error);
        // Tratamento de erros
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.errors });
        }
        else {
            res.status(500).json({ error: "Internal server error." });
        }
    }
};
exports.login = login;
// Logout do usuário
const logout = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(400).json({ error: "Token não fornecido." });
            return;
        }
        await prisma.revokedToken.create({
            data: {
                token,
            },
        });
        res.status(200).json({ message: "Logout bem-sucedido." });
    }
    catch (error) {
        console.error("Erro ao realizar logout:", error);
        res.status(500).json({ error: "Erro interno no servidor." });
    }
};
exports.logout = logout;
// Create Goal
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
        const { name, creationData, duration, meanGoal, initialGoal, dailyGoal, superGoal, megaGoal, sparthaGoal, } = req.body;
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
                    connect: {
                        id: userId,
                    },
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
// Update Goal
const updateMeanGoal = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Token não fornecido" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const userId = decoded.userId;
        const { goalId } = req.params; // Pegando o ID da meta pela URL
        const { meanGoal } = req.body; // Pegando apenas o campo a ser atualizado
        if (meanGoal === undefined) {
            res.status(400).json({ error: "meanGoal é obrigatório" });
            return;
        }
        // Verifica se a meta existe e pertence ao usuário autenticado
        const goal = await prisma.goal.findUnique({
            where: { id: Number(goalId), userId },
        });
        if (!goal) {
            res.status(404).json({ error: "Meta não encontrada" });
            return;
        }
        // Atualiza apenas o campo meanGoal
        const updatedGoal = await prisma.goal.update({
            where: { id: Number(goalId) },
            data: { meanGoal },
        });
        res.status(200).json(updatedGoal);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao atualizar a meta." });
    }
};
exports.updateMeanGoal = updateMeanGoal;
// Delete Goal
const deleteGoal = async (req, res) => {
    try {
        // Validação do token
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Token não fornecido" });
            return;
        }
        const userId = getUserIdFromToken(token);
        // Verificação do usuário
        await findUserById(userId);
        // Busca e verificação da meta
        const { goalId } = req.params;
        const goal = await findGoalById(Number(goalId));
        if (goal.userId !== userId) {
            res.status(403).json({ error: "Acesso negado" });
            return;
        }
        // Exclusão da meta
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
// Get Goal
const getGoals = async (req, res) => {
    try {
        const userIdFromToken = req.user?.userId;
        if (!userIdFromToken) {
            res.status(401).json({ error: "Token inválido ou não fornecido" });
            return;
        }
        if (userIdFromToken !== req.user?.userId) {
            res.status(403).json({ error: "Acesso negado. Usuário não autorizado." });
            return;
        }
        const userGoals = await prisma.goal.findMany({
            where: { userId: userIdFromToken },
        });
        res.status(200).json(userGoals);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erro ao buscar metas." });
    }
};
exports.getGoals = getGoals;
