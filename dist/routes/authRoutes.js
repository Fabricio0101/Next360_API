"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const authController_1 = require("../controllers/authController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const upload = (0, multer_1.default)({ dest: "uploads/" });
const router = express_1.default.Router();
router.post("/user/register", authMiddleware_1.authenticateToken, authController_1.registerCollaborator);
router.post("/admin/register", authController_1.registerAdmin);
router.post("/login", authController_1.login);
router.post("/logout", authController_1.logout);
router.post("/goals", authMiddleware_1.authenticateToken, authController_1.createGoals);
router.patch("/goals/:goalId", authMiddleware_1.authenticateToken, authController_1.updateMeanGoal);
router.get("/goals", authMiddleware_1.authenticateToken, authController_1.getGoals);
router.delete("/goals/:goalId", authMiddleware_1.authenticateToken, authController_1.deleteGoal);
router.post("/messages", authController_1.sendMessage);
router.get("/messages", authController_1.getMessages);
router.get("/users", authMiddleware_1.authenticateToken, authController_1.getAllUsers);
router.put("/users/:id", upload.fields([
    { name: "imagemPerfil", maxCount: 1 },
    { name: "imagemCapa", maxCount: 1 },
]), authController_1.updateUser);
exports.default = router;
