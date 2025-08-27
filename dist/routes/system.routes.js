"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const system_controller_1 = require("../controllers/system.controller");
const authMiddleware_1 = require("../middleware/authMiddleware");
const validationMiddleware_1 = require("../middleware/validationMiddleware");
const system_schema_1 = require("../schemas/system.schema");
const systemRouter = (0, express_1.Router)();
// Aplicar autenticação em todas as rotas
systemRouter.use(authMiddleware_1.authenticateToken);
// Rotas para SUPER_ADMIN
systemRouter.post("/create", (0, validationMiddleware_1.validateRequest)(system_schema_1.createSystemSchema), system_controller_1.createSystem);
systemRouter.get("/all", system_controller_1.getAllSystems);
systemRouter.delete("/:systemId", (0, validationMiddleware_1.validateParams)(system_schema_1.systemIdSchema), system_controller_1.deleteSystem);
// Rotas para ADMIN e SUPER_ADMIN
systemRouter.get("/:slug", (0, validationMiddleware_1.validateParams)(system_schema_1.systemSlugSchema), system_controller_1.getSystemBySlug);
systemRouter.put("/:systemId", (0, validationMiddleware_1.validateParams)(system_schema_1.systemIdSchema), (0, validationMiddleware_1.validateRequest)(system_schema_1.updateSystemSchema), system_controller_1.updateSystem);
systemRouter.get("/:systemId/stats", (0, validationMiddleware_1.validateParams)(system_schema_1.systemIdSchema), system_controller_1.getSystemStats);
exports.default = systemRouter;
