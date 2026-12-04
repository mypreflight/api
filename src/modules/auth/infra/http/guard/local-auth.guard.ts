import { Injectable } from '@nestjs/common';
import { SignInRequest } from '../request/sign-in.dto';
import { LOCAL_STRATEGY } from '../strategy/local.strategy';
import { ValidatedBodyAuthGuard } from './validated-body-auth.guard';

@Injectable()
export class LocalAuthGuard extends ValidatedBodyAuthGuard(
  LOCAL_STRATEGY,
  SignInRequest,
) {}
