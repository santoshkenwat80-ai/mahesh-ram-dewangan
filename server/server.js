import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './server/routes/auth.js';
import productRoutes from './server/routes/products.js';
import sareeRoutes from './server/routes/sarees.js';
import reviewRoutes from './server/routes/reviews.js';
import categoryRoutes from './server/routes/categories.js';
import couponRoutes from './server/routes/coupons.js';
import orderRoutes from './server/routes/orders.js';
import paymentRoutes from './server/routes/payments.js';
import adminRoutes from './server/routes/admin.js';
import heroSlidesRoutes from './server/routes/heroSlides.js';
import uploadsRoutes from './server/routes/uploads.js';
import { connectMongoDB } from './server/config/db.js';
import { pushAdminNotice } from './server/utils/notices.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Connect to MongoDB Atlas (falls back cleanly to data/database.json if MONGO_URI is not set)
connectMongoDB().catch(console.error);

// Middlewares
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sarees', sareeRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hero-slides', heroSlidesRoutes);
app.use('/api/uploads', uploadsRoutes);

app.post('/api/newsletter/subscribe', async (req, res) => {
  const { email, preferences } = req.body || {};
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }

  try {
    const dbPath = path.join(__dirname, 'data', 'database.json');
    if (fs.existsSync(dbPath)) {
      const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
      if (!db.newsletterSubscribers) db.newsletterSubscribers = [];
      const cleanEmail = email.toLowerCase().trim();
      const existingIdx = db.newsletterSubscribers.findIndex((sub) =>
        typeof sub === 'string' ? sub.toLowerCase() === cleanEmail : sub.email?.toLowerCase() === cleanEmail
      );
      const subscriberData = {
        email: cleanEmail,
        preferences:
          Array.isArray(preferences) && preferences.length > 0
            ? preferences
            : ['Tussar Silk', 'Banarasi Silk', 'Kanjivaram Silk'],
        subscribedAt: new Date().toISOString(),
        source: 'footer_newsletter_section',
      };
      if (existingIdx === -1) {
        db.newsletterSubscribers.push(subscriberData);
      } else {
        db.newsletterSubscribers[existingIdx] = subscriberData;
      }
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
    }
  } catch (e) {
    console.warn('Newsletter file save notice:', e);
  }

  await pushAdminNotice({
    type: 'NEWSLETTER',
    title: 'New Newsletter Subscriber',
    message: `${email.toLowerCase().trim()} subscribed for new handloom updates.`,
    severity: 'info',
    link: '/admin/users',
    image: '/images/saree_banarasi_blue_1791699014715.jpg',
  });

  res.json({
    success: true,
    message: 'Dhanyavaad! You have joined Maheshram Dewangan & Bros. newsletter for handloom collections.',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Maheshram Dewangan & Bros. Pure JavaScript MERN Backend',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Serve static images & CMS uploads
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/assets/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✨ Maheshram Dewangan & Bros. MERN Backend running at http://localhost:${PORT}`);
  console.log(`📡 API Health: http://localhost:${PORT}/api/health`);
});
