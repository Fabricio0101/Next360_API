"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chat_controller_1 = require("../controllers/chat.controller");
const chatRouter = (0, express_1.Router)();
chatRouter.post("/messages", chat_controller_1.sendMessage);
chatRouter.get("/conversation/:userId1/:userId2", chat_controller_1.getConversation);
chatRouter.get("/contacts/:userId", chat_controller_1.getChatContacts);
exports.default = chatRouter;
