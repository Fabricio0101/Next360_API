import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();
const prisma = new PrismaClient();

app.use(
	cors({
		origin: "*",
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"],
		credentials: true,
	}),
);

app.get("/", (req, res) => {
	res.send("API Running!");
});

app.use(authRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
	console.log(`Servidor rodando em http://localhost:${PORT}`);
});

export default app;
