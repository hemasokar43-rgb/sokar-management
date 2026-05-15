import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from '@config/env';
import { apiLimiter } from '@middleware/rateLimiter';
import { errorHandler } from '@middleware/errorHandler';
import authRoutes from '@modules/auth/auth.routes';
import usersRoutes from '@modules/users/users.routes';
import studentsRoutes from '@modules/students/students.routes';
import instructorsRoutes from '@modules/instructors/instructors.routes';
import coursesRoutes from '@modules/courses/courses.routes';
import paymentsRoutes from '@modules/payments/payments.routes';
import crmRoutes from '@modules/crm/crm.routes';
import certificatesRoutes from '@modules/certificates/certificates.routes';
import analyticsRoutes from '@modules/analytics/analytics.routes';

const app = express();

app.use(helmet());
app.use(cors({
  origin: env.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', apiLimiter);

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'LMS API is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/instructors', instructorsRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(env.port, () => {
    console.log(`LMS API listening on http://localhost:${env.port}`);
  });
}

export default app;
