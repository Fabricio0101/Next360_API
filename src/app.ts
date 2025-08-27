import { PrismaClient } from "@prisma/client";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.routes";
import chatRouter from "./routes/chat.routes";
import clientsRouter from "./routes/clients.routes";
import goalsRouter from "./routes/goals.routes";
import salesRouter from "./routes/sales.routes";
import userRouter from "./routes/user.routes";
import systemRouter from "./routes/system.routes";

const app = express();
new PrismaClient();

const corsOptions = {
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	origin: (origin: any, callback: any) => {
		const allowedOrigins = ["https://next360.app.br", "http://localhost:3000"];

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

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRouter);
app.use("/api", clientsRouter);
app.use("/api", goalsRouter);
app.use("/api", salesRouter);
app.use("/api/users", userRouter);
app.use("/api/system", systemRouter);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
	console.log(`Servidor rodando em http://localhost:${PORT}`);
});

export default app;
