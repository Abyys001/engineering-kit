"use client"

import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type ActionKind = "approve" | "reject" | "request-info"

export interface ApprovalActionsProps {
  onApprove: () => void
  /** Reject requires a non-empty reason. */
  onReject: (reason: string) => void
  /** Request-info message is optional (e.g. defaults to a standard "please provide X" prompt elsewhere). */
  onRequestInfo?: (message: string) => void
  labels?: Partial<Record<ActionKind, string>>
  disabled?: boolean
  className?: string
}

/** Approve / reject-with-reason / request-info actions for a staff review, composed on alert-dialog. */
export function ApprovalActions({ onApprove, onReject, onRequestInfo, labels, disabled, className }: ApprovalActionsProps) {
  const [pending, setPending] = useState<ActionKind | null>(null)
  const [reason, setReason] = useState("")

  function close() {
    setPending(null)
    setReason("")
  }

  return (
    <div className={className ?? "flex items-center gap-2"}>
      <Button disabled={disabled} onClick={onApprove}>
        {labels?.approve ?? "Approve"}
      </Button>
      <Button variant="outline" disabled={disabled} onClick={() => setPending("reject")}>
        {labels?.reject ?? "Reject"}
      </Button>
      {onRequestInfo && (
        <Button variant="outline" disabled={disabled} onClick={() => setPending("request-info")}>
          {labels?.["request-info"] ?? "Request info"}
        </Button>
      )}

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && close()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending === "reject" ? "Reject request" : "Request more information"}</AlertDialogTitle>
            <AlertDialogDescription>
              {pending === "reject"
                ? "A reason is required and is shared with the customer."
                : "Describe what's needed from the customer."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={pending === "reject" ? "Reason for rejection" : "What do you need from the customer?"}
            rows={4}
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={close}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending === "reject" && reason.trim() === ""}
              onClick={() => {
                if (pending === "reject") onReject(reason.trim())
                if (pending === "request-info") onRequestInfo?.(reason.trim())
                close()
              }}
            >
              {pending === "reject" ? "Reject" : "Send"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
