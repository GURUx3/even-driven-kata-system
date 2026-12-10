import { describe, expect, it } from 'vitest';
import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../src/domain/errors';

describe('Domain Error Hierarchy', () => {
  it('creates a ValidationError with default code and optional details', () => {
    const details = [{ field: 'tickets', message: 'Must be at least 1' }];
    const error = new ValidationError('Invalid ticket count', 'INVALID_TICKET_COUNT', details);

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('ValidationError');
    expect(error.message).toBe('Invalid ticket count');
    expect(error.code).toBe('INVALID_TICKET_COUNT');
    expect(error.details).toEqual(details);
  });

  it('provides sensible default error codes for each domain error subclass', () => {
    expect(new ValidationError('bad input').code).toBe('VALIDATION_ERROR');
    expect(new UnauthorizedError('missing token').code).toBe('UNAUTHORIZED');
    expect(new ForbiddenError('admin only').code).toBe('FORBIDDEN');
    expect(new NotFoundError('event missing').code).toBe('NOT_FOUND');
    expect(new ConflictError('duplicate code').code).toBe('CONFLICT');
  });

  it('preserves prototype chain for instanceof checks', () => {
    expect(new UnauthorizedError('auth failed')).toBeInstanceOf(DomainError);
    expect(new ForbiddenError('forbidden')).toBeInstanceOf(DomainError);
    expect(new NotFoundError('not found')).toBeInstanceOf(DomainError);
    expect(new ConflictError('conflict')).toBeInstanceOf(DomainError);
  });
});
