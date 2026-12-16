import { User } from 'prisma/client/client';
import { UserRole } from '../../../../users/model/user-role.model';

export function isOperationsUser(user: Pick<User, 'role'> | null): boolean {
  return user?.role === UserRole.Operations;
}
