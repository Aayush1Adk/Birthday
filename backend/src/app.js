import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authroutes.js';

const app = express();

app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  next();
});

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
 origin: [
      'https://localhost:5173',
      'http://localhost:5173',
      'https://localhost:5174',
      'http://localhost:5174',
      "https://birthday-psi-seven-36.vercel.app/"
    ],
    credentials: true,
  })
);

app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

export default app;