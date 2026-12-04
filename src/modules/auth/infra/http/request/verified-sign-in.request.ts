import { Request } from 'express';
import { GetUserDto } from '../../../../users/infra/http/request/get-user.dto';
import { AuthorizedRequest } from '../../../../../core/http/request/authorized.request';
import { GoogleIdentity } from '../../../../../core/provider/google/type/google-identity.types';
import { DiscordAccount } from '../../../application/query/verify-discord-account.query';
import { DeviceSignIn } from '../../../application/command/redeem-device-authorization.command';

export type VerifiedSignInRequest = Request & { user: GetUserDto };

export type DeviceSignInRequest = Request & { user: DeviceSignIn };

export type GoogleAccountRequest = AuthorizedRequest & {
  googleAccount: GoogleIdentity;
};

export type DiscordAccountRequest = AuthorizedRequest & {
  discordAccount: DiscordAccount;
};
