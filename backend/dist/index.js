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
const db_1 = __importDefault(require("./config/db"));
// Status probe route
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date(), service: 'TaskMaster AI API' });
});
// Root welcome & database diagnostic route
app.get('/', async (req, res) => {
    try {
        const userCount = await db_1.default.user.count();
        res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>TaskMaster AI API Engine</title>
          <style>
            body { background-color: #020617; color: #f1f5f9; font-family: system-ui, sans-serif; text-align: center; padding: 50px 20px; }
            .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(0,240,255,0.15); border-radius: 12px; padding: 30px; display: inline-block; max-width: 500px; box-shadow: 0 0 30px rgba(0,240,255,0.05); }
            h1 { color: #00f0ff; margin-bottom: 10px; font-size: 24px; text-transform: uppercase; letter-spacing: 1.5px; }
            .status { font-weight: bold; color: #00ff66; background: rgba(0,255,102,0.1); border: 1px solid rgba(0,255,102,0.2); padding: 5px 12px; border-radius: 20px; display: inline-block; font-size: 11px; margin-bottom: 20px; }
            p { font-size: 13px; color: #94a3b8; line-height: 1.6; }
            .badge { font-weight: bold; color: #bd00ff; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>🚀 TaskMaster AI API Engine</h1>
            <div class="status">ONLINE & OPERATIONAL</div>
            <p>Database is fully connected and synchronized with PostgreSQL.</p>
            <p>Platform accounts registered: <span class="badge">${userCount} users</span></p>
            <p style="margin-top: 25px; font-size: 11px; color: #64748b;">© 2026 TaskMaster AI Command Center. All rights reserved.</p>
          </div>
        </body>
      </html>
    `);
    }
    catch (err) {
        res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Database Synchronization Error</title>
          <style>
            body { background-color: #020617; color: #f1f5f9; font-family: system-ui, sans-serif; text-align: center; padding: 50px 20px; }
            .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(239,68,68,0.2); border-radius: 12px; padding: 30px; display: inline-block; max-width: 500px; box-shadow: 0 0 30px rgba(239,68,68,0.05); }
            h1 { color: #ef4444; margin-bottom: 10px; font-size: 24px; text-transform: uppercase; letter-spacing: 1.5px; }
            .status { font-weight: bold; color: #f59e0b; background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.2); padding: 5px 12px; border-radius: 20px; display: inline-block; font-size: 11px; margin-bottom: 20px; }
            p { font-size: 13px; color: #94a3b8; line-height: 1.6; text-align: left; }
            code { background: #0f172a; padding: 10px; border-radius: 6px; display: block; border: 1px solid rgba(255,255,255,0.05); font-family: monospace; font-size: 11px; color: #ef4444; margin-top: 15px; overflow-x: auto; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>⚠️ Database Sync Required</h1>
            <div class="status">SCHEMA SYNCHRONIZATION PENDING</div>
            <p>The backend API engine is online, but it is unable to connect to the PostgreSQL tables. This usually means database migrations have not been pushed to Neon yet.</p>
            <p><strong>To fix this, run the following command once inside your local backend directory:</strong></p>
            <code>npx prisma db push</code>
            <p style="margin-top: 20px; font-size: 11px; color: #64748b;">Prisma Diagnostic Error: ${err.message}</p>
          </div>
        </body>
      </html>
    `);
    }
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
