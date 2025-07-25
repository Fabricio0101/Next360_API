import { Router } from "express";
import {
	createSale,
	deleteSale,
	getAllSales,
	getSaleById,
	updateSale,
} from "../controllers/sales.controller";

const salesRouter = Router();

salesRouter.post("/create-sales", createSale);
salesRouter.get("/sales", getAllSales);
salesRouter.get("/sales/:id", getSaleById);
salesRouter.put("/update-sales/:id", updateSale);
salesRouter.delete("/delete-sales/:id", deleteSale);

export default salesRouter;
