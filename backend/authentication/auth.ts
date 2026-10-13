import { passkey } from "@better-auth/passkey"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { createAccessControl } from "better-auth/plugins/access"
import { magicLink } from "better-auth/plugins/magic-link"
import { adminAc, defaultStatements, memberAc, ownerAc } from "better-auth/plugins/organization/access"
import { organization } from "better-auth/plugins/organization"
import { twoFactor } from "better-auth/plugins/two-factor"
import type { NodePgDatabase } from "drizzle-orm/node-postgres"

import * as schema from "./schema"

/** Outbound mail is injected so this module doesn't depend on a mail transport (see backend/notifications). */
export type SendAuthEmail = (mail: { to: string; subject: string; text: string; url?: string }) => Promise<void>

export interface AuthOptions {
  /** Owner-role Drizzle instance: identity tables are global (not tenant-scoped), so no RLS here. */
  db: NodePgDatabase
  secret: string
  /** Public URL of this API, e.g. https://api.example.com (cookies, passkey RP id, email links). */
  baseURL: string
  /** Web/mobile origins allowed to call auth endpoints with credentials. */
  trustedOrigins: string[]
  appName: string
  sendEmail: SendAuthEmail
  requireEmailVerification?: boolean
  /** Better Auth's built-in per-IP limits; only test suites turn this off. */
  rateLimit?: boolean
  social?: { google?: { clientId: string; clientSecret: string }; github?: { clientId: string; clientSecret: string } }
}

/**
 * Organization roles for Better Auth's own endpoints (invite/remove members, update the org).
 * App permissions live in backend/permissions; these keys must match its role keys.
 */
const ac = createAccessControl(defaultStatements)
export const orgRoles = {
  owner: ownerAc,
  admin: adminAc,
  member: memberAc,
  viewer: ac.newRole({ organization: [], member: [], invitation: [] }),
}

/**
 * Better Auth with the kit's standard plugins: email+password (verification + reset), magic link,
 * passkeys (WebAuthn), TOTP 2FA, and organizations — an organization is the tenant everywhere else
 * in the kit (`tenant_id` = organization id, `session.activeOrganizationId` selects it).
 */
export function createAuth(o: AuthOptions) {
  const host = new URL(o.baseURL).hostname
  return betterAuth({
    appName: o.appName,
    secret: o.secret,
    baseURL: o.baseURL,
    basePath: "/api/auth",
    trustedOrigins: o.trustedOrigins,
    database: drizzleAdapter(o.db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: o.requireEmailVerification ?? true,
      minPasswordLength: 10,
      sendResetPassword: async ({ user, url }) =>
        o.sendEmail({ to: user.email, subject: `Reset your ${o.appName} password`, text: `Reset your password: ${url}`, url }),
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) =>
        o.sendEmail({ to: user.email, subject: `Verify your email for ${o.appName}`, text: `Verify your email: ${url}`, url }),
    },
    socialProviders: {
      ...(o.social?.google ? { google: o.social.google } : {}),
      ...(o.social?.github ? { github: o.social.github } : {}),
    },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24, cookieCache: { enabled: true, maxAge: 300 } },
    rateLimit: { enabled: o.rateLimit ?? true, window: 60, max: 100, customRules: { "/sign-in/email": { window: 60, max: 10 } } },
    advanced: { useSecureCookies: o.baseURL.startsWith("https://") },
    plugins: [
      organization({
        // Creating an organization makes the creator its owner; roles map to backend/permissions.
        creatorRole: "owner",
        ac,
        roles: orgRoles,
        sendInvitationEmail: async ({ email, organization: org, id }) =>
          o.sendEmail({ to: email, subject: `You're invited to ${org.name}`, text: `Accept: ${o.baseURL}/api/auth/organization/accept-invitation?invitationId=${id}` }),
      }),
      twoFactor({ issuer: o.appName }),
      magicLink({ sendMagicLink: async ({ email, url }) => o.sendEmail({ to: email, subject: `Sign in to ${o.appName}`, text: `Sign in: ${url}`, url }) }),
      passkey({ rpID: host, rpName: o.appName, origin: o.trustedOrigins }),
    ],
  })
}

export type Auth = ReturnType<typeof createAuth>
