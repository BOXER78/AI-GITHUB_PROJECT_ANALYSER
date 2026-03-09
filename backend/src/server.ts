// Triggering restart for .env update
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { RepoController } from './controllers/repo.controller';
import { AuthController } from './controllers/auth.controller';
import { authMiddleware } from './middleware/auth.middleware';

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT) : 3001;
const repoController = new RepoController();
const authController = new AuthController();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Request logger for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (req.method === 'POST') console.log('Body:', JSON.stringify(req.body));
    next();
});

// Routes
app.get('/', (req, res) => {
    res.send('GitHub Analyzer API is running. Use POST /api/analyze');
});

// Auth Routes
app.post('/api/auth/signup', (req, res) => authController.signup(req, res));
app.post('/api/auth/login', (req, res) => authController.login(req, res));

// Protected Analysis Route
app.post('/api/analyze', authMiddleware, (req, res, next) => {
    repoController.analyze(req, res).catch(next);
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

// Global Error Handler
app.use((err: any, req: any, res: any, next: any) => {
    console.error('UNCAUGHT ERROR:', err);
    res.status(500).json({
        error: 'Critical Server Error',
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
});
