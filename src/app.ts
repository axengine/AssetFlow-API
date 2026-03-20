import express from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { apiLimiter } from './middleware/rate-limit.middleware';
import { operationLog } from './middleware/operation-log.middleware';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import deviceRoutes from './routes/device.routes';
import workOrderRoutes from './routes/work-order.routes';
import { setupSwagger } from './config/swagger';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(operationLog);
app.use('/api/', apiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/work-orders', workOrderRoutes);

setupSwagger(app);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
