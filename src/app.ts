import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();
const prisma = new PrismaClient();

// Configurações de middleware
app.use(
	cors({
		origin: process.env.CLIENT_URL || "http://localhost:3000",
		methods: ["GET", "POST", "PUT", "DELETE"],
		credentials: true,
	}),
);

app.use(express.json());

// Rotas
app.get("/", (req, res) => {
	res.send("API Running!");
});

app.use(authRoutes);

// Exporta o app para o ambiente da Vercel
export default app;
