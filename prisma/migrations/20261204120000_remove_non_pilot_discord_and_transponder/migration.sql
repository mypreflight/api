UPDATE "user"
SET
    "discordId" = NULL,
    "discordUsername" = NULL,
    "discordGlobalName" = NULL,
    "discordAvatar" = NULL
WHERE "role" <> 'CabinCrew'
  AND "discordId" IS NOT NULL;

DELETE FROM "jwt_refresh_token" AS token
USING "user" AS account
WHERE token."userId" = account."id"
  AND account."role" <> 'CabinCrew'
  AND token."client" = 'transponder';

DELETE FROM "device_authorization" AS request
USING "user" AS account
WHERE request."userId" = account."id"
  AND account."role" <> 'CabinCrew';
