import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();
const prisma = new PrismaClient();

const corsOptions = {
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	origin: (origin: any, callback: any) => {
		const allowedOrigins = [
			"https://next360.app.br",
			"http://localhost:3000",
			"http://localhost:8081",
		];

		const cleanOrigin = origin?.replace(/\/$/, "");

		console.log("Origin recebida:", cleanOrigin);

		if (!origin || allowedOrigins.includes(origin)) {
			callback(null, true);
		} else {
			callback(new Error("Not allowed by CORS"));
		}
	},
	methods: ["GET", "POST", "PUT", "DELETE"],
	allowedHeaders: ["Content-Type", "Authorization"],
	credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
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
