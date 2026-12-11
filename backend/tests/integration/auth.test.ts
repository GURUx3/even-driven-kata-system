import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createTestPrismaClient, resetTestDatabase } from '../helpers/testDb';

describe('Auth API Integration (/api/auth)', () => {
  const prisma = createTestPrismaClient();
  const app = createApp({ prisma });

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetTestDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, persists hashed password in SQLite, and returns JWT', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'Alice@Example.com',
        password: 'StrongPassword123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual({
        id: expect.any(String),
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(res.body.user.passwordHash).toBeUndefined();

      const stored = await prisma.user.findUnique({ where: { email: 'alice@example.com' } });
      expect(stored).not.toBeNull();
      expect(stored?.passwordHash).not.toBe('StrongPassword123!');
    });

    it('ignores client-supplied role to prevent privilege escalation', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Eve',
        email: 'eve@example.com',
        password: 'StrongPassword123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('USER');
    });

    it('returns 400 Bad Request for invalid registration fields', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: 'short',
      });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(Array.isArray(res.body.error.details)).toBe(true);
    });

    it('returns 409 Conflict when registering an already-used email', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'AnotherPassword123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_ALREADY_EXISTS');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });
    });

    it('returns 200 OK with user and JWT for valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual({
        id: expect.any(String),
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
    });

    it('returns 400 Bad Request for malformed login payload', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'invalid',
        password: '',
      });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 401 Unauthorized for wrong password or unknown email', async () => {
      const wrongPassword = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'WrongPassword123!',
      });
      expect(wrongPassword.status).toBe(401);
      expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');

      const unknownEmail = await request(app).post('/api/auth/login').send({
        email: 'ghost@example.com',
        password: 'StrongPassword123!',
      });
      expect(unknownEmail.status).toBe(401);
      expect(unknownEmail.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });
});
