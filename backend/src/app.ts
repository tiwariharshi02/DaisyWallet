import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import routes from './routes/index.js';

const app = express();

// Request logging (Morgan)
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Security
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(globalRateLimiter);

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Root health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      service: 'DaisyWallet API',
      status: 'ok',
      version: '1.0.0',
      phase: 1,
    },
  });
});

// API routes
app.use('/api/v1', routes);

// 404 + error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
