import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { UnauthorizedError } from '../../domain/errors';
import type { ITokenService, TokenPayload } from '../../domain/ports/ITokenService';

/**
 * JWT-backed implementation of ITokenService.
 */
export class JwtTokenService implements ITokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: SignOptions['expiresIn'] = '1d',
  ) {}

  sign(payload: TokenPayload): string {
    return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn });
  }

  verify(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret) as JwtPayload | string;
      if (
        typeof decoded === 'string' ||
        typeof decoded.userId !== 'string' ||
        typeof decoded.email !== 'string' ||
        (decoded.role !== 'USER' && decoded.role !== 'ADMIN')
      ) {
        throw new UnauthorizedError('Invalid or expired token', 'INVALID_TOKEN');
      }

      return {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError('Invalid or expired token', 'INVALID_TOKEN');
    }
  }
}
