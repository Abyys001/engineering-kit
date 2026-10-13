import { type DynamicModule, Global, Module } from "@nestjs/common"

import { MAILER_OPTIONS, type MailerOptions, MailerService } from "./mailer.service"
import { NotificationsController } from "./notifications.controller"
import { NotificationsProcessor } from "./notifications.processor"
import { NotificationsService } from "./notifications.service"
import { NullPushProvider, PUSH_PROVIDER, type PushProvider } from "./push"

@Global()
@Module({})
export class NotificationsModule {
  static forRoot(o: { mailer: MailerOptions; push?: PushProvider; worker?: boolean }): DynamicModule {
    return {
      module: NotificationsModule,
      controllers: [NotificationsController],
      providers: [
        { provide: MAILER_OPTIONS, useValue: o.mailer },
        { provide: PUSH_PROVIDER, useValue: o.push ?? new NullPushProvider() },
        MailerService,
        NotificationsService,
        ...(o.worker === false ? [] : [NotificationsProcessor]),
      ],
      exports: [NotificationsService, MailerService],
    }
  }
}
