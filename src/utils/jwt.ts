import jwt, { type Secret, type SignOptions } from "jsonwebtoken";

const JWT_SECRET: Secret = process.env.JWT_SECRET || "default_secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

export function signToken(payload: object): string {
	const options: SignOptions = {
		expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"],
	};

	return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyToken(token: string): object | string {
	return jwt.verify(token, JWT_SECRET);
}
