import { isUniqueConstraintViolation } from './unique-constraint';

describe('isUniqueConstraintViolation', () => {
  it('recognises the Prisma unique constraint code', () => {
    expect(isUniqueConstraintViolation({ code: 'P2002' })).toBe(true);
  });

  it.each([{ code: 'P2025' }, new Error('P2002'), null, 'P2002'])(
    'ignores anything else: %p',
    (error) => {
      expect(isUniqueConstraintViolation(error)).toBe(false);
    },
  );
});
