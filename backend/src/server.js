import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import authRoutes from './routes/auth.js';
import clientRoutes from './routes/clients.js';
import factureRoutes from './routes/factures.js';
import livraisonRoutes from './routes/livraisons.js';
import camionRoutes from './routes/camions.js';
import dashboardRoutes from './routes/dashboard.js';
import statsRoutes from './routes/stats.js';
import notificationRoutes from './routes/notifications.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/factures', factureRoutes);
app.use('/api/livraisons', livraisonRoutes);
app.use('/api/camions', camionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Sebri Group API is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
