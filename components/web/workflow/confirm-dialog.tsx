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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  trigger?: React.ReactNode
  /** Danger variant: disables confirm until the user types this exact phrase (e.g. the resource's name). */
  dangerous?: { confirmPhrase: string; inputLabel?: string }
}

/** Confirmation dialog on `alert-dialog`. Dangerous actions require typing a confirmation phrase. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  trigger,
  dangerous,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState("")
  const locked = !!dangerous && typed !== dangerous.confirmPhrase

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setTyped("")
        onOpenChange(next)
      }}
    >
      {trigger && <AlertDialogTrigger render={trigger as React.ReactElement} />}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {dangerous && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm-dialog-phrase" className="text-caption text-fg-muted">
              {dangerous.inputLabel ?? `Type "${dangerous.confirmPhrase}" to confirm`}
            </label>
            <Input
              id="confirm-dialog-phrase"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
            />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            disabled={locked}
            onClick={() => {
              onConfirm()
              setTyped("")
            }}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
