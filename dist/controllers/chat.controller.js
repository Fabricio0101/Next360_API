"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSystemMessages = exports.getChatContacts = exports.getConversation = exports.sendMessage = void 0;
const chat_service_1 = require("../services/chat.service");
const errorHandler_1 = require("../utils/errorHandler");
const sendMessage = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const senderId = req.user.id;
        const messageData = {
            ...req.body,
            senderId, // Usar o ID do usuário autenticado como remetente
        };
        const message = await chat_service_1.ChatService.sendMessage(systemId, messageData);
        res.status(201).json(message);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.sendMessage = sendMessage;
const getConversation = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId1 = Number(req.params.userId1);
        const userId2 = Number(req.params.userId2);
        // Verificar se o usuário autenticado é parte da conversa
        const currentUserId = req.user.id;
        if (currentUserId !== userId1 && currentUserId !== userId2) {
            res.status(403).json({ error: "Sem permissão para acessar esta conversa" });
            return;
        }
        const messages = await chat_service_1.ChatService.getConversation(systemId, userId1, userId2);
        res.status(200).json(messages);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getConversation = getConversation;
const getChatContacts = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = req.user.id;
        const contacts = await chat_service_1.ChatService.getChatContacts(systemId, userId);
        res.status(200).json(contacts);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getChatContacts = getChatContacts;
const getSystemMessages = async (req, res) => {
    try {
        // Apenas ADMIN pode ver todas as mensagens do sistema
        if (req.user.role !== "ADMIN") {
            res.status(403).json({ error: "Apenas administradores podem ver todas as mensagens" });
            return;
        }
        const systemId = req.systemContext.systemId;
        const messages = await chat_service_1.ChatService.getSystemMessages(systemId);
        res.status(200).json(messages);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getSystemMessages = getSystemMessages;
