import { resolve } from "node:path"

import { config } from "dotenv"

config({ path: resolve(process.cwd(), ".env") })
// Tests drive the outbox relay explicitly and sign users in without clicking verification links.
process.env.OUTBOX_RELAY = "off"
process.env.REQUIRE_EMAIL_VERIFICATION = "false"
process.env.NODE_ENV = "test"
process.env.LOG_LEVEL = "warn"
