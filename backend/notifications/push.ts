/** Push channel provider. The default records the attempt as skipped until FCM/APNs/Web Push is wired. */
export interface PushProvider {
  send(to: { userId: string }, message: { title: string; body: string; data?: Record<string, unknown> }): Promise<{ delivered: boolean; detail?: string }>
}

export const PUSH_PROVIDER = Symbol("PUSH_PROVIDER")

export class NullPushProvider implements PushProvider {
  async send() {
    return { delivered: false, detail: "no push provider configured" }
  }
}
