// server.ts
import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes";

const app = express();

app.use(
	cors({
		origin: "http://localhost:3000",
		methods: ["GET", "POST", "PUT", "DELETE"],
		credentials: true,
	}),
);

app.use(express.json());
app.use(authRoutes);

app.listen(3001, () => {
	console.log("Server running on http://localhost:3001");
});
