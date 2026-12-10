import { describe, expect, it } from 'vitest';
import { AuthService } from '../../src/application/services/AuthService';
import { ConflictError, UnauthorizedError } from '../../src/domain/errors';
import type { CreateUserData, User } from '../../src/domain/entities/User';
import type { IPasswordHasher } from '../../src/domain/ports/IPasswordHasher';
import type { ITokenService, TokenPayload } from '../../src/domain/ports/ITokenService';
import type { IUserRepository } from '../../src/domain/ports/IUserRepository';

class FakeUserRepository implements IUserRepository {
  public users: User[] = [];
  private seq = 1;

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((u) => u.email === email) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((u) => u.id === id) ?? null;
  }

  async create(data: CreateUserData): Promise<User> {
    const user: User = {
      id: `user-${this.seq++}`,
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role ?? 'USER',
      createdAt: new Date('2026-12-11T00:00:00.000Z'),
    };
    this.users.push(user);
    return user;
  }
}

class FakePasswordHasher implements IPasswordHasher {
  async hash(plainText: string): Promise<string> {
    return `hashed:${plainText}`;
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plainText}`;
  }
}

class FakeTokenService implements ITokenService {
  sign(payload: TokenPayload): string {
    return `token:${payload.userId}:${payload.role}`;
  }

  verify(token: string): TokenPayload {
    const [, userId, role] = token.split(':');
    return { userId, email: 'test@example.com', role: role as TokenPayload['role'] };
  }
}

describe('AuthService', () => {
  const createSut = () => {
    const userRepo = new FakeUserRepository();
    const passwordHasher = new FakePasswordHasher();
    const tokenService = new FakeTokenService();
    const authService = new AuthService(userRepo, passwordHasher, tokenService);
    return { authService, userRepo };
  };

  describe('register', () => {
    it('registers a new user with hashed password, normalized email, USER role, and JWT', async () => {
      const { authService, userRepo } = createSut();

      const result = await authService.register({
        name: '  Alice Johnson  ',
        email: '  Alice@Example.com ',
        password: 'StrongPassword123!',
      });

      expect(result).toEqual({
        user: {
          id: 'user-1',
          name: 'Alice Johnson',
          email: 'alice@example.com',
          role: 'USER',
        },
        token: 'token:user-1:USER',
      });

      expect(userRepo.users).toHaveLength(1);
      expect(userRepo.users[0].passwordHash).toBe('hashed:StrongPassword123!');
      expect((result.user as unknown as Record<string, unknown>).passwordHash).toBeUndefined();
    });

    it('rejects duplicate email registration (case-insensitive) with ConflictError', async () => {
      const { authService } = createSut();

      await authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });

      await expect(
        authService.register({
          name: 'Alice Two',
          email: 'ALICE@example.com',
          password: 'AnotherPassword123!',
        }),
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('login', () => {
    it('authenticates valid credentials and returns public user and JWT', async () => {
      const { authService } = createSut();

      await authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });

      const result = await authService.login({
        email: ' ALICE@Example.com ',
        password: 'StrongPassword123!',
      });

      expect(result).toEqual({
        user: {
          id: 'user-1',
          name: 'Alice',
          email: 'alice@example.com',
          role: 'USER',
        },
        token: 'token:user-1:USER',
      });
    });

    it('rejects unknown email with UnauthorizedError', async () => {
      const { authService } = createSut();

      await expect(
        authService.login({
          email: 'nobody@example.com',
          password: 'StrongPassword123!',
        }),
      ).rejects.toThrow(UnauthorizedError);
    });

    it('rejects wrong password with UnauthorizedError', async () => {
      const { authService } = createSut();

      await authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });

      await expect(
        authService.login({
          email: 'alice@example.com',
          password: 'WrongPassword!',
        }),
      ).rejects.toThrow(UnauthorizedError);
    });
  });
});
