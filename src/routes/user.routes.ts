import { Router } from "express";
import {
	getAllUsers,
	registerAdmin,
	registerCollaborator,
} from "../controllers/user.controller";

import { authenticateToken } from "../middleware/authMiddleware";

// const upload = multer({ dest: "uploads/" });
const userRouter = Router();

userRouter.post("/admin/register", registerAdmin);
userRouter.post(
	"/colaborator/register",
	authenticateToken,
	registerCollaborator,
);
userRouter.get("/all-users", authenticateToken, getAllUsers);
// userRouter.put(
// 	"/users/:id",
// 	upload.fields([
// 		{ name: "imagemPerfil", maxCount: 1 },
// 		{ name: "imagemCapa", maxCount: 1 },
// 	]),
// 	updateUser,
// );

export default userRouter;
