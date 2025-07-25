"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const authMiddleware_1 = require("../middleware/authMiddleware");
// const upload = multer({ dest: "uploads/" });
const userRouter = (0, express_1.Router)();
userRouter.post("/admin/register", user_controller_1.registerAdmin);
userRouter.post("/colaborator/register", authMiddleware_1.authenticateToken, user_controller_1.registerCollaborator);
userRouter.get("/all-users", authMiddleware_1.authenticateToken, user_controller_1.getAllUsers);
// userRouter.put(
// 	"/users/:id",
// 	upload.fields([
// 		{ name: "imagemPerfil", maxCount: 1 },
// 		{ name: "imagemCapa", maxCount: 1 },
// 	]),
// 	updateUser,
// );
exports.default = userRouter;
