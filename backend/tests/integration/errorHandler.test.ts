import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from '../../src/app';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../src/domain/errors';
import { errorHandler } from '../../src/presentation/middleware/errorHandler';

describe('Central Error Handling Middleware & App Health', () => {
  const buildTestExpress = () => {
    const app = express();
    app.get('/validation', () => {
      throw new ValidationError('Tickets must be >= 1', 'INVALID_TICKETS', { min: 1 });
    });
    app.get('/unauthorized', () => {
      throw new UnauthorizedError('Token expired', 'TOKEN_EXPIRED');
    });
    app.get('/forbidden', () => {
      throw new ForbiddenError('Admin role required', 'ADMIN_REQUIRED');
    });
    app.get('/not-found', () => {
      throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
    });
    app.get('/conflict', () => {
      throw new ConflictError('Event code already exists', 'DUPLICATE_EVENT_CODE');
    });
    app.get('/zod', () => {
      z.object({ tickets: z.number().int().min(1) }).parse({ tickets: 0 });
    });
    app.get('/unexpected', () => {
      throw new Error('Sensitive database connection string leak');
    });
    app.use(errorHandler);
    return app;
  };

  it('maps domain errors to consistent JSON responses and HTTP statuses', async () => {
    const app = buildTestExpress();

    const validationRes = await request(app).get('/validation');
    expect(validationRes.status).toBe(400);
    expect(validationRes.body).toEqual({
      error: {
        code: 'INVALID_TICKETS',
        message: 'Tickets must be >= 1',
        details: { min: 1 },
      },
    });

    const unauthRes = await request(app).get('/unauthorized');
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body).toEqual({
      error: { code: 'TOKEN_EXPIRED', message: 'Token expired' },
    });

    const forbiddenRes = await request(app).get('/forbidden');
    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body).toEqual({
      error: { code: 'ADMIN_REQUIRED', message: 'Admin role required' },
    });

    const notFoundRes = await request(app).get('/not-found');
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body).toEqual({
      error: { code: 'EVENT_NOT_FOUND', message: 'Event not found' },
    });

    const conflictRes = await request(app).get('/conflict');
    expect(conflictRes.status).toBe(409);
    expect(conflictRes.body).toEqual({
      error: { code: 'DUPLICATE_EVENT_CODE', message: 'Event code already exists' },
    });
  });

  it('maps ZodError to 400 VALIDATION_ERROR with issue details', async () => {
    const app = buildTestExpress();
    const res = await request(app).get('/zod');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toBe('Validation failed');
    expect(Array.isArray(res.body.error.details)).toBe(true);
    expect(res.body.error.details[0]).toMatchObject({ path: 'tickets' });
  });

  it('masks unexpected errors as 500 without leaking internal messages', async () => {
    const app = buildTestExpress();
    const res = await request(app).get('/unexpected');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    });
  });

  it('exposes /api/health and returns structured 404 for unknown routes', async () => {
    const app = createApp();

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body).toMatchObject({ status: 'ok' });

    const missingRes = await request(app).get('/api/does-not-exist');
    expect(missingRes.status).toBe(404);
    expect(missingRes.body).toEqual({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Route GET /api/does-not-exist not found',
      },
    });
  });
});
