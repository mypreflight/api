import { UserRole } from '../../../../users/model/user-role.model';

export function isOperationsUser(user: { role: string } | null): boolean {
  return user?.role === UserRole.Operations;
}
