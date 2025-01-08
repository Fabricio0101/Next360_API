import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();
const prisma = new PrismaClient();

const allowedOrigins = ["http://localhost:3000", "*"];

app.use(
	cors({
		origin: (origin, callback) => {
			if (!origin || allowedOrigins.includes(origin)) {
				callback(null, true);
			} else {
				callback(new Error("Not allowed by CORS"));
			}
		},
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		allowedHeaders: [
			"X-CSRF-Token",
			"X-Requested-With",
			"Accept",
			"Accept-Version",
			"Content-Length",
			"Content-MD5",
			"Content-Type",
			"Date",
			"X-Api-Version",
		],
		credentials: true,
	}),
);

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
