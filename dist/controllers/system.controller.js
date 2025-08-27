"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSystemStats = exports.getAllSystems = exports.deleteSystem = exports.updateSystem = exports.getSystemBySlug = exports.createSystem = void 0;
const system_service_1 = require("../services/system.service");
const errorHandler_1 = require("../utils/errorHandler");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const createSystem = async (req, res) => {
    try {
        // Apenas SUPER_ADMIN pode criar sistemas
        if (req.user.role !== "SUPER_ADMIN") {
            res.status(403).json({ error: "Apenas super administradores podem criar sistemas" });
            return;
        }
        const systemData = req.body;
        const result = await system_service_1.SystemService.createSystem(systemData);
        res.status(201).json({
            message: "Sistema criado com sucesso",
            system: result.system,
            admin: result.admin,
        });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.createSystem = createSystem;
const getSystemBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const system = await system_service_1.SystemService.getSystemBySlug(slug);
        res.status(200).json(system);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getSystemBySlug = getSystemBySlug;
const updateSystem = async (req, res) => {
    try {
        const { systemId } = req.params;
        const updateData = req.body;
        // Apenas SUPER_ADMIN ou ADMIN do próprio sistema pode atualizar
        if (req.user.role !== "SUPER_ADMIN") {
            // Verificar se é admin do sistema
            const user = await prisma.user.findUnique({
                where: { id: req.user.id },
            });
            if (!user || user.systemId !== Number(systemId) || user.role !== "ADMIN") {
                res.status(403).json({ error: "Sem permissão para atualizar este sistema" });
                return;
            }
        }
        const updatedSystem = await system_service_1.SystemService.updateSystem(Number(systemId), updateData);
        res.status(200).json(updatedSystem);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.updateSystem = updateSystem;
const deleteSystem = async (req, res) => {
    try {
        // Apenas SUPER_ADMIN pode deletar sistemas
        if (req.user.role !== "SUPER_ADMIN") {
            res.status(403).json({ error: "Apenas super administradores podem deletar sistemas" });
            return;
        }
        const { systemId } = req.params;
        await system_service_1.SystemService.deleteSystem(Number(systemId));
        res.status(200).json({ message: "Sistema deletado com sucesso" });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.deleteSystem = deleteSystem;
const getAllSystems = async (req, res) => {
    try {
        // Apenas SUPER_ADMIN pode ver todos os sistemas
        if (req.user.role !== "SUPER_ADMIN") {
            res.status(403).json({ error: "Apenas super administradores podem ver todos os sistemas" });
            return;
        }
        const systems = await system_service_1.SystemService.getAllSystems();
        res.status(200).json(systems);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getAllSystems = getAllSystems;
const getSystemStats = async (req, res) => {
    try {
        const { systemId } = req.params;
        const stats = await system_service_1.SystemService.getSystemStats(Number(systemId));
        res.status(200).json(stats);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getSystemStats = getSystemStats;
