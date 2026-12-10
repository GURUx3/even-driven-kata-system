import { describe, expect, it } from 'vitest';
import { UnauthorizedError } from '../../src/domain/errors';
import { BcryptPasswordHasher } from '../../src/infrastructure/security/BcryptPasswordHasher';
import { JwtTokenService } from '../../src/infrastructure/security/JwtTokenService';

describe('Security Infrastructure Adapters', () => {
  it('BcryptPasswordHasher hashes and verifies passwords', async () => {
    const hasher = new BcryptPasswordHasher(4);
    const hash = await hasher.hash('MySecret123!');

    expect(hash).not.toBe('MySecret123!');
    expect(await hasher.compare('MySecret123!', hash)).toBe(true);
    expect(await hasher.compare('WrongSecret!', hash)).toBe(false);
  });

  it('JwtTokenService signs and verifies payloads and throws UnauthorizedError on bad token', () => {
    const jwtService = new JwtTokenService('unit-test-secret-32-chars-minimum', '1h');
    const token = jwtService.sign({
      userId: 'u-1',
      email: 'u1@example.com',
      role: 'ADMIN',
    });

    const decoded = jwtService.verify(token);
    expect(decoded).toEqual({
      userId: 'u-1',
      email: 'u1@example.com',
      role: 'ADMIN',
    });

    expect(() => jwtService.verify('not-a-valid-jwt')).toThrow(UnauthorizedError);
  });
});
