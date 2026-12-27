import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignInAction } from './infra/http/action/sign-in.action';
import { RefreshTokenAction } from './infra/http/action/refresh-token.action';
import { SignOutAction } from './infra/http/action/sign-out.action';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import {
  AccessTokenGuard,
  JwtTokenGuard,
  RefreshTokenGuard,
} from '../../core/http/auth/guard/jwt-token.guard';
import { JwtAccessStrategy } from '../../core/http/auth/strategy/jwt-access.strategy';
import { JwtRefreshStrategy } from '../../core/http/auth/strategy/jwt-refresh.strategy';
import { LocalStrategy } from './infra/http/strategy/local.strategy';
import { GoogleStrategy } from './infra/http/strategy/google.strategy';
import { DiscordStrategy } from './infra/http/strategy/discord.strategy';
import { GoogleAccountStrategy } from './infra/http/strategy/google-account.strategy';
import { DiscordAccountStrategy } from './infra/http/strategy/discord-account.strategy';
import { DeviceCodeStrategy } from './infra/http/strategy/device-code.strategy';
import { MapsCodeStrategy } from './infra/http/strategy/maps-code.strategy';
import { VerifyGoogleAccountHandler } from './application/query/verify-google-account.query';
import { VerifyDiscordAccountHandler } from './application/query/verify-discord-account.query';
import { VerifyGoogleSignInHandler } from './application/query/verify-google-sign-in.query';
import { VerifyDiscordSignInHandler } from './application/query/verify-discord-sign-in.query';
import { VerifyCredentialsHandler } from './application/query/verify-credentials.query';
import {
  JWT_ALGORITHM,
  JwtTokenVerifier,
} from '../../core/http/auth/jwt-token.verifier';
import { RolesGuard } from '../../core/http/auth/guard/roles.guard';
import { PrismaModule } from '../../core/provider/prisma/prisma.module';
import { SessionRepository } from './infra/database/repository/session.repository';
import { GoogleModule } from '../../core/provider/google/google.module';
import { DiscordModule } from '../../core/provider/discord/discord.module';
import { GoogleSignInAction } from './infra/http/action/google-sign-in.action';
import { LinkGoogleAccountAction } from './infra/http/action/link-google-account.action';
import { UnlinkGoogleAccountAction } from './infra/http/action/unlink-google-account.action';
import { DiscordSignInAction } from './infra/http/action/discord-sign-in.action';
import { LinkDiscordAccountAction } from './infra/http/action/link-discord-account.action';
import { UnlinkDiscordAccountAction } from './infra/http/action/unlink-discord-account.action';
import { GetDiscordServerMembershipAction } from './infra/http/action/get-discord-server-membership.action';
import { SessionService } from './infra/service/session.service';
import { SignInHandler } from './application/command/sign-in.command';
import { LinkGoogleAccountHandler } from './application/command/link-google-account.command';
import { UnlinkGoogleAccountHandler } from './application/command/unlink-google-account.command';
import { LinkDiscordAccountHandler } from './application/command/link-discord-account.command';
import { UnlinkDiscordAccountHandler } from './application/command/unlink-discord-account.command';
import { GetDiscordServerMembershipHandler } from './application/query/get-discord-server-membership.query';
import { RefreshTokenHandler } from './application/command/refresh-token.command';
import { SignOutHandler } from './application/command/sign-out.command';
import { SignOutEverywhereHandler } from './application/command/sign-out-everywhere.command';
import { SignOutOtherSessionsHandler } from './application/command/sign-out-other-sessions.command';
import { ClientGuard } from '../../core/http/auth/guard/client.guard';
import { DeviceAuthorizationRepository } from './infra/database/repository/device-authorization.repository';
import { StartDeviceAuthorizationAction } from './infra/http/action/start-device-authorization.action';
import { RedeemDeviceAuthorizationAction } from './infra/http/action/redeem-device-authorization.action';
import { GetDeviceAuthorizationAction } from './infra/http/action/get-device-authorization.action';
import { ApproveDeviceAuthorizationAction } from './infra/http/action/approve-device-authorization.action';
import { DenyDeviceAuthorizationAction } from './infra/http/action/deny-device-authorization.action';
import { StartMapsAuthorizationAction } from './infra/http/action/start-maps-authorization.action';
import { RedeemMapsAuthorizationAction } from './infra/http/action/redeem-maps-authorization.action';
import { ListSessionsAction } from './infra/http/action/list-sessions.action';
import { RevokeSessionAction } from './infra/http/action/revoke-session.action';
import { StartDeviceAuthorizationHandler } from './application/command/start-device-authorization.command';
import { RedeemDeviceAuthorizationHandler } from './application/command/redeem-device-authorization.command';
import { DecideDeviceAuthorizationHandler } from './application/command/decide-device-authorization.command';
import { GetDeviceAuthorizationHandler } from './application/query/get-device-authorization.query';
import { StartMapsAuthorizationHandler } from './application/command/start-maps-authorization.command';
import { RedeemMapsAuthorizationHandler } from './application/command/redeem-maps-authorization.command';
import { MapsAuthorizationRepository } from './infra/database/repository/maps-authorization.repository';
import { ListSessionsHandler } from './application/query/list-sessions.query';
import { RevokeSessionHandler } from './application/command/revoke-session.command';

