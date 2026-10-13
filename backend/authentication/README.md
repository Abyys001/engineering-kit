# authentication (Better Auth + Drizzle + NestJS)

Better Auth 1.7 (Auth.js is now part of Better Auth). It's mounted at `/api/auth` through
`@thallesp/nestjs-better-auth`, whose global `AuthGuard` protects every route unless it's marked
`@AllowAnonymous()` or `@OptionalAuth()`.

| Feature | How |
|---|---|
| Email + password | Min 10 chars; email verification required by default; reset via email |
| Magic link | `magicLink` plugin |
| Passkeys (WebAuthn) | `@better-auth/passkey`; RP id = API host, origins = `trustedOrigins` |
| 2FA (TOTP + backup codes) | `twoFactor` plugin |
| Organizations = tenants | `organization` plugin. Creator becomes `owner`; `session.activeOrganizationId` selects the tenant; member role keys map to `backend/permissions` roles |
| OAuth | Google/GitHub when their credentials are configured |
| Rate limits | Built in, stricter on `/sign-in/email` |

```ts
const auth = createAuth({ db: dbAdmin, secret, baseURL, trustedOrigins: [webOrigin], appName, sendEmail })
@Module({ imports: [AuthenticationModule.forRoot(auth)] })
```

- **Bootstrap:** `NestFactory.create(AppModule, { bodyParser: false })`. This module re-adds the body
  parsers and keeps `req.rawBody`.
- **Mail:** `sendEmail` is injected; the starter wires it to `backend/notifications` (SMTP/Mailpit).
- **Clients:** web uses `better-auth/react` (`createAuthClient` with `organizationClient`,
  `twoFactorClient`, `passkeyClient`, `magicLinkClient`). Flutter calls the same REST endpoints with a
  cookie jar.
- **Schema:** `schema.ts` is generated, never edited:
  `NODE_PATH=$PWD/node_modules npx @better-auth/cli generate --config src/auth.cli.ts --output ../../backend/authentication/schema.ts`
  (run from `starters/backend-api`), then `npm run db:generate`.
