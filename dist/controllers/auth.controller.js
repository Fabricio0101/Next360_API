"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const login_schema_1 = __importDefault(require("../schemas/login.schema"));
const hash_1 = require("../utils/hash");
const prisma = new client_1.PrismaClient();
dotenv_1.default.config();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables.");
}
const login = async (req, res) => {
    try {
        const data = login_schema_1.default.parse(req.body);
        const { email, password } = data;
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                imagemPerfil: true,
                imagemCapa: true,
                password: true,
                role: true,
            },
        });
        if (!user) {
            res.status(401).json({ error: "Invalid credentials." });
            return;
        }
        const isPasswordValid = await (0, hash_1.comparePassword)(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ error: "Invalid credentials." });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
            expiresIn: "1h",
        });
        res.status(200).json({
            message: "Login successful.",
            token,
            userId: user.id,
            user: {
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                imagemPerfil: user.imagemPerfil,
                imagemCapa: user.imagemCapa,
                role: user.role,
            },
        });
    }
    catch (error) {
        console.error("Erro no login:", error);
        // Tratamento de erros
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: error.errors });
        }
        else {
            res.status(500).json({ error: "Internal server error." });
        }
    }
};
exports.login = login;
