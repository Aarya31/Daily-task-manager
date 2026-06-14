import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// CORS setup
app.use(cors({
  origin: '*', // For local dev flexibility, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Status probe route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date(), service: 'TaskMaster AI API' });
});

// Main router mounting
app.use('/api', apiRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong inside the server command center' });
});

app.listen(PORT, () => {
  console.log(`🚀 TaskMaster AI backend engine running on port ${PORT}`);
});
