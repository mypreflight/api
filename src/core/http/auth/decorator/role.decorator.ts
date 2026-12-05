import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../../modules/users/model/user-role.model';

export const ROLE_KEY = 'role';
export const Role = (...roles: UserRole[]) => SetMetadata(ROLE_KEY, roles);
