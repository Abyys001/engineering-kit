import { Inject, Injectable, Logger } from "@nestjs/common"
import { render } from "@react-email/render"
import { createTransport, type Transporter } from "nodemailer"
import type { ReactElement } from "react"

import { BasicEmail } from "./templates/basic-email"

export interface MailerOptions {
  /** smtp://user:pass@host:port (Mailpit locally: smtp://localhost:1025). */
  smtpUrl: string
  from: string
  appName: string
}

export const MAILER_OPTIONS = Symbol("MAILER_OPTIONS")

@Injectable()
export class MailerService {
  private readonly transport: Transporter
  private readonly logger = new Logger(MailerService.name)

  constructor(@Inject(MAILER_OPTIONS) private readonly options: MailerOptions) {
    this.transport = createTransport(options.smtpUrl)
  }

  /** Renders React Email to HTML + plain text and sends it. */
  async send(mail: { to: string; subject: string; text: string; html?: string; element?: ReactElement; actionUrl?: string }) {
    const element = mail.element ?? BasicEmail({ appName: this.options.appName, title: mail.subject, body: mail.text, actionUrl: mail.actionUrl })
    const html = mail.html ?? (await render(element))
    const text = mail.text ?? (await render(element, { plainText: true }))
    const info = await this.transport.sendMail({ from: this.options.from, to: mail.to, subject: mail.subject, text, html })
    this.logger.log({ messageId: info.messageId }, "email sent")
    return info.messageId as string
  }
}
