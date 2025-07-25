import { Router } from "express";
import {
	getChatContacts,
	getConversation,
	sendMessage,
} from "../controllers/chat.controller";

const chatRouter = Router();

chatRouter.post("/messages", sendMessage);
chatRouter.get("/conversation/:userId1/:userId2", getConversation);
chatRouter.get("/contacts/:userId", getChatContacts);

export default chatRouter;
