"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getUserById = exports.getCollaborators = exports.getAllUsers = exports.registerCollaborator = exports.registerAdmin = void 0;
const user_service_1 = require("../services/user.service");
const errorHandler_1 = require("../utils/errorHandler");
const registerAdmin = async (req, res) => {
    try {
        // Apenas SUPER_ADMIN pode criar admins
        if (req.user.role !== "SUPER_ADMIN") {
            res.status(403).json({ error: "Apenas super administradores podem criar admins" });
            return;
        }
        const { systemId, ...userData } = req.body;
        if (!systemId) {
            res.status(400).json({ error: "systemId é obrigatório" });
            return;
        }
        const newUser = await user_service_1.UserService.createUser(systemId, {
            ...userData,
            role: "ADMIN",
        });
        res.status(201).json({
            message: "Admin registrado com sucesso",
            user: newUser,
        });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.registerAdmin = registerAdmin;
const registerCollaborator = async (req, res) => {
    try {
        // Apenas ADMIN pode criar colaboradores
        if (req.user.role !== "ADMIN") {
            res.status(403).json({ error: "Apenas administradores podem cadastrar colaboradores" });
            return;
        }
        const systemId = req.systemContext.systemId;
        const adminId = req.user.id;
        const newUser = await user_service_1.UserService.createUser(systemId, {
            ...req.body,
            role: "COLLABORATOR",
        }, adminId);
        res.status(201).json({
            message: "Colaborador registrado com sucesso",
            user: newUser,
        });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.registerCollaborator = registerCollaborator;
const getAllUsers = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const users = await user_service_1.UserService.getSystemUsers(systemId);
        res.status(200).json(users);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getAllUsers = getAllUsers;
const getCollaborators = async (req, res) => {
    try {
        // Apenas ADMIN pode ver colaboradores
        if (req.user.role !== "ADMIN") {
            res.status(403).json({ error: "Apenas administradores podem acessar colaboradores" });
            return;
        }
        const systemId = req.systemContext.systemId;
        const adminId = req.user.id;
        const collaborators = await user_service_1.UserService.getCollaborators(systemId, adminId);
        res.status(200).json(collaborators);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getCollaborators = getCollaborators;
const getUserById = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = Number(req.params.userId);
        const user = await user_service_1.UserService.getUserById(systemId, userId);
        res.status(200).json(user);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getUserById = getUserById;
const updateUser = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = Number(req.params.userId);
        const updateData = req.body;
        // Verificar se o usuário pode atualizar (próprio perfil ou admin)
        if (req.user.id !== userId && req.user.role !== "ADMIN") {
            res.status(403).json({ error: "Sem permissão para atualizar este usuário" });
            return;
        }
        const updatedUser = await user_service_1.UserService.updateUser(systemId, userId, updateData);
        res.status(200).json(updatedUser);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    try {
        // Apenas ADMIN pode deletar usuários
        if (req.user.role !== "ADMIN") {
            res.status(403).json({ error: "Apenas administradores podem deletar usuários" });
            return;
        }
        const systemId = req.systemContext.systemId;
        const userId = Number(req.params.userId);
        // Não permitir que admin delete a si mesmo
        if (req.user.id === userId) {
            res.status(400).json({ error: "Não é possível deletar seu próprio usuário" });
            return;
        }
        await user_service_1.UserService.deleteUser(systemId, userId);
        res.status(200).json({ message: "Usuário deletado com sucesso" });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.deleteUser = deleteUser;
