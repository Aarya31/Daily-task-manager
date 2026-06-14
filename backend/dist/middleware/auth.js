"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = exports.authenticateJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'taskmaster_super_secret_key_1337';
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1]; // Authorization: Bearer <TOKEN>
        jsonwebtoken_1.default.verify(token, JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({ error: 'Forbidden: Invalid or expired token' });
            }
            req.user = user;
            next();
        });
    }
    else {
        res.status(401).json({ error: 'Unauthorized: No token provided' });
    }
};
exports.authenticateJWT = authenticateJWT;
const isAdmin = (req, res, next) => {
    const user = req.user;
    if (user && user.role === 'ADMIN') {
        next();
    }
    else {
        res.status(403).json({ error: 'Forbidden: Admin access required' });
    }
};
exports.isAdmin = isAdmin;
