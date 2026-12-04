import { Injectable } from '@nestjs/common';
import { GoogleSignInRequest } from '../request/google-sign-in.dto';
import { GOOGLE_STRATEGY } from '../strategy/google.strategy';
import { ValidatedBodyAuthGuard } from './validated-body-auth.guard';

@Injectable()
export class GoogleAuthGuard extends ValidatedBodyAuthGuard(
  GOOGLE_STRATEGY,
  GoogleSignInRequest,
) {}
