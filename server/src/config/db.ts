import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../utils/logger';

let transactionsSupported = false;

export const supportsTransactions = (): boolean => transactionsSupported;

export async function connectDatabase(): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', err));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  // Detect replica set / transaction support once, so vote recording can degrade
  // gracefully on a standalone dev mongod while still being safe in production.
  try {
    const admin = mongoose.connection.db!.admin();
    const status = await admin.command({ hello: 1 });
    transactionsSupported = Boolean(status.setName) || Boolean(status.msg === 'isdbgrid');
  } catch {
    transactionsSupported = false;
  }

  if (!transactionsSupported) {
    logger.warn(
      'MongoDB is NOT running as a replica set. Multi-document transactions are disabled. ' +
        'Vote atomicity will rely on unique indexes only. Use a replica set in production.',
    );
  } else {
    logger.info('MongoDB transactions are available.');
  }

  return mongoose;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
