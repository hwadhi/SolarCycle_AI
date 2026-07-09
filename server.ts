import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { apiRouter } from './src/server/routes';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Centralized Request Logger
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(`[HTTP] ${req.method} ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`);
    });
    next();
  });

  // Mount API Endpoints
  app.use('/api', apiRouter);

  // Health check
  app.get('/api-health', (req: Request, res: Response) => {
    res.json({
      status: 'active',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      framework: 'Express + Vite Fullstack'
    });
  });

  // Serve static UI assets based on environment
  if (process.env.NODE_ENV !== 'production') {
    console.log('[Dev] Starting Vite development server middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    
    app.use(vite.middlewares);
  } else {
    console.log('[Prod] Serving static client files from /dist folder...');
    const distPath = path.join(process.cwd(), 'dist');
    
    // Serve static files
    app.use(express.static(distPath));
    
    // SPA fallback
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Error handling middleware
  app.use((err: any, req: Request, res: Response, next: any) => {
    console.error('[Unhandled Error]:', err);
    res.status(err.status || 500).json({
      error: 'An internal server error occurred',
      message: process.env.NODE_ENV !== 'production' ? err.message : undefined
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🚀 SolarCycle AI Dev Server Active on Port ${PORT}`);
    console.log(`🌍 Endpoint: http://localhost:${PORT}`);
    console.log(`====================================================`);
  });
}

startServer().catch(err => {
  console.error('CRITICAL: Server failed to start:', err);
  process.exit(1);
});
