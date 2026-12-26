import express from 'express';
import cors from 'cors';
import path from 'path';
import os from 'os';
import http from 'http';
import https from 'https';
import fs from 'fs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { initDB } from './config/db.js';
import { getOrCreateSSLCert } from './config/ssl.js';

import authRoutes from './routes/auth.routes.js';
import studentRoutes from './routes/student.routes.js';
import staffRoutes from './routes/staff.routes.js';
import departmentRoutes from './routes/department.routes.js';
import courseRoutes from './routes/course.routes.js';
import documentRoutes from './routes/document.routes.js';
import feesRoutes from './routes/fees.routes.js';
import noticesRoutes from './routes/notices.routes.js';
import verifyRoutes from './routes/verify.routes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend across any local port or Wi-Fi IP
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));
app.options('*', cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/notices', noticesRoutes);
app.use('/api/verify', verifyRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'College Student Information Management System API',
    timestamp: new Date().toISOString()
  });
});

// Serve production frontend build directly for lightning-fast mobile loading
const frontendDist = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  
  // Direct route for student verification page
  app.get('/verify/:studentId', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });

  // SPA fallback for all other frontend pages
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// Initialize database and start listening
async function startServer() {
  try {
    await initDB();

    // Dynamically detect local Wi-Fi IP for terminal display
    const interfaces = os.networkInterfaces();
    let displayIp = 'localhost';
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          if (name.toLowerCase().includes('wi-fi') || name.toLowerCase().includes('wlan')) {
            displayIp = iface.address;
            break;
          }
          if (displayIp === 'localhost') displayIp = iface.address;
        }
      }
    }

    const HTTPS_PORT = process.env.HTTPS_PORT || 5443;

    // 1. Start HTTP Server (Port 5000) - Instant Fast QR Load
    const httpServer = http.createServer(app);
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`==================================================================`);
      console.log(`🚀 College Student Information Management System Backend Running`);
      console.log(`📡 Local HTTP:       http://localhost:${PORT}`);
      console.log(`⚡ Fast Mobile Wi-Fi: http://${displayIp}:${PORT}`);
      console.log(`🗄️ Database:         MySQL (XAMPP localhost:3306/college_sims_db)`);
    });

    // 2. Start HTTPS Server (Port 5443) - SSL / TLS Secure License
    try {
      const ssl = await getOrCreateSSLCert();
      const httpsServer = https.createServer({ key: ssl.key, cert: ssl.cert }, app);
      httpsServer.listen(HTTPS_PORT, '0.0.0.0', () => {
        console.log(`🔒 Secure SSL HTTPS: https://${displayIp}:${HTTPS_PORT}`);
        console.log(`==================================================================`);
      });
    } catch (sslErr) {
      console.warn('[SSL Warning] Could not start HTTPS server:', sslErr.message);
      console.log(`==================================================================`);
    }

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