@Module({
  controllers: [
    SignInAction,
    GoogleSignInAction,
    LinkGoogleAccountAction,
    UnlinkGoogleAccountAction,
    DiscordSignInAction,
    LinkDiscordAccountAction,
    UnlinkDiscordAccountAction,
    GetDiscordServerMembershipAction,
    RefreshTokenAction,
    SignOutAction,
    StartDeviceAuthorizationAction,
    RedeemDeviceAuthorizationAction,
    GetDeviceAuthorizationAction,
    ApproveDeviceAuthorizationAction,
    DenyDeviceAuthorizationAction,
    StartMapsAuthorizationAction,
    RedeemMapsAuthorizationAction,
    ListSessionsAction,
    RevokeSessionAction,
  ],
  providers: [
    SessionRepository,
    DeviceAuthorizationRepository,
    MapsAuthorizationRepository,
    SessionService,
    SignInHandler,
    LinkGoogleAccountHandler,
    UnlinkGoogleAccountHandler,
    LinkDiscordAccountHandler,
    UnlinkDiscordAccountHandler,
    GetDiscordServerMembershipHandler,
    RefreshTokenHandler,
    SignOutHandler,
    SignOutEverywhereHandler,
    SignOutOtherSessionsHandler,
    StartDeviceAuthorizationHandler,
    RedeemDeviceAuthorizationHandler,
    DecideDeviceAuthorizationHandler,
    GetDeviceAuthorizationHandler,
    StartMapsAuthorizationHandler,
    RedeemMapsAuthorizationHandler,
    ListSessionsHandler,
    RevokeSessionHandler,
    JwtTokenVerifier,
    JwtAccessStrategy,
    JwtRefreshStrategy,
    LocalStrategy,
    GoogleStrategy,
    DiscordStrategy,
    GoogleAccountStrategy,
    DiscordAccountStrategy,
    DeviceCodeStrategy,
    MapsCodeStrategy,
    VerifyCredentialsHandler,
    VerifyGoogleSignInHandler,
    VerifyDiscordSignInHandler,
    VerifyGoogleAccountHandler,
    VerifyDiscordAccountHandler,
    AccessTokenGuard,
    RefreshTokenGuard,
    { provide: APP_GUARD, useClass: JwtTokenGuard },
    { provide: APP_GUARD, useClass: ClientGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  imports: [
    PassportModule,
    UsersModule,
    PrismaModule,
    GoogleModule,
    DiscordModule,
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        privateKey: config.getOrThrow<string>('JWT_PRIVATE_KEY'),
        publicKey: config.getOrThrow<string>('JWT_PUBLIC_KEY'),
        signOptions: {
          algorithm: JWT_ALGORITHM,
        },
      }),
    }),
  ],
})
export class AuthModule {}
