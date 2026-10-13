import { passkeyClient } from "@better-auth/passkey/client"
import { magicLinkClient, organizationClient, twoFactorClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import { API_URL } from "~/api/fetcher"

// Cookie sessions: the browser sends the Better Auth cookie to the API origin (credentials are on by default).
export const authClient = createAuthClient({
  baseURL: `${API_URL}/api/auth`,
  plugins: [
    organizationClient(),
    twoFactorClient({ onTwoFactorRedirect: () => window.location.assign("/two-factor") }),
    magicLinkClient(),
    passkeyClient(),
  ],
})

export const SESSION_COOKIE = "better-auth.session_token"
