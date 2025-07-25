import { Router } from "express";
import {
	createClient,
	deleteClient,
	getAllClients,
	getClientById,
	updateClient,
} from "../controllers/client.controller";

const clientsRouter = Router();

clientsRouter.post("/create-clients", createClient);
clientsRouter.get("/clients", getAllClients);
clientsRouter.get("/clients/:id", getClientById);
clientsRouter.put("/update-clients/:id", updateClient);
clientsRouter.delete("/delete-clients/:id", deleteClient);

export default clientsRouter;
