import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { GetUserDto } from '../../../../users/infra/http/request/get-user.dto';
import { VerifyCredentialsQuery } from '../../../application/query/verify-credentials.query';

export const LOCAL_STRATEGY = 'local';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, LOCAL_STRATEGY) {
  constructor(private readonly queryBus: QueryBus) {
    super({ usernameField: 'email', passwordField: 'password' });
  }

  validate(email: string, password: string): Promise<GetUserDto> {
    return this.queryBus.execute(new VerifyCredentialsQuery(email, password));
  }
}
