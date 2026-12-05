import { USER_CODE_LENGTH } from '../device-authorization.model';

export function normalizeUserCode(userCode: string): string {
  return userCode.toUpperCase().replace(/[\s-]/g, '');
}

export function formatUserCode(userCode: string): string {
  const half = USER_CODE_LENGTH / 2;

  return `${userCode.slice(0, half)}-${userCode.slice(half)}`;
}
