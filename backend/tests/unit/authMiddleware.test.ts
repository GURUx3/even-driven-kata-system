import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { JwtTokenService } from '../../src/infrastructure/security/JwtTokenService';
import { authenticate, requireAdmin } from '../../src/presentation/middleware/authMiddleware';
import { errorHandler } from '../../src/presentation/middleware/errorHandler';

describe('Auth & RBAC Middleware', () => {
  const tokenService = new JwtTokenService('test-jwt-secret-key-at-least-32-chars', '1h');

  const createTestApp = () => {
    const app = express();
    app.get('/protected', authenticate(tokenService), (req, res) => {
      res.status(200).json({ user: req.user });
    });
    app.get('/admin-only', authenticate(tokenService), requireAdmin, (req, res) => {
      res.status(200).json({ ok: true, user: req.user });
    });
    app.use(errorHandler);
    return app;
  };

  it('rejects requests without an Authorization header with 401', async () => {
    const app = createTestApp();
    const res = await request(app).get('/protected');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects non-Bearer authorization headers with 401', async () => {
    const app = createTestApp();
    const res = await request(app).get('/protected').set('Authorization', 'Basic abc123');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects invalid or tampered JWT tokens with 401', async () => {
    const app = createTestApp();
    const res = await request(app).get('/protected').set('Authorization', 'Bearer invalid.jwt.token');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  it('attaches authenticated user payload on valid Bearer token', async () => {
    const app = createTestApp();
    const token = tokenService.sign({
      userId: 'user-42',
      email: 'alice@example.com',
      role: 'USER',
    });

    const res = await request(app).get('/protected').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      userId: 'user-42',
      email: 'alice@example.com',
      role: 'USER',
    });
  });

  it('rejects non-ADMIN users on admin-only routes with 403', async () => {
    const app = createTestApp();
    const userToken = tokenService.sign({
      userId: 'user-1',
      email: 'user@example.com',
      role: 'USER',
    });

    const res = await request(app).get('/admin-only').set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('allows ADMIN users on admin-only routes', async () => {
    const app = createTestApp();
    const adminToken = tokenService.sign({
      userId: 'admin-1',
      email: 'admin@example.com',
      role: 'ADMIN',
    });

    const res = await request(app).get('/admin-only').set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
