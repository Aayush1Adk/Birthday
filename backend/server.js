import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import app from './src/app.js';
import connectDB from './src/db/db.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

const keyPath = path.join(__dirname, 'certs', 'key.pem');
const certPath = path.join(__dirname, 'certs', 'cert.pem');

async function start() {
  await connectDB();

  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    const options = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    };

    https.createServer(options, app).listen(PORT, () => {
      console.log(`HTTPS server running at https://localhost:${PORT}`);
    });
  } else {
    console.warn('\n⚠️  SSL certificates not found in backend/certs/');
    console.warn('Run these commands first:\n');
    console.warn('  cd backend/certs');
    console.warn('  npx mkcert -install');
    console.warn('  npx mkcert -key-file key.pem -cert-file cert.pem localhost 127.0.0.1\n');
    console.warn('Falling back to HTTP (camera/mic may be blocked in browsers).\n');

    http.createServer(app).listen(PORT, () => {
      console.log(`HTTP server running at http://localhost:${PORT}`);
    });
  }
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});