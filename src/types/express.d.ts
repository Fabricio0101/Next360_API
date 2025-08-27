import type { Request } from "express";

export interface AuthenticatedRequest extends Request {
	user?: {
		id: number;
		role: "SUPER_ADMIN" | "ADMIN" | "COLLABORATOR";
	};
	systemContext?: {
		systemId: number;
		systemName: string;
		systemSlug: string;
		userRole: "SUPER_ADMIN" | "ADMIN" | "COLLABORATOR";
	};
}
