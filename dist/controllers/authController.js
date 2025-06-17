"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMessages = exports.sendMessage = exports.getAllUsers = exports.getGoals = exports.deleteGoal = exports.updateUser = exports.updateMeanGoal = exports.createGoals = exports.logout = exports.login = exports.registerCollaborator = exports.registerAdmin = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const cloudinary_1 = __importDefault(require("../lib/cloudinary"));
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
// Registro de Admin
const registerAdmin = async (req, res) => {
    try {
        const data = registerSchema.parse(req.body);
        const hashedPassword = await (0, hash_1.hashPassword)(data.password);
        const user = await prisma.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                name: data.name,
                role: "ADMIN",
            },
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
exports.registerAdmin = registerAdmin;
// Registro de Colaborador
const registerCollaborator = async (req, res) => {
    try {
        const data = registerSchema.parse(req.body);
        const hashedPassword = await (0, hash_1.hashPassword)(data.password);
        if (!req.user || req.user.role !== "ADMIN") {
            res.status(403).json({
                error: "Apenas administradores podem cadastrar colaboradores.",
            });
            return;
        }
        const adminId = req.user.id;
        const user = await prisma.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                name: data.name,
                role: "COLLABORATOR",
                admin: { connect: { id: adminId } },
            },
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
exports.registerCollaborator = registerCollaborator;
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
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                password: true,
                role: true,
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
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, JWT_SECRET, {
            expiresIn: "1h",
        });
        res.status(200).json({
            message: "Login successful.",
            token,
            userId: user.id,
            user: {
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                imagemPerfil: user.imagemPerfil,
                imagemCapa: user.imagemCapa,
                role: user.role,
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
// update User
const updateUser = async (req, res) => {
    const userId = Number(req.params.id);
    const { name, email, phone, address } = req.body;
    const files = req.files;
    try {
        console.log("req.body:", req.body);
        let imagemPerfilUrl;
        let imagemCapaUrl;
        if (files?.imagemPerfil) {
            const result = await cloudinary_1.default.uploader.upload(files.imagemPerfil[0].path);
            imagemPerfilUrl = result.secure_url;
            node_fs_1.default.unlinkSync(files.imagemPerfil[0].path);
        }
        if (files?.imagemCapa) {
            const result = await cloudinary_1.default.uploader.upload(files.imagemCapa[0].path);
            imagemCapaUrl = result.secure_url;
            node_fs_1.default.unlinkSync(files.imagemCapa[0].path);
        }
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (email !== undefined)
            updateData.email = email;
        if (address !== undefined)
            updateData.address = address;
        if (phone !== undefined)
            updateData.phone = phone;
        if (imagemPerfilUrl)
            updateData.imagemPerfil = imagemPerfilUrl;
        if (imagemCapaUrl)
            updateData.imagemCapa = imagemCapaUrl;
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData,
        });
        res.json(updatedUser);
    }
    catch (error) {
        console.error("Erro ao atualizar usuário:", error);
        res.status(500).json({ error: "Erro interno ao atualizar o usuário." });
    }
};
exports.updateUser = updateUser;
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
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        const userIdFromToken = req.user?.id;
        if (!userIdFromToken) {
            res.status(401).json({ error: "Token inválido ou não fornecido" });
            return;
        }
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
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
// Listar todos os usuários
const getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true },
        });
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ error: "Erro ao buscar usuários" });
    }
};
exports.getAllUsers = getAllUsers;
// Enviar mensagem
const sendMessage = async (req, res) => {
    const { senderId, receiverId, content } = req.body;
    if (!senderId || !receiverId || !content) {
        res.status(400).json({ error: "Todos os campos são obrigatórios." });
        return;
    }
    try {
        const message = await prisma.message.create({
            data: {
                senderId,
                receiverId,
                content,
            },
        });
        res.status(201).json(message);
        return;
    }
    catch (error) {
        console.error("Erro ao enviar mensagem:", error);
        res.status(500).json({ error: "Erro interno ao enviar mensagem." });
        return;
    }
};
exports.sendMessage = sendMessage;
// Listar mensagens
const getMessages = async (req, res) => {
    const { userId1, userId2 } = req.query;
    if (!userId1 || !userId2) {
        res
            .status(400)
            .json({ error: "Parâmetros obrigatórios: userId1 e userId2." });
        return;
    }
    try {
        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: Number(userId1), receiverId: Number(userId2) },
                    { senderId: Number(userId2), receiverId: Number(userId1) },
                ],
            },
            orderBy: { createdAt: "asc" },
        });
        res.json(messages);
        return;
    }
    catch (error) {
        console.error("Erro ao buscar mensagens:", error);
        res.status(500).json({ error: "Erro interno ao buscar mensagens." });
        return;
    }
};
exports.getMessages = getMessages;
