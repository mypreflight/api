import { randomToken, sha256Hex } from '../../../../core/utils/crypto';
import { randomInt } from 'node:crypto';
import {
  USER_CODE_ALPHABET,
  USER_CODE_LENGTH,
} from '../device-authorization.model';

export function generateDeviceCode(): string {
  return randomToken(32);
}

export function hashDeviceCode(deviceCode: string): string {
  return sha256Hex(deviceCode);
}

export function generateUserCode(): string {
  return Array.from(
    { length: USER_CODE_LENGTH },
    () => USER_CODE_ALPHABET[randomInt(USER_CODE_ALPHABET.length)],
  ).join('');
}
