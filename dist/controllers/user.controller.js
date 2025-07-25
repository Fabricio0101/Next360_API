"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCollaborators = exports.getAllUsers = exports.registerCollaborator = exports.registerAdmin = void 0;
const client_1 = require("@prisma/client");
const users_schema_1 = __importDefault(require("src/schemas/users.schema"));
const hash_1 = require("src/utils/hash");
const zod_1 = require("zod");
const prisma = new client_1.PrismaClient();
const registerAdmin = async (req, res) => {
    try {
        const data = users_schema_1.default.parse(req.body);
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
const registerCollaborator = async (req, res) => {
    try {
        const data = users_schema_1.default.parse(req.body);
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
const getAllUsers = async (res) => {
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
const getCollaborators = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "ADMIN") {
            res.status(403).json({
                error: "Apenas administradores podem acessar colaboradores.",
            });
            return;
        }
        const collaborators = await prisma.user.findMany({
            where: { role: "COLLABORATOR", adminId: req.user.id },
            select: { id: true, name: true, email: true },
        });
        res.json(collaborators);
    }
    catch (error) {
        console.error("Erro ao buscar colaboradores:", error);
        res.status(500).json({ error: "Erro interno" });
    }
};
exports.getCollaborators = getCollaborators;
