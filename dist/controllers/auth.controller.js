"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const login_schema_1 = __importDefault(require("../schemas/login.schema"));
const hash_1 = require("../utils/hash");
const user_service_1 = require("../services/user.service");
const errorHandler_1 = require("../utils/errorHandler");
dotenv_1.default.config();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables.");
}
const login = async (req, res) => {
    try {
        const data = login_schema_1.default.parse(req.body);
        const { email, password } = data;
        const user = await user_service_1.UserService.getUserByEmail(email);
        if (!user) {
            res.status(401).json({ error: "Credenciais inválidas" });
            return;
        }
        // Verificar se o sistema está ativo
        if (user.system.status !== "ACTIVE") {
            res.status(403).json({ error: "Sistema inativo ou suspenso" });
            return;
        }
        const isPasswordValid = await (0, hash_1.comparePassword)(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ error: "Credenciais inválidas" });
            return;
        }
        // Criar token com informações do sistema
        const token = jsonwebtoken_1.default.sign({
            id: user.id,
            role: user.role,
            systemId: user.systemId,
            systemSlug: user.system.slug,
        }, JWT_SECRET, { expiresIn: "1h" });
        res.status(200).json({
            message: "Login realizado com sucesso",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                imagemPerfil: user.imagemPerfil,
                imagemCapa: user.imagemCapa,
                role: user.role,
                system: {
                    id: user.system.id,
                    name: user.system.name,
                    slug: user.system.slug,
                },
            },
        });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.login = login;
