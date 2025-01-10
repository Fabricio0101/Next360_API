import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();
const prisma = new PrismaClient();

app.use(
	cors({
		origin: ["https://next360.vercel.app"],
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		credentials: true,
		allowedHeaders: ["Content-Type", "Authorization"],
	}),
);

app.options("*", (req, res) => {
	res.header("Access-Control-Allow-Origin", "https://next360.vercel.app");
	res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS,PUT,DELETE");
	res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
	res.sendStatus(200);
});

app.use(express.json());

app.get("/", (req, res) => {
	res.send("API Running!");
});

app.use(authRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
	console.log(`Servidor rodando em http://localhost:${PORT}`);
});

export default app;
