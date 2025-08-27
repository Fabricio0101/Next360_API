"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const chat_routes_1 = __importDefault(require("./routes/chat.routes"));
const clients_routes_1 = __importDefault(require("./routes/clients.routes"));
const goals_routes_1 = __importDefault(require("./routes/goals.routes"));
const sales_routes_1 = __importDefault(require("./routes/sales.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const system_routes_1 = __importDefault(require("./routes/system.routes"));
const app = (0, express_1.default)();
new client_1.PrismaClient();
const corsOptions = {
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    origin: (origin, callback) => {
        const allowedOrigins = ["https://next360.app.br", "http://localhost:3000"];
        const cleanOrigin = origin?.replace(/\/$/, "");
        console.log("Origin recebida:", cleanOrigin);
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};
app.use((0, cors_1.default)(corsOptions));
app.options("*", (0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
app.get("/", (req, res) => {
    res.send("API Running!");
});
app.use("/api/auth", auth_routes_1.default);
app.use("/api/chat", chat_routes_1.default);
app.use("/api", clients_routes_1.default);
app.use("/api", goals_routes_1.default);
app.use("/api", sales_routes_1.default);
app.use("/api/users", user_routes_1.default);
app.use("/api/system", system_routes_1.default);
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
exports.default = app;
