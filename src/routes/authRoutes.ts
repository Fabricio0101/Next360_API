import express from "express";
import multer from "multer";
import {
	createGoals,
	deleteGoal,
	getAllUsers,
	getChatContacts,
	getConversation,
	getGoals,
	login,
	logout,
	registerAdmin,
	registerCollaborator,
	sendMessage,
	updateMeanGoal,
	updateUser,
} from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";

const upload = multer({ dest: "uploads/" });
const router = express.Router();

router.post("/user/register", authenticateToken, registerCollaborator);
router.post("/admin/register", registerAdmin);
router.post("/login", login);
router.post("/logout", logout);
router.post("/goals", authenticateToken, createGoals);
router.patch("/goals/:goalId", authenticateToken, updateMeanGoal);
router.get("/goals", authenticateToken, getGoals);
router.delete("/goals/:goalId", authenticateToken, deleteGoal);
router.post("/messages", sendMessage);
router.get("/conversation/:userId1/:userId2", getConversation);
router.get("/contacts/:userId", getChatContacts);
router.get("/users", authenticateToken, getAllUsers);
router.put(
	"/users/:id",
	upload.fields([
		{ name: "imagemPerfil", maxCount: 1 },
		{ name: "imagemCapa", maxCount: 1 },
	]),
	updateUser,
);

export default router;
