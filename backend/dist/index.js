"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const api_1 = __importDefault(require("./routes/api"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5001;
// CORS setup
app.use((0, cors_1.default)({
    origin: '*', // For local dev flexibility, allow all origins
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Status probe route
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date(), service: 'TaskMaster AI API' });
});
// Main router mounting
app.use('/api', api_1.default);
// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: err.message || 'Something went wrong inside the server command center' });
});
app.listen(PORT, () => {
    console.log(`🚀 TaskMaster AI backend engine running on port ${PORT}`);
});
