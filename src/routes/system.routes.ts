import { Router } from "express";
import {
	createSystem,
	deleteSystem,
	getAllSystems,
	getSystemBySlug,
	getSystemStats,
	updateSystem,
} from "../controllers/system.controller";
import { authenticateToken } from "../middleware/authMiddleware";
import { validateRequest, validateParams } from "../middleware/validationMiddleware";
import {
	createSystemSchema,
	updateSystemSchema,
	systemIdSchema,
	systemSlugSchema,
} from "../schemas/system.schema";

const systemRouter = Router();

// Aplicar autenticação em todas as rotas
systemRouter.use(authenticateToken);

// Rotas para SUPER_ADMIN
systemRouter.post(
	"/create",
	validateRequest(createSystemSchema),
	createSystem,
);

systemRouter.get("/all", getAllSystems);

systemRouter.delete(
	"/:systemId",
	validateParams(systemIdSchema),
	deleteSystem,
);

// Rotas para ADMIN e SUPER_ADMIN
systemRouter.get(
	"/:slug",
	validateParams(systemSlugSchema),
	getSystemBySlug,
);

systemRouter.put(
	"/:systemId",
	validateParams(systemIdSchema),
	validateRequest(updateSystemSchema),
	updateSystem,
);

systemRouter.get(
	"/:systemId/stats",
	validateParams(systemIdSchema),
	getSystemStats,
);

export default systemRouter;
