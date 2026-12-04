import { Request } from 'express';
import { GetUserDto } from '../../../../users/infra/http/request/get-user.dto';

export type VerifiedSignInRequest = Request & { user: GetUserDto };
