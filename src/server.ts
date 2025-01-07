// server.ts
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();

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
app.use(authRoutes);

// Exporta o app para a Vercel
export default app;
