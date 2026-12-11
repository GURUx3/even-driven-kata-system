import type { PrismaClient } from '@prisma/client';
import cors from 'cors';
import express, { type Express } from 'express';
import type { SignOptions } from 'jsonwebtoken';
import { BookingService } from './application/services/BookingService';
import { AuthService } from './application/services/AuthService';
import { EventService } from './application/services/EventService';
import { prisma as defaultPrisma } from './infrastructure/database/prisma';
import { PrismaUnitOfWork } from './infrastructure/database/PrismaUnitOfWork';
import { PrismaBookingRepository } from './infrastructure/repositories/PrismaBookingRepository';
import { PrismaEventRepository } from './infrastructure/repositories/PrismaEventRepository';
import { PrismaUserRepository } from './infrastructure/repositories/PrismaUserRepository';
import { BcryptPasswordHasher } from './infrastructure/security/BcryptPasswordHasher';
import { JwtTokenService } from './infrastructure/security/JwtTokenService';
import { createAuthRouter } from './presentation/routes/authRoutes';
import { createBookingRouter } from './presentation/routes/bookingRoutes';
import { createEventRouter } from './presentation/routes/eventRoutes';
import { errorHandler, notFoundHandler } from './presentation/middleware/errorHandler';

interface AppOptions {
  prisma?: PrismaClient;
  clock?: () => Date;
}

function resolveJwtExpiration(value: string | undefined): SignOptions['expiresIn'] {
  if (value === undefined) {
    return '1d';
  }

  if (!/^\d+(?:ms|s|m|h|d|w|y)$/.test(value)) {
    throw new Error('JWT_EXPIRES_IN must be a positive number followed by a time unit');
  }

  return value as SignOptions['expiresIn'];
}

/**
 * Composition root for the Express application.
 */
export function createApp(options: AppOptions = {}): Express {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET must be configured');
  }

  const userRepository = new PrismaUserRepository(options.prisma ?? defaultPrisma);
  const tokenService = new JwtTokenService(
    jwtSecret,
    resolveJwtExpiration(process.env.JWT_EXPIRES_IN),
  );
  const authService = new AuthService(
    userRepository,
    new BcryptPasswordHasher(),
    tokenService,
  );
  const database = options.prisma ?? defaultPrisma;
  const eventRepository = new PrismaEventRepository(database);
  const bookingRepository = new PrismaBookingRepository(database);
  const eventService = new EventService(eventRepository, options.clock);
  const bookingService = new BookingService(
    new PrismaUnitOfWork(database),
    bookingRepository,
    eventRepository,
    options.clock,
  );
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/events', createEventRouter(eventService, bookingService, tokenService));
  app.use('/api/bookings', createBookingRouter(bookingService, tokenService));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
