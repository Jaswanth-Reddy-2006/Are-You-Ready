import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { initializeSockets } from './sockets';
import { errorHandler } from './middlewares/error.middleware';
import { env } from './config/env';

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(helmet());
app.use(express.json());

// Sockets
initializeSockets(httpServer);

// Routes — Auth (lazy, won't crash if DB is unavailable)
app.use('/api/auth', async (req, res, next) => {
  try {
    const authRoutes = (await import('./modules/auth/auth.routes')).default;
    authRoutes(req, res, next);
  } catch (err) {
    console.warn('⚠️  Auth routes unavailable (database not connected)');
    res.status(503).json({ error: 'Auth service unavailable — database not connected' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'api', port: env.PORT });
});

// Reports
app.get('/api/reports/:id', async (req, res) => {
  try {
    const { ReportService } = await import('./modules/report/report.service');
    const service = new ReportService();
    const report = await service.generateInterviewReport(req.params.id);
    res.json(report);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

// Error Handling
app.use(errorHandler);

const PORT = parseInt(env.PORT, 10);
httpServer.listen(PORT, () => {
  console.log(`🚀 API Server listening on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Socket: ws://localhost:${PORT}/socket.io/`);
});
