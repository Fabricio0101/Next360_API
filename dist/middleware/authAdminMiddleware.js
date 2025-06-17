"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restrictToOrigin = restrictToOrigin;
const allowedOrigin = "https://painel.seusistema.com";
function restrictToOrigin(req, res, next) {
    const origin = req.headers.origin;
    if (!origin) {
        console.warn("Bloqueado: requisição sem origem.");
        res.status(403).json({ message: "Origem ausente ou não autorizada." });
        return;
    }
    if (origin !== allowedOrigin) {
        console.warn(`Bloqueado: origem não permitida -> ${origin}`);
        res.status(403).json({ message: "Origem não autorizada." });
        return;
    }
    next();
}
