import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import authRoutes from './src/server/authRoutes';
import { initializeDatabase } from './src/server/db';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // Initialize Database (MongoDB Atlas if URI present, or embedded persistent JSON db fallback)
  await initializeDatabase();

  // API Routes FIRST
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'SecureAuth Hub API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);

  // Global API Error Handler
  app.use('/api/*', (err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API Error:', err);
    res.status(err.status || 500).json({
      success: false,
      error: err.message || 'Internal Server Error',
    });
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=========================================`);
    console.log(`🛡️  SecureAuth Hub Server Running`);
    console.log(`🌐  URL: http://0.0.0.0:${PORT}`);
    console.log(`🔑  API Prefix: /api/auth`);
    console.log(`=========================================`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SecureAuth Hub Server:', err);
});
