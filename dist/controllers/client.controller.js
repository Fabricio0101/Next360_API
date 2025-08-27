"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteClient = exports.updateClient = exports.getClientById = exports.getUserClients = exports.getAllClients = exports.createClient = void 0;
const client_service_1 = require("../services/client.service");
const errorHandler_1 = require("../utils/errorHandler");
const createClient = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = req.user.id;
        const clientData = {
            ...req.body,
            userId, // Usar o ID do usuário autenticado
        };
        const client = await client_service_1.ClientService.createClient(systemId, clientData);
        res.status(201).json(client);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.createClient = createClient;
const getAllClients = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const clients = await client_service_1.ClientService.getSystemClients(systemId);
        res.status(200).json(clients);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getAllClients = getAllClients;
const getUserClients = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = req.user.id;
        const clients = await client_service_1.ClientService.getUserClients(systemId, userId);
        res.status(200).json(clients);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getUserClients = getUserClients;
const getClientById = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const clientId = Number(req.params.id);
        const client = await client_service_1.ClientService.getClientById(systemId, clientId);
        res.status(200).json(client);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getClientById = getClientById;
const updateClient = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const clientId = Number(req.params.id);
        const userId = req.user.id;
        const updateData = req.body;
        const client = await client_service_1.ClientService.updateClient(systemId, clientId, userId, updateData);
        res.status(200).json(client);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.updateClient = updateClient;
const deleteClient = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const clientId = Number(req.params.id);
        const userId = req.user.id;
        await client_service_1.ClientService.deleteClient(systemId, clientId, userId);
        res.status(200).json({ message: "Cliente deletado com sucesso" });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.deleteClient = deleteClient;
